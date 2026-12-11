// JuzzsHealth 2.4 — autenticação demonstrativa.
// IMPORTANTE: permissões no navegador não são segurança real. Migrar para API Node.js/MySQL antes de produção.
const JH = (() => {
  const KEY="jh_v2", OLD_KEY="jh_v1";
  const roles={admin:"Administrador",monitor:"Equipa de monitorização",estudante:"Estudante",profissional:"Profissional de saúde",gestor:"Entidade gestora"};
  let state={users:[],me:null,cases:[],articles:[],links:[],news:[],auditLogs:[]};
  const comment=m=>({by:m.by,anon:!!m.anon,date:m.date??m.d??Date.now(),text:m.text??m.t??""});
  function words(t){return String(t).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter(Boolean);}
  function shingles(a){const s=new Set();for(let i=0;i+5<=a.length;i++)s.add(a.slice(i,i+5).join(" "));return s;}
  function analyze(text,excludeId){
    const w=words(text),low=String(text).toLowerCase(),mine=shingles(w);let best=0,source="";
    state.articles.forEach(o=>{if(o.id===excludeId)return;const other=shingles(words(o.text||""));let m=0;mine.forEach(x=>{if(other.has(x))m++;});const p=mine.size?m/mine.size*100:0;if(p>best){best=p;source=o.title;}});
    const repeated=mine.size?Math.max(0,100-mine.size/Math.max(1,w.length-4)*100):0;
    const plagiarism=Math.min(100,Math.round(Math.max(best,repeated)));
    const kw=["prevenção","comunidade","acesso","saúde pública","rural","custo","educação","crianças","vacinação","saneamento","desigualdade","mortalidade","políticas","população","recursos limitados","rastreio","materno","malária","nutrição","baixo custo"];
    const hits=kw.filter(k=>low.includes(k)).length,hasNumbers=/\d+\s?%|\d{2,}/.test(text),hasRefs=/\(\w.*?\d{4}\)|\[\d+\]|https?:|et al|OMS|WHO/i.test(text);
    const impact=Math.min(100,hits*12+(w.length>150?10:0)+(hasNumbers?10:0)+(hasRefs?8:0));
    const sentences=String(text).split(/[.!?]+/).filter(s=>s.trim()),avg=sentences.length?w.length/sentences.length:0,notes=[];
    if(plagiarism>=25)notes.push(`Sobreposição elevada${source?` com "${source}"`:" (texto repetitivo)"}: cita a fonte e reformula nas tuas palavras.`);
    if(w.length<120)notes.push("Texto curto (menos de 120 palavras): desenvolve contexto, método e conclusão.");
    if(!hasNumbers)notes.push("Sem dados ou números: apoia as afirmações com dados concretos.");
    if(!hasRefs)notes.push("Sem referências visíveis: indica autores, ano ou ligações das fontes.");
    if(avg>28)notes.push("Frases muito longas: divide-as para facilitar a leitura.");
    if(!/conclu|em suma|portanto/.test(low))notes.push("Falta uma conclusão explícita.");
    if(hits<2)notes.push("Impacto social pouco explícito: indica população beneficiada, problema e resultado esperado.");
    if(!notes.length)notes.push("Boa estrutura e fundamentação. Pede revisão a colegas.");
    return {plagiarism,source,impact,notes};
  }
  function normalize(){
    state.users ||= [];state.cases ||= [];state.articles ||= [];state.links ||= [];state.news ||= [];state.auditLogs ||= [];
    state.users.forEach(u=>{
      if(u.h&&!u.passwordHash)u.passwordHash=u.h;delete u.h;u.createdAt ||= Date.now();
      // Contas de gestor antigas ficam pendentes de aprovação explícita do administrador.
      if(u.role==="gestor"&&!u.createdByAdmin){u.verified=false;if(u.status!=="suspended")u.status="pending";}
      u.status ||= "active";
      if(u.role==="monitor"){u.permissions ||= {viewUsers:true,moderateContent:true,manageUserStatus:false,deleteUsers:false};}
    });
    state.cases.forEach(c=>{c.date??=c.d??Date.now();c.area??=c.spec||"Outra";c.description??=c.desc||"";c.updates??=(c.upd||[]).map(u=>({date:u.d??Date.now(),text:u.t??""}));c.comments??=(c.com||[]).map(comment);c.learners??=c.learn||[];["d","spec","desc","upd","com","learn"].forEach(k=>delete c[k]);});
    state.articles.forEach(a=>{a.date??=a.d??Date.now();a.comments??=(a.com||[]).map(comment);a.analysis??=a.rep?{plagiarism:a.rep.p,source:a.rep.src||"",impact:a.rep.i,notes:a.rep.c||[]}:analyze(a.text||"",a.id);["d","com","rep"].forEach(k=>delete a[k]);});
    state.links.forEach(l=>{l.date??=l.d??Date.now();l.title??=l.t||l.url;l.likes??=[];["d","t"].forEach(k=>delete l[k]);});
    if(!state.users.some(u=>u.role==="admin"))state.me=null; // sem administrador não existem sessões válidas
  }
  function load(){
    try{const current=localStorage.getItem(KEY);if(current)state={...state,...JSON.parse(current)};else{const old=localStorage.getItem(OLD_KEY);if(old){const prev=JSON.parse(old);state={...state,...prev,articles:prev.arts||prev.articles||[],news:[]};delete state.arts;}}}
    catch(e){console.warn("Erro ao carregar dados locais",e);}
    normalize();save();
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(e){console.warn("Erro ao guardar",e);return false;}}
  // Várias abas partilham o mesmo localStorage: antes de agir, lê-se o estado mais recente (mantém o mesmo objeto).
  function refresh(){try{const raw=localStorage.getItem(KEY);if(!raw)return;const p=JSON.parse(raw);Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,{users:[],me:null,cases:[],articles:[],links:[],news:[],auditLogs:[]},p);normalize();}catch(e){console.warn("Erro ao atualizar estado",e);}}
  function escapeHTML(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function safeUrl(v){try{const u=new URL(v);return /^https?:$/.test(u.protocol)?u.href:"#";}catch{return "#";}}
  function date(v){return new Date(v).toLocaleDateString("pt-PT");}
  function uid(){return crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2);}
  async function hash(v){if(!crypto.subtle)throw new Error("Executa através de localhost ou HTTPS.");const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
  function currentUser(){return state.users.find(u=>u.id===state.me)||null;}
  function isAdmin(u=currentUser()){return !!u&&u.role==="admin";}
  function isMonitor(u=currentUser()){return !!u&&(u.role==="monitor"||u.role==="admin");}
  function canDeleteUsers(u=currentUser()){return isAdmin(u)||(u?.role==="monitor"&&u.permissions?.deleteUsers===true);}
  function canManageUserStatus(u=currentUser()){return isAdmin(u)||(u?.role==="monitor"&&u.permissions?.manageUserStatus===true);}
  function canViewUsers(u=currentUser()){return isAdmin(u)||(u?.role==="monitor"&&u.permissions?.viewUsers===true);}
  function canModerate(u=currentUser()){return isAdmin(u)||(u?.role==="monitor"&&u.permissions?.moderateContent===true);}
  function requireUser(){const u=currentUser();if(!u){location.href="login.html";return false;}if(u.status==="suspended"){alert("A tua conta está suspensa. Contacta a administração.");logout();return false;}return true;}
  function audit(action,details="",flags={}){const u=currentUser();state.auditLogs.unshift({id:uid(),actorId:u?.id||"system",actorName:u?.name||"Sistema",action,details:String(details),anon:!!flags.anon,pii:!!flags.pii,date:Date.now()});state.auditLogs=state.auditLogs.slice(0,500);save();}
  // O administrador vê tudo (responsabilização). Os monitores não veem a identidade por trás de ações anónimas nem dados pessoais, salvo com a permissão de consultar utilizadores.
  function auditEntry(a){const v=currentUser();if(isAdmin(v))return{actor:a.actorName,details:a.details||""};const pii=a.pii??/@/.test(a.details||""),hide=pii&&!canViewUsers(v);return{actor:a.anon?"Membro anónimo":(hide?"Utilizador":a.actorName),details:hide?"(dados pessoais ocultos)":(a.details||"")};}
  // 5. Monitores só atuam sobre estudantes e profissionais; entidades e monitores são reservados ao administrador.
  function canActOn(target){const me=currentUser();if(!me||!target||target.id===me.id||target.role==="admin")return false;return isAdmin(me)||["estudante","profissional"].includes(target.role);}
  async function login(email,password){refresh();const digest=await hash(password),u=state.users.find(x=>x.email===email.trim().toLowerCase()&&x.passwordHash===digest);if(!u)throw new Error("Email ou palavra-passe incorretos.");if(u.status==="suspended")throw new Error("Esta conta está suspensa. Contacta a administração.");state.me=u.id;save();audit("Início de sessão",u.email,{pii:true});return u;}
  async function register(data){
    refresh();
    const email=data.email.trim().toLowerCase();if(state.users.some(u=>u.email===email))throw new Error("Este email já está registado.");
    if(data.password.length<8)throw new Error("A palavra-passe deve ter pelo menos 8 caracteres.");
    const role=["estudante","profissional"].includes(data.role)?data.role:"estudante";
    const u={id:uid(),name:data.name.trim(),email,role,inst:data.inst.trim(),passwordHash:await hash(data.password),createdAt:Date.now(),status:"active"};
    state.users.push(u);state.me=u.id;save();audit("Registo de membro",email,{pii:true});return u;
  }
  async function bootstrapAdmin(data){
    refresh();
    if(state.users.some(u=>u.role==="admin"))throw new Error("Já existe um administrador principal.");
    if(!data.name.trim()||!data.email.trim()||data.password.length<10)throw new Error("Preenche os dados. A palavra-passe do administrador deve ter pelo menos 10 caracteres.");
    const email=data.email.trim().toLowerCase();if(state.users.some(u=>u.email===email))throw new Error("Este email já está registado.");
    const u={id:uid(),name:data.name.trim(),email,role:"admin",inst:"Administração JuzzsHealth",passwordHash:await hash(data.password),createdAt:Date.now(),status:"active",createdByAdmin:true};
    state.users.push(u);state.me=u.id;save();audit("Configuração inicial: administrador criado",email,{pii:true});return u;
  }
  async function createStaff(data,role){
    if(!isAdmin())throw new Error("Apenas o administrador pode criar membros da equipa.");
    const email=data.email.trim().toLowerCase();if(state.users.some(u=>u.email===email))throw new Error("Este email já está registado.");
    if(data.password.length<10)throw new Error("A palavra-passe deve ter pelo menos 10 caracteres.");
    if(!["monitor","gestor"].includes(role))throw new Error("Tipo de conta inválido.");
    const u={id:uid(),name:data.name.trim(),email,role,inst:data.inst.trim(),passwordHash:await hash(data.password),createdAt:Date.now(),status:"active",createdByAdmin:true,verified:role==="gestor",permissions:role==="monitor"?{viewUsers:data.viewUsers,moderateContent:data.moderateContent,manageUserStatus:data.manageUserStatus,deleteUsers:data.deleteUsers}:undefined};
    state.users.push(u);save();audit(role==="monitor"?"Criou membro da monitorização":"Criou entidade gestora",`${u.name} (${email})`,{pii:true});return u;
  }
  function updateMonitorPermissions(id,permissions){
    if(!isAdmin())throw new Error("Apenas o administrador pode alterar permissões.");
    const u=state.users.find(x=>x.id===id&&x.role==="monitor");if(!u)throw new Error("Membro de monitorização não encontrado.");
    u.permissions={viewUsers:!!permissions.viewUsers,moderateContent:!!permissions.moderateContent,manageUserStatus:!!permissions.manageUserStatus,deleteUsers:!!permissions.deleteUsers};save();audit("Alterou permissões de monitorização",u.name);
  }
  function setUserStatus(id,status){
    if(!canManageUserStatus())throw new Error("Não tens autorização para suspender ou reativar utilizadores.");
    const target=state.users.find(x=>x.id===id);if(!target)throw new Error("Utilizador não encontrado.");
    if(target.role==="admin")throw new Error("A conta de administrador não pode ser suspensa por esta ação.");
    if(!canActOn(target))throw new Error("Não tens autorização para agir sobre esta conta. Monitores só atuam sobre estudantes e profissionais.");
    if(!["active","suspended"].includes(status))throw new Error("Estado inválido.");
    target.status=(status==="active"&&target.role==="gestor"&&!target.verified)?"pending":status;save();audit(status==="suspended"?"Suspendeu utilizador":"Reativou utilizador",`${target.name} (${target.email})`,{pii:true});
  }
  function approveManager(id){
    if(!isAdmin())throw new Error("Apenas o administrador pode aprovar entidades gestoras.");
    const u=state.users.find(x=>x.id===id&&x.role==="gestor");if(!u)throw new Error("Entidade não encontrada.");
    u.verified=true;u.status="active";u.createdByAdmin=true;save();audit("Aprovou entidade gestora",u.name);
  }
  function deleteUser(id){
    if(!canDeleteUsers())throw new Error("Não tens autorização para eliminar utilizadores.");
    const target=state.users.find(x=>x.id===id);if(!target)throw new Error("Utilizador não encontrado.");
    if(target.id===currentUser().id)throw new Error("Não podes eliminar a tua própria conta.");
    if(target.role==="admin")throw new Error("Não é permitido eliminar uma conta de administrador através deste painel.");
    if(!canActOn(target))throw new Error("Não tens autorização para eliminar esta conta. Monitores só atuam sobre estudantes e profissionais.");
    audit("Eliminou utilizador",`${target.name} (${target.email})`,{pii:true});
    state.users=state.users.filter(x=>x.id!==id);
    // As publicações históricas são mantidas; o autor passa a ser identificado como conta removida.
    save();
  }
  function levelFor(pct){return pct>=100?4:pct>=80?3:pct>=60?2:1;}
  // Guarda uma tentativa do teste de nível. O nível do utilizador é o melhor resultado obtido.
  function saveQuiz(topic,pct){
    refresh();const u=currentUser();
    if(!u||!["estudante","profissional"].includes(u.role))throw new Error("O teste de nível é para estudantes e profissionais.");
    pct=Math.max(0,Math.min(100,Math.round(Number(pct)||0)));const level=levelFor(pct),name=String(topic).slice(0,60);
    u.quiz??={attempts:[],best:null};
    u.quiz.attempts.unshift({date:Date.now(),topic:name,pct,level});u.quiz.attempts=u.quiz.attempts.slice(0,10);
    const b=u.quiz.best,levelUp=!b||level>b.level,improved=levelUp||(level===b.level&&pct>b.pct);
    if(improved)u.quiz.best={level,pct,date:Date.now(),topic:name};
    save();return{pct,level,improved,levelUp,best:u.quiz.best};
  }
  function logout(){refresh();const u=currentUser();if(u)audit("Terminou sessão",u.email,{pii:true});state.me=null;save();location.href="index.html";}
  load();
  return {state,roles,save,escapeHTML,safeUrl,date,uid,analyze,currentUser,requireUser,login,register,bootstrapAdmin,createStaff,updateMonitorPermissions,setUserStatus,approveManager,deleteUser,isAdmin,isMonitor,canDeleteUsers,canViewUsers,canModerate,canManageUserStatus,audit,auditEntry,canActOn,refresh,levelFor,saveQuiz,logout};
})();

