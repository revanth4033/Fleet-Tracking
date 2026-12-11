/* Layout checker for tracking-demo.html (r26).
   Paste into the browser console (or the Claude browser pane's javascript tool) on the sign-in screen.
   It signs in, walks every page and reports spacing problems. It must return R: [] before any report to the user.
   Run it at ~1000px wide and at full desktop width. */
(async () => {
window.__errs = []; window.addEventListener("error", e => __errs.push(e.message + " @" + e.lineno));
const W = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const firstText = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {acceptNode:n => n.textContent.trim() && n.parentElement.getBoundingClientRect().height > 0 ? 1 : 3});
  const n = w.nextNode(); if(!n) return null; const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); };
const check = (label, root) => { const out = []; if(!root) return [label + " MISSING"];
  const vis = e => { const r = e.getBoundingClientRect(), p = getComputedStyle(e).position; return r.width > 0 && r.height > 0 && p !== "absolute" && p !== "fixed"; };
  [root, ...root.querySelectorAll("*")].forEach(el => { if(el.closest("svg")) return; /* chart internals aren't page layout */
    const kids = [...el.children].filter(vis); if(kids.length < 2) return; const cs = getComputedStyle(el);
    if(!(cs.display === "block" || (cs.display.includes("flex") && cs.flexDirection === "column"))) return;
    for(let i = 1; i < kids.length; i++){ const a = kids[i-1].getBoundingClientRect(), b = kids[i].getBoundingClientRect(), gap = b.top - a.bottom;
      if(gap > 40 && !kids[i].matches(".dk-cloc .dp-loc-f")) out.push(   /* the location card pins its coordinates to the card bottom on purpose */ label + " GAP " + Math.round(gap) + " before '" + (kids[i].innerText || "").trim().slice(0, 30) + "'");
      if(kids[i].classList.contains("fsec") && getComputedStyle(kids[i]).borderTopWidth !== "0px" && gap < 12) out.push(label + " LINE-TOUCH '" + kids[i].innerText.slice(0, 25) + "'");
      if(kids[i-1].classList.contains("set-foot")) out.push(label + " CONTENT-AFTER-SAVEBAR");
      if(kids[i-1].matches(".stabs,[role=tablist],.set-head,.adr-head,.dk-head")){ const ft = firstText(kids[i]); if(ft && ft.top - a.bottom < 8) out.push(label + " TOUCHES-ABOVE " + Math.round(ft.top - a.bottom)); } } });
  root.querySelectorAll("form, .form-body, .set-form").forEach(el => { const r = el.getBoundingClientRect(), kids = [...el.children].filter(vis); if(!kids.length) return;
    const trail = r.bottom - (parseFloat(getComputedStyle(el).paddingBottom) || 0) - Math.max(...kids.map(k => k.getBoundingClientRect().bottom)); if(trail > 40 && !el.closest("#asheet.tabbed")) out.push(label + " EMPTY-IN-FORM " + Math.round(trail)); });   /* Edit asset is a fixed size on purpose */
  root.querySelectorAll(".set-table").forEach(t => { const tb = t.querySelector("table"); if(tb && t.getBoundingClientRect().width - tb.getBoundingClientRect().width > 4) out.push(label + " TABLE-BOX-WIDER"); });
  /* every checkbox centred on its first text line and 15px tall (an .f input rule once made them 34px and 9px low) */
  root.querySelectorAll("label.chk").forEach(l => { const i = l.querySelector("input"); if(!i) return; const ir = i.getBoundingClientRect(); if(!ir.height) return;
    const t = [...l.childNodes].find(c => c !== i && (c.textContent || "").trim()); if(!t) return; const rg = document.createRange(); rg.selectNodeContents(t);
    const r0 = rg.getClientRects()[0]; if(!r0) return; const off = (ir.top + ir.height / 2) - (r0.top + r0.height / 2);
    if(Math.abs(off) > 1.5 || ir.height > 16) out.push(label + " CHECKBOX-MISALIGNED '" + l.textContent.trim().slice(0, 25) + "' " + off.toFixed(1) + "px"); });
  /* a switch must not lead a row of text boxes, and a section must not be just one switch — put it on the section title line (head:true) */
  root.querySelectorAll(".fgrid").forEach(g => { const kids = [...g.children].filter(k => k.getBoundingClientRect().height > 0); if(!kids.length) return;
    const isT = k => k.classList.contains("ftg"), top0 = kids[0].getBoundingClientRect().top, row1 = kids.filter(k => Math.abs(k.getBoundingClientRect().top - top0) < 30);
    if(kids.length === 1 && isT(kids[0])) out.push(label + " SECTION-IS-ONE-SWITCH '" + kids[0].textContent.trim().slice(0, 25) + "'");
    else if(isT(kids[0]) && row1.some(k => !isT(k))) out.push(label + " SWITCH-LEADS-INPUT-ROW '" + kids[0].textContent.trim().slice(0, 25) + "'"); });
  if(root.scrollWidth > root.clientWidth + 2 && !root.querySelector(".adm-grid")) out.push(label + " H-OVERFLOW " + (root.scrollWidth - root.clientWidth));
  return out; };
