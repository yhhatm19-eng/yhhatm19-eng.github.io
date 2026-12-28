// Admin dashboard. Saves straight to the site's GitHub repository through the GitHub Contents API.
// data/works.json and data/site.json hold the content; images go to assets/works/<work-id>/.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CFG_KEY = "hatem-admin";
const MAX_SIDE = 1800;     // longest image side after resizing
const JPEG_Q = 0.85;

let cfg = JSON.parse(localStorage.getItem(CFG_KEY) || "null");
let works = [], worksSha = null, site = {}, siteSha = null;

/* ---------- GitHub API ---------- */
async function gh(path, opts = {}) {
  const r = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${cfg.token}`, Accept: "application/vnd.github+json", ...(opts.headers || {}) },
  });
  if (r.status === 404 && opts.allow404) return null;
  if (!r.ok) {
    if (r.status === 403 || r.status === 429) {
      // 403 means either a missing permission or GitHub's rate limit; GitHub's own message tells which
      const gm = (await r.json().catch(() => ({}))).message || "";
      if (r.status === 429 || /rate limit/i.test(gm)) throw new Error("GitHub وقّف الطلبات مؤقتاً بسبب كثرتها. انتظر دقائق وحاول مرة ثانية.");
      throw new Error(`المفتاح ما عنده صلاحية الكتابة على المستودع. سوّ مفتاح جديد بصلاحية Contents: Read and write لمستودع ${cfg.repo}، وبعدها: خروج ← ربط هذا الجهاز من جديد. (GitHub: ${gm || 403})`);
    }
    const msg = { 401: "المفتاح غير صحيح أو منتهي.", 403: "المفتاح ما عنده صلاحية الكتابة على المستودع.", 404: "ما لقيت المستودع أو الملف. تأكد من الاسم والفرع.", 409: "الملف تغيّر من مكان ثاني. حدّث الصفحة وحاول مرة ثانية.", 422: "GitHub رفض الطلب. تأكد من الفرع والبيانات." }[r.status];
    throw new Error(msg || `خطأ من GitHub (${r.status}).`);
  }
  return r.status === 204 ? null : r.json();
}
const utf8ToB64 = str => { const b = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const b64ToUtf8 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), c => c.charCodeAt(0)));

async function readJson(path) {
  const f = await gh(`contents/${path}?ref=${encodeURIComponent(cfg.branch)}`);
  return { data: JSON.parse(b64ToUtf8(f.content)), sha: f.sha };
}
async function putFile(path, b64, message, sha) {
  const body = { message, content: b64, branch: cfg.branch };
  if (sha) body.sha = sha;
  const r = await gh(`contents/${path}`, { method: "PUT", body: JSON.stringify(body) });
  return r.content.sha;
}
async function deleteDir(dir) {
  const items = await gh(`contents/${dir}?ref=${encodeURIComponent(cfg.branch)}`, { allow404: true });
  if (!Array.isArray(items)) return;
  for (const it of items) if (it.type === "file") {
    await gh(`contents/${it.path}`, { method: "DELETE", body: JSON.stringify({ message: `حذف ${it.path}`, sha: it.sha, branch: cfg.branch }) });
  }
}

/* ---------- images ---------- */
function resizeToJpegB64(file, max = MAX_SIDE) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", JPEG_Q).split(",")[1]);
    };
    img.onerror = () => reject(new Error(`ما قدرت أقرأ الصورة ${file.name}.`));
    img.src = URL.createObjectURL(file);
  });
}
// A logo stays PNG so its background can be see-through. A white background is removed and empty edges are trimmed.
function logoToPngB64(file, max = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const big = Math.max(img.width, img.height), k = file.type === "image/svg+xml" ? max / big : Math.min(1, max / big);
      const c = document.createElement("canvas"), ctx = c.getContext("2d", { willReadFrequently: true });
      const w = c.width = Math.max(1, Math.round(img.width * k)), h = c.height = Math.max(1, Math.round(img.height * k));
      ctx.drawImage(img, 0, 0, w, h);
      const im = ctx.getImageData(0, 0, w, h), d = im.data;
      const white = [0, w - 1, (h - 1) * w, h * w - 1].every(p => d[p * 4 + 3] > 250 && Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) > 243);
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let p = 0; p < w * h; p++) {
        const i = p * 4;
        if (white) { // same look as on white: how far the colour is from white becomes its opacity
          const a = Math.max(0, (1 - Math.min(d[i], d[i + 1], d[i + 2]) / 255 - .04) / .96);
          for (let j = 0; j < 3; j++) d[i + j] = a ? 255 - (255 - d[i + j]) / a : 0;
          d[i + 3] = Math.round(a * 255);
        }
        if (d[i + 3] > 16) { const x = p % w, y = (p - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      }
      if (x1 < 0) return reject(new Error(`الشعار ${file.name} فاضي أو كله أبيض.`));
      ctx.putImageData(im, 0, 0);
      const out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
      out.getContext("2d").drawImage(c, -x0, -y0);
      resolve(out.toDataURL("image/png").split(",")[1]);
    };
    img.onerror = () => reject(new Error(`ما قدرت أقرأ الصورة ${file.name}.`));
    img.src = URL.createObjectURL(file);
  });
}
/* ---------- video ---------- */
const MAX_VIDEO_MB = 30; // GitHub gets unreliable with bigger uploads, and visitors wait too long
const mb = f => (f.size / 1048576).toFixed(1);
const fileToB64 = file => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result.slice(r.result.indexOf(",") + 1)); r.onerror = () => reject(new Error("ما قدرت أقرأ ملف الفيديو.")); r.readAsDataURL(file);
});
// checks that visitors will be able to play the file, and returns one frame of it to use as a cover
async function checkVideo(file) {
  if (file.size > MAX_VIDEO_MB * 1048576) throw new Error(`حجم الفيديو ${mb(file)} ميجا، والحد ${MAX_VIDEO_MB}. صدّره بجودة أقل (1080p) وحاول مرة ثانية.`);
  const names = new TextDecoder("latin1").decode(await file.arrayBuffer());
  if (/hvc1|hev1/.test(names)) throw new Error("الفيديو بصيغة HEVC، وما يشتغل عند كل الزوار. صدّره MP4 بصيغة H.264.");
  const v = document.createElement("video"), url = URL.createObjectURL(file);
  v.muted = true; v.playsInline = true; v.preload = "auto";
  try {
    return await new Promise((resolve, reject) => {
      const fail = () => reject(new Error("المتصفح ما قدر يشغّل هذا الفيديو. صدّره MP4 بصيغة H.264."));
      setTimeout(fail, 20000); v.onerror = fail;
      v.onloadeddata = () => { if (!v.videoWidth) return fail(); v.currentTime = Math.min(2, v.duration / 3 || 0); };
      v.onseeked = () => {
        const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
        c.getContext("2d").drawImage(v, 0, 0); c.toBlob(b => b ? resolve(b) : fail(), "image/jpeg", .92);
      };
      v.src = url;
    });
  } finally { v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url); }
}

const siteSrc = p => /^(https?:|blob:|data:)/.test(p) ? p : `../${p}`;

/* ---------- ui helpers ---------- */
function toast(msg, err = false) {
  const t = $("#toast"); t.textContent = msg; t.className = `toast show${err ? " err" : ""}`;
  clearTimeout(toast.t); toast.t = setTimeout(() => t.className = "toast", err ? 6000 : 3500);
}
const slug = () => `w-${Date.now().toString(36)}`;

/* ---------- login ----------
   The GitHub token is never stored in plain text. On first use of a device it is
   encrypted (AES-GCM) with a key derived from username + password (PBKDF2), and only
   the encrypted blob is kept in localStorage. Logging in = decrypting it. No password
   or hash lives in the code or the repository. */
const VAULT_KEY = "hatem-admin-vault";
const SESSION_KEY = "hatem-admin-session";
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(user, pass, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${user}\u0000${pass}`), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function lockVault(data, user, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(user, pass, salt), new TextEncoder().encode(JSON.stringify(data)));
  localStorage.setItem(VAULT_KEY, JSON.stringify({ salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
}
async function openVault(user, pass) {
  const v = JSON.parse(localStorage.getItem(VAULT_KEY));
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(v.iv) }, await deriveKey(user, pass, unb64(v.salt)), unb64(v.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
const hasVault = () => !!localStorage.getItem(VAULT_KEY);

function showScreen(id, err = "") {
  for (const s of ["login", "connect", "app"]) $(`#${s}`).hidden = s !== id;
  if (id === "login") { $("#login-error").textContent = err; $("#login-form").user.focus(); }
  if (id === "connect") {
    const f = $("#connect-form");
    if (cfg) for (const k of ["owner", "repo", "branch", "token"]) f[k].value = cfg[k] || f[k].value;
    $("#connect-error").textContent = err;
  }
}
const showConnect = (err = "") => showScreen("connect", err);

$("#login-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('[type="submit"]');
  btn.disabled = true;
  try { cfg = await openVault(f.user.value.trim(), f.pass.value); }
  catch { btn.disabled = false; f.pass.value = ""; return showScreen("login", "اسم المستخدم أو كلمة المرور غلط."); }
  try { await start(); sessionStorage.setItem(SESSION_KEY, JSON.stringify(cfg)); f.pass.value = ""; }
  catch (err) { showScreen("login", err.message); }
  finally { btn.disabled = false; }
});
$("#go-connect").addEventListener("click", () => showConnect());

$("#connect-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('[type="submit"]');
  if (f.pass.value !== f.pass2.value) return showConnect("كلمتا المرور غير متطابقتين.");
  cfg = { owner: f.owner.value.trim(), repo: f.repo.value.trim(), branch: f.branch.value.trim(), token: f.token.value.trim() };
  btn.disabled = true;
  try {
    await start();
    await lockVault(cfg, f.user.value.trim(), f.pass.value);
    localStorage.removeItem(CFG_KEY);            // drop the old plain-text copy, if any
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(cfg));
    for (const k of ["token", "pass", "pass2"]) f[k].value = "";
  } catch (err) { showConnect(err.message); }
  finally { btn.disabled = false; }
});
$("#logout").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY); cfg = null;
  hasVault() ? showScreen("login") : showConnect();
});

