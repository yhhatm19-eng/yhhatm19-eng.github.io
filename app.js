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
    cta: "ابدأ مشروعك", seeWorks: "شوف الأعمال", request: "اطلب مشروعك", nPackages: "الباقات", seePackages: "شوف الباقات", seePrices: "شوف الباقات والأسعار",
    years: "سنوات خبرة",
    bTitle: "اكتب فكرتك بكلامك", bOther: "موقع أو غيره", bSendWa: "أرسلها على واتساب",
    bType: "نوع التصميم", bImage: "صورة", bVideo: "فيديو", bGo: "رتّب طلبي", bHint: "مثال: أبغى بوست انستقرام لإطلاق عطر جديد، ستايل فخم وألوان هادية…",
    bWait: "المساعد يرتّب طلبك…", bFail: "ما قدر المساعد يرتّب الطلب الحين، تقدر ترسله لي كذا مباشرة.",
    bFormat: "المقاس", bStyle: "الأسلوب", bColors: "الألوان", bText: "النص المقترح", bQs: "عشان أفهمك أكثر", bSend: "أرسل الطلب", bEdit: "عدّل الوصف",
    bMsg: "السلام عليكم، عندي طلب تصميم", bDone: "طلبك جاهز في واتساب", bDoneSub: "طلبك مكتوب وجاهز في واتساب، تأكد إنك ضغطت «إرسال» هناك، وبرد عليك قريب.", bDoneMail: "طلبك مكتوب وجاهز في الإيميل، تأكد إنك ضغطت «إرسال»، وبرد عليك قريب.", bYour: "ملخص طلبك", bNew: "طلب جديد", bReopen: "افتح واتساب مرة ثانية", bDesc: "الوصف", bKind: "النوع",
    empty: "ما فيه أعمال في هذا القسم حالياً.", servicesTitle: "وش أقدر أسوي لمشروعك",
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
    cta: "Start a project", seeWorks: "See the work", request: "Request a project", nPackages: "Packages", seePackages: "See packages", seePrices: "See packages and prices",
    years: "Years of experience",
    bTitle: "Describe your idea in your own words", bOther: "Website or other", bSendWa: "Send it on WhatsApp",
    bType: "Design type", bImage: "Image", bVideo: "Video", bGo: "Shape my request", bHint: "e.g. An Instagram post launching a new perfume, premium feel, calm colours…",
    bWait: "The assistant is shaping your request…", bFail: "The assistant couldn't shape it right now — you can send it to me as it is.",
    bFormat: "Format", bStyle: "Style", bColors: "Colours", bText: "Suggested text", bQs: "To understand you better", bSend: "Send request", bEdit: "Edit description",
    bMsg: "Hi, I have a design request", bDone: "Your request is ready", bDoneSub: "Your request is written and ready in WhatsApp. Make sure you tapped Send there, and I'll get back to you soon.", bDoneMail: "Your request is written and ready in your email. Make sure you hit Send, and I'll get back to you soon.", bYour: "Your request", bNew: "New request", bReopen: "Open WhatsApp again", bDesc: "Description", bKind: "Type",
    empty: "No work in this category yet.", servicesTitle: "What I can do for your business",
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

let site = {}, works = [];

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
  $("#brief-go").textContent = site.assistant_url ? t.bGo : t.bSendWa;
  renderSite(); renderWorks(); renderHeroCap(); layoutHero();
  if (lastBrief) showBrief(lastBrief);
}