const R = [], C = (l, r) => R.push(...check(l, r));
$("#do-login").click(); await W(400);
$("#adminbtn").click(); await W(250);
for(const s of ["users","trackers","unreg","events"]){ $('[data-asec="'+s+'"]').click(); await W(120); C("admin/" + s, $("#admmain")); }
$('[data-asec="server"]').click(); await W(100);
for(const t of $$("[data-astab]").map(b => b.dataset.astab)){ $('[data-astab="'+t+'"]').click(); await W(120); C("server/" + t, $("#admmain")); }
$('[data-asec="users"]').click(); await W(120); $$('#admmain [data-a="uedit"]')[4].click(); await W(400);
for(const t of $$("#adrpanel [data-adtab]").map(b => b.dataset.adtab)){ $('[data-adtab="'+t+'"]').click(); await W(120); C("account/" + t, $("#adrpanel")); }
$('[data-a="drclose"]').click(); await W(100); $('[data-asec="events"]').click(); await W(120); $('[data-a="eedit"]').click(); await W(400);
for(const t of $$("#adrpanel [data-adtab]").map(b => b.dataset.adtab)){ $('[data-adtab="'+t+'"]').click(); await W(120); C("rule/" + t, $("#adrpanel")); }
$('[data-a="drclose"]').click(); await W(100);
$("#adminbtn").click(); await W(250); C("live/list", $("#list"));
/* bottom panel (r33): each tab, a trip in the graph, then the left Events / History filtered to the asset */
$$("#rows [data-sel], #rows [data-i], #rows .row")[0].click(); await W(400);
for(const t of ["live", "graph", "messages"]){ $('#detail [data-tab="'+t+'"]').click(); await W(200); C("dock/" + t, $("#detail"));
  const p = $("#dp-pane"); if(!p.hidden && p.scrollWidth > p.clientWidth + 2) R.push("dock/" + t + " PANE-H-OVERFLOW");
  /* the header's divider keeps 12px+ clear of the asset name and tile */
  const hb = $(".dk-head").getBoundingClientRect().bottom, low = Math.max(...[...$$(".dk-row > *")].map(e => e.getBoundingClientRect().bottom));
  if(hb - low < 12) R.push("dock/" + t + " HEADER-LINE-TOUCH " + Math.round(hb - low)); }
/* Graph tab = speed chart only, as wide as the panel; trips live in History → Trips */
$('#detail [data-tab="graph"]').click(); await W(150);
if($("#detail .dk-trips")) R.push("dock/graph TRIP-LIST-STILL-THERE");
const sv = $("#detail .dk-g0 .chart svg"); if(sv && sv.getBoundingClientRect().width < $("#detail .dk-g0c").clientWidth - 4) R.push("dock/graph CHART-NOT-FULL-WIDTH");
$('#detail [data-tab="live"]').click(); await W(150); $('#detail [data-goto="trips"]').click(); await W(400); C("left/history-trips", $("#list"));
const tr = $("#hlog .htrips [data-trip]"); if(!tr) R.push("left/history NO-TRIPS-LIST");
else { tr.click(); await W(400); C("dock/trip", $("#detail")); if($("#gpanel").hidden) R.push("dock/trip GRAPH-NOT-SHOWN"); }
$('#tripbanner [data-act="live"]')?.click(); await W(200);
$('#hlog input[name="hsub"][value="route"]')?.click(); await W(250); C("left/history-shown", $("#list"));
if(!$("#hlog [data-hrow]")) R.push("left/history NO-ROUTE-LOG");
const hx = $("#lp-fleet .hl-scroll"); if(hx && hx.scrollWidth > hx.clientWidth + 2) R.push("left/history H-OVERFLOW");
for(const k of ["drive", "idle", "parking", "event"]){ $('#hlog [data-htype="' + k + '"]')?.click(); await W(120);
  if([...$$("#hlog .htl-r")].some(r => !r.classList.contains(k))) R.push("left/history FILTER-LEAK " + k); }