async function start() {
  const [w, s] = await Promise.all([readJson("data/works.json"), readJson("data/site.json")]);
  works = w.data; worksSha = w.sha; site = s.data; siteSha = s.sha;
  showScreen("app");
  renderWorks(); fillSettings();
}

/* ---------- tabs ---------- */
$(".tabs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll(".tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
  $("#tab-works").hidden = b.dataset.tab !== "works";
  $("#tab-settings").hidden = b.dataset.tab !== "settings";
});

/* ---------- works list ---------- */
function renderWorks() {
  fillHeroWorks($("#settings-form").hero_work.value || site.hero?.work); // keep the picker in step with the list
  $("#works-count").textContent = `(${works.length})`;
  $("#no-works").hidden = works.length > 0;
  $("#work-list").innerHTML = works.map((w, i) => `
    <li data-i="${i}">
      <img src="${esc(siteSrc(w.cover))}" alt="">
      <div><div class="t">${esc(w.title)}${w.featured ? '<span class="tag">مميّز</span>' : ""}${w.sample ? '<span class="tag">تجريبي</span>' : ""}</div>
        <div class="m">${esc([w.category, w.year].filter(Boolean).join("، "))}</div></div>
      <div class="row-actions">
        <button class="move" data-act="up" aria-label="تحريك لفوق" ${i === 0 ? "disabled" : ""}>↑</button>
        <button class="move" data-act="down" aria-label="تحريك لتحت" ${i === works.length - 1 ? "disabled" : ""}>↓</button>
        <button class="link" data-act="edit">تعديل</button>
        <button class="link danger" data-act="del">حذف</button>
      </div>
    </li>`).join("");
}