function renderSite() {
  const t = T();
  document.querySelectorAll("[data-bind]").forEach(el => { el.textContent = tr(site, el.dataset.bind); });
  const services = site.services || [];
  $("#services-list").innerHTML = services
    .map(s => `<li><h3>${esc(tr(s, "title"))}</h3><p>${esc(tr(s, "text"))}</p></li>`).join("");
  const contact = site.contact || {};
  const links = Object.keys(CONTACTS).filter(k => contact[k]).map(k => [k, contact[k]]);
  $("#contact-links").innerHTML = links.map(([k, v]) => {
    const c = CONTACTS[k];
    return `<li><a href="${esc(c.href(v))}" target="_blank" rel="noopener">${icon(k)}<span class="txt"><span class="lbl">${t.contact[k]}</span><span class="val" dir="ltr">${esc(c.show(v))}</span></span></a></li>`;
  }).join("");
  const st = $("#stat-years"), n = +site.years || 0, num = st.querySelector("[data-count]");
  st.hidden = !n; num.dataset.count = n;
  if (n && countIO) countIO.observe(st); else num.textContent = n;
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

// Works: a "series" (several works for one client, set in site.json) gets its own band;
// everything else flows in rows whose heights match, so covers keep their real shape and no gaps appear.
const card = (w, srcs = [w.cover]) => `
  <button class="card" type="button" data-id="${esc(w.id)}">
    <span class="covers">${srcs.map(s => `<span class="cover"><img src="${esc(s)}" alt="" fetchpriority="low"></span>`).join("")}${w.video ? `<span class="is-video">${T().bVideo}</span>` : ""}</span>
    <span class="cap"><strong>${esc(tr(w, "title"))}</strong><span class="meta">${esc([tr(w, "category"), w.year].filter(Boolean).join(T().sep))}</span></span>
  </button>`;

function renderWorks() {
  const taken = new Set();
  const bands = (site.series || []).map(s => {
    const list = works.filter(w => w.id === s.key || w.id.startsWith(s.key + "-"));
    if (list.length < 3) return "";
    list.forEach(w => taken.add(w.id));
    const [a, b, c, ...rest] = list; // two side by side, then one wide with a second picture
    return `<section class="series" style="--band:${esc(s.color || "")}" aria-label="${esc(tr(s, "title"))}">
      <div class="series-in">
        <div class="series-head"><h3>${esc(tr(s, "title"))}</h3><p>${esc(tr(s, "text"))}</p></div>
        <div class="flow">${card(a)}${card(b)}</div>
        <div class="flow">${card(c, [c.cover, ...(c.images || []).slice(0, 1)])}</div>
        ${rest.length ? `<div class="flow">${rest.map(w => card(w)).join("")}</div>` : ""}
      </div></section>`;
  }).join("");
  const others = works.filter(w => !taken.has(w.id));
  let rows = "";
  for (let i = 0; i < others.length;) { // pairs; an odd last one joins the row before it, so it never stands alone and huge
    const n = others.length - i === 3 ? 3 : 2;
    rows += `<div class="flow">${others.slice(i, i += n).map(w => card(w)).join("")}</div>`;
  }
  $("#works-empty").hidden = works.length > 0;
  $("#works-body").innerHTML = `${bands}<div class="flows">${rows}</div>`;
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
  observe();
}

// ---- hero: the logo is a window onto one work, and scrolling opens it to the full screen ----
const MARK = { w: 888, h: 726, x: 174, y: 168, r: 78 }; // x, y, r: widest solid spot in the logo; the zoom goes through it
// the logo's bars as plain corner points: cheap for the browser to redraw at any size
const BARS = [[[684,691],[859,500],[859,288],[569,593],[568,600],[668,699]],[[410,685],[860,203],[860,138],[855,136],[833,156],[405,621],[392,641],[392,687],[396,697]],[[70,677],[283,446],[284,437],[265,420],[250,418],[38,649],[37,657],[58,678]],[[340,626],[844,80],[848,68],[826,47],[818,47],[797,68],[330,574],[330,627]],[[262,581],[658,156],[644,136],[635,132],[624,140],[232,563],[228,575],[246,591]],[[42,580],[494,86],[494,26],[426,89],[33,515],[26,526],[26,586]],[[34,431],[314,129],[214,22],[202,27],[26,219],[26,427]],[[330,397],[554,154],[554,99],[546,98],[522,122],[288,377],[283,389],[308,413]]];
const hero = $("#hero"), win = $("#window"), heroImg = $("#hero-img"), heroText = $("#hero-text"), heroCap = $("#hero-cap");
const film = $("#hero-video"), filmBar = $("#hero-play");
let movie = null, aim = [.5, .5]; // aim: the point of the picture that sits inside the closed logo
let H = null;
function layoutHero() {
  const W = win.clientWidth, V = win.clientHeight, narrow = W < 900, rtl = document.documentElement.dir === "rtl";
  const w = narrow ? Math.min(W * .84, V * .42) : Math.min(W * .47, V * .84);
  const s0 = w / MARK.w, h = MARK.h * s0;
  const cx = narrow ? W / 2 : rtl ? W * .275 : W * .725, cy = narrow ? 84 + h / 2 : V * .53;
  H = { W, V, s0, cx, cy, s1: Math.hypot(W, V) / 2 / MARK.r, x0: cx - w / 2, y0: cy - h / 2, len: hero.offsetHeight - V, end: hero.offsetHeight - 60 };
  drawHero();
}
const clamp = v => Math.min(1, Math.max(0, v));
const soft = v => (1 - Math.cos(Math.PI * clamp(v))) / 2; // starts and stops gently, no sudden change of speed
let pos = 0; // progress shown on screen (0..1); it glides toward the real scroll position
function drawHero() {
  if (!H) return;
  const p = pos, z = p / .84, e = soft(z);
  const s = H.s0 * Math.pow(H.s1 / H.s0, e); // equal zoom ratio per step, so the speed looks constant
  const fx0 = H.x0 + MARK.x * H.s0, fy0 = H.y0 + MARK.y * H.s0, k = soft(e / .85);
  const ox = fx0 + (H.W / 2 - fx0) * k - MARK.x * s, oy = fy0 + (H.V / 2 - fy0) * k - MARK.y * s;
  win.style.clipPath = z >= 1 ? "none"
    : `path("${BARS.map(b => "M" + b.map(([x, y]) => (ox + x * s).toFixed(1) + " " + (oy + y * s).toFixed(1)).join("L") + "Z").join("")}")`;
  const q = 1 - soft(e / .8);
  heroImg.style.transform = `translate3d(${(H.cx - H.W * aim[0]) * q}px, ${(H.cy - H.V * aim[1]) * q}px, 0) scale(${1 + .06 * (1 - e)})`;
  film.style.transform = heroImg.style.transform; opened = z >= .97;
  const t = 1 - soft(p / .3);
  heroText.style.opacity = t; heroText.style.transform = `translate3d(0, ${(1 - t) * -48}px, 0)`;
  heroText.style.visibility = t > .01 ? "" : "hidden";
  const c = soft((p - .8) / .2);
  for (const el of [heroCap, filmBar]) { el.style.opacity = c; el.style.visibility = c > .01 ? "visible" : "hidden"; }
  document.documentElement.classList.toggle("over-image", !movie && !calm && z > .8 && scrollY < H.end);
}
function renderHeroCap() {
  const h = site.hero || {}, v = h.mode === "video" && h.video;
  const w = !v && works.find(x => x.id === h.work);
  pickFilm(v);
  const src = v ? v[film.dataset.cut + "_poster"] : h.image || works[0]?.cover;
  if (src && heroImg.getAttribute("src") !== src) { heroImg.src = src; heroImg.decode().catch(() => {}).then(() => win.classList.add("ready")); }
  heroImg.style.objectPosition = `${v ? 50 : { right: 100, left: 0 }[h.focus] ?? 50}% 50%`; // which side to keep when the screen is narrow
  heroCap.hidden = !w; if (!w) return;
  $("#hero-cap-t").textContent = tr(w, "title"); heroCap.onclick = () => openWork(w.id);
}

/* Film in the logo. Two cuts: wide, and a tall one for phones (picture above, words below).
   While the logo is closed only its dark, colourful part repeats, so the logo always stands out from the page.
   Once the logo is fully open the film simply plays on to the end and starts again. */
let opened = false, paused = calm, seen = true;
function pickFilm(v) {
  movie = v || null; film.hidden = filmBar.hidden = !v; aim = [.5, .5];
  if (!v) { film.pause(); film.removeAttribute("src"); film.classList.remove("on"); return; }
  const cut = innerWidth / innerHeight < .8 ? "tall" : "wide";
  aim = cut === "tall" ? [.5, .33] : [.25, .45];
  if (film.dataset.cut !== cut || !film.getAttribute("src")) {
    film.dataset.cut = cut; film.classList.remove("on"); film.src = v[cut];
    film.onloadedmetadata = () => { film.currentTime = v.loop[0] + 1.5; }; // same frame as the still picture
    film.onplaying = () => film.classList.add("on");
  }
  runFilm(); filmLabels();
}
function runFilm() { if (movie && !paused && seen && !document.hidden) film.play().catch(() => {}); else film.pause(); } // a refused autoplay leaves the still picture
function filmLabels() {
  const en = lang === "en";
  $("#v-play").textContent = paused ? (en ? "Play" : "شغّل") : (en ? "Pause" : "أوقف");
  $("#v-sound").textContent = film.muted ? (en ? "Sound on" : "شغّل الصوت") : (en ? "Mute" : "اكتم الصوت");
}
$("#v-play").onclick = () => { paused = !paused; runFilm(); filmLabels(); };
$("#v-sound").onclick = () => { film.muted = !film.muted; if (paused) paused = false; runFilm(); filmLabels(); };
(function keepLoop() {
  if (movie && !opened && !film.paused && !film.seeking) {
    const [a, b] = movie.loop, t = film.currentTime;
    if (t >= b || t < a - .1) film.currentTime = a;
    if (!film.muted) { film.muted = true; filmLabels(); } // the sound belongs to the open film
  }
  requestAnimationFrame(keepLoop);
})();
if ("IntersectionObserver" in window) new IntersectionObserver(es => { // off screen: stop, and go quiet
  seen = es[es.length - 1].isIntersecting; if (!seen) film.muted = true;
  runFilm(); filmLabels();
}).observe(win);
document.addEventListener("visibilitychange", runFilm);
// A mouse wheel moves the page in jumps; the picture follows them smoothly instead of jumping along.
let running = false, last = 0;
function glide(now) {
  const goal = calm ? 0 : clamp(scrollY / H.len), dt = Math.min(50, now - last); last = now;
  pos += (goal - pos) * (1 - Math.exp(-dt / 110));
  if (Math.abs(goal - pos) < .0004) { pos = goal; running = false; } else requestAnimationFrame(glide);
  drawHero();
}
addEventListener("scroll", () => { if (!running && H) { running = true; last = performance.now(); requestAnimationFrame(glide); } }, { passive: true });
addEventListener("resize", () => { renderHeroCap(); layoutHero(); }); // a turned phone may need the other cut

function openWork(id) {
  const w = works.find(x => x.id === id); if (!w) return;
  const t = T();
  $("#dlg-cat").textContent = tr(w, "category");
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
  document.querySelectorAll(".card").forEach(el => io ? io.observe(el) : el.querySelectorAll(".cover").forEach(c => c.classList.add("in")));
}

$("#lang").addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  try { localStorage.setItem("lang", lang); } catch {}
  applyLang();
});
$("#works-body").addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openWork(c.dataset.id); });
$("#work-dialog").addEventListener("close", () => { $("#dlg-media").innerHTML = ""; }); // stops the video and its sound
$(".dlg-close").addEventListener("click", () => $("#work-dialog").close());
$("#work-dialog").addEventListener("click", e => { if (e.target.id === "work-dialog") e.target.close(); });
// ---- design assistant: the client describes a design, the AI (via our Worker) shapes it into a brief ----
const KIND = { image: "bImage", video: "bVideo", other: "bOther" };
let lastBrief = null; // { type, description, brief|null }
const briefForm = $("#brief-form"), briefOut = $("#brief-out"), briefStatus = $("#brief-status");

