// Portfolio front end: reads data/site.json and data/works.json and renders the page.
// Two languages: Arabic is the default; English text lives in the same files under keys ending in "_en".
const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Fixed interface text. Arabic copy also sits in index.html, so the page reads fine before JS loads.
const STR = {
  ar: {
    title: "حاتم | ملف الأعمال",
    desc: "أعمال حاتم في تصميم الهويات البصرية والمواقع والمتاجر الإلكترونية وإدارة حسابات التواصل.",
    skip: "تخطَّ إلى الأعمال", nWorks: "الأعمال", nServices: "الخدمات", nProcess: "طريقتي", nAbout: "عنّي",
    cta: "ابدأ مشروعك", seeWorks: "شوف الأعمال", request: "اطلب مشروعك",
    k1: "(01) مختارات", k2: "(02) الخدمات", k3: "(03) طريقة الشغل", k4: "(04) عنّي", k5: "(05) مساعد التصميم", k6: "(06) تواصل", years: "سنوات خبرة",
    bTitle: "اوصف التصميم اللي تبغاه", bLead: "اكتب فكرتك بكلامك، والمساعد الذكي يرتّبها لك طلب واضح ترسله لي مباشرة.",
    bType: "نوع التصميم", bImage: "صورة", bVideo: "فيديو", bGo: "رتّب طلبي", bHint: "مثال: أبغى بوست انستقرام لإطلاق عطر جديد، ستايل فخم وألوان هادية…",
    bWait: "المساعد يرتّب طلبك…", bFail: "ما قدر المساعد يرتّب الطلب الحين، تقدر ترسله لي كذا مباشرة.",
    bFormat: "المقاس", bStyle: "الأسلوب", bColors: "الألوان", bText: "النص المقترح", bQs: "عشان أفهمك أكثر", bSend: "أرسل الطلب", bEdit: "عدّل الوصف",
    bMsg: "السلام عليكم، عندي طلب تصميم", bDone: "تم إرسال طلبك ✓", bDoneSub: "طلبك مكتوب وجاهز في واتساب، تأكد إنك ضغطت «إرسال» هناك، وبرد عليك قريب.", bDoneMail: "طلبك مكتوب وجاهز في الإيميل، تأكد إنك ضغطت «إرسال»، وبرد عليك قريب.", bYour: "ملخص طلبك", bNew: "طلب جديد", bReopen: "افتح واتساب مرة ثانية", bDesc: "الوصف", bKind: "النوع",
    empty: "ما فيه أعمال في هذا القسم حالياً.", servicesTitle: "وش أقدر أسوي لمشروعك",
    processTitle: "من الفكرة للإطلاق، بأربع خطوات واضحة",
    s1: "نفهم", s1t: "جلسة قصيرة نعرف فيها مشروعك وجمهورك ومنافسيك.",
    s2: "نخطط", s2t: "اتجاه بصري ومحتوى واضح، تعتمده قبل ما نبدأ التنفيذ.",
    s3: "نصمم", s3t: "تنفيذ على مراحل، مع جولتين تعديل مشمولة.",
    s4: "نطلق", s4t: "تسليم الملفات كاملة، ومتابعة بعد الإطلاق.",
    c1: "عندك مشروع؟", c2: "خلنا نتكلم.", name: "حاتم", top: "للأعلى ↑", close: "إغلاق ✕", visit: "زيارة المشروع",
    all: "الكل", view: "شوف المشروع", client: "العميل", year: "السنة", sep: "، ", switchTo: "EN", switchLabel: "Switch to English",
    contact: { whatsapp: "واتساب", email: "البريد", linkedin: "لينكدإن", instagram: "انستقرام", x: "إكس", behance: "بيهانس" },
  },
  en: {
    title: "Hatem | Portfolio",
    desc: "Hatem's work in brand identity, websites, online stores and social media management.",
    skip: "Skip to work", nWorks: "Work", nServices: "Services", nProcess: "Process", nAbout: "About",
    cta: "Start a project", seeWorks: "See the work", request: "Request a project",
    k1: "(01) Selected", k2: "(02) Services", k3: "(03) Process", k4: "(04) About", k5: "(05) Design assistant", k6: "(06) Contact", years: "Years of experience",
    bTitle: "Describe the design you want", bLead: "Write your idea in your own words, and the AI assistant turns it into a clear request you can send me.",
    bType: "Design type", bImage: "Image", bVideo: "Video", bGo: "Shape my request", bHint: "e.g. An Instagram post launching a new perfume, premium feel, calm colours…",
    bWait: "The assistant is shaping your request…", bFail: "The assistant couldn't shape it right now — you can send it to me as it is.",
    bFormat: "Format", bStyle: "Style", bColors: "Colours", bText: "Suggested text", bQs: "To understand you better", bSend: "Send request", bEdit: "Edit description",
    bMsg: "Hi, I have a design request", bDone: "Your request has been sent ✓", bDoneSub: "Your request is written and ready in WhatsApp. Make sure you tapped Send there, and I'll get back to you soon.", bDoneMail: "Your request is written and ready in your email. Make sure you hit Send, and I'll get back to you soon.", bYour: "Your request", bNew: "New request", bReopen: "Open WhatsApp again", bDesc: "Description", bKind: "Type",
    empty: "No work in this category yet.", servicesTitle: "What I can do for your business",
    processTitle: "From idea to launch, in four clear steps",
    s1: "Understand", s1t: "A short session to learn your business, your audience and your competitors.",
    s2: "Plan", s2t: "A clear visual and content direction you approve before production starts.",
    s3: "Design", s3t: "Built in stages, with two rounds of revisions included.",
    s4: "Launch", s4t: "Full file handover, plus follow-up after launch.",
    c1: "Got a project?", c2: "Let's talk.", name: "Hatem", top: "Back to top ↑", close: "Close ✕", visit: "Visit project",
    all: "All", view: "View project", client: "Client", year: "Year", sep: ", ", switchTo: "عربي", switchLabel: "التبديل إلى العربية",
    contact: { whatsapp: "WhatsApp", email: "Email", linkedin: "LinkedIn", instagram: "Instagram", x: "X", behance: "Behance" },
  },
};

