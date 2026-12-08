/* RyzeSMP site logic. All visible text comes from window.L (built from src/i18n/<lang>.json). */
(() => {
"use strict";
const L = window.L || {};
const LANG = document.documentElement.lang || "en";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ROOT = document.documentElement.dataset.root || "../";
const U = window.U || {};
const slugOf = c => c.n.toLowerCase();
const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); return CARDS.findIndex(c => slugOf(c) === h); };
const itemName = id => (L.items && L.items[id]) || id.split("_").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
const icon = id => `<img class="pix" src="${ROOT}assets/icons/${id}.png" alt="${esc(itemName(id))}" data-name="${esc(itemName(id))}" width="32" height="32" loading="lazy">`;
const art = c => `<img class="pix art" src="${ROOT}assets/cards/${c.n.toLowerCase()}.png" alt="" draggable="false" width="32" height="32">`;
const txt = c => { const a = (L.cards && L.cards[c.n]) || []; return {r:a[0]||"", p:[a[1]||"",a[2]||""], a:[[a[3]||"",a[4]||""],[a[5]||"",a[6]||""]]}; };

/* ---------- language switch: keep the current section ---------- */
$$(".js-lang").forEach(a => a.addEventListener("click", () => {
  try { localStorage.setItem("ryze_lang", a.dataset.lang); } catch (e) {}
  if (location.hash) a.href = a.getAttribute("href").split("#")[0] + location.hash;
}));

/* ---------- discord + copy ip + toast ---------- */
$$(".js-discord").forEach(a => a.href = "https://discord.gg/" + DISCORD_INVITE);
const toast = $("#toast");
function showToast(m){ if (!toast) return; toast.textContent = m; toast.classList.add("show"); clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove("show"), 2600); }
$$(".js-copy").forEach(b => b.addEventListener("click", async () => {
  const isLink = b.dataset.copy === "discord", value = isLink ? "https://discord.gg/" + DISCORD_INVITE : SERVER_IP;
  let ok = true;
  try { await navigator.clipboard.writeText(value); }
  catch (e) {
    const t = document.createElement("textarea"); t.value = value; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); try { ok = document.execCommand("copy"); } catch (e2) { ok = false; } t.remove();
  }
  const span = b.querySelector("span"), use = b.querySelector("use");
  if (ok) {
    b.classList.add("copied"); if (span) span.textContent = L.copied; if (use) use.setAttribute("href", "#i-check");
    setTimeout(() => { b.classList.remove("copied"); if (span) span.textContent = b.dataset.label; if (use) use.setAttribute("href", "#i-copy"); }, 2000);
  }
  showToast(isLink ? (ok ? L.toast_link_copied : fmt(L.toast_link_fail, {c: DISCORD_INVITE})) : (ok ? L.toast_copied : L.toast_copy_fail));
}));

/* ---------- nav: mobile menu, dropdown, scroll state ---------- */
const nav = $("#nav"), toggle = $(".nav-toggle"), mnav = $("#mnav");
function setMenu(open){
  if (!mnav) return;
  mnav.hidden = !open; document.body.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", open); toggle.setAttribute("aria-label", open ? toggle.dataset.close : toggle.dataset.open);
  toggle.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
}
if (toggle) toggle.addEventListener("click", () => setMenu(mnav.hidden));
if (mnav) mnav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
addEventListener("resize", () => { if (innerWidth > 1080 && mnav && !mnav.hidden) setMenu(false); });

const dd = $(".dd"), ddBtn = $(".dd-btn");
if (dd) {
  const setDD = o => { dd.classList.toggle("open", o); ddBtn.setAttribute("aria-expanded", o); };
  ddBtn.addEventListener("click", e => { e.stopPropagation(); setDD(!dd.classList.contains("open")); });
  document.addEventListener("click", e => { if (!dd.contains(e.target)) setDD(false); });
  dd.addEventListener("click", e => { if (e.target.closest("a")) setDD(false); });
}
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (mnav && !mnav.hidden) { setMenu(false); toggle.focus(); }
  if (dd && dd.classList.contains("open")) { dd.classList.remove("open"); ddBtn.setAttribute("aria-expanded", false); ddBtn.focus(); }
});