document.addEventListener("DOMContentLoaded",()=>{
  if(document.body.dataset.page!=="auth")return;
  if(JH.currentUser()){location.href="dashboard.html";return;}
  const loginPanel=document.getElementById("loginPanel"),registerPanel=document.getElementById("registerPanel"),setupPanel=document.getElementById("setupPanel");
  const tabLogin=document.getElementById("tabLogin"),tabRegister=document.getElementById("tabRegister");
  const hasAdmin=JH.state.users.some(u=>u.role==="admin");
  if(!hasAdmin){tabLogin.hidden=true;tabRegister.hidden=true;loginPanel.hidden=true;registerPanel.hidden=true;setupPanel.hidden=false;}
  function show(mode){if(!hasAdmin){setupPanel.hidden=false;return;}const reg=mode==="register";loginPanel.hidden=reg;registerPanel.hidden=!reg;setupPanel.hidden=true;tabLogin.classList.toggle("active",!reg);tabRegister.classList.toggle("active",reg);}
  tabLogin.addEventListener("click",()=>show("login"));tabRegister.addEventListener("click",()=>show("register"));
  if(new URLSearchParams(location.search).get("mode")==="register"&&hasAdmin)show("register");
  document.getElementById("loginForm")?.addEventListener("submit",async e=>{e.preventDefault();const error=document.getElementById("loginError");error.textContent="";try{await JH.login(document.getElementById("loginEmail").value,document.getElementById("loginPassword").value);location.href="dashboard.html";}catch(x){error.textContent=x.message;}});
  document.getElementById("registerForm")?.addEventListener("submit",async e=>{e.preventDefault();const error=document.getElementById("registerError");error.textContent="";try{await JH.register({name:document.getElementById("regName").value,role:document.getElementById("regRole").value,inst:document.getElementById("regInstitution").value,email:document.getElementById("regEmail").value,password:document.getElementById("regPassword").value});location.href="dashboard.html";}catch(x){error.textContent=x.message;}});
  document.getElementById("setupAdminForm")?.addEventListener("submit",async e=>{e.preventDefault();const error=document.getElementById("setupError");error.textContent="";const f=new FormData(e.currentTarget);try{await JH.bootstrapAdmin({name:f.get("name"),email:f.get("email"),password:f.get("password")});location.href="dashboard.html";}catch(x){error.textContent=x.message;}});
});