// Line icons (24px grid, drawn with currentColor) so they follow the text colour.
const ICON = {
  whatsapp: '<path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.3c-.3 2.9 3.1 6.6 6.4 6.6l1-1.6-2.1-1-1 .9c-1-.4-2.3-1.7-2.7-2.7l.9-1-1-2.1z"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.5a2.5 2.5 0 0 1 5 0V17"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8v.1"/>',
  x: '<path d="M4 4l16 16M20 4L4 20"/>',
  behance: '<path d="M3 7h5a2.5 2.5 0 0 1 0 5H3zM3 12h5.5a2.5 2.5 0 0 1 0 5H3zM14 13.5h7a3.5 3.5 0 1 0-1 2.5M15 7.5h4"/>',
};
const icon = k => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

// Order here = order on the page.
const CONTACTS = {
  whatsapp: { href: v => `https://wa.me/${v.replace(/\D/g, "")}`, show: v => "+" + v.replace(/\D/g, "") },
  email: { href: v => `mailto:${v}`, show: v => v },
  // accepts a full profile link or just the username
  linkedin: { href: v => /^https?:/.test(v) ? v : `https://www.linkedin.com/in/${v.replace(/^@/, "")}`, show: v => "in/" + v.replace(/\/+$/, "").split("/").pop() },
  instagram: { href: v => `https://instagram.com/${v.replace(/^@/, "")}`, show: v => "@" + v.replace(/^@/, "") },
  x: { href: v => `https://x.com/${v.replace(/^@/, "")}`, show: v => "@" + v.replace(/^@/, "") },
  behance: { href: v => `https://behance.net/${v}`, show: v => v },
};

// Language: ?lang=en in the link wins, then the visitor's last choice, then Arabic.
let lang = "ar";
try { lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("lang") || "ar"; } catch {}
if (!STR[lang]) lang = "ar";
const T = () => STR[lang];
// Pick the English field when it exists, otherwise fall back to the Arabic one.
const tr = (o, k) => (lang === "en" && o[k + "_en"]) || o[k] || "";

let site = {}, works = [], active = "*";

async function load(path) {
  const r = await fetch(`${path}?v=${Date.now()}`); // skip cache so new works show right after saving
  if (!r.ok) throw new Error(path);
  return r.json();
}