async function saveWorks(message) {
  worksSha = await putFile("data/works.json", utf8ToB64(JSON.stringify(works, null, 2) + "\n"), message, worksSha);
}

$("#work-list").addEventListener("click", async e => {
  const b = e.target.closest("button[data-act]"); if (!b) return;
  const i = +b.closest("li").dataset.i, w = works[i], act = b.dataset.act;
  if (act === "edit") return openEditor(i);
  const before = works.slice();
  try {
    if (act === "del") {
      if (!confirm(`حذف "${w.title}" من الموقع؟ ما تقدر ترجعه بعد الحذف.`)) return;
      works.splice(i, 1); renderWorks();
      await saveWorks(`حذف عمل: ${w.title}`);
      if (!w.sample) await deleteDir(`assets/works/${w.id}`);
      toast("انحذف العمل. الموقع يتحدث خلال دقيقة تقريباً.");
    } else {
      const j = act === "up" ? i - 1 : i + 1;
      [works[i], works[j]] = [works[j], works[i]]; renderWorks();
      await saveWorks("ترتيب الأعمال");
      toast("انحفظ الترتيب.");
    }
  } catch (err) { works = before; renderWorks(); toast(err.message, true); }
});

/* ---------- work editor ---------- */
let editIndex = -1, coverNew = null, coverCur = "", galleryCur = [], galleryNew = [];
let videoNew = null, videoCur = "", videoFrame = null; // videoFrame: cover taken from the video when none was chosen