const bar = $("#progress");
let ticking = false;
function onScroll(){
  ticking = false;
  const h = document.documentElement, max = h.scrollHeight - h.clientHeight;
  if (bar) bar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
  nav.classList.toggle("scrolled", h.scrollTop > 10);
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
onScroll();

/* ---------- consent (same key as before: ryze_consent) ---------- */
const OPT = [], DENY = [];
function consentInit(){
  const KEY = "ryze_consent"; let ran = false;
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const runOpt = () => { if (ran) return; ran = true; OPT.forEach(f => { try { f(); } catch (e) {} }); };
  const banner = $("#cc");
  const show = () => { if (banner) { banner.hidden = false; requestAnimationFrame(() => banner.classList.add("show")); } };
  const hide = () => { if (banner) { banner.classList.remove("show"); banner.hidden = true; } };
  $$(".js-consent").forEach(b => b.addEventListener("click", show));
  window.ryzeConsentOpen = show;
  const c = get();
  if (c === "all") runOpt(); else { DENY.forEach(f => { try { f(); } catch (e) {} }); if (c !== "essential") setTimeout(show, 700); }
  const acc = $("#ccAccept"), rej = $("#ccReject");
  if (acc) acc.addEventListener("click", () => { set("all"); hide(); runOpt(); });
  if (rej) rej.addEventListener("click", () => { set("essential"); hide(); });
}

/* ---------- reveal on scroll ---------- */
const io = "IntersectionObserver" in window && !RM ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target);
}), {threshold:.12, rootMargin:"0px 0px -40px 0px"}) : null;
function reveal(sel, step = 60){
  $$(sel).forEach((el, i) => { if (el.classList.contains("rv")) return; el.classList.add("rv"); el.style.setProperty("--rd", ((i % 8) * step) + "ms"); io ? io.observe(el) : el.classList.add("in"); });
}

/* ===================== page blocks (each runs only if its element exists) ===================== */
const cardLink = c => (U.cards || "") + "#" + slugOf(c);
const FEATURED = ["Hades","Poseidon","Zeus","Gojo","Warden"];

/* hero hand (home) */
const hand = $("#hand");
if (hand) {
  const fan = [[-18,-150,34],[-9,-75,9],[0,0,0],[9,75,9],[18,150,34]];
  hand.innerHTML = ["Hades","Poseidon","Zeus","Gojo","Warden"].map((name, k) => {
    const i = CARDS.findIndex(c => c.n === name), c = CARDS[i], t = txt(c);
    return `<a class="mcard" href="${cardLink(c)}" style="--hue:${c.h};--r:${fan[k][0]}deg;--x:${fan[k][1]}px;--y:${fan[k][2]}px;--d:${k*90}ms;z-index:${5-Math.abs(k-2)}" aria-label="${esc(fmt(L.goto_card,{n:c.n}))}">
      <span class="mc-art">${art(c)}</span><span class="mc-name">${esc(c.n)}</span><span class="mc-role">${esc(t.r)}</span></a>`;
  }).join("");
  setTimeout(() => hand.classList.remove("dealing"), 1400);
}

/* card fan in the home preview */
const pvFan = $("#pvFan");
if (pvFan) pvFan.innerHTML = FEATURED.map(n => { const c = CARDS.find(x => x.n === n); return `<span class="pv-card" style="--hue:${c.h}">${art(c)}</span>`; }).join("");

