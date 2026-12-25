// Works page: every work of one type (?type=social), or all of them. Needs shared.js.
const wanted = new URLSearchParams(location.search).get("type") || "";

// Works sit in rows of equal height, so covers keep their real shape and no gaps appear.
// On the "all" view a "series" (several works for one client, set in site.json) gets its own band.
function allRows() {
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
  return `${bands}<div class="flows">${rows}</div>`;
}
function typeRows(list) {
  let rows = "";
  for (let i = 0; i < list.length;) { // pairs; an odd last one joins the row before it
    const n = list.length - i === 3 ? 3 : 2;
    rows += `<div class="flow${list.length === 1 ? " one" : ""}">${list.slice(i, i += n).map(w => card(w)).join("")}</div>`;
  }
  return `<div class="flows">${rows}</div>`;
}

function render() {
  const t = T(), root = document.documentElement, types = workTypes();
  const now = types.find(x => x.key === wanted || TYPES[x.key]?.[0] === wanted);
  root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl";
  document.title = `${t.name} | ${now ? now.name : t.allWorks}`;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t[el.dataset.i18n] ?? el.textContent; });
  const b = $("#lang"); b.textContent = t.switchTo; b.lang = lang === "en" ? "ar" : "en"; b.setAttribute("aria-label", t.switchLabel);
  $("#title").textContent = now ? now.name : t.allWorks;
  $("#count").textContent = works.length ? countText(now ? now.list.length : works.length) : "";
  $("#tabs").innerHTML = types.map(x => `<a href="${esc(typeUrl(x.key))}" ${x === now ? 'aria-current="page"' : ""}>${typeIcon(x.key)}<span>${esc(x.name)}</span></a>`).join("")
    + `<a href="works.html" ${now ? "" : 'aria-current="page"'}>${typeIcon("")}<span>${t.allWorks}</span></a>`;
  $("#works-empty").hidden = works.length > 0;
  $("#works-body").innerHTML = now ? typeRows(now.list) : allRows();
  const phone = String(site.contact?.whatsapp || "").replace(/\D/g, "");
  $("#ask").href = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(t.msgLike(now?.name))}` : "./#contact";
  fitCovers(); observe();
}

$("#works-body").addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openWork(c.dataset.id); });
$("#lang").addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  try { localStorage.setItem("lang", lang); } catch {}
  render();
});
$("#year").textContent = new Date().getFullYear();
Promise.all([load("data/site.json"), load("data/works.json")]).then(([s, list]) => { site = s; works = list; render(); })
  .catch(() => { $("#works-empty").hidden = false; });