function applyLang() {
  const t = T(), root = document.documentElement;
  root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl";
  document.title = t.title;
  $('meta[name="description"]').content = t.desc;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t[el.dataset.i18n] ?? el.textContent; });
  const b = $("#lang"); b.textContent = t.switchTo; b.lang = lang === "en" ? "ar" : "en"; b.setAttribute("aria-label", t.switchLabel);
  $("#brief-text").placeholder = t.bHint;
  renderSite(); renderFilters(); renderGrid(); renderReel();
  if (lastBrief) showBrief(lastBrief);
}

function renderSite() {
  const t = T();
  document.querySelectorAll("[data-bind]").forEach(el => { el.textContent = tr(site, el.dataset.bind); });
  const services = site.services || [];
  $("#services-list").innerHTML = services
    .map(s => `<li class="reveal"><h3>${esc(tr(s, "title"))}</h3><p>${esc(tr(s, "text"))}</p></li>`).join("");
  // strip: service titles repeated so the loop has no gap
  $("#strip").innerHTML = services.map(s => `<span>${esc(tr(s, "title"))}</span>`).join("").repeat(6);
  const contact = site.contact || {};
  const links = Object.keys(CONTACTS).filter(k => contact[k]).map(k => [k, contact[k]]);
  $("#contact-links").innerHTML = links.map(([k, v]) => {
    const c = CONTACTS[k];
    return `<li><a href="${esc(c.href(v))}" target="_blank" rel="noopener">${icon(k)}<span class="txt"><span class="lbl">${t.contact[k]}</span><span class="val" dir="ltr">${esc(c.show(v))}</span></span><span class="go arrow" aria-hidden="true"></span></a></li>`;
  }).join("");
  const st = $("#stat-years"), n = +site.years || 0, num = st.querySelector("[data-count]");
  st.hidden = !n; num.dataset.count = n;
  if (n && countIO) countIO.observe(st); else num.textContent = n;
  observe();
}

// count the years up from 0 once the number comes into view
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const countIO = "IntersectionObserver" in window && !calm && new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  countIO.unobserve(e.target);
  const el = e.target.querySelector("[data-count]"), end = +el.dataset.count, t0 = performance.now(), dur = 1600;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); // ease-out: fast start, gentle landing
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}), { threshold: 0.6 });

// Filters are keyed on the Arabic category so they stay stable across languages; the label is translated.
function renderFilters() {
  const cats = new Map([["*", T().all]]);
  works.forEach(w => { if (w.category && !cats.has(w.category)) cats.set(w.category, tr(w, "category")); });
  $(".filters").innerHTML = [...cats].map(([k, label]) =>
    `<button type="button" data-cat="${esc(k)}" aria-pressed="${k === active}">${esc(label)}</button>`).join("");
}
$(".filters").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  active = b.dataset.cat; renderFilters(); renderGrid();
});

function renderGrid() {
  const t = T();
  const list = works.filter(w => active === "*" || w.category === active);
  $("#works-empty").hidden = list.length > 0;
  $("#grid").innerHTML = list.map((w, i) => `
    <li class="reveal ${w.featured && i === 0 && active === "*" ? "wide" : ""}">
      <button class="card" type="button" data-id="${esc(w.id)}">
        <div class="cover"><img src="${esc(w.cover)}" alt="${esc(tr(w, "title"))}" loading="lazy"><span class="view">${t.view}</span></div>
        <div class="row">
          <h3><span class="num">${String(i + 1).padStart(2, "0")}</span>${esc(tr(w, "title"))}</h3>
          <p class="meta">${esc([tr(w, "category"), w.year].filter(Boolean).join(" · "))}</p>
        </div>
      </button>
    </li>`).join("");
  observe();
}