const fb = $("#hlog .htf"); if(fb && fb.scrollWidth > fb.clientWidth + 2) R.push("left/history FILTER-OVERFLOW");
$('#hlog [data-htype="all"]')?.click(); await W(120);
$('#ltabs [data-ltab="events"]').click(); await W(300); C("left/events", $("#list")); $("#lp-fleet [data-evrow]")?.click(); await W(300);
const ex = $("#lp-fleet .ev-scroll"); if(ex && ex.scrollWidth > ex.clientWidth + 2) R.push("left/events H-OVERFLOW");
$('#ltabs [data-ltab="vehicles"]').click(); await W(200); $('#detail [data-act="close"]')?.click(); await W(200);
/* r38: Places tab (each type), place form + groups, asset details table */
$('#ltabs [data-ltab="places"]').click(); await W(250);
for(const t of ["markers","routes","zones"]){ $('#lp-places input[value="'+t+'"]').click(); await W(150); C("left/places/" + t, $("#list"));
  const l = $("#lp-places .pl-scroll"); if(l && l.scrollWidth > l.clientWidth + 2) R.push("left/places/" + t + " H-OVERFLOW"); }
$("#lp-places [data-pledit]").click(); await W(200); C("places/properties", $("#plpanel")); $('#plpanel [data-pf="close"]').click(); await W(100);
$('#lp-places [data-pl="groups"]').click(); await W(200); C("places/groups", $("#pgmodal")); $('#pgmodal [data-pg="close"]').click(); await W(100);
$('#ltabs [data-ltab="vehicles"]').click(); await W(200);
$("#ldetails").click(); await W(250); C("assets/details", $("#odmodal"));
{ const sh = $("#odmodal .sheet").getBoundingClientRect(), bar = [...$("#odbar").children].map(e => e.getBoundingClientRect());
  if(Math.max(...bar.map(r => r.top)) - Math.min(...bar.map(r => r.top)) > 8) R.push("assets/details TOOLBAR-WRAPS");
  if(bar[0].left - sh.left < 12) R.push("assets/details TOOLBAR-TOUCHES-EDGE");
  $('#odmodal [data-od="cols"]').click(); await W(150); const m = $("#odmodal .cols-menu");
  if(m){ const r = m.getBoundingClientRect(); if(r.left < sh.left || r.right > sh.right || r.bottom > sh.bottom) R.push("assets/details MENU-OUT-OF-WINDOW"); }
  $('#odmodal [data-od="cols"]').click(); await W(100); }
$('#odmodal [data-od="close"]').click(); await W(100);
/* Share position manager: list and the new-link form */
$("#lshare").click(); await W(200); C("share/list", $("#shmodal")); $('#shmodal [data-sh="new"]').click(); await W(200); C("share/form", $("#shmodal")); $('#shmodal [data-sh="close"]').click(); await W(100);
/* Edit asset: Main · Icon tabs and the icon picker */
$("#rows [data-more]").click(); await W(120); $('#vmenu [data-vm="edit"]').click(); await W(200); C("asset/edit-main", $("#amodal"));
for(const t of ["icon","fuel","accuracy","sensors","service","custom","info"]){ $('[data-aftab="'+t+'"]').click(); await W(150); C("asset/edit-" + t, $("#amodal"));
  const fb = $("#asheet .form-body"); if(fb && fb.scrollWidth > fb.clientWidth + 2) R.push("asset/edit-" + t + " H-OVERFLOW"); }
$('[data-aftab="sensors"]').click(); await W(120); $('#asheet [data-obedit]').click(); await W(150); C("asset/sensor-dialog", $("#obmodal")); $('#obmodal [data-obx="close"]').click(); await W(80);
$('[data-aftab="service"]').click(); await W(120); $('#asheet [data-obedit]').click(); await W(150); C("asset/service-dialog", $("#obmodal")); $('#obmodal [data-obx="close"]').click(); await W(80);
$('[data-aftab="icon"]').click(); await W(150);
$('[data-aact="icpick"]').click(); await W(150); C("asset/icon-picker", $("#icmodal")); $('#icmodal [data-ic="close"]').click(); await W(80);
$('#amodal [data-aact="close"]').click(); await W(100);
/* notifications panel (r37) */
$("#bell").click(); await W(250); C("bell/panel", $("#ntfpop")); if($("#ntfpop").hidden) R.push("bell PANEL-NOT-OPEN");
document.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"})); await W(150);
$("#acct").click(); await W(200);
for(const s of $$("#setnav [data-snav]").map(b => b.dataset.snav)){ $('[data-snav="'+s+'"]').click(); await W(120);
  const subs = s === "objects" ? $$("[data-ssub]").map(b => b.dataset.ssub) : [null];
  for(const sub of subs){ if(sub){ $('[data-ssub="'+sub+'"]').click(); await W(120); } C("settings/" + s + (sub ? "/" + sub : ""), $("#setmain"));
    const add = $('[data-s="add"]'); if(add){ add.click(); await W(150); C("settings/" + s + (sub ? "/" + sub : "") + "/form", $("#setmain")); $('[data-s="back"]').click(); await W(100); } } }
console.log({R, errs:__errs, width:innerWidth});
return {R, errs:__errs, width:innerWidth};
})();
