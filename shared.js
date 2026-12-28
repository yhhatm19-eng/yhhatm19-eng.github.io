// Shared by the home page (app.js) and the works page (works.js): text in both languages, work types, cards and the project window.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Fixed interface text. Arabic copy also sits in index.html, so the page reads fine before JS loads.
const STR = {
  ar: {
    title: "حاتم | ملف الأعمال",
    desc: "أعمال حاتم في تصميم الهويات البصرية والمواقع والمتاجر الإلكترونية وإدارة حسابات التواصل.",
    skip: "تخطَّ إلى الأعمال", nWorks: "الأعمال", nServices: "الخدمات", nProcess: "طريقتي", nAbout: "عنّي",
    cta: "ابدأ مشروعك", seeWorks: "شوف الأعمال", request: "اطلب مشروعك", allWorks: "كل الأعمال", works1: "عمل واحد", works2: "عملين", worksN: n => n < 11 ? `${n} أعمال` : `${n} عمل`, likeT: "عجبك الشغل؟", likeP: "قل لي عن مشروعك، ونبدأ على نفس المستوى.", askWa: "راسلني على واتساب", home: "الرئيسية", msgLike: c => `السلام عليكم، شفت أعمالك${c ? ` في ${c}` : ""} وعندي مشروع مشابه.`, nPackages: "الباقات", seePackages: "شوف الباقات", seePrices: "شوف الباقات والأسعار",
    years: "سنوات خبرة",
    bTitle: "اكتب فكرتك بكلامك", bOther: "موقع أو غيره", bSendWa: "أرسلها على واتساب",
    bType: "نوع التصميم", bImage: "صورة", bVideo: "فيديو", bGo: "رتّب طلبي", bHint: "مثال: أبغى بوست انستقرام لإطلاق عطر جديد، ستايل فخم وألوان هادية…",
    bWait: "المساعد يرتّب طلبك…", bFail: "ما قدر المساعد يرتّب الطلب الحين، تقدر ترسله لي كذا مباشرة.",
    bFormat: "المقاس", bStyle: "الأسلوب", bColors: "الألوان", bText: "النص المقترح", bQs: "عشان أفهمك أكثر", bSend: "أرسل الطلب", bEdit: "عدّل الوصف",
    bMsg: "السلام عليكم، عندي طلب تصميم", bDone: "طلبك جاهز في واتساب", bDoneSub: "طلبك مكتوب وجاهز في واتساب، تأكد إنك ضغطت «إرسال» هناك، وبرد عليك قريب.", bDoneMail: "طلبك مكتوب وجاهز في الإيميل، تأكد إنك ضغطت «إرسال»، وبرد عليك قريب.", bYour: "ملخص طلبك", bNew: "طلب جديد", bReopen: "افتح واتساب مرة ثانية", bDesc: "الوصف", bKind: "النوع",
    empty: "ما فيه أعمال في هذا القسم حالياً.", clientsTitle: "شركاء النجاح", servicesTitle: "وش أقدر أسوي لمشروعك",
    processTitle: "من الفكرة للإطلاق، بأربع خطوات واضحة",
    s1: "نفهم", s1t: "جلسة قصيرة نعرف فيها مشروعك وجمهورك ومنافسيك.",
    s2: "نخطط", s2t: "اتجاه بصري ومحتوى واضح، تعتمده قبل ما نبدأ التنفيذ.",
    s3: "نصمم", s3t: "تنفيذ على مراحل، مع جولتين تعديل مشمولة.",
    s4: "نطلق", s4t: "تسليم الملفات كاملة، ومتابعة بعد الإطلاق.",
    c1: "عندك مشروع؟", c2: "خلنا نتكلم.", name: "حاتم", top: "للأعلى", close: "إغلاق", visit: "زيارة المشروع",
    all: "الكل", view: "شوف المشروع", client: "العميل", year: "السنة", sep: "، ", switchTo: "EN", switchLabel: "Switch to English",
    contact: { whatsapp: "واتساب", email: "البريد", linkedin: "لينكدإن", instagram: "انستقرام", x: "إكس", behance: "بيهانس" },
  },
  en: {
    title: "Hatem | Portfolio",
    desc: "Hatem's work in brand identity, websites, online stores and social media management.",
    skip: "Skip to work", nWorks: "Work", nServices: "Services", nProcess: "Process", nAbout: "About",
    cta: "Start a project", seeWorks: "See the work", request: "Request a project", allWorks: "All work", works1: "1 project", works2: "2 projects", worksN: n => `${n} projects`, likeT: "Like what you see?", likeP: "Tell me about your project and we'll start at the same level.", askWa: "Message me on WhatsApp", home: "Home", msgLike: c => `Hi, I saw your work${c ? ` in ${c}` : ""} and I have a similar project.`, nPackages: "Packages", seePackages: "See packages", seePrices: "See packages and prices",
    years: "Years of experience",
    bTitle: "Describe your idea in your own words", bOther: "Website or other", bSendWa: "Send it on WhatsApp",
    bType: "Design type", bImage: "Image", bVideo: "Video", bGo: "Shape my request", bHint: "e.g. An Instagram post launching a new perfume, premium feel, calm colours…",
    bWait: "The assistant is shaping your request…", bFail: "The assistant couldn't shape it right now — you can send it to me as it is.",
    bFormat: "Format", bStyle: "Style", bColors: "Colours", bText: "Suggested text", bQs: "To understand you better", bSend: "Send request", bEdit: "Edit description",
    bMsg: "Hi, I have a design request", bDone: "Your request is ready", bDoneSub: "Your request is written and ready in WhatsApp. Make sure you tapped Send there, and I'll get back to you soon.", bDoneMail: "Your request is written and ready in your email. Make sure you hit Send, and I'll get back to you soon.", bYour: "Your request", bNew: "New request", bReopen: "Open WhatsApp again", bDesc: "Description", bKind: "Type",
    empty: "No work in this category yet.", clientsTitle: "Clients", servicesTitle: "What I can do for your business",
    processTitle: "From idea to launch, in four clear steps",
    s1: "Understand", s1t: "A short session to learn your business, your audience and your competitors.",
    s2: "Plan", s2t: "A clear visual and content direction you approve before production starts.",
    s3: "Design", s3t: "Built in stages, with two rounds of revisions included.",
    s4: "Launch", s4t: "Full file handover, plus follow-up after launch.",
    c1: "Got a project?", c2: "Let's talk.", name: "Hatem", top: "Back to top", close: "Close", visit: "Visit project",
    all: "All", view: "View project", client: "Client", year: "Year", sep: ", ", switchTo: "عربي", switchLabel: "التبديل إلى العربية",
    contact: { whatsapp: "WhatsApp", email: "Email", linkedin: "LinkedIn", instagram: "Instagram", x: "X", behance: "Behance" },
  },
};