// showreel: a 16:9 frame that cycles through the works.
// The progress line's CSS animation drives the timing, so hover pauses it and reduced motion stops autoplay.
let reelI = 0;
function renderReel() {
  const list = works.filter(w => w.cover), n = String(list.length).padStart(2, "0");
  $("#reel").hidden = !list.length; if (!list.length) return;
  $("#reel-slides").innerHTML = list.map((w, i) => `
    <button class="slide" type="button" data-id="${esc(w.id)}">
      <div class="slide-txt">
        <p class="slide-n" dir="ltr">${String(i + 1).padStart(2, "0")} / ${n}</p>
        <h3>${esc(tr(w, "title"))}</h3>
        <p class="slide-meta">${esc([tr(w, "category"), w.year].filter(Boolean).join(" · "))}</p>
        <span class="link-arrow">${T().view} <span class="arrow" aria-hidden="true"></span></span>
      </div>
      <div class="slide-img"><img src="${esc(w.cover)}" alt="" loading="lazy"></div>
    </button>`).join("");
  $("#reel-dots").innerHTML = list.map((w, i) => `<button type="button" aria-label="${i + 1}"><i></i></button>`).join("");
  reelGo(Math.min(reelI, list.length - 1));
}
function reelGo(i) {
  const slides = [...$("#reel-slides").children], dots = [...$("#reel-dots").children];
  reelI = (i + slides.length) % slides.length;
  slides.forEach((s, k) => { s.classList.toggle("on", k === reelI); s.inert = k !== reelI; });
  dots.forEach((d, k) => { d.classList.remove("on"); d.setAttribute("aria-current", k === reelI); });
  void dots[reelI].offsetWidth; // restart the progress animation
  dots[reelI].classList.add("on");
}
$("#reel-slides").addEventListener("click", e => { const s = e.target.closest(".slide"); if (s) openWork(s.dataset.id); });
$("#reel-dots").addEventListener("click", e => { const b = e.target.closest("button"); if (b) reelGo([...b.parentNode.children].indexOf(b)); });
$("#reel-dots").addEventListener("animationend", e => { if (e.animationName === "fill") reelGo(reelI + 1); });
$("#reel").addEventListener("mouseenter", () => $("#reel").classList.add("paused"));
$("#reel").addEventListener("mouseleave", () => $("#reel").classList.remove("paused"));

function openWork(id) {
  const w = works.find(x => x.id === id); if (!w) return;
  const t = T();
  $("#dlg-cat").textContent = tr(w, "category");
  $("#dlg-title").textContent = tr(w, "title");
  $("#dlg-desc").textContent = tr(w, "description");
  $("#dlg-meta").innerHTML = [[t.client, tr(w, "client")], [t.year, w.year]]
    .filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  $("#dlg-media").innerHTML = [w.cover, ...(w.images || [])].filter(Boolean)
    .map(src => `<img src="${esc(src)}" alt="${esc(tr(w, "title"))}" loading="lazy">`).join("");
  const link = $("#dlg-link"); link.hidden = !w.link; if (w.link) link.href = w.link;
  $("#work-dialog").showModal();
}

// fade items in as they enter the screen
const io = "IntersectionObserver" in window && new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { rootMargin: "0px 0px -8% 0px" });
function observe() {
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));
}

$("#lang").addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  try { localStorage.setItem("lang", lang); } catch {}
  applyLang();
});
$("#grid").addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openWork(c.dataset.id); });
$(".dlg-close").addEventListener("click", () => $("#work-dialog").close());
$("#work-dialog").addEventListener("click", e => { if (e.target.id === "work-dialog") e.target.close(); });
// press G to show the 12-column grid (design check)
addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "g" && !e.target.closest("input, textarea")) document.documentElement.classList.toggle("show-grid");
});
// ---- design assistant: the client describes a design, the AI (via our Worker) shapes it into a brief ----
let lastBrief = null; // { type, description, brief|null }
const briefForm = $("#brief-form"), briefOut = $("#brief-out"), briefStatus = $("#brief-status");

briefForm.addEventListener("submit", async e => {
  e.preventDefault();
  const t = T(), btn = briefForm.querySelector("button");
  const type = briefForm.type.value, description = briefForm.description.value.trim();
  btn.disabled = true; briefStatus.textContent = t.bWait;
  let brief = null;
  if (site.assistant_url) {
    try {
      const r = await fetch(site.assistant_url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, description, lang }),
      });
      if (r.ok) brief = (await r.json()).brief;
    } catch {}
  }
  btn.disabled = false; briefStatus.textContent = brief || !site.assistant_url ? "" : t.bFail;
  showBrief(lastBrief = { type, description, brief });
});

