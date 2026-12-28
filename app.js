// Home page. Needs shared.js. Reads data/site.json and data/works.json and renders the page.
// Two languages: Arabic is the default; English text lives in the same files under keys ending in "_en".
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
  renderClients();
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

// Client logos. Each gets about the same visual weight: a wide logo is wider and lower, a square one narrower and taller.
// They rise slowly in an endless column: the column is written twice, and it moves by exactly one copy, then starts again.
let beltKey;
function renderClients() {
  const list = (site.clients || []).filter(c => c.logo), belt = $("#clients-list");
  $("#clients").hidden = !list.length;
  belt.classList.remove("moving");
  belt.innerHTML = `<ul>${list.map(c => `<li><img src="${esc(c.logo)}" alt="${esc(tr(c, "name"))}"></li>`).join("")}</ul>`;
  const key = beltKey = {};
  Promise.all([...belt.querySelectorAll("img")].map(img => img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; }))).then(() => {
    if (key !== beltKey || !list.length) return; // the language changed meanwhile
    belt.querySelectorAll("img").forEach(img => img.naturalWidth && img.style.setProperty("--k", Math.sqrt(img.naturalWidth / img.naturalHeight).toFixed(3)));
    if (calm) return; // no movement: the glass grows to show them all
    belt.classList.add("moving");
    const ul = belt.firstElementChild, times = Math.max(1, Math.ceil(600 / ul.offsetHeight)); // few logos: repeat them so the glass is never empty
    const items = ul.innerHTML, extra = items.replace(/alt="[^"]*"/g, 'alt=""').replace(/<li>/g, '<li aria-hidden="true">');
    ul.innerHTML = items + extra.repeat(times - 1);
    const copy = document.createElement("ul"); copy.setAttribute("aria-hidden", "true"); copy.innerHTML = extra.repeat(times); belt.append(copy);
    belt.style.animationDuration = `${Math.round(ul.offsetHeight / 28)}s`; // 28 pixels a second, whatever the number of logos
  });
}
if ("IntersectionObserver" in window) new IntersectionObserver(es => $("#clients").classList.toggle("on", es[es.length - 1].isIntersecting)).observe($("#clients"));
else $("#clients").classList.add("on");

// count the years up from 0 once the number comes into view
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

// Works on the home page: one picture door per work type, each opening its own page (works.html).
function renderWorks() {
  const t = T();
  $("#works-empty").hidden = works.length > 0; $("#works-all").hidden = !works.length;
  $("#works-body").innerHTML = `<ul class="types">${workTypes().map(({ key, name, list }) => `<li><a class="type" href="${esc(typeUrl(key))}">
    <span class="cover"><img src="${esc((list.find(w => w.featured) || list[0]).cover)}" alt=""></span>
    <span class="type-bar">${typeIcon(key)}<span class="type-t"><strong>${esc(name)}</strong><span>${countText(list.length)}</span></span></span></a></li>`).join("")}</ul>`;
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

$("#lang").addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  try { localStorage.setItem("lang", lang); } catch {}
  applyLang();
});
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