function openEditor(i = -1) {
  editIndex = i;
  const w = i >= 0 ? works[i] : {};
  const f = $("#work-form"); f.reset();
  for (const k of ["title", "category", "year", "client", "link", "description", "title_en", "category_en", "client_en", "description_en"]) f[k].value = w[k] || "";
  f.featured.checked = !!w.featured;
  if (i < 0) f.year.value = new Date().getFullYear();
  coverCur = w.cover || ""; coverNew = null;
  videoCur = w.video || ""; videoNew = null; videoFrame = null;
  galleryCur = (w.images || []).slice(); galleryNew = [];
  $("#editor-title").textContent = i >= 0 ? "تعديل عمل" : "إضافة عمل";
  $("#work-error").textContent = "";
  renderThumbs();
  $("#editor").showModal();
}
function renderThumbs() {
  const shown = coverNew || (!coverCur && videoFrame);
  const cover = shown ? URL.createObjectURL(shown) : coverCur && siteSrc(coverCur);
  const vid = videoNew ? URL.createObjectURL(videoNew) : videoCur && siteSrc(videoCur);
  $("#video-thumb").innerHTML = vid ? `<div class="thumb vid"><video src="${esc(vid)}" poster="${esc(videoFrame ? URL.createObjectURL(videoFrame) : cover || "")}" controls muted playsinline preload="metadata"></video><button type="button" aria-label="إزالة الفيديو">إزالة</button></div>` : "";
  $("#cover-thumb").innerHTML = cover ? `<div class="thumb"><img src="${esc(cover)}" alt="الغلاف"></div>` : "";
  $("#gallery-thumbs").innerHTML =
    galleryCur.map((p, k) => `<div class="thumb"><img src="${esc(siteSrc(p))}" alt=""><button type="button" data-cur="${k}" aria-label="إزالة الصورة">إزالة</button></div>`).join("") +
    galleryNew.map((f, k) => `<div class="thumb"><img src="${esc(URL.createObjectURL(f))}" alt=""><button type="button" data-new="${k}" aria-label="إزالة الصورة">إزالة</button></div>`).join("");
}
$("#gallery-thumbs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.cur) galleryCur.splice(+b.dataset.cur, 1); else galleryNew.splice(+b.dataset.new, 1);
  renderThumbs();
});
$("#work-form").cover.addEventListener("change", e => { coverNew = e.target.files[0] || null; renderThumbs(); });
$("#work-form").gallery.addEventListener("change", e => { galleryNew.push(...e.target.files); e.target.value = ""; renderThumbs(); });
$("#video-thumb").addEventListener("click", e => { if (e.target.closest("button")) { videoNew = videoFrame = null; videoCur = ""; renderThumbs(); } });
$("#work-form").video.addEventListener("change", async e => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  const err = $("#work-error"), btn = $("#work-save"); err.textContent = ""; btn.disabled = true; btn.textContent = "يفحص الفيديو…";
  try { videoFrame = await checkVideo(file); videoNew = file; renderThumbs(); }
  catch (x) { err.textContent = x.message; }
  finally { btn.disabled = false; btn.textContent = "حفظ العمل"; }
});
$("#editor").addEventListener("close", () => { $("#video-thumb").innerHTML = ""; }); // stops the preview
$("#editor-cancel").addEventListener("click", () => $("#editor").close());
$("#add-work").addEventListener("click", () => openEditor(-1));