/* cards page: deck + detail */
const deck = $("#deck");
if (deck) {
  deck.innerHTML = CARDS.map((c, i) => { const t = txt(c); return `<button type="button" class="mcard dcard" data-i="${i}" style="--hue:${c.h}" aria-pressed="false" aria-label="${esc(fmt(L.card_label,{n:c.n}))}">
    <span class="mc-art">${art(c)}</span><span class="mc-name">${esc(c.n)}</span><span class="mc-role">${esc(t.r)}</span></button>`; }).join("");
  const detail = $("#cardDetail");
  function pick(i, scroll){
    const c = CARDS[i], t = txt(c);
    $$(".dcard", deck).forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === i));
    detail.style.setProperty("--hue", c.h);
    detail.innerHTML = `<div class="cd-in">
      <div class="cd-head"><span class="cd-art">${art(c)}</span><div><h3>${esc(c.n)}</h3><p>${esc(t.r)}</p></div></div>
      <div class="cd-ab passive"><small>${esc(L.passive_long)}</small><b>${esc(t.p[0])}</b><span>${esc(t.p[1])}</span></div>
      <div class="cd-ab"><small>${esc(L.ab1_long)} <kbd class="ck">${esc(L.key1)}</kbd></small><b>${esc(t.a[0][0])}</b><span>${esc(t.a[0][1])}</span></div>
      <div class="cd-ab"><small>${esc(L.ab2_long)} <kbd class="ck">${esc(L.key2)}</kbd></small><b>${esc(t.a[1][0])}</b><span>${esc(t.a[1][1])}</span></div>
      <p class="cd-keys">${esc(L.keys_note)}</p>
      <a class="btn btn-ghost btn-sm cd-btn" href="${esc((U.recipes || "") + "#" + slugOf(c))}"><span>${esc(L.see_recipe)}</span><svg class="ic"><use href="#i-arrow"/></svg></a></div>`;
    if (scroll) {
      const target = innerWidth < 1000 ? detail : deck.querySelector(`[data-i="${i}"]`);
      target.scrollIntoView({behavior: RM ? "auto" : "smooth", block: "center"});
    }
  }
  deck.addEventListener("click", e => { const b = e.target.closest(".dcard"); if (b) { pick(+b.dataset.i, innerWidth < 1000); history.replaceState(null, "", "#" + slugOf(CARDS[+b.dataset.i])); } });
  let last = 0;
  $("#drawBtn").addEventListener("click", () => {
    let i; do { i = Math.floor(Math.random() * CARDS.length); } while (i === last); last = i;
    const b = deck.querySelector(`[data-i="${i}"]`); b.classList.remove("drawn"); void b.offsetWidth; b.classList.add("drawn");
    pick(i, true); history.replaceState(null, "", "#" + slugOf(CARDS[i]));
  });
  const hi = fromHash();
  pick(hi < 0 ? 0 : hi, hi >= 0 && innerWidth < 1000);
  addEventListener("hashchange", () => { const k = fromHash(); if (k >= 0) pick(k, true); });

  /* card tilt */
  if (!RM && matchMedia("(hover:hover)").matches) {
    deck.addEventListener("pointermove", e => {
      const c = e.target.closest(".dcard"); if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transform = `perspective(700px) rotateX(${(.5 - y) * 12}deg) rotateY(${(x - .5) * 12}deg) translateY(-4px)`;
      c.style.setProperty("--gx", x * 100 + "%"); c.style.setProperty("--gy", y * 100 + "%");
    });
    deck.addEventListener("pointerout", e => { const c = e.target.closest(".dcard"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });
  }
}

/* recipes page */
const picker = $("#picker");
if (picker) {
  picker.innerHTML = CARDS.map((c, i) => `<button type="button" class="pick" role="tab" aria-selected="false" data-i="${i}" style="--hue:${c.h}">${art(c)}<span>${esc(c.n)}</span></button>`).join("");
  function selectCard(i){
    const c = CARDS[i], t = txt(c), rec = c.rec.split(",");
    $$(".pick", picker).forEach(p => p.setAttribute("aria-selected", +p.dataset.i === i));
    const sel = picker.querySelector(`[data-i="${i}"]`);
    if (sel && picker.scrollWidth > picker.clientWidth) picker.scrollTo({left: sel.offsetLeft - picker.clientWidth / 2 + sel.clientWidth / 2, behavior: RM ? "auto" : "smooth"});
    $("#grid").innerHTML = rec.map((id, k) => `<div class="slot${id === "enchanted_golden_apple" ? " glint" : ""}" style="--sd:${k*45}ms">${icon(id)}</div>`).join("");
    const res = $("#result");
    res.style.setProperty("--hue", c.h); res.innerHTML = art(c); res.dataset.name = fmt(L.card_item, {n:c.n});
    res.classList.remove("pop"); void res.offsetWidth; res.classList.add("pop");
    $("#cName").textContent = c.n; $("#cRole").textContent = t.r;
    $("#cRitual").textContent = `${Math.floor(c.rit / 60)} ${L.min}` + (c.rit % 60 ? ` ${c.rit % 60} ${L.sec}` : "");
    $(".craft-info").style.setProperty("--hue", c.h);
    const count = {}; rec.forEach(id => count[id] = (count[id] || 0) + 1);
    $("#legend").innerHTML = Object.entries(count).map(([id, n]) => `<li>${icon(id)}<span>${esc(itemName(id))}</span><em>${n}×</em></li>`).join("");
  }
  picker.addEventListener("click", e => { const b = e.target.closest(".pick"); if (b) { selectCard(+b.dataset.i); history.replaceState(null, "", "#" + slugOf(CARDS[+b.dataset.i])); } });
  picker.addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const cur = $$(".pick", picker).findIndex(p => p.getAttribute("aria-selected") === "true");
    const n = (cur + (e.key === "ArrowRight" ? 1 : -1) + CARDS.length) % CARDS.length;
    selectCard(n); picker.querySelector(`[data-i="${n}"]`).focus(); history.replaceState(null, "", "#" + slugOf(CARDS[n]));
  });
  const ri = fromHash();
  selectCard(ri < 0 ? 0 : ri);
  if (ri >= 0) $(".craft").scrollIntoView({block: "center"});
  addEventListener("hashchange", () => { const k = fromHash(); if (k >= 0) selectCard(k); });
}

