// Página pública da JuzzsHealth
const NEWS_KEY = "jh_v2";
// Feed RSS da OMS convertido para JSON por um serviço externo. Em produção, mover esta
// integração para o backend Node.js para controlar disponibilidade, cache e segurança.
const NEWS_FEED_URL = "https://www.who.int/rss-feeds/news-english.xml";
let externalNews = [

  {title:"Ministério da Saúde de Angola",description:"Consulte informação oficial, comunicados e orientações do sistema nacional de saúde.",source:"MINSA",url:"https://www.minsa.gov.ao/",date:"Fonte nacional",type:"external"},
  {title:"Organização Mundial da Saúde",description:"Aceda a notícias, alertas, relatórios e atualizações oficiais sobre saúde pública.",source:"OMS / WHO",url:"https://www.who.int/news",date:"Fonte oficial",type:"external"},
  {title:"Direção-Geral da Saúde",description:"Consulte informação institucional, recomendações e comunicados de saúde pública.",source:"DGS",url:"https://www.dgs.pt/",date:"Fonte institucional",type:"external"},
  {title:"Africa CDC",description:"Acompanhe atualizações sobre saúde pública, vigilância e iniciativas no continente africano.",source:"Africa CDC",url:"https://africacdc.org/news/",date:"Fonte regional",type:"external"}
];

function readNewsState(){
  try { return JSON.parse(localStorage.getItem(NEWS_KEY)) || {}; } catch { return {}; }
}
function safeUrl(value){
  try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.href : "#"; } catch { return "#"; }
}
function safeText(value=""){
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderPublicNews(filter="all"){
  const state = readNewsState();
  const community = (state.news || []).map(n => ({...n,type:"community"}));
  const external = externalNews;
  let list = [...community, ...external];
  if(filter !== "all") list = list.filter(n => n.type === filter);
  const grid = document.getElementById("newsGrid");
  if(!grid) return;
  grid.innerHTML = list.map(n => `
    <article class="news-card">
      <span class="news-category">${n.type === "community" ? "JuzzsHealth" : "Fonte externa"}</span>
      <h3>${safeText(n.title)}</h3>
      <p>${safeText(n.description || n.summary || "")}</p>
      <div class="news-meta">${safeText(n.source || "JuzzsHealth")} · ${safeText(n.date || "")}</div>
      <a class="news-action" href="${safeText(safeUrl(n.url))}" target="_blank" rel="noopener noreferrer">Ler publicação →</a>
    </article>`).join("") || '<div class="empty-state">Ainda não existem notícias nesta categoria.</div>';
}
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  document.querySelectorAll(".news-tab").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".news-tab").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    renderPublicNews(button.dataset.filter);
  }));
  renderPublicNews();
  loadExternalNews();
});

async function loadExternalNews(){
  // O serviço RSS-to-JSON pode impor limites de utilização. Se falhar, mantemos
  // as ligações institucionais de reserva que já aparecem na página.
  try {
    const endpoint = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(NEWS_FEED_URL);
    const response = await fetch(endpoint);
    if(!response.ok) throw new Error("Serviço de notícias indisponível.");
    const payload = await response.json();
    if(payload.status !== "ok" || !Array.isArray(payload.items) || !payload.items.length) {
      throw new Error("O feed não devolveu notícias.");
    }
    externalNews = payload.items.slice(0,6).map(item => ({
      title: item.title || "Notícia de saúde",
      description: String(item.description || item.content || "Consulte a publicação original.")
        .replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").slice(0,220),
      source: "Organização Mundial da Saúde",
      url: item.link || "https://www.who.int/news",
      date: item.pubDate ? new Date(item.pubDate).toLocaleDateString("pt-PT") : "Publicação recente",
      type: "external"
    }));
    const selected = document.querySelector(".news-tab.active")?.dataset.filter || "all";
    renderPublicNews(selected);
  } catch(error) {
    console.info("A utilizar as fontes institucionais de reserva:", error.message);
  }
}