$("#work-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = $("#work-save");
  const coverFile = coverNew || (!coverCur && videoFrame);
  if (!coverFile && !coverCur) { $("#work-error").textContent = "اختر صورة غلاف للعمل."; return; }
  const old = editIndex >= 0 ? works[editIndex] : null;
  const id = old && !old.sample ? old.id : slug();
  const w = {
    id, title: f.title.value.trim(), category: f.category.value.trim(), year: f.year.value.trim(),
    client: f.client.value.trim(), description: f.description.value.trim(), link: f.link.value.trim(),
    featured: f.featured.checked, cover: coverCur, images: galleryCur.slice(),
  };
  if (videoCur && !videoNew) w.video = videoCur;
  // English fields are optional: only stored when filled
  for (const k of ["title_en", "category_en", "client_en", "description_en"]) { const v = f[k].value.trim(); if (v) w[k] = v; }
  btn.disabled = true; $("#work-error").textContent = "";
  try {
    const stamp = Date.now().toString(36);
    if (videoNew) {
      btn.textContent = `يرفع الفيديو (${mb(videoNew)} ميجا)، لا تقفل الصفحة…`;
      const path = `assets/works/${id}/video-${stamp}.${videoNew.type === "video/webm" ? "webm" : "mp4"}`;
      await putFile(path, await fileToB64(videoNew), `فيديو: ${w.title}`);
      w.video = path;
    }
    if (coverFile) {
      btn.textContent = "يرفع الغلاف…";
      const path = `assets/works/${id}/cover-${stamp}.jpg`;
      await putFile(path, await resizeToJpegB64(coverFile), `صورة غلاف: ${w.title}`);
      w.cover = path;
    }
    for (let k = 0; k < galleryNew.length; k++) {
      btn.textContent = `يرفع الصور ${k + 1} من ${galleryNew.length}…`;
      const path = `assets/works/${id}/img-${stamp}-${k + 1}.jpg`;
      await putFile(path, await resizeToJpegB64(galleryNew[k]), `صورة: ${w.title}`);
      w.images.push(path);
    }
    btn.textContent = "يحفظ…";
    if (w.featured) works.forEach(x => x.featured = false); // one featured work at a time
    if (old) works[editIndex] = w; else works.unshift(w);
    await saveWorks(`${old ? "تعديل" : "إضافة"} عمل: ${w.title}`);
    $("#editor").close(); renderWorks();
    toast("انحفظ العمل. الموقع يتحدث خلال دقيقة تقريباً.");
  } catch (err) {
    $("#work-error").textContent = err.message;
    try { const r = await readJson("data/works.json"); works = r.data; worksSha = r.sha; renderWorks(); } catch {}
  } finally { btn.disabled = false; btn.textContent = "حفظ العمل"; }
});

/* ---------- opening picture (shown inside the logo) ---------- */
let heroNew = null;
function renderHeroPreview() {
  const f = $("#settings-form"), src = heroNew ? URL.createObjectURL(heroNew) : site.hero?.image && siteSrc(site.hero.image);
  const pos = { right: "100%", left: "0%" }[f.hero_focus.value] || "50%";
  $("#hero-preview").innerHTML = src ? `<img class="in-mark" src="${esc(src)}" alt="الصورة داخل الشعار" style="object-position:${pos}"><img class="on-phone" src="${esc(src)}" alt="الصورة على الجوال" style="object-position:${pos}">` : "";
}
$("#settings-form").hero_image.addEventListener("change", e => { heroNew = e.target.files[0] || null; if (heroNew) $("#settings-form").hero_mode.value = "image"; renderHeroPreview(); }); // a new picture means: show the picture
$("#settings-form").hero_focus.addEventListener("change", renderHeroPreview);

function fillHeroWorks(id) {
  const s = $("#settings-form").hero_work;
  s.innerHTML = `<option value="">بدون مشروع</option>` + works.map(w => `<option value="${esc(w.id)}">${esc(w.title)}</option>`).join("");
  s.value = works.some(w => w.id === id) ? id : "";
}