briefForm.addEventListener("submit", async e => {
  e.preventDefault();
  const t = T(), btn = briefForm.querySelector("button");
  const type = briefForm.type.value, description = briefForm.description.value.trim();
  if (!site.assistant_url) return sendBrief({ type, description, brief: null }); // no assistant connected: straight to WhatsApp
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
    <p class="kicker">${t[KIND[type]]}</p>
    <h3>${esc(b.title)}</h3>
    <p class="brief-sum">${esc(b.summary)}</p>
    <dl class="brief-specs">${row("bFormat", b.format)}${row("bStyle", b.style)}${row("bColors", (b.colors || []).join("، "))}${row("bText", b.on_design_text)}</dl>
    ${b.questions?.length ? `<p class="brief-qs-title">${t.bQs}</p>
      <ol class="brief-qs">${b.questions.map((q, i) => `<li><label for="bq${i}">${esc(q)}</label><input id="bq${i}" data-q="${esc(q)}"></li>`).join("")}</ol>` : ""}`
    : "") + `
    <div class="brief-actions">
      <button class="btn btn-paper" type="button" id="brief-send">${t.bSend}</button>
      <button class="link" type="button" id="brief-edit">${t.bEdit}</button>
    </div>`;
  briefOut.hidden = false;
  $("#brief-send").onclick = () => sendBrief(lastBrief);
  $("#brief-edit").onclick = () => { briefOut.hidden = true; lastBrief = null; briefStatus.textContent = ""; $("#brief-text").focus(); };
  briefOut.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Compose the request as plain text and open WhatsApp (or email) with it ready to send.
function sendBrief({ type, description, brief: b }) {
  const t = T(), lines = [t.bMsg, "", `${t.bKind}: ${t[KIND[type]]}`, `${t.bDesc}: ${description}`];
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
  const t = T(), kind = t[KIND[type]];
  const short = description.length > 140 ? description.slice(0, 140) + "…" : description;
  const sub = wa ? t.bDoneSub : t.bDoneMail;
  briefOut.innerHTML = `
    <div class="brief-done" role="status">
      <h3>${t.bDone}</h3>
      <p class="brief-sum">${esc(sub)}</p>
      <p class="kicker">${t.bYour} · ${kind}</p>
      <p class="brief-recap">${b ? `<strong>${esc(b.title)}</strong> — ${esc(b.summary)}` : esc(short)}</p>
      <div class="brief-actions">
        <button class="btn btn-paper" type="button" id="brief-new">${t.bNew}</button>
        ${wa ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener">${t.bReopen}</a>` : ""}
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
layoutHero();