{
  /* easy recipes (features page) */
  $$(".g3s").forEach(g => g.innerHTML = g.dataset.r.split(",").map(id => `<div class="slot">${id === "0" ? "" : icon(id)}</div>`).join(""));
  $$("img[data-i]").forEach(im => { im.src = `${ROOT}assets/icons/${im.dataset.i}.png`; im.dataset.name = itemName(im.dataset.i); im.alt = im.dataset.name; });

  /* minecraft-style tooltip */
  const tip = $("#tip");
  if (tip && matchMedia("(hover:hover)").matches) document.addEventListener("pointermove", e => {
    const t = e.target.closest && e.target.closest("[data-name]");
    if (!t) { tip.classList.remove("show"); return; }
    tip.textContent = t.dataset.name; tip.classList.add("show");
    tip.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)}px, ${e.clientY - 38}px)`;
  }, {passive:true});

}

/* ranks + rules page */
if ($("#rankList")) {
  $("#rankList").innerHTML = RANKS.map(r => {
    const d = (L.ranks && L.ranks[r.t]) || [r.t, "", []];
    return `<details class="rank" style="--rc:${r.c}"><summary><span class="tag">[${esc(d[0])}]</span><p>${esc(d[1])}</p><svg class="ic"><use href="#i-down"/></svg></summary>
      <ul>${d[2].map(x => `<li>${esc(x)}</li>`).join("")}${(d[3] || []).map(x => `<li class="no">${esc(x)}</li>`).join("")}</ul></details>`;
  }).join("");
  let rn = 0;
  $("#ruleList").innerHTML = (L.rules || []).map(([title, items]) => `<div class="rgroup"><h4>${esc(title)}</h4><ol start="${rn + 1}">${items.map(x => { rn++; return `<li>${esc(x)}</li>`; }).join("")}</ol></div>`).join("");

}

/* gallery lightbox */
const lb = $("#lb");
if (lb) {
  const shots = $$(".shot"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let cur = 0;
  function showShot(i){ cur = (i + shots.length) % shots.length; const s = shots[cur], im = s.querySelector("img"); lbImg.src = im.src; lbImg.alt = im.alt; lbCap.innerHTML = s.querySelector(".cap").innerHTML; }
  shots.forEach((s, i) => s.addEventListener("click", () => { showShot(i); lb.showModal(); }));
  $("#lbPrev").onclick = () => showShot(cur - 1);
  $("#lbNext").onclick = () => showShot(cur + 1);
  $("#lbClose").onclick = () => lb.close();
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") showShot(cur - 1); if (e.key === "ArrowRight") showShot(cur + 1); });
}

/* live data after consent: discord count (home, discord page) + server status (home) */
if ($("#discordCount")) OPT.push(() => {
    fetch("/x/discord").then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.approximate_member_count) return;
      const el = $("#discordCount");
      el.textContent = fmt(L.discord_count, {m: j.approximate_member_count.toLocaleString(LANG), o: j.approximate_presence_count.toLocaleString(LANG)});
      el.hidden = false;
    }).catch(() => {});
});
if ($("#statusText")) {
  OPT.push(() => {
    const dot = $("#statusDot"), st = $("#statusText");
    fetch("/x/status").then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => {
      if (j.online) { const n = (j.players && j.players.online) || 0; dot.className = "dot on"; st.textContent = n === 1 ? L.online_1 : fmt(L.online_n, {n: n.toLocaleString(LANG)}); }
      else { dot.className = "dot off"; st.textContent = L.offline; }
    }).catch(() => { st.textContent = L.unavailable; });
  });
  DENY.push(() => { $("#statusText").textContent = L.denied; });
}

/* team page (synced from Discord via /staff.json) */
if ($("#staffList")) {
  let NPCS = [];
  const normRole = r => String(r || "").toLowerCase().replace(/[^a-z]/g, "");
  const mcOf = m => m.mc || MC_NAMES[m.name.trim().toLowerCase()] || MC_NAMES[(m.username || "").trim().toLowerCase()] || m.name;
  function npcFallback(m, mcName, list){
    if (NPCS.some(n => n.mc.toLowerCase() === mcName.toLowerCase())) return "";
    const used = new Set(list.map(x => mcOf(x).toLowerCase()));
    const c = NPCS.filter(n => n.role && m.roles.some(r => normRole(r) === normRole(n.role)) && !used.has(n.mc.toLowerCase()));
    return c.length === 1 ? c[0].mc : "";
  }
  const PLACEHOLDER = `${ROOT}assets/logo.png`;
  window.skinFail = function(img){
    const st = +(img.dataset.f || 0); img.dataset.f = st + 1;
    const mc = img.dataset.mc, npc = img.dataset.npc, av = img.dataset.av;
    const steps = [
      () => "/x/body/" + mc,
      npc ? () => { const h = img.closest(".member").querySelector("h3"); if (h) h.textContent = npc; img.alt = fmt(L.skin_of, {n: npc}); return "/x/skin/" + encodeURIComponent(npc); } : null,
      av ? () => { img.classList.add("av"); return av; } : null,
      () => { img.classList.add("av", "ph"); img.onerror = null; return PLACEHOLDER; }
    ].filter(Boolean);
    img.src = steps[Math.min(st, steps.length - 1)]();
  };
  function renderStaff(list){
    const idx = r => { const i = ROLE_ORDER.indexOf(r); return i < 0 ? 99 : i; };
    const rank = m => Math.min(...m.roles.map(idx));
    list = list.map(m => ({...m, roles: (m.roles || []).filter(r => r !== "Jr. Helper")})).filter(m => m.roles.length).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    $("#staffList").innerHTML = list.map(m => {
      const roles = m.roles.slice().sort((a, b) => idx(a) - idx(b));
      const mcName = mcOf(m), mc = encodeURIComponent(mcName);
      const fb = m.avatar ? esc(String(m.avatar).replace("https://cdn.discordapp.com/", "/x/dcdn/")) : "";
      return `<article class="member" style="--rc:${ROLE_COLOR[roles[0]] || "#F5C04A"}">
        <div class="skin"><img src="/x/skin/${mc}" alt="${esc(fmt(L.skin_of, {n: mcName}))}" loading="lazy" width="120" height="216"
          data-mc="${mc}" data-npc="${esc(npcFallback(m, mcName, list))}" data-av="${fb}" onerror="skinFail(this)"></div>
        <h3>${esc(mcName)}</h3><p class="dc">${esc(L.discord)}: ${esc(m.username ? "@" + m.username : m.name)}</p>
        <div class="roles">${roles.map(r => `<span class="r" style="--c:${ROLE_COLOR[r] || "#ddd"}">${esc((L.roles && L.roles[r]) || r)}</span>`).join("")}</div>
      </article>`;
    }).join("");
    reveal(".member", 70);
  }
  renderStaff(STAFF_FALLBACK);
  OPT.push(() => {
    fetch("/staff.json", {cache: "no-store"}).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !Array.isArray(j.members) || !j.members.length) return;
      NPCS = Array.isArray(j.npcs) ? j.npcs : [];
      renderStaff(j.members); $("#staffSync").hidden = false;
    }).catch(() => {});
  });
}

/* performance page: count-up + gauge */
if ($(".perf, .pregen")) {
  const perfIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("go"); perfIO.unobserve(e.target);
    $$("[data-count]", e.target).forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = RM ? 0 : 1400;
      const nf = new Intl.NumberFormat(LANG, {minimumFractionDigits: dec, maximumFractionDigits: dec});
      (function step(t){ const k = dur ? Math.min(1, (t - t0) / dur) : 1; el.textContent = nf.format(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }), {threshold: .3});
  $$(".perf, .pregen").forEach(el => perfIO.observe(el));
}

if (!RM) {
  /* mod page: keyboard demo while visible */
  if ($(".kb")) {
    const seq = ["R","V","G","B"], keyEls = Object.fromEntries($$(".key.on").map(k => [k.textContent, k])), binds = $$(".bind");
    let ki = 0, timer = null;
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !timer) timer = setInterval(() => {
        const j = ki % 4, k = seq[j]; keyEls[k].classList.add("press"); binds[j].classList.add("lit");
        setTimeout(() => { keyEls[k].classList.remove("press"); binds[j].classList.remove("lit"); }, 650); ki++;
      }, 1100);
      if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    })).observe($(".kb"));
  }

  /* hero parallax (home) */
  const hero = $(".hero");
  if (hero && hand && matchMedia("(hover:hover)").matches) {
      hero.addEventListener("pointermove", e => {
        const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        hand.style.transform = `translate(${x * -16}px, ${y * -10}px) rotate(${x * 2}deg)`;
        hero.style.setProperty("--px", x); hero.style.setProperty("--py", y);
      });
      hero.addEventListener("pointerleave", () => { hand.style.transform = ""; });
  }
  snow();
}

{
  reveal(".sec-head", 0); reveal(".dcard", 40); reveal(".tile", 60); reveal(".step", 100); reveal(".how li", 100);
  reveal(".cmd", 40); reveal(".shot", 80); reveal(".rank", 40); reveal(".rgroup", 80); reveal(".pstat", 80);
  reveal(".fact", 80); reveal(".install li", 80); reveal(".faq details", 50);
  reveal(".mcgui, .craft-info, .kb-card, .perf-main, .pregen, .easy, .cta-card, .join-card, .mod-dl", 0);
  reveal(".pv", 50);
}

consentInit();

/* ---------- light snow in the hero only (pauses off-screen / hidden tab) ---------- */
function snow(){
  const cv = $("#snow"); if (!cv || !$(".hero")) return;
  const cx = cv.getContext("2d"), hero = $(".hero");
  const mobile = innerWidth < 760, DPR = Math.min(mobile ? 1.5 : 2, devicePixelRatio || 1);
  let W, H, F = [], visible = true, raf = 0, last = 0;
  const mk = init => { const near = Math.random() < .35; return {x: Math.random() * W, y: init ? Math.random() * H : -10, r: (near ? 1.4 + Math.random() * 1.4 : .6 + Math.random() * .9) * DPR, s: (near ? .5 : .22) + Math.random() * .35, d: Math.random() * 6.28, o: near ? .55 + Math.random() * .3 : .25 + Math.random() * .25}; };
  function size(){ W = cv.width = Math.floor(cv.clientWidth * DPR); H = cv.height = Math.floor(cv.clientHeight * DPR); const n = Math.max(20, Math.min(mobile ? 50 : 110, Math.round(cv.clientWidth * cv.clientHeight / 16000))); F = Array.from({length: n}, () => mk(true)); }
  function tick(t){
    raf = 0; if (!visible || document.hidden) return;
    const dt = Math.min(40, (t - last) || 16); last = t;
    cx.clearRect(0, 0, W, H); cx.fillStyle = "#eef3ff";
    for (const p of F) {
      p.y += p.s * dt * .05 * DPR; p.d += dt * .0012; p.x += Math.sin(p.d) * .35 * DPR;
      if (p.y > H + 10) Object.assign(p, mk(false));
      cx.globalAlpha = p.o; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  const go = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; go(); }).observe(hero);
  document.addEventListener("visibilitychange", go);
  addEventListener("resize", () => { size(); });
  size(); go();
}
})();