// Language: ?lang=en in the link wins, then the visitor's last choice, then Arabic.
let lang = "ar";
try { lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("lang") || "ar"; } catch {}
if (!STR[lang]) lang = "ar";
const T = () => STR[lang];
// Pick the English field when it exists, otherwise fall back to the Arabic one.
const tr = (o, k) => (lang === "en" && o[k + "_en"]) || o[k] || "";

let site = {}, works = [];

async function load(path) {
  const r = await fetch(`${path}?v=${Date.now()}`); // skip cache so new works show right after saving
  if (!r.ok) throw new Error(path);
  return r.json();
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Work types come from the "category" of each work, so a type typed in the admin page shows up by itself.
// Known types get their own icon and a short name for the link; any other type gets the general icon.
const TYPES = {
  "سوشال ميديا": ["social", '<rect x="13" y="4" width="22" height="40" rx="4"/><path d="M21 39h6"/><path d="M24 29.5s-6.5-3.8-6.5-8a3.5 3.5 0 0 1 6.5-1.8 3.5 3.5 0 0 1 6.5 1.800c0 4.2-6.5 8-6.5 8z"/>'],
  "هوية بصرية": ["brand", '<path d="M24 5l8 17-5 14h-6l-5-14z"/><circle cx="24" cy="23" r="2.6"/><path d="M24 5v15.400M17 43h14"/>'],
  "مواقع ومتاجر": ["web", '<rect x="4" y="8" width="40" height="32" rx="3"/><path d="M4 17h40M9.5 12.600h.1M14 12.600h.1M18.5 12.600h.1M11 24h12v10H11zM28 24h9M28 29h9M28 34h5"/>'],
};
const typeIcon = c => `<svg class="type-ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TYPES[c]?.[1] || '<rect x="6" y="6" width="15" height="15"/><rect x="27" y="6" width="15" height="15"/><rect x="6" y="27" width="15" height="15"/><rect x="27" y="27" width="15" height="15"/>'}</svg>`;
const typeUrl = c => `works.html?type=${encodeURIComponent(TYPES[c]?.[0] || c)}`;
function workTypes() { // [{ key, name, list }] in the order the types first appear
  const m = new Map();
  works.forEach(w => { if (w.category) m.has(w.category) ? m.get(w.category).push(w) : m.set(w.category, [w]); });
  return [...m].map(([key, list]) => ({ key, list, name: (lang === "en" && list.find(w => w.category_en)?.category_en) || key }));
}
const typeName = w => workTypes().find(t => t.key === w.category)?.name || "";
const countText = n => n === 1 ? T().works1 : n === 2 ? T().works2 : T().worksN(n);

const card = (w, srcs = [w.cover]) => `
  <button class="card" type="button" data-id="${esc(w.id)}">
    <span class="covers">${srcs.map(s => `<span class="cover"><img src="${esc(s)}" alt="" fetchpriority="low"></span>`).join("")}${w.video ? `<span class="is-video">${T().bVideo}</span>` : ""}</span>
    <span class="cap"><strong>${esc(tr(w, "title"))}</strong><span class="meta">${esc([typeName(w), w.year].filter(Boolean).join(T().sep))}</span></span>
  </button>`;

function fitCovers() {
  // in a row, each picture's width follows its own width/height ratio, so all heights match
  document.querySelectorAll(".flow img").forEach(img => {
    const fit = () => {
      if (!img.naturalWidth) return;
      img.parentNode.style.setProperty("--r", (img.naturalWidth / img.naturalHeight).toFixed(3));
      const c = img.closest(".card"), all = [...c.querySelectorAll(".cover")];
      c.style.setProperty("--sum", all.reduce((s, x) => s + (+x.style.getPropertyValue("--r") || .8), 0).toFixed(3));
    };
    img.complete ? fit() : img.addEventListener("load", fit, { once: true });
  });
}

function openWork(id) {
  const w = works.find(x => x.id === id); if (!w) return;
  const t = T();
  $("#dlg-cat").textContent = typeName(w);
  $("#dlg-title").textContent = tr(w, "title");
  $("#dlg-desc").textContent = tr(w, "description");
  $("#dlg-meta").innerHTML = [[t.client, tr(w, "client")], [t.year, w.year]]
    .filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  // with a video, the cover is only its still picture; the click that opened the dialog lets it start with sound
  $("#dlg-media").innerHTML = (w.video ? `<video src="${esc(w.video)}" poster="${esc(w.cover)}" controls playsinline preload="metadata" aria-label="${esc(tr(w, "title"))}"></video>` : "") +
    [w.video ? "" : w.cover, ...(w.images || [])].filter(Boolean)
    .map(src => `<img src="${esc(src)}" alt="${esc(tr(w, "title"))}" loading="lazy">`).join("");
  const link = $("#dlg-link"); link.hidden = !w.link; if (w.link) link.href = w.link;
  $("#work-dialog").showModal();
  if (!calm) $("#dlg-media video")?.play().catch(() => {});
}

// covers are uncovered along the angle of the logo's stripes as they enter the screen
// The card is watched, not the cover: the cover starts fully clipped, and some browsers treat clipped things as off screen.
const wait = ms => new Promise(r => setTimeout(r, ms));
const io = "IntersectionObserver" in window && !calm && new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  e.target.querySelectorAll(".cover").forEach(c => // give the picture a moment to be ready, but never hide a work because of it
    Promise.race([c.querySelector("img").decode().catch(() => {}), wait(700)]).then(() => c.classList.add("in")));
}), { rootMargin: "0px 0px -10% 0px" });
function observe() {
  document.querySelectorAll(".card, .type").forEach(el => io ? io.observe(el) : el.querySelectorAll(".cover").forEach(c => c.classList.add("in")));
}

$("#work-dialog").addEventListener("close", () => { $("#dlg-media").innerHTML = ""; }); // stops the video and its sound
$(".dlg-close").addEventListener("click", () => $("#work-dialog").close());
$("#work-dialog").addEventListener("click", e => { if (e.target.id === "work-dialog") e.target.close(); });