/* ---------- site settings ---------- */
function serviceRow(s = { title: "", text: "" }) {
  const d = document.createElement("div"); d.className = "svc";
  d.innerHTML = `<input aria-label="اسم الخدمة" placeholder="اسم الخدمة" value="${esc(s.title)}">
    <textarea aria-label="وصف الخدمة" rows="2" placeholder="وصف قصير">${esc(s.text)}</textarea>
    <button type="button" class="link danger">حذف</button>
    <input dir="ltr" aria-label="Service name" placeholder="Service name (English)" value="${esc(s.title_en || "")}">
    <textarea dir="ltr" aria-label="Service description" rows="2" placeholder="Short description (English)">${esc(s.text_en || "")}</textarea>`;
  d.querySelector("button").onclick = () => d.remove();
  return d;
}
// one row per client logo; a new logo keeps its PNG on the row (d.b64) until the form is saved
function clientRow(c, b64 = "") {
  const d = document.createElement("div"); d.className = "client"; d.b64 = b64; d.logo = c.logo || "";
  d.innerHTML = `<img src="${esc(b64 ? `data:image/png;base64,${b64}` : siteSrc(c.logo))}" alt="">
    <input aria-label="اسم العميل" placeholder="اسم العميل" required value="${esc(c.name)}">
    <input dir="ltr" aria-label="Client name" placeholder="Client name (English)" value="${esc(c.name_en || "")}">
    <button type="button" class="link danger">حذف</button>`;
  d.querySelector("button").onclick = () => d.remove();
  return d;
}
$("#add-client").addEventListener("change", async e => {
  const files = [...e.target.files]; e.target.value = "";
  for (const f of files) {
    try { $("#clients-edit").appendChild(clientRow({ name: f.name.replace(/\.[^.]+$/, "") }, await logoToPngB64(f))); }
    catch (err) { toast(err.message, true); }
  }
});
function fillSettings() {
  const f = $("#settings-form");
  for (const k of ["tagline", "intro", "about", "tagline_en", "intro_en", "about_en"]) f[k].value = site[k] || "";
  f.years.value = site.years || "";
  f.assistant_url.value = site.assistant_url || "";
  heroNew = null; f.hero_image.value = "";
  f.hero_mode.closest("label").hidden = !site.hero?.video;
  f.hero_mode.value = site.hero?.mode === "video" ? "video" : "image";
  f.hero_focus.value = site.hero?.focus || "center";
  fillHeroWorks(site.hero?.work);
  renderHeroPreview();
  for (const k of ["whatsapp", "email", "linkedin", "instagram", "x", "behance"]) f[k].value = (site.contact || {})[k] || "";
  const box = $("#services-edit"); box.innerHTML = "";
  (site.services || []).forEach(s => box.appendChild(serviceRow(s)));
  $("#clients-edit").replaceChildren(...(site.clients || []).map(c => clientRow(c)));
}
$("#add-service").addEventListener("click", () => $("#services-edit").appendChild(serviceRow()));
$("#settings-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('[type="submit"]');
  const next = {
    ...site,
    tagline: f.tagline.value.trim(), intro: f.intro.value.trim(), about: f.about.value.trim(),
    tagline_en: f.tagline_en.value.trim(), intro_en: f.intro_en.value.trim(), about_en: f.about_en.value.trim(),
    years: +f.years.value || 0,
    assistant_url: f.assistant_url.value.trim(),
    hero: { ...site.hero, work: f.hero_work.value, focus: f.hero_focus.value, mode: f.hero_mode.value },
    services: [...document.querySelectorAll("#services-edit .svc")]
      .map(d => {
        const [t, te] = d.querySelectorAll("input"), [x, xe] = d.querySelectorAll("textarea");
        return { title: t.value.trim(), text: x.value.trim(), title_en: te.value.trim(), text_en: xe.value.trim() };
      })
      .filter(s => s.title),
    contact: Object.fromEntries(["whatsapp", "email", "linkedin", "instagram", "x", "behance"].map(k => [k, f[k].value.trim()])),
  };
  btn.disabled = true;
  try {
    if (heroNew) {
      const path = `assets/hero-${Date.now().toString(36)}.jpg`;
      await putFile(path, await resizeToJpegB64(heroNew, 2400), "صورة البداية");
      next.hero.image = path;
    }
    next.clients = [];
    for (const [i, d] of [...document.querySelectorAll("#clients-edit .client")].entries()) {
      const [n, ne] = d.querySelectorAll("input");
      if (d.b64) {
        const path = `assets/clients/c-${Date.now().toString(36)}-${i}.png`;
        await putFile(path, d.b64, `شعار: ${n.value.trim()}`);
        d.logo = path; d.b64 = ""; // already uploaded, if a later step fails
      }
      next.clients.push({ name: n.value.trim(), name_en: ne.value.trim(), logo: d.logo });
    }
    siteSha = await putFile("data/site.json", utf8ToB64(JSON.stringify(next, null, 2) + "\n"), "تحديث بيانات الموقع", siteSha);
    site = next; fillSettings(); toast("انحفظت البيانات. الموقع يتحدث خلال دقيقة تقريباً.");
  } catch (err) { toast(err.message, true); }
  finally { btn.disabled = false; }
});

/* ---------- boot ---------- */
// cfg here is only an old plain-text config (pre-login versions); it pre-fills the connect form once.
const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
if (session) { cfg = session; start().catch(() => { sessionStorage.removeItem(SESSION_KEY); showScreen("login"); }); }
else if (hasVault()) showScreen("login");
else showConnect(cfg ? "حدّثنا اللوحة: اختر اسم مستخدم وكلمة مرور عشان نشفّر المفتاح." : "");
