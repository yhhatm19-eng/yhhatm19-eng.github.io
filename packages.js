// Packages page. Content and prices live in data/packages.json; the WhatsApp number comes from data/site.json.
const $ = s => document.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const STR = {
  ar: { doc: "حاتم | الباقات والأسعار", switchTo: "EN", switchLabel: "Switch to English", tableLabel: "مقارنة الباقات",
    monthly: "السعر شهريًا بالريال", unit: "ريال شهريًا", sar: "ريال", ask: "حسب المشروع", yes: "نعم", no: "لا", pick: "اختر هذي الباقة", out: "ما تشمل: ",
    rows: { posters: "بوسترات", reels: "ريلز", motion: "موشن جرافيك", shoots: "جلسات تصوير", photos: "صور معالجة", platforms: "منصات ننشر فيها", campaigns: "حملات إعلانية", copy: "كتابة النصوص", plan: "خطة وتقرير شهري", replies: "الرد على الرسائل" },
    msg: (n, p) => `السلام عليكم، مهتم بباقة ${n} (${p} ريال شهريًا).`, msgCustom: "السلام عليكم، أبغى باقة خاصة لمشروعي." },
  en: { doc: "Hatem | Packages and prices", switchTo: "عربي", switchLabel: "التبديل إلى العربية", tableLabel: "Compare packages",
    monthly: "Monthly price in SAR", unit: "SAR a month", sar: "SAR", ask: "By project", yes: "Yes", no: "No", pick: "Choose this package", out: "Not included: ",
    rows: { posters: "Posters", reels: "Reels", motion: "Motion graphics", shoots: "Shoots", photos: "Edited photos", platforms: "Platforms we post on", campaigns: "Ad campaigns", copy: "Copywriting", plan: "Monthly plan and report", replies: "Replying to messages" },
    msg: (n, p) => `Hi, I'm interested in the ${n} package (${p} SAR a month).`, msgCustom: "Hi, I'd like a custom package for my business.",
    text: { skip: "Skip to packages", nWorks: "Work", nServices: "Services", nPackages: "Packages", nAbout: "About", cta: "Start a project",
      title: "Start small, and let the package grow with you", lead: "Pick what suits your business today and upgrade any month. Choose a package name to see what you get.",
      swipe: "Swipe the table to see the other packages.", note: "A shoot is up to 4 hours, in and around Abha. Motion videos run up to 20 seconds. The client pays the ad budget directly to the platform.",
      extras: "Extras and other services", deal: "The agreement", d1: "Monthly, with no long commitment.", d2: "Half up front, the rest when the month's content is delivered.",
      d3: "Two rounds of revisions included for every design or video.", d4: "Nothing goes live without your approval.",
      customT: "Nothing fits?", customP: "Tell me what you need and I'll put together a package for you.", customB: "Ask for a custom package", name: "Hatem", home: "Home" } },
};
// the Arabic text is what packages.html already holds
STR.ar.text = Object.fromEntries([...document.querySelectorAll("[data-i18n]")].map(e => [e.dataset.i18n, e.textContent]));

let lang = "ar", data = null, phone = "";
try { lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("lang") || "ar"; } catch {}
if (!Object.hasOwn(STR, lang)) lang = "ar";
const tr = (o, k) => (lang === "en" && o[k + "_en"]) || o[k] || "";
const num = n => Number(n).toLocaleString("en-US");
const wa = text => phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : "./#contact";

function render() {
  const t = STR[lang], root = document.documentElement;
  root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl"; document.title = t.doc;
  document.querySelectorAll("[data-i18n]").forEach(e => { e.textContent = t.text[e.dataset.i18n]; });
  const b = $("#lang"); b.textContent = t.switchTo; b.lang = lang === "en" ? "ar" : "en"; b.setAttribute("aria-label", t.switchLabel);
  $("#table").setAttribute("aria-label", t.tableLabel);
  if (!data) return;
  const list = data.packages, cell = v => v === true ? `<td>${t.yes}</td>` : v ? `<td>${num(v)}</td>` : `<td class="no">${t.no}</td>`;
  $("#table").innerHTML = `<table><thead><tr><th scope="col">${t.monthly}</th>${list.map(p => `<th scope="col"><a href="#${esc(p.id)}"><span>${esc(tr(p, "name"))}</span><b>${num(p.price)}</b></a></th>`).join("")}</tr></thead>
    <tbody>${Object.entries(t.rows).map(([k, label]) => `<tr><th scope="row">${label}</th>${list.map(p => cell(p.counts[k])).join("")}</tr>`).join("")}</tbody></table>`;
  $("#list").innerHTML = list.map(p => `<section class="pk" id="${esc(p.id)}" aria-labelledby="t-${esc(p.id)}">
    <div><h2 id="t-${esc(p.id)}">${esc(tr(p, "name"))}</h2>
      <p class="price"><b>${num(p.price)}</b> ${t.unit}</p><p class="who">${esc(tr(p, "who"))}</p>
      <a class="btn btn-ink" href="${esc(wa(t.msg(tr(p, "name"), num(p.price))))}" ${phone ? 'target="_blank" rel="noopener"' : ""}>${t.pick}</a></div>
    <ul>${p.items.map(i => `<li><h3>${esc(tr(i, "title"))}</h3><p>${esc(tr(i, "text"))}</p></li>`).join("")}${p.excludes ? `<li class="out">${t.out}${esc(tr(p, "excludes"))}</li>` : ""}</ul></section>`).join("");
  $("#extras").innerHTML = data.extras.map(x => `<li><span>${esc(tr(x, "title"))}</span><b>${x.price ? `${num(x.price)} ${t.sar}` : t.ask}</b></li>`).join("");
  $("#custom").href = wa(t.msgCustom);
}
$("#lang").addEventListener("click", () => { lang = lang === "en" ? "ar" : "en"; try { localStorage.setItem("lang", lang); } catch {} render(); });
$("#year").textContent = new Date().getFullYear();
render();
const load = p => fetch(`${p}?v=${Date.now()}`).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
Promise.all([load("data/packages.json"), load("data/site.json").catch(() => ({}))]).then(([d, s]) => {
  data = d; phone = String(s.contact?.whatsapp || "").replace(/\D/g, ""); render();
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); // the sections exist only now
  if (target) target.scrollIntoView();
}).catch(() => { $("#table").textContent = lang === "en" ? "The packages didn't load. Please refresh the page." : "ما تحمّلت الباقات، حدّث الصفحة."; });