function showBrief({ type, description, brief }) {
  const t = T(), b = brief;
  const row = (k, v) => v ? `<div><dt>${t[k]}</dt><dd>${esc(v)}</dd></div>` : "";
  briefOut.innerHTML = (b ? `
    <p class="kicker">${t[type === "video" ? "bVideo" : "bImage"]}</p>
    <h3>${esc(b.title)}</h3>
    <p class="brief-sum">${esc(b.summary)}</p>
    <dl class="brief-specs">${row("bFormat", b.format)}${row("bStyle", b.style)}${row("bColors", (b.colors || []).join("، "))}${row("bText", b.on_design_text)}</dl>
    ${b.questions?.length ? `<p class="brief-qs-title">${t.bQs}</p>
      <ol class="brief-qs">${b.questions.map((q, i) => `<li><label for="bq${i}">${esc(q)}</label><input id="bq${i}" data-q="${esc(q)}"></li>`).join("")}</ol>` : ""}`
    : "") + `
    <div class="brief-actions">
      <button class="btn btn-ink" type="button" id="brief-send">${t.bSend}</button>
      <button class="link-arrow" type="button" id="brief-edit">${t.bEdit}</button>
    </div>`;
  briefOut.hidden = false;
  $("#brief-send").onclick = () => sendBrief(lastBrief);
  $("#brief-edit").onclick = () => { briefOut.hidden = true; lastBrief = null; briefStatus.textContent = ""; $("#brief-text").focus(); };
  briefOut.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Compose the request as plain text and open WhatsApp (or email) with it ready to send.
function sendBrief({ type, description, brief: b }) {
  const t = T(), lines = [t.bMsg, "", `${t.bKind}: ${t[type === "video" ? "bVideo" : "bImage"]}`, `${t.bDesc}: ${description}`];
  if (b) {
    lines.push("", `— ${b.title} —`, b.summary, `${t.bFormat}: ${b.format}`, `${t.bStyle}: ${b.style}`, `${t.bColors}: ${(b.colors || []).join("، ")}`);
    if (b.on_design_text) lines.push(`${t.bText}: ${b.on_design_text}`);
    briefOut.querySelectorAll("[data-q]").forEach(i => { if (i.value.trim()) lines.push("", `${i.dataset.q}`, `← ${i.value.trim()}`); });
  }
  const text = lines.join("\n"), c = site.contact || {};
  let url = "";
  if (c.whatsapp) open(url = `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  else if (c.email) location.href = url = `mailto:${c.email}?subject=${encodeURIComponent(t.bMsg)}&body=${encodeURIComponent(text)}`;
  else return $("#contact").scrollIntoView({ behavior: "smooth" });
  showSent({ type, description, brief: b }, url, !!c.whatsapp);
}

// Confirmation after sending, with a short summary of what the client asked for.
function showSent({ type, description, brief: b }, url, wa) {
  const t = T(), kind = t[type === "video" ? "bVideo" : "bImage"];
  const short = description.length > 140 ? description.slice(0, 140) + "…" : description;
  const sub = wa ? t.bDoneSub : t.bDoneMail;
  briefOut.innerHTML = `
    <div class="brief-done" role="status">
      <h3>${t.bDone}</h3>
      <p class="brief-sum">${esc(sub)}</p>
      <p class="kicker">${t.bYour} · ${kind}</p>
      <p class="brief-recap">${b ? `<strong>${esc(b.title)}</strong> — ${esc(b.summary)}` : esc(short)}</p>
      <div class="brief-actions">
        <button class="btn btn-ink" type="button" id="brief-new">${t.bNew}</button>
        ${wa ? `<a class="link-arrow" href="${esc(url)}" target="_blank" rel="noopener">${t.bReopen}</a>` : ""}
      </div>
    </div>`;
  briefOut.hidden = false; briefForm.hidden = true; lastBrief = null; briefStatus.textContent = "";
  $("#brief-new").onclick = () => { briefForm.reset(); briefForm.hidden = false; briefOut.hidden = true; $("#brief-text").focus(); };
  briefOut.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$("#year").textContent = new Date().getFullYear();

Promise.all([load("data/site.json"), load("data/works.json")]).then(([s, list]) => {
  site = s; works = list;
  applyLang();
}).catch(() => { $("#works-empty").hidden = false; });
