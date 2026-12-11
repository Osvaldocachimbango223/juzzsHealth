// Painel JuzzsHealth 2.4 — módulos de membro, monitorização e administração.
document.addEventListener("DOMContentLoaded",()=>{
  if(!JH.requireUser())return;
  const S=JH.state,content=document.getElementById("dashboardContent"),esc=JH.escapeHTML,date=JH.date,uid=JH.uid;let user=JH.currentUser();
  document.getElementById("userName").textContent=user.name;
  document.getElementById("userAvatar").textContent=(user.name||"J").charAt(0).toUpperCase();
  document.getElementById("logoutBtn").addEventListener("click",JH.logout);
  const areas=["Clínica geral","Pediatria","Materno-infantil","Doenças infecciosas","Saúde mental","Enfermagem","Saúde pública","Outra"];
  let activeTab="overview";
  // Antes de qualquer clique ou envio: lê o estado mais recente e confirma que a conta continua válida.
  function sync(){JH.refresh();user=JH.currentUser();if(!user||user.status==="suspended"){alert("A sessão terminou: a conta foi removida ou suspensa.");JH.logout();return false;}return true;}
  const guard=e=>{if(!sync()){e.stopImmediatePropagation();e.preventDefault();}};
  document.addEventListener("click",guard,true);document.addEventListener("submit",guard,true);
  const admin=()=>JH.isAdmin(), monitor=()=>JH.isMonitor();
  function heading(t,s){return `<div class="dash-title"><div><h1>${t}</h1><p>${s}</p></div></div>`;}
  function item(title,meta,body,extra=""){return `<article class="item-card"><h3>${title}</h3><div class="item-meta">${meta}</div><p>${body}</p>${extra}</article>`;}
  function commentsHTML(entry,id){
    return `<h4>Discussão</h4>${(entry.comments||[]).map(c=>`<div class="comment-box"><b>${c.anon?"Membro anónimo":esc((S.users.find(u=>u.id===c.by)||{}).name||"Conta removida")}</b> · ${date(c.date)}<br>${esc(c.text)}</div>`).join("")||'<small class="muted">Ainda não existem comentários.</small>'}
    <form class="comment-form" data-comment="${id}"><input name="text" required placeholder="Escreve um comentário"><label class="inline-check"><input type="checkbox" name="anon"> Anónimo</label><button class="btn-quiet">Comentar</button></form>`;
  }
  const toggle=arr=>{const i=arr.indexOf(user.id);i<0?arr.push(user.id):arr.splice(i,1);};
  function meter(label,value,warn){return `<div class="meter-label">${label}: <b>${value}</b></div><div class="meter"><i style="width:${Math.min(100,value)}%;${warn?"background:var(--danger)":""}"></i></div>`;}
  function analysisHTML(a){const r=a.analysis;if(!r)return "";return `<h4>Análise da plataforma</h4>${meter("Plágio (%)",r.plagiarism,r.plagiarism>=25)}${meter("Impacto social (0-100)",r.impact,false)}<ul class="notes">${(r.notes||[]).map(n=>`<li>${esc(n)}</li>`).join("")}</ul><small class="muted">Análise automática simulada, não constitui prova de plágio.</small>`;}
  function caseExtra(c){
    const owner=c.by===user.id,learned=(c.learners||[]).includes(user.id);
    return `<h4>Evolução do tratamento</h4>${(c.updates||[]).map(u=>`<div class="timeline-item"><small>${date(u.date)}</small><br>${esc(u.text)}</div>`).join("")||'<small class="muted">Sem atualizações.</small>'}${owner?`<form class="comment-form" data-update="${c.id}"><input name="text" required placeholder="Nova atualização do caso"><button class="btn-quiet">Adicionar</button></form>`:""}${commentsHTML(c,c.id)}<div class="item-actions"><button class="btn-quiet" data-learn="${c.id}">${learned?"Aprendi com este caso ✓":"Aprendi com este caso"} (${(c.learners||[]).length})</button></div>`;
  }
  // Mapa de níveis e teste rápido (estudantes e profissionais).
  let quiz=null;
  function levelsCard(){
    if(!JHLevels.canTake(user.role))return "";
    const best=user.quiz?.best,cur=best?best.level:0,L=JHLevels.LEVELS,topic=JHLevels.TOPICS[user.role];
    const head=`<div class="level-head"><div><h2>O teu caminho de aprendizagem</h2><p class="muted">${best?`Melhor resultado: ${best.pct}% em "${esc(best.topic)}".`:"Faz um teste rápido para descobrir o teu nível."}</p></div><span class="level-badge">${cur?`Nível ${cur} · ${L[cur-1].name}`:"Ainda sem nível"}</span></div>`;
    const map=`<ol class="level-map">${L.map(l=>`<li class="${l.n<cur?"done":l.n===cur?"current":""}"><span class="dot">${l.n}</span><b>${l.name}</b><small>${l.min?`a partir de ${l.min}%`:"ponto de partida"}</small></li>`).join("")}</ol>`;
    let body;
    if(!quiz){
      const next=cur&&cur<4?L[cur]:null;
      body=`<p class="muted" style="font-size:12px">${cur?L[cur-1].desc:"O teste tem 5 perguntas sorteadas a cada tentativa."}${next?` Para chegares ao nível ${next.n} (${next.name}) precisas de ${next.min}% ou mais.`:""}</p><div class="quiz-actions"><button class="btn btn-primary btn-small" data-quiz-start>${best?"Repetir teste":"Começar teste"}: ${esc(topic.title)}</button></div>`;
    }else if(quiz.result){
      const r=quiz.result,lv=L[r.level-1];
      body=`<div class="quiz quiz-result"><h3>${quiz.correct} de ${quiz.items.length} certas (${r.pct}%)</h3><p style="font-size:13px">Neste teste ficaste no <b>Nível ${lv.n} · ${lv.name}</b>. ${lv.desc}</p><div class="notice">${r.levelUp?`Subiste para o Nível ${r.level}!`:r.improved?"Melhoraste o teu melhor resultado.":`O teu nível continua no melhor resultado: Nível ${r.best.level} · ${L[r.best.level-1].name}.`}</div><div class="quiz-actions"><button class="btn btn-primary btn-small" data-quiz-start>Repetir teste</button><button class="btn-quiet" data-quiz-cancel>Voltar ao mapa</button></div></div>`;
    }else{
      const it=quiz.items[quiz.i],last=quiz.i===quiz.items.length-1,done=quiz.picked!==null;
      body=`<div class="quiz"><small class="muted">Pergunta ${quiz.i+1} de ${quiz.items.length} · ${esc(quiz.title)}</small><div class="meter"><i style="width:${(quiz.i+(done?1:0))/quiz.items.length*100}%"></i></div><h3>${esc(it.q)}</h3><div class="quiz-options">${it.o.map((o,k)=>`<button class="quiz-opt ${done?(k===it.a?"right":k===quiz.picked?"wrong":""):""}" data-quiz-pick="${k}" ${done?"disabled":""}>${esc(o)}</button>`).join("")}</div>${done?`<div class="quiz-feedback ${quiz.picked===it.a?"":"bad"}" aria-live="polite"><b>${quiz.picked===it.a?"Correto.":"Não é bem assim."}</b> ${esc(it.e)}</div>`:""}<div class="quiz-actions">${done?`<button class="btn btn-primary btn-small" data-quiz-next>${last?"Ver resultado":"Seguinte →"}</button>`:""}<button class="btn-quiet" data-quiz-cancel>Cancelar teste</button></div></div>`;
    }
    return `<section class="panel-card level-card">${head}${map}${body}<small class="muted">Teste educativo de demonstração. ${esc(topic.source)} Não substitui formação certificada.</small></section>`;
  }
  function overview(){
    const own=S.cases.filter(x=>x.by===user.id).length+S.articles.filter(x=>x.by===user.id).length;
    return `${heading(`Olá, ${esc(user.name.split(" ")[0])}.`,"Aqui está a atividade da comunidade JuzzsHealth.")}
      <div class="stats-grid"><div class="stat-card"><strong>${S.cases.length}</strong><span>Casos clínicos</span></div><div class="stat-card"><strong>${S.articles.length}</strong><span>Artigos partilhados</span></div><div class="stat-card"><strong>${S.users.filter(u=>["estudante","profissional"].includes(u.role)).length}</strong><span>Membros registados</span></div></div>
      ${levelsCard()}<section class="panel-card"><h2>Bem-vindo à comunidade.</h2><p>Este é o teu espaço para aprender, partilhar conhecimento e colaborar com outros membros.</p><div class="notice">Privacidade: nunca publiques nomes, números de identificação, contactos, moradas ou fotografias que permitam identificar pacientes.</div><button class="btn btn-primary" data-go="cases">Explorar casos clínicos →</button></section>
      ${admin()?`<section class="panel-card"><h3>Resumo administrativo</h3><p>${S.users.filter(u=>u.role==="gestor"&&!u.verified).length} entidades gestoras pendentes de aprovação · ${S.users.filter(u=>u.status==="suspended").length} contas suspensas · ${S.auditLogs.length} registos de auditoria.</p><button class="btn btn-outline" data-go="admin">Abrir administração</button></section>`:""}
      <section class="panel-card"><h3>Atividade recente</h3>${S.cases.slice(0,3).map(c=>item(esc(c.title),`${esc(c.area)} · ${date(c.date)}`,esc(c.description.slice(0,180)))).join("")||'<div class="empty-state">Ainda não existem publicações.</div>'}</section>`;
  }
  function casesView(){
    return `${heading("Casos clínicos","Partilha experiências e aprende com a discussão colaborativa.")}
      <section class="panel-card"><h2>Partilhar um caso</h2><div class="notice">Não incluas dados que identifiquem pacientes. Os casos destinam-se à aprendizagem e discussão.</div>
      <form id="caseForm" class="panel-form"><label>Título</label><input name="title" required maxlength="150"><label>Área</label><select name="area">${areas.map(a=>`<option>${a}</option>`).join("")}</select><label>Descrição e questão para discussão</label><textarea name="description" required minlength="20"></textarea><label class="inline-check"><input type="checkbox" name="anon"> Publicar como anónimo</label><button class="btn btn-primary">Publicar caso</button></form></section>
      ${S.cases.map(c=>item(esc(c.title),`${esc(c.area)} · ${c.anon?"Membro anónimo":esc((S.users.find(u=>u.id===c.by)||{}).name||"Conta removida")} · ${date(c.date)}`,esc(c.description),caseExtra(c))).join("")||'<div class="empty-state">Ainda não há casos clínicos publicados.</div>'}`;
  }
  function articlesView(){
    return `${heading("Artigos","Partilha textos e recebe sugestões de melhoria.")}
      <section class="panel-card"><h2>Submeter artigo</h2><form id="articleForm" class="panel-form"><label>Título</label><input name="title" required maxlength="150"><label>Área</label><select name="area">${areas.map(a=>`<option>${a}</option>`).join("")}</select><label>Texto do artigo</label><textarea name="text" required minlength="40"></textarea><label class="inline-check"><input type="checkbox" name="anon"> Publicar como anónimo</label><button class="btn btn-primary">Analisar e publicar</button></form></section>
      ${S.articles.map(a=>item(esc(a.title),`${esc(a.area)} · ${a.anon?"Membro anónimo":esc((S.users.find(u=>u.id===a.by)||{}).name||"Conta removida")} · ${date(a.date)}`,esc(a.text),analysisHTML(a)+commentsHTML(a,a.id))).join("")||'<div class="empty-state">Ainda não existem artigos.</div>'}`;
  }
  function linksView(){
    return `${heading("Links úteis","Partilha fontes, ferramentas e recursos relevantes.")}
      <section class="panel-card"><h2>Partilhar um recurso</h2><form id="linkForm" class="panel-form"><label>Título</label><input name="title" required><label>Endereço (URL)</label><input name="url" type="url" placeholder="https://" required><label>Descrição</label><textarea name="note"></textarea><label class="inline-check"><input type="checkbox" name="anon"> Partilhar como anónimo</label><button class="btn btn-primary">Partilhar link</button></form></section>
      ${S.links.map(l=>item(`<a href="${esc(JH.safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${esc(l.title)}</a>`,`${l.anon?"Membro anónimo":esc((S.users.find(u=>u.id===l.by)||{}).name||"Conta removida")} · ${date(l.date)}`,`${esc(l.note||"")}<br><a href="${esc(JH.safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${esc(l.url)}</a>`,`<div class="item-actions"><button class="btn-quiet" data-like="${l.id}">Útil (${(l.likes||[]).length})${(l.likes||[]).includes(user.id)?" ✓":""}</button></div>`)).join("")||'<div class="empty-state">Ainda não existem links partilhados.</div>'}`;
  }
  function newsView(){
    const canPublish=user.role==="gestor"&&user.verified&&user.status==="active";
    return `${heading("Notícias","Publicações da comunidade e fontes externas.")}
      ${canPublish?`<section class="panel-card"><h2>Publicar notícia da JuzzsHealth</h2><form id="newsForm" class="panel-form"><label>Título</label><input name="title" required><label>Resumo</label><textarea name="description" required></textarea><div class="form-row"><div><label>Fonte / autor</label><input name="source" value="JuzzsHealth"></div><div><label>Ligação</label><input name="url" type="url" placeholder="https://"></div></div><button class="btn btn-primary">Publicar notícia</button></form></section>`:""}
      <section class="panel-card"><h2>Publicações da JuzzsHealth</h2>${S.news.map(n=>item(esc(n.title),`${esc(n.source)} · ${date(n.date)}`,esc(n.description),n.url?`<a href="${esc(JH.safeUrl(n.url))}" target="_blank" rel="noopener noreferrer">Ler mais →</a>`:"")).join("")||'<div class="empty-state">Ainda não existem notícias da comunidade.</div>'}</section>
      <section class="panel-card"><h2>Fontes externas</h2>${[["Organização Mundial da Saúde","https://www.who.int/news"],["Africa CDC","https://africacdc.org/news/"],["Ministério da Saúde de Angola","https://www.minsa.gov.ao/"],["Direção-Geral da Saúde","https://www.dgs.pt/"]].map(x=>`<p><a href="${x[1]}" target="_blank" rel="noopener noreferrer">${x[0]} →</a></p>`).join("")}</section>`;
  }
  function profileView(){
    return `${heading("Meu perfil","Informações da tua conta.")}
      <section class="panel-card"><h2>${esc(user.name)}</h2><div class="profile-grid"><div><small class="muted">Email</small><p>${esc(user.email)}</p></div><div><small class="muted">Perfil</small><p>${JH.roles[user.role]}</p></div><div><small class="muted">Instituição / especialidade</small><p>${esc(user.inst||"Não indicado")}</p></div><div><small class="muted">Estado</small><p>${user.status==="suspended"?"Suspenso":user.role==="gestor"&&!user.verified?"Pendente de aprovação":"Ativo"}</p></div>${JHLevels.canTake(user.role)?`<div><small class="muted">Nível de aprendizagem</small><p>${user.quiz?.best?`Nível ${user.quiz.best.level} · ${JHLevels.LEVELS[user.quiz.best.level-1].name}`:"Ainda sem teste"}</p></div>`:""}</div></section>
      <section class="panel-card"><h3>Sobre a JuzzsHealth</h3><p>Uma plataforma de aprendizagem e colaboração em saúde.</p><div class="notice">Esta versão ainda utiliza armazenamento local. As permissões serão protegidas no servidor na versão de produção.</div></section>`;
  }
  function monitorView(){
    const canSee=JH.canViewUsers(),canDel=JH.canDeleteUsers(),canMod=JH.canModerate(),canStatus=JH.canManageUserStatus();
    return `${heading("Monitorização","Acompanha a atividade e aplica apenas as ações autorizadas.")}
      <section class="panel-card"><h2>Permissões da tua conta</h2><p>Consultar utilizadores: <b>${canSee?"Sim":"Não"}</b> · Moderar conteúdo: <b>${canMod?"Sim":"Não"}</b> · Eliminar utilizadores: <b>${canDel?"Sim":"Não"}</b></p><div class="notice">Todas as ações administrativas importantes ficam registadas no histórico de auditoria.</div></section>
      ${canSee?`<section class="panel-card"><h2>Utilizadores (${S.users.length})</h2><div class="table-wrap"><table class="admin-table"><thead><tr><th>Nome</th><th>Email</th><th>Perfil</th><th>Estado</th><th>Ações autorizadas</th></tr></thead><tbody>${S.users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${JH.roles[u.role]||u.role}</td><td>${u.status==="suspended"?"Suspenso":u.role==="gestor"&&!u.verified?"Pendente":"Ativo"}</td><td>${u.id===user.id?"Conta atual":u.role==="admin"?"Conta protegida":!JH.canActOn(u)?"Reservado ao administrador":`${canStatus?`<button class="btn-quiet" data-status="${u.id}" data-next="${u.status==="suspended"?"active":"suspended"}">${u.status==="suspended"?"Reativar":"Suspender"}</button>`:""} ${canDel?`<button class="btn-quiet danger-action" data-delete-user="${u.id}">Eliminar</button>`:""}`}</td></tr>`).join("")}</tbody></table></div></section>`:""}
      ${canMod?`<section class="panel-card"><h2>Moderação de conteúdo</h2><p>Remove publicações que violem as regras da comunidade. A remoção fica registada.</p>${contentRows()}</section>`:""}
      <section class="panel-card"><h2>Histórico de atividades</h2>${auditRows()}</section>`;
  }
  function contentRows(){
    const rows=[...S.cases.map(x=>({kind:"Caso clínico",id:x.id,title:x.title,collection:"cases"})),...S.articles.map(x=>({kind:"Artigo",id:x.id,title:x.title,collection:"articles"})),...S.links.map(x=>({kind:"Link",id:x.id,title:x.title,collection:"links"}))];
    return rows.length?`<div class="table-wrap"><table class="admin-table"><thead><tr><th>Tipo</th><th>Publicação</th><th>Ação</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.kind}</td><td>${esc(r.title)}</td><td><button class="btn-quiet danger-action" data-remove-content="${r.id}" data-collection="${r.collection}">Remover</button></td></tr>`).join("")}</tbody></table></div>`:'<div class="empty-state">Não existem publicações para moderar.</div>';
  }
  function auditRows(){
    return S.auditLogs.slice(0,80).map(a=>{const e=JH.auditEntry(a);return `<div class="audit-row"><div><b>${esc(a.action)}</b><small>${esc(e.actor)} · ${date(a.date)}</small><p>${esc(e.details)}</p></div></div>`;}).join("")||'<div class="empty-state">Ainda não existem registos.</div>';
  }
  function adminView(){
    if(!admin())return '<div class="empty-state">Acesso reservado ao administrador principal.</div>';
    const monitors=S.users.filter(u=>u.role==="monitor"),pending=S.users.filter(u=>u.role==="gestor"&&!u.verified);
    return `${heading("Administração","Gerir a equipa de monitorização, entidades gestoras e permissões.")}
      <div class="stats-grid"><div class="stat-card"><strong>${S.users.length}</strong><span>Contas totais</span></div><div class="stat-card"><strong>${monitors.length}</strong><span>Monitores</span></div><div class="stat-card"><strong>${pending.length}</strong><span>Gestores pendentes</span></div></div>
      <section class="panel-card"><h2>Criar membro da equipa de monitorização</h2><p>Define individualmente o que cada membro pode fazer. A permissão de eliminar utilizadores deve ser atribuída apenas a pessoas de confiança.</p>
      <form id="monitorForm" class="panel-form"><div class="form-row"><div><label>Nome</label><input name="name" required></div><div><label>Email</label><input name="email" type="email" required></div></div><label>Instituição / função</label><input name="inst"><label>Palavra-passe inicial (mínimo 10 caracteres)</label><input name="password" type="password" minlength="10" required>
      <label class="inline-check"><input type="checkbox" name="viewUsers" checked> Pode consultar utilizadores</label><label class="inline-check"><input type="checkbox" name="moderateContent" checked> Pode moderar publicações</label><label class="inline-check"><input type="checkbox" name="manageUserStatus"> Pode suspender / reativar utilizadores</label><label class="inline-check"><input type="checkbox" name="deleteUsers"> Pode eliminar utilizadores</label><button class="btn btn-primary">Criar membro de monitorização</button></form></section>
      <section class="panel-card"><h2>Criar entidade gestora</h2><p>Esta opção só está disponível para o administrador. Não existe registo público de entidades gestoras.</p>
      <form id="managerForm" class="panel-form"><div class="form-row"><div><label>Nome da entidade / responsável</label><input name="name" required></div><div><label>Email institucional</label><input name="email" type="email" required></div></div><label>Instituição</label><input name="inst" required><label>Palavra-passe inicial (mínimo 10 caracteres)</label><input name="password" type="password" minlength="10" required><button class="btn btn-primary">Criar entidade gestora</button></form></section>
      <section class="panel-card"><h2>Entidades gestoras pendentes</h2>${pending.map(u=>`<div class="admin-person"><div><b>${esc(u.name)}</b><small>${esc(u.email)} · ${esc(u.inst||"Sem instituição")}</small></div><button class="btn-quiet" data-approve-manager="${u.id}">Aprovar</button></div>`).join("")||'<div class="empty-state">Não há entidades pendentes.</div>'}</section>
      <section class="panel-card"><h2>Permissões da equipa de monitorização</h2>${monitors.map(u=>`<form class="permission-form" data-permissions="${u.id}"><div class="admin-person"><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div><span class="tag-status">${u.status==="suspended"?"Suspenso":"Ativo"}</span></div><label class="inline-check"><input type="checkbox" name="viewUsers" ${u.permissions?.viewUsers?"checked":""}> Consultar utilizadores</label><label class="inline-check"><input type="checkbox" name="moderateContent" ${u.permissions?.moderateContent?"checked":""}> Moderar publicações</label><label class="inline-check"><input type="checkbox" name="manageUserStatus" ${u.permissions?.manageUserStatus?"checked":""}> Suspender / reativar utilizadores</label><label class="inline-check"><input type="checkbox" name="deleteUsers" ${u.permissions?.deleteUsers?"checked":""}> Eliminar utilizadores</label><button class="btn-quiet">Guardar permissões</button></form>`).join("")||'<div class="empty-state">Ainda não criaste membros de monitorização.</div>'}</section>
      <section class="panel-card"><h2>Contas e estados</h2>${S.users.map(u=>`<div class="admin-person"><div><b>${esc(u.name)}</b><small>${esc(u.email)} · ${JH.roles[u.role]}</small></div><div class="item-actions">${u.id!==user.id&&u.role!=="admin"?`<button class="btn-quiet" data-status="${u.id}" data-next="${u.status==="suspended"?"active":"suspended"}">${u.status==="suspended"?"Reativar":"Suspender"}</button>`:"<span class='tag-status'>Administrador atual</span>"}</div></div>`).join("")}</section>
      <section class="panel-card"><h2>Auditoria administrativa</h2>${auditRows()}</section>`;
  }
  const views={overview,cases:casesView,articles:articlesView,links:linksView,news:newsView,profile:profileView,monitor:monitorView,admin:adminView};
  function buildMenu(){
    if(!monitor())return;
    const side=document.querySelector(".sidebar");
    const monitorBtn=document.createElement("button");monitorBtn.className="side-link";monitorBtn.dataset.tab="monitor";monitorBtn.innerHTML="<span>◉</span> Monitorização";side.insertBefore(monitorBtn,side.querySelector(".sidebar-bottom"));
    if(admin()){const adminBtn=document.createElement("button");adminBtn.className="side-link";adminBtn.dataset.tab="admin";adminBtn.innerHTML="<span>⚙</span> Administração";side.insertBefore(adminBtn,side.querySelector(".sidebar-bottom"));}
  }
  function render(){
    document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.tab===activeTab));
    content.innerHTML=(views[activeTab]||overview)();
    bindForms();
  }
  function bindForms(){
    document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.go;render();}));
    document.getElementById("caseForm")?.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);S.cases.unshift({id:uid(),by:user.id,anon:f.has("anon"),date:Date.now(),title:f.get("title").trim(),area:f.get("area"),description:f.get("description").trim(),updates:[],learners:[],comments:[]});JH.save();JH.audit("Publicou caso clínico",f.get("title"),{anon:f.has("anon")});render();});
    document.getElementById("articleForm")?.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget),id=uid(),text=f.get("text").trim();S.articles.unshift({id,by:user.id,anon:f.has("anon"),date:Date.now(),title:f.get("title").trim(),area:f.get("area"),text,comments:[],analysis:JH.analyze(text,id)});JH.save();JH.audit("Publicou artigo",f.get("title"),{anon:f.has("anon")});render();});
    document.getElementById("linkForm")?.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget),url=f.get("url").trim();if(!/^https?:\/\//i.test(url)){alert("Indica um endereço http ou https.");return;}S.links.unshift({id:uid(),by:user.id,anon:f.has("anon"),date:Date.now(),title:f.get("title").trim(),url,note:f.get("note").trim(),likes:[]});JH.save();JH.audit("Partilhou link",f.get("title"),{anon:f.has("anon")});render();});
    document.getElementById("newsForm")?.addEventListener("submit",e=>{e.preventDefault();if(!(user.role==="gestor"&&user.verified&&user.status==="active")){alert("Só entidades gestoras aprovadas podem publicar notícias.");return;}const f=new FormData(e.currentTarget),url=f.get("url").trim();if(url&&!/^https?:\/\//i.test(url)){alert("A ligação deve começar por http:// ou https://.");return;}S.news.unshift({id:uid(),by:user.id,date:Date.now(),title:f.get("title").trim(),description:f.get("description").trim(),source:f.get("source").trim()||"JuzzsHealth",url});JH.save();JH.audit("Publicou notícia",f.get("title"));render();});
    document.getElementById("monitorForm")?.addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{await JH.createStaff({name:f.get("name"),email:f.get("email"),inst:f.get("inst"),password:f.get("password"),viewUsers:f.has("viewUsers"),moderateContent:f.has("moderateContent"),manageUserStatus:f.has("manageUserStatus"),deleteUsers:f.has("deleteUsers")},"monitor");alert("Membro de monitorização criado.");render();}catch(x){alert(x.message);}});
    document.getElementById("managerForm")?.addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{await JH.createStaff({name:f.get("name"),email:f.get("email"),inst:f.get("inst"),password:f.get("password")},"gestor");alert("Entidade gestora criada e ativada.");render();}catch(x){alert(x.message);}});
    document.querySelectorAll("[data-permissions]").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(form);try{JH.updateMonitorPermissions(form.dataset.permissions,{viewUsers:f.has("viewUsers"),moderateContent:f.has("moderateContent"),manageUserStatus:f.has("manageUserStatus"),deleteUsers:f.has("deleteUsers")});alert("Permissões atualizadas.");render();}catch(x){alert(x.message);}}));
    document.querySelectorAll("[data-approve-manager]").forEach(b=>b.addEventListener("click",()=>{try{JH.approveManager(b.dataset.approveManager);render();}catch(x){alert(x.message);}}));
    document.querySelectorAll("[data-status]").forEach(b=>b.addEventListener("click",()=>{const label=b.dataset.next==="suspended"?"suspender":"reativar";if(!confirm(`Confirmas que pretendes ${label} esta conta?`))return;try{JH.setUserStatus(b.dataset.status,b.dataset.next);render();}catch(x){alert(x.message);}}));
    document.querySelectorAll("[data-delete-user]").forEach(b=>b.addEventListener("click",()=>{if(!confirm("ATENÇÃO: eliminar esta conta é uma ação definitiva neste protótipo. Confirmas?"))return;try{JH.deleteUser(b.dataset.deleteUser);render();}catch(x){alert(x.message);}}));
    document.querySelectorAll("[data-remove-content]").forEach(b=>b.addEventListener("click",()=>{if(!JH.canModerate())return;if(!confirm("Remover esta publicação?"))return;const collection=b.dataset.collection,entry=S[collection].find(x=>x.id===b.dataset.removeContent);if(!entry)return;S[collection]=S[collection].filter(x=>x.id!==entry.id);JH.save();JH.audit("Removeu conteúdo",`${collection}: ${entry.title}`);render();}));
    document.querySelectorAll("[data-update]").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();const c=S.cases.find(x=>x.id===form.dataset.update);if(!c||c.by!==user.id)return;c.updates.push({date:Date.now(),text:new FormData(form).get("text").trim()});JH.save();JH.audit("Atualizou caso clínico",c.title,{anon:c.anon});render();}));
    document.querySelectorAll("[data-learn]").forEach(b=>b.addEventListener("click",()=>{const c=S.cases.find(x=>x.id===b.dataset.learn);if(!c)return;toggle(c.learners);JH.save();render();}));
    document.querySelectorAll("[data-like]").forEach(b=>b.addEventListener("click",()=>{const l=S.links.find(x=>x.id===b.dataset.like);if(!l)return;toggle(l.likes);JH.save();render();}));
    document.querySelectorAll("[data-quiz-start]").forEach(b=>b.addEventListener("click",()=>{quiz=JHLevels.start(user.role);render();}));
    document.querySelectorAll("[data-quiz-cancel]").forEach(b=>b.addEventListener("click",()=>{quiz=null;render();}));
    document.querySelectorAll("[data-quiz-pick]").forEach(b=>b.addEventListener("click",()=>{if(!quiz||quiz.result||quiz.picked!==null)return;const k=Number(b.dataset.quizPick);quiz.picked=k;if(k===quiz.items[quiz.i].a)quiz.correct++;render();}));
    document.querySelectorAll("[data-quiz-next]").forEach(b=>b.addEventListener("click",()=>{if(!quiz||quiz.picked===null)return;if(quiz.i>=quiz.items.length-1){try{quiz.result=JH.saveQuiz(quiz.title,Math.round(quiz.correct/quiz.items.length*100));}catch(x){alert(x.message);quiz=null;}}else{quiz.i++;quiz.picked=null;}render();}));
    document.querySelectorAll("[data-comment]").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(form),entry=[...S.cases,...S.articles].find(x=>x.id===form.dataset.comment);if(!entry)return;entry.comments||=[];entry.comments.push({by:user.id,anon:f.has("anon"),date:Date.now(),text:f.get("text").trim()});JH.save();JH.audit("Comentou publicação",entry.title,{anon:f.has("anon")});render();}));
  }
  buildMenu();
  document.querySelectorAll(".side-link").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.tab;render();}));
  render();
});
