// @ts-nocheck — imperative canvas engine, mounted by app/studio/page.tsx.
// Jo Brand design studio: a photographed blank tee, recoloured in the browser, with fabric.js layers
// clipped to the shirt and the photo's folds blended over the design so it sits in the cloth.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
let api; const L = () => api.lang;
import { STUDIO as S0 } from '../lib/dict';
import { asset } from '../lib/store';
const S = JSON.parse(JSON.stringify(S0));
const t = k => S[L()][k] ?? S.ar[k] ?? k;
const N = n => api.num(n);

const W = 800, H = 900;
const GAR = {"tee": {"front": {"cm": 8.4, "places": [["pChestR", 310, 235, 9], ["pChestC", 400, 265, 24], ["pChestL", 490, 235, 9], ["pFull", 400, 440, 32], ["pHem", 400, 770, 22], ["pSleeve", 700, 305, 7]]}, "back": {"cm": 8.4, "places": [["pNeck", 400, 135, 8], ["pUpper", 400, 250, 28], ["pFullB", 400, 450, 32], ["pHem", 400, 770, 22], ["pSleeve", 100, 305, 7]]}, "n": ["تيشيرت", "T-shirt", "قطن ٢٢٠ غم، قصّة عادية", "220gsm cotton, regular fit"]}, "hoodie": {"front": {"cm": 7.7, "places": [["pChestR", 315, 260, 9], ["pChestC", 399, 294, 24], ["pChestL", 483, 260, 9], ["pFull", 399, 406, 30], ["pHem", 399, 750, 22], ["pSleeve", 696, 492, 7]]}, "back": {"cm": 7.7, "places": [["pNeck", 399, 226, 8], ["pUpper", 399, 329, 28], ["pFullB", 399, 449, 32], ["pHem", 399, 758, 22], ["pSleeve", 104, 492, 7]]}, "n": ["هودي", "Hoodie", "قطن مخلوط بفليس، جيبة كنغر", "Cotton fleece, kangaroo pocket"]}, "sweat": {"front": {"cm": 9.0, "places": [["pChestR", 298, 264, 9], ["pChestC", 397, 297, 24], ["pChestL", 496, 264, 9], ["pFull", 397, 407, 30], ["pHem", 397, 744, 22], ["pSleeve", 696, 491, 7]]}, "back": {"cm": 9.0, "places": [["pNeck", 398, 109, 8], ["pUpper", 398, 236, 28], ["pFullB", 398, 449, 32], ["pHem", 398, 755, 22], ["pSleeve", 104, 491, 7]]}, "n": ["سويتشيرت", "Sweatshirt", "فليس قطني، أساور مضلّعة", "Cotton fleece, ribbed cuffs"]}, "scrub": {"front": {"cm": 7.54, "places": [["pChestR", 319, 260, 9], ["pChestC", 401, 295, 24], ["pChestL", 483, 260, 9], ["pFull", 401, 406, 30], ["pHem", 401, 749, 22], ["pSleeve", 649, 363, 7]]}, "back": {"cm": 7.33, "places": [["pNeck", 400, 109, 8], ["pUpper", 400, 237, 28], ["pFullB", 400, 449, 32], ["pHem", 400, 755, 22], ["pSleeve", 169, 381, 7]]}, "n": ["سكراب", "Scrub top", "قماش طبي، رقبة V وجيبة", "Poly-cotton, V-neck with pocket"]}, "coat": {"front": {"cm": 5.12, "places": [["pChestR", 343, 208, 9], ["pChestC", 399, 243, 24], ["pChestL", 455, 208, 9], ["pFull", 399, 363, 30], ["pHem", 399, 750, 22], ["pSleeve", 594, 346, 7]]}, "back": {"cm": 4.77, "places": [["pNeck", 398, 105, 8], ["pUpper", 398, 234, 28], ["pFullB", 398, 449, 32], ["pHem", 398, 758, 22], ["pSleeve", 211, 329, 7]]}, "n": ["لاب كوت", "Lab coat", "قطن وبوليستر، أكمام طويلة", "Cotton-poly twill, long sleeves"]}, "tote": {"front": {"cm": 12.29, "places": [["pCenter", 399, 622, 22], ["pFullBag", 399, 622, 32], ["pLow", 399, 764, 14]]}, "n": ["شنطة قماش", "Canvas tote", "كانفاس ثقيل، وجه واحد", "Heavy canvas, one printable face"]}};
const GORDER = ['tee','hoodie','sweat','scrub','coat','tote'];
const MAP = (g, v, k) => asset(`/img/${g}-${v}-${k}`);
const VM = (v) => ({ m:MAP(st.g, v, 'mask.png'), s:MAP(st.g, v, 'shade.jpg'), h:MAP(st.g, v, 'hi.jpg') });
const CMv = () => GAR[st.g][st.view].cm;
const PL = () => GAR[st.g][st.view].places;
const COLORS = [['#FFFFFF','أبيض','White'],['#1B1C1E','أسود','Black'],['#FEFCDE','كريمي جو','Jo cream'],['#07A3A8','تركواز جو','Jo turquoise'],['#0C4447','بترولي','Petrol'],['#1F2A44','كحلي','Navy'],['#D8C6A4','رملي','Sand'],['#6A6E4C','زيتي','Olive'],['#A2A4A8','رمادي','Grey'],['#6E1F2A','خمري','Maroon'],['#F2EDB5','أصفر الذيل','Tail yellow']];
const INKS = ['#0C4447','#07A3A8','#F2EDB5','#FFFFFF','#1B1C1E','#B23A2E','#D9A441','#3F6B3A','#2B4C8C','#E7B7C8'];
const FONTS = [['Aref Ruqaa','يا هلا'],['El Messiri','يا هلا'],['Reem Kufi','يا هلا'],['Lalezar','يا هلا'],['Cairo','يا هلا'],['Amiri','يا هلا'],['Rakkas','يا هلا'],['Marhey','يا هلا'],['Bebas Neue','HELLO'],['Playfair Display','Hello'],['Pacifico','Hello'],['Montserrat','HELLO'],['Permanent Marker','Hello'],['Anton','HELLO']];
const PROPS = ['jbKind','jbName','jbSrcW','jbSrcH','jbWhite','jbFont'];
const ICON = {
  garment:'<path d="M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3c-.6 1.4-2 2.2-4 2.2S8.6 5.4 8 4z"/>',
  image:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 17"/><circle cx="15.5" cy="9.5" r="1.5"/>',
  text:'<path d="M5 6h14M12 6v13M9 19h6"/>',
  draw:'<path d="M4 20c2-.2 3.4-1 4.3-1.9L19 7.4a2 2 0 0 0-2.8-2.8L5.5 15.3C4.6 16.2 4.2 17.8 4 20z"/><path d="M14.5 6.5l3 3"/>',
  layers:'<path d="M12 4l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>'
};
const docked = () => !matchMedia('(max-width:900px) and (orientation:portrait)').matches;
const svg = p => `<svg viewBox="0 0 24 24">${p}</svg>`;

let keysBound = false, resizeBound = false;
let fab, canvas, zoom = 1, loading = false, base, ovS, ovH;
const st = { g:'tee', view:'front', color:'#FFFFFF', method:'print', tool:null, json:{ front:null, back:null }, hist:{ front:[], back:[] }, fut:{ front:[], back:[] }, ink:'#0C4447', font:'Aref Ruqaa', outline:'#FFFFFF', brush:'pen', bw:6, bc:'#0C4447' };

const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('fabric')); document.head.appendChild(s); });
function loadFonts(){
  if ($('#jbFonts')) return;
  const l = document.createElement('link'); l.id = 'jbFonts'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?' + FONTS.map(([f]) => 'family=' + f.replace(/ /g, '+')).join('&') + '&display=swap';
  document.head.appendChild(l);
}
const isAr = s => /[\u0600-\u06FF]/.test(s);

export async function init(a){
  api = a; loadFonts();
  fab = (await import('fabric')).fabric; fab.filterBackend = new fab.Canvas2dFilterBackend();
  Object.assign(fab.Object.prototype, { transparentCorners:false, cornerColor:'#FFFEF4', cornerStrokeColor:'#0A7C80', borderColor:'#0A7C80', cornerStyle:'circle', cornerSize:13, padding:6, borderScaleFactor:1.5 });
  canvas = new fab.Canvas('fab', { preserveObjectStacking:true, enableRetinaScaling:true, stopContextMenu:true, selectionColor:'rgba(7,163,168,.08)', selectionBorderColor:'#0A7C80' });
  const wr = canvas.wrapperEl;
  base = document.createElement('div'); base.className = 'base';
  ovS = new Image(); ovS.className = 'ov sh'; ovS.alt = '';
  ovH = new Image(); ovH.className = 'ov hi'; ovH.alt = '';
  wr.insertBefore(base, canvas.lowerCanvasEl);
  wr.insertBefore(ovS, canvas.upperCanvasEl); wr.insertBefore(ovH, canvas.upperCanvasEl);
  try { const sv = JSON.parse(localStorage.getItem('jb_studio') || 'null'); if (sv && GAR[sv.g]){ st.g = sv.g; st.color = sv.color || st.color; st.method = sv.method || st.method; st.json = { front:sv.json?.front || null, back:sv.json?.back || null }; } } catch {}
  $('#views [data-view=back]').hidden = !GAR[st.g].back;
  buildRail(); bindCanvas(); bindTop();
  await setView('front', true);
  if (!st.json.front) seed();
  setColor(st.color);
  fit(); if (!resizeBound){ resizeBound = true; addEventListener('resize', () => { if (!$('#stage')) return; fit(); if (docked() && !st.tool) openTool('garment'); }); } new ResizeObserver(() => fit()).observe($('#stage'));
  $('#stLoading').hidden = true;
  api.onLang(() => { buildRail(); renderPanel(); mini(); });
  applyCfg(); api.onGarments(applyCfg);
}
export function resume(){ fit(); }

/* ---------- stage ---------- */
function fit(){
  if (!canvas) return;
  const r = $('#stage').getBoundingClientRect(); if (!r.width) return;
  const s = Math.min((r.width - 40) / W, (r.height - 70) / H) * zoom;
  canvas.setDimensions({ width:Math.round(W * s), height:Math.round(H * s) });
  canvas.setZoom(s);
  $('#stage').style.overflow = zoom > 1 ? 'auto' : 'hidden';
  $('#tee').style.margin = 'auto';
  canvas.requestRenderAll();
}
$('#zIn').onclick = () => { zoom = Math.min(2.2, zoom + 0.4); fit(); };
$('#zOut').onclick = () => { zoom = Math.max(1, zoom - 0.4); fit(); };

function lum(hex){ const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255; return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function setColor(c){
  st.color = c; base.style.backgroundColor = c; if (canvas) persist();
  const l = lum(c); ovH.style.opacity = l < 0.08 ? 0.34 : l < 0.3 ? 0.24 : l < 0.6 ? 0.12 : 0.04;
}

function maskImg(view){ return new Promise(res => fab.Image.fromURL(VM(view).m, img => { img.set({ left:0, top:0, originX:'left', originY:'top', scaleX:W / img.width, scaleY:H / img.height, absolutePositioned:true }); res(img); })); }
const masks = {};
async function setView(v, first){
  if (!first){ st.json[st.view] = snap(); }
  st.view = v;
  $$('#views button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  base.style.webkitMaskImage = base.style.maskImage = `url(${VM(v).m})`;
  ovS.src = VM(v).s; ovH.src = VM(v).h;
  const mk = st.g + v; masks[mk] = masks[mk] || await maskImg(v);
  canvas.clipPath = masks[mk];
  loading = true;
  await new Promise(res => { if (st.json[v]) canvas.loadFromJSON(st.json[v], res); else { canvas.clear(); res(); } });
  canvas.clipPath = masks[mk];
  canvas.getObjects().forEach(o => { if (o.jbFont) ensureFont(o, o.jbFont); });
  loading = false; canvas.discardActiveObject(); canvas.requestRenderAll();
  updHist(); renderPanel(); mini();
}

function seed(){
  const tx = new fab.Text(t('seed'), { fontFamily:'Aref Ruqaa', fontSize:84, fill:'#0C4447', left:400, top:262, originX:'center', originY:'center', jbKind:'text', jbFont:'Aref Ruqaa', direction:'rtl' });
  canvas.add(tx); ensureFont(tx, 'Aref Ruqaa');
  st.hist.front = []; st.fut.front = []; updHist();
}

function ensureFont(o, f){
  if (!document.fonts || !document.fonts.load) return;
  document.fonts.load(`60px "${f}"`, o.text || 'a').then(() => { fab.util.clearFabricFontCache(f); o.set('fontFamily', f); o.initDimensions && o.initDimensions(); o.setCoords(); canvas.requestRenderAll(); mini(); }).catch(() => {});
}

/* ---------- history ---------- */
const snap = () => { const cp = canvas.clipPath; canvas.clipPath = null; const s = JSON.stringify(canvas.toJSON(PROPS)); canvas.clipPath = cp; return s; };
let last = null;
function persist(){ try { localStorage.setItem('jb_studio', JSON.stringify({ g:st.g, color:st.color, method:st.method, json:{ ...st.json, [st.view]:snap() } })); } catch {} }
function record(){
  if (loading) return;
  persist();
  const s = snap(), h = st.hist[st.view];
  if (last === null) last = s;
  if (s === last) return;
  h.push(last); if (h.length > 60) h.shift();
  st.fut[st.view] = []; last = s; updHist();
}
function updHist(){ last = snap(); $('#undoBtn').disabled = !st.hist[st.view].length; $('#redoBtn').disabled = !st.fut[st.view].length; }
function restore(s){ loading = true; canvas.loadFromJSON(s, () => { canvas.clipPath = masks[st.g + st.view]; canvas.getObjects().forEach(o => { if (o.jbFont) ensureFont(o, o.jbFont); }); loading = false; last = s; canvas.requestRenderAll(); $('#undoBtn').disabled = !st.hist[st.view].length; $('#redoBtn').disabled = !st.fut[st.view].length; renderPanel(); mini(); }); }
function undo(){ const h = st.hist[st.view]; if (!h.length) return; st.fut[st.view].push(snap()); restore(h.pop()); }
function redo(){ const f = st.fut[st.view]; if (!f.length) return; st.hist[st.view].push(snap()); restore(f.pop()); }

function bindTop(){
  $('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
  $$('#views button').forEach(b => b.onclick = () => { if (b.dataset.view !== st.view) setView(b.dataset.view); });
  $('#quoteBtn').onclick = openQuote;
  $('#prevBtn').onclick = openPreview;
  if (keysBound) return; keysBound = true;
  addEventListener('keydown', e => {
    if (!$('#v-studio') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && canvas.getActiveObject()){ e.preventDefault(); delSel(); }
  });
}

function bindCanvas(){
  ['object:added','object:removed','object:modified'].forEach(ev => canvas.on(ev, () => { record(); if (st.tool === 'layers') renderPanel(); }));
  canvas.on('selection:created', onSel); canvas.on('selection:updated', onSel); canvas.on('selection:cleared', () => { mini(); if (['text','image','layers'].includes(st.tool)) renderPanel(); });
  canvas.on('object:scaling', mini); canvas.on('object:moving', mini); canvas.on('object:rotating', mini);
  const stage = $('#stage');
  stage.addEventListener('dragover', e => { e.preventDefault(); });
  stage.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) addFile(f); });
}
function onSel(){
  const o = canvas.getActiveObject(); mini();
  if (!o) return;
  if (o.jbKind === 'text' && st.tool !== 'text') openTool('text');
  else if (o.jbKind === 'image' && st.tool !== 'image') openTool('image');
  else if (['text','image','layers'].includes(st.tool)) renderPanel();
}

/* ---------- rail + panels ---------- */
const TOOLS = ['garment','image','text','layers'];
const TL = { garment:'tGarment', image:'tImage', text:'tText', draw:'tDraw', layers:'tLayers' };
function buildRail(){
  $('#rail2').innerHTML = TOOLS.map(k => `<button data-tool="${k}" aria-pressed="${st.tool === k}">${svg(ICON[k])}<span>${t(TL[k])}</span></button>`).join('');
  $$('#rail2 button').forEach(b => b.onclick = () => openTool(st.tool === b.dataset.tool && !docked() ? null : b.dataset.tool));
}
function openTool(k){
  st.tool = k;
  $$('#rail2 button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === k)));
  $('#panel').classList.toggle('off', !k);
  renderPanel();
}
function renderPanel(){
  const p = $('#panel'), k = st.tool;
  if (!k){ if (docked()){ st.tool = 'garment'; return openTool('garment'); } return; }
  const close = `<button class="ico sheetx" id="sheetX" aria-label="${t('close')}" style="color:var(--ink)"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  p.innerHTML = close + ({ garment:pGarment, image:pImage, text:pText, layers:pLayers }[k])();
  $('#sheetX').onclick = () => openTool(null);
  ({ garment:bGarment, image:bImage, text:bText, layers:bLayers }[k])();
}
const seg = (id, items, cur) => `<div class="segs" id="${id}">${items.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
const swatches = (id, list, cur, named) => `<div class="sws" id="${id}">${list.map(c => { const hex = named ? c[0] : c, nm = named ? (L() === 'ar' ? c[1] : c[2]) : hex; return `<button class="sw" data-c="${hex}" style="background:${hex}" aria-label="${esc(nm)}" title="${esc(nm)}" aria-pressed="${hex.toLowerCase() === String(cur).toLowerCase()}"></button>`; }).join('')}<input type="color" id="${id}C" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#000000'}" aria-label="${t('custom')}"></div>`;
const bindSw = (id, fn) => { $$(`#${id} .sw`).forEach(b => b.onclick = () => { fn(b.dataset.c); $$(`#${id} .sw`).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }); $(`#${id}C`).oninput = e => { fn(e.target.value); $$(`#${id} .sw`).forEach(x => x.setAttribute('aria-pressed', 'false')); }; };

function pGarment(){
  const g = GAR[st.g], cf = api.gcfg(), on = GORDER.filter(k => cf[k].on), cols = cf[st.g].colors;
  return `<h3>${t('garmentH')}</h3><div class="pp">
    <div><span class="lb">${t('pieceH')}</span><div class="gpick">${on.map(k => `<button data-g="${k}" aria-pressed="${k === st.g}"><img src="${MAP(k, 'front', 'shade.jpg')}" alt=""><span>${esc(cf[k][L() === 'ar' ? 'ar' : 'en'])}</span></button>`).join('')}</div><p class="pnote" style="margin-top:8px">${esc(g.n[L() === 'ar' ? 2 : 3])}</p></div>
    <div><span class="lb">${t('method')}</span>${seg('mSeg', [['print', t('print')], ['emb', t('emb')]], st.method)}<p class="pnote" style="margin-top:10px">${st.method === 'emb' ? t('embNote') : t('printNote')}</p></div>
    <div><span class="lb">${t('colorH')}</span>${swatches('gSw', cols, st.color, true)}</div></div>`;
}
function bGarment(){
  $$('#mSeg button').forEach(b => b.onclick = () => { st.method = b.dataset.v; applyMethod(); renderPanel(); });
  $$('.gpick button').forEach(b => b.onclick = () => setGarment(b.dataset.g));
  bindSw('gSw', setColor);
}
async function setGarment(g){
  if (g === st.g) return;
  st.json[st.view] = snap();
  st.g = g;
  const one = !GAR[g].back;
  $('#views [data-view=back]').hidden = one;
  await setView(one ? 'front' : st.view, true);
  const cols = api.gcfg()[g].colors; if (!cols.some(c => c[0].toLowerCase() === st.color.toLowerCase())) setColor(cols[0][0]);
  persist(); renderPanel();
}
const embShadow = () => new fab.Shadow({ color:'rgba(0,0,0,.38)', blur:2.5, offsetX:0.8, offsetY:1.4 });
function applyMethod(){ canvas.getObjects().forEach(o => o.set('shadow', st.method === 'emb' ? embShadow() : null)); canvas.requestRenderAll(); record(); }

/* image */
function dpiOf(o){ if (!o || o.jbKind !== 'image') return null; const wcm = o.getScaledWidth() / CMv(); return { d:Math.round(o.jbSrcW / (wcm / 2.54)), wcm, hcm:o.getScaledHeight() / CMv() }; }
const dpiLevel = d => d >= 150 ? 'good' : d >= 100 ? 'ok' : 'low';
function pImage(){
  const o = canvas.getActiveObject(), img = o && o.jbKind === 'image' ? o : null, q = dpiOf(img);
  return `<h3>${t('imageH')}</h3><div class="pp">
    <label class="drop" id="dropZ"><input type="file" id="imgIn" accept="image/png,image/jpeg,image/webp" hidden>${svg(ICON.image).replace('<svg', '<svg style="width:30px;height:30px;fill:none;stroke:var(--teal-d);stroke-width:1.5"')}<b>${t('drop')}</b><span>${t('dropSub')}</span></label>
    ${img ? `<div class="dpibox ${dpiLevel(q.d)}"><span class="dot"></span><div><b>${t(dpiLevel(q.d))} · ${N(q.d)} ${t('dpi')}</b>${t({ good:'dpiGood', ok:'dpiOk', low:'dpiLow' }[dpiLevel(q.d)])}<br><span style="opacity:.8">${N(q.wcm.toFixed(1))} × ${N(q.hcm.toFixed(1))} ${t('cm')}</span></div></div>
    <label class="tg"><span>${t('removeWhite')}</span><input type="checkbox" id="rmW" ${img.jbWhite ? 'checked' : ''}></label>` : ''}
    <div><span class="lb">${t('placeH')}</span><div class="place">${PL().map(([k], i) => `<button data-pl="${i}">${t(k)}</button>`).join('')}</div></div></div>`;
}
function bImage(){
  $('#imgIn').onchange = e => { const f = e.target.files[0]; if (f) addFile(f); e.target.value = ''; };
  const dz = $('#dropZ'); dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over'); dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) addFile(f); };
  const rm = $('#rmW'); if (rm) rm.onchange = () => { const o = canvas.getActiveObject(); setWhite(o, rm.checked); };
  $$('[data-pl]').forEach(b => b.onclick = () => place(PL()[+b.dataset.pl]));
}
function setWhite(o, on){
  if (!o) return; o.jbWhite = on;
  o.filters = on ? [new fab.Image.filters.RemoveColor({ color:'#FFFFFF', distance:0.14 })] : [];
  o.applyFilters(); canvas.requestRenderAll(); record();
}
function place(pl){
  let o = canvas.getActiveObject();
  if (!o){ const objs = canvas.getObjects(); o = objs[objs.length - 1]; }
  if (!o) return;
  const [, x, y, wcm] = pl, w = wcm * CMv(), s = w / o.width;
  o.set({ originX:'center', originY:'center', left:x, top:y, scaleX:s * Math.sign(o.scaleX || 1), scaleY:s, angle:0 });
  o.setCoords(); canvas.setActiveObject(o); canvas.requestRenderAll(); record(); renderPanel(); mini();
}
function addFile(f){
  if (!/^image\//.test(f.type)) return;
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => decideImage(im, rd.result); im.src = rd.result; };
  rd.readAsDataURL(f);
}
function decideImage(im, url){
  const nw = im.naturalWidth, nh = im.naturalHeight;
  if (Math.max(nw, nh) < 160){ api.toast(t('tooSmall')); return; }
  const def = st.view === 'front' ? 24 : 28, wcm = Math.min(def, 32 * nw / Math.max(nw, nh * 0.9)), d = Math.round(nw / (wcm / 2.54));
  const maxcm = Math.floor(nw / 150 * 2.54 * 10) / 10;
  if (d >= 150){ addImage(url, nw, nh, wcm); api.toast(t('imgOkToast')); return; }
  const dlg = $('#dpiDlg');
  $('#dpiIn').innerHTML = `<div class="dpibox low"><span class="dot"></span><div><b>${t('dlgTitle')}</b>${t('dlgBody').replace('{d}', N(d)).replace('{w}', N(wcm.toFixed(0)))}</div></div>
    <img src="${url}" alt="" style="max-height:200px;object-fit:contain;border-radius:12px;background:var(--sand)">
    <button class="btn solid" id="dFit">${t('dlgFit').replace('{m}', N(maxcm))}</button><button class="btn ghost ln" id="dKeep">${t('dlgKeep')}</button><button class="btn ghost ln" id="dOther">${t('dlgOther')}</button>`;
  $('#dFit').onclick = () => { dlg.close(); addImage(url, nw, nh, Math.max(3, maxcm)); };
  $('#dKeep').onclick = () => { dlg.close(); addImage(url, nw, nh, wcm); };
  $('#dOther').onclick = () => { dlg.close(); openTool('image'); setTimeout(() => $('#imgIn')?.click(), 50); };
  dlg.showModal();
}
function addImage(url, nw, nh, wcm){
  // keep a print copy up to 2400px so saved designs stay light
  let src = url;
  if (Math.max(nw, nh) > 2000){ const k = 2000 / Math.max(nw, nh), c = document.createElement('canvas'); c.width = Math.round(nw * k); c.height = Math.round(nh * k); const im = new Image(); im.src = url; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); src = c.toDataURL('image/png'); }
  fab.Image.fromURL(src, img => {
    const s = (wcm * CMv()) / img.width, pl = PL()[1];
    img.set({ originX:'center', originY:'center', left:pl[1], top:st.view === 'front' ? 330 : 360, scaleX:s, scaleY:s, jbKind:'image', jbSrcW:nw, jbSrcH:nh, jbName:'' });
    if (st.method === 'emb') img.set('shadow', embShadow());
    canvas.add(img); canvas.setActiveObject(img); canvas.requestRenderAll(); openTool('image');
  });
}

/* text */
function pText(){
  const o = canvas.getActiveObject(), tx = o && o.jbKind === 'text' ? o : null;
  const fill = tx ? tx.fill : st.ink, font = tx ? tx.jbFont : st.font, ar = tx ? isAr(tx.text) : true;
  return `<h3>${t('textH')}</h3><div class="pp">
    <div><textarea class="stx" id="txIn" placeholder="${t('textPh')}" dir="auto">${esc(tx ? tx.text : '')}</textarea>${tx ? `<p class="pnote" style="margin-top:6px">${t('updText')}</p>` : `<button class="wbtn" id="txAdd" style="margin-top:10px">${t('addText')}</button>`}</div>
    <div><span class="lb">${t('font')}</span><div class="fonts" id="fontG">${FONTS.map(([f, s]) => `<button data-f="${esc(f)}" aria-pressed="${f === font}" style="font-family:'${esc(f)}'">${esc(tx && isAr(tx.text) === isAr(s) ? (tx.text.split('\n')[0].slice(0, 10) || s) : s)}</button>`).join('')}</div></div>
    <div><span class="lb">${t('color')}</span>${swatches('tSw', INKS, fill)}</div>
    ${tx ? `<div><label class="tg"><span>${t('outline')}</span><input type="checkbox" id="olOn" ${tx.strokeWidth > 0 && tx.stroke ? 'checked' : ''}></label>${tx.strokeWidth > 0 && tx.stroke ? `${swatches('oSw', INKS, tx.stroke)}<span class="lb" style="margin-top:12px">${t('outlineW')}</span><input type="range" id="olW" min="1" max="10" step="0.5" value="${tx.strokeWidth}">` : ''}</div>
    <div><span class="lb">${t('align')}</span>${seg('alSeg', [['right', '⟶|'], ['center', '|⟷|'], ['left', '|⟵']].map(([v, l]) => [v, l]), tx.textAlign)}</div>
    ${!ar ? `<div><span class="lb">${t('spacing')}</span><input type="range" id="spc" min="-50" max="600" step="10" value="${tx.charSpacing || 0}"></div>` : ''}
    <div><span class="lb">${t('placeH')}</span><div class="place">${PL().map(([k], i) => `<button data-pl="${i}">${t(k)}</button>`).join('')}</div></div>` : ''}
  </div>`;
}
function bText(){
  const get = () => { const o = canvas.getActiveObject(); return o && o.jbKind === 'text' ? o : null; };
  const inp = $('#txIn');
  inp.oninput = () => { const o = get(); if (!o) return; const v = inp.value || ' '; o.set({ text:v, direction:isAr(v) ? 'rtl' : 'ltr' }); if (isAr(v)) o.set('charSpacing', 0); o.initDimensions(); o.setCoords(); canvas.requestRenderAll(); mini(); };
  inp.onchange = () => record();
  const add = $('#txAdd');
  if (add) add.onclick = () => {
    const v = inp.value.trim(); if (!v){ inp.focus(); return; }
    const o = new fab.Text(v, { fontFamily:st.font, jbFont:st.font, fontSize:72, fill:st.ink, textAlign:'center', direction:isAr(v) ? 'rtl' : 'ltr', left:400, top:(st.view === 'front' ? 280 : 260) + Math.min(3, canvas.getObjects().filter(x => x.jbKind === 'text').length) * 110, originX:'center', originY:'center', jbKind:'text', paintFirst:'stroke', strokeLineJoin:'round' });
    if (st.method === 'emb') o.set('shadow', embShadow());
    const maxW = 30 * CMv(); canvas.add(o); if (o.width > maxW) o.scale(maxW / o.width);
    canvas.setActiveObject(o); ensureFont(o, st.font); renderPanel();
  };
  $$('#fontG button').forEach(b => b.onclick = () => { st.font = b.dataset.f; const o = get(); $$('#fontG button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (o){ o.jbFont = st.font; o.set('fontFamily', st.font); ensureFont(o, st.font); record(); } });
  bindSw('tSw', c => { st.ink = c; const o = get(); if (o){ o.set('fill', c); canvas.requestRenderAll(); record(); } });
  const ol = $('#olOn'); if (ol) ol.onchange = () => { const o = get(); o.set({ stroke:ol.checked ? (lum(o.fill) > 0.5 ? '#0C4447' : '#FFFFFF') : null, strokeWidth:ol.checked ? 3 : 0, paintFirst:'stroke', strokeLineJoin:'round' }); o.initDimensions(); canvas.requestRenderAll(); record(); renderPanel(); };
  if ($('#oSw')) bindSw('oSw', c => { const o = get(); o.set('stroke', c); canvas.requestRenderAll(); record(); });
  const ow = $('#olW'); if (ow) ow.oninput = () => { const o = get(); o.set('strokeWidth', +ow.value); o.initDimensions(); canvas.requestRenderAll(); }; if (ow) ow.onchange = record;
  $$('#alSeg button').forEach(b => b.onclick = () => { const o = get(); o.set('textAlign', b.dataset.v); canvas.requestRenderAll(); record(); $$('#alSeg button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  const sp = $('#spc'); if (sp){ sp.oninput = () => { const o = get(); o.set('charSpacing', +sp.value); o.initDimensions(); o.setCoords(); canvas.requestRenderAll(); }; sp.onchange = record; }
  $$('[data-pl]').forEach(b => b.onclick = () => place(PL()[+b.dataset.pl]));
}

/* layers */
const kindName = o => o.jbKind === 'text' ? `${t('text')}: ${o.text.split('\n')[0].slice(0, 18)}` : o.jbKind === 'image' ? t('image') : t('drawing');
function pLayers(){
  const objs = canvas.getObjects().slice().reverse(), a = canvas.getActiveObject();
  return `<h3>${t('layersH')} · ${t(st.view)}</h3><div class="pp">${objs.length ? `<ul class="lys">${objs.map(o => { const i = canvas.getObjects().indexOf(o); return `<li class="${o === a ? 'on' : ''}"><button class="nm" data-ly="${i}" style="${o.jbKind === 'text' ? `font-family:'${esc(o.jbFont)}'` : ''}">${esc(kindName(o))}${o.jbKind === 'image' ? `<small>${N(dpiOf(o).d)} ${t('dpi')} · ${N(dpiOf(o).wcm.toFixed(1))} ${t('cm')}</small>` : ''}</button><button class="x" data-lu="${i}" aria-label="${t('up')}"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button><button class="x" data-ld="${i}" aria-label="${t('down')}"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><button class="x" data-lx="${i}" aria-label="${t('del')}"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button></li>`; }).join('')}</ul>` : `<p class="pnote">${t('noLayers')}</p>`}</div>`;
}
function bLayers(){
  const O = () => canvas.getObjects();
  $$('[data-ly]').forEach(b => b.onclick = () => { canvas.setActiveObject(O()[+b.dataset.ly]); canvas.requestRenderAll(); renderPanel(); mini(); });
  $$('[data-lu]').forEach(b => b.onclick = () => { O()[+b.dataset.lu].bringForward(); canvas.requestRenderAll(); record(); renderPanel(); });
  $$('[data-ld]').forEach(b => b.onclick = () => { O()[+b.dataset.ld].sendBackwards(); canvas.requestRenderAll(); record(); renderPanel(); });
  $$('[data-lx]').forEach(b => b.onclick = () => { canvas.remove(O()[+b.dataset.lx]); canvas.discardActiveObject(); canvas.requestRenderAll(); renderPanel(); mini(); });
}

/* ---------- selection toolbar ---------- */
function delSel(){ const o = canvas.getActiveObject(); if (!o) return; (o.type === 'activeSelection' ? o.getObjects() : [o]).forEach(x => canvas.remove(x)); canvas.discardActiveObject(); canvas.requestRenderAll(); mini(); if (st.tool) renderPanel(); }
function mini(){
  const m = $('#mini'), o = canvas && canvas.getActiveObject();
  if (!o){ m.hidden = true; return; }
  const w = o.getScaledWidth() / CMv(), h = o.getScaledHeight() / CMv(), q = dpiOf(o);
  m.hidden = false;
  m.innerHTML = `<span class="chip">${N(w.toFixed(1))} × ${N(h.toFixed(1))} ${t('cm')}</span>${q ? `<span class="chip ${dpiLevel(q.d)}">${t(dpiLevel(q.d))} · ${N(q.d)}</span>` : ''}
    <button data-m="dup" aria-label="${t('dup')}" title="${t('dup')}">${svg('<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>')}</button>
    <button data-m="flip" aria-label="${t('flip')}" title="${t('flip')}">${svg('<path d="M12 4v16M8 7L4 12l4 5V7zM16 7l4 5-4 5V7z"/>')}</button>
    <button data-m="center" aria-label="${t('center')}" title="${t('center')}">${svg('<path d="M12 3v18M7 8h10v8H7z"/>')}</button>
    <button data-m="up" aria-label="${t('up')}" title="${t('up')}">${svg('<path d="M6 15l6-6 6 6"/>')}</button>
    <button data-m="down" aria-label="${t('down')}" title="${t('down')}">${svg('<path d="M6 9l6 6 6-6"/>')}</button>
    <button data-m="del" aria-label="${t('del')}" title="${t('del')}">${svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>')}</button>`;
  $$('#mini [data-m]').forEach(b => b.onclick = () => {
    const a = canvas.getActiveObject(); if (!a) return;
    const k = b.dataset.m;
    if (k === 'del') return delSel();
    if (k === 'dup'){ a.clone(c => { c.set({ left:a.left + 24, top:a.top + 24 }); PROPS.forEach(p => c[p] = a[p]); if (c.jbKind === 'image' && a.filters?.length){ c.filters = a.filters; c.applyFilters(); } canvas.add(c); canvas.setActiveObject(c); canvas.requestRenderAll(); mini(); }, PROPS); return; }
    if (k === 'flip') a.set('flipX', !a.flipX);
    if (k === 'center'){ a.set({ originX:'center', left:400 }); }
    if (k === 'up') a.bringForward(); if (k === 'down') a.sendBackwards();
    a.setCoords(); canvas.requestRenderAll(); record(); mini(); if (st.tool === 'layers') renderPanel();
  });
}

/* ---------- composite renders for the quote ---------- */
const imgP = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
async function designCanvas(view){
  if (view === st.view){ canvas.discardActiveObject(); canvas.renderAll(); return canvas.toCanvasElement(1 / canvas.getZoom()); }
  const sc = new fab.StaticCanvas(null, { width:W, height:H, enableRetinaScaling:false });
  masks[st.g + view] = masks[st.g + view] || await maskImg(view);
  if (st.json[view]) await new Promise(res => sc.loadFromJSON(st.json[view], res));
  sc.clipPath = masks[st.g + view]; sc.renderAll();
  await new Promise(r => setTimeout(r, 30)); sc.renderAll();
  return sc.toCanvasElement(1);
}
async function composite(view, outW, clear){
  const [d, m, s, h] = await Promise.all([designCanvas(view), imgP(VM(view).m), imgP(VM(view).s), imgP(VM(view).h)]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = st.color; x.fillRect(0, 0, W, H);
  x.drawImage(d, 0, 0, W, H);
  x.globalCompositeOperation = 'multiply'; x.drawImage(s, 0, 0, W, H);
  x.globalCompositeOperation = 'screen'; x.globalAlpha = +ovH.style.opacity || 0.1; x.drawImage(h, 0, 0, W, H); x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0, W, H);
  const o = document.createElement('canvas'); o.width = outW; o.height = Math.round(outW * H / W); const y = o.getContext('2d');
  if (!clear){ y.fillStyle = '#F6F2D3'; y.fillRect(0, 0, o.width, o.height); }
  const pad = outW * 0.04; y.drawImage(c, pad, pad, o.width - pad * 2, o.height - pad * 2);
  return clear ? o.toDataURL('image/png') : o.toDataURL('image/jpeg', 0.86);
}
function viewInfo(){
  st.json[st.view] = snap();
  const used = [], els = { n:0, low:false };
  ['front','back'].filter(v => GAR[st.g][v]).forEach(v => { const j = st.json[v] ? JSON.parse(st.json[v]) : null; const objs = j ? j.objects || [] : []; if (objs.length) used.push(v); els.n += objs.length; objs.forEach(o => { if (o.jbKind === 'image'){ const wcm = (o.width * Math.abs(o.scaleX)) / CMv(); if (o.jbSrcW / (wcm / 2.54) < 100) els.low = true; } }); });
  return { used, ...els };
}

/* ---------- quote ---------- */
const SIZES = ['XS','S','M','L','XL','XXL'];
const CHESTS = { XS:48, S:50, M:53, L:56, XL:59, XXL:62 };
async function openQuote(){
  const info = viewInfo();
  if (!info.n){ api.toast(t('emptyDesign')); return; }
  const dlg = $('#qd'), box = $('#qdIn'), sz = {};
  box.innerHTML = `<div style="display:flex;justify-content:center;padding:40px"><img src="${asset('/img/tail.png')}" alt="" style="width:90px;animation:swim2 2.4s ease-in-out infinite"></div>`;
  dlg.showModal();
  const shots = {}; for (const v of info.used) shots[v] = await composite(v, 560);
  const sizes = st.g === 'tote' ? ['One'] : SIZES;
  const draw = () => {
    const tot = Object.values(sz).reduce((a, b) => a + b, 0);
    box.innerHTML = `<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><h2>${t('quoteH')}</h2><p style="margin-top:6px">${t('quoteSub')}</p></div><button class="ico" id="qdX" aria-label="${t('close')}" style="flex:none;color:var(--ink)"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="shots">${info.used.map(v => `<figure style="margin:0"><img src="${shots[v]}" alt="${t(v)}"><figcaption style="font-size:13px;color:var(--muted);text-align:center;margin-top:4px">${t(v)}</figcaption></figure>`).join('')}</div>
      <p style="font-size:14px;color:var(--ink)">${t(st.method)} · <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${st.color};border:1px solid var(--line);vertical-align:-1px"></span></p>
      ${info.low ? `<div class="dpibox low"><span class="dot"></span><div>${t('lowWarn')}</div></div>` : ''}
      <form id="qForm" style="display:flex;flex-direction:column;gap:14px">
        <div><div class="szhead"><span class="lb" style="margin:0">${t('sizes')}</span>${tot ? `<span class="sztot">${N(tot)} ${t('pcs')}</span>` : ''}</div><div class="szgrid">${sizes.map(z => `<div class="sz ${sz[z] ? 'on' : ''}" data-zt="${z}"><b>${z === 'One' ? t('oneSize') : z}</b>${CHESTS[z] ? `<small>${t('chestS')} ${N(CHESTS[z])} ${t('cm')}</small>` : '<small>&nbsp;</small>'}<div class="stp"><button type="button" data-zm="${z}" aria-label="−" ${sz[z] ? '' : 'disabled'}>−</button><span>${N(sz[z] || 0)}</span><button type="button" data-zp="${z}" aria-label="+">+</button></div></div>`).join('')}</div></div>
        <div class="prow"><label class="fld"><span>${t('name')}</span><input id="qName" autocomplete="name" value="${esc(dlg.dataset.n || api.me()?.name || '')}"></label><label class="fld"><span>${t('phone')}</span><input id="qPhone" type="tel" dir="ltr" autocomplete="tel" value="${esc(dlg.dataset.p || api.me()?.phone || '')}"></label></div>
        ${api.me() ? '' : `<label class="fld"><span>${t('pass')}</span><input id="qPass" type="password" minlength="4" autocomplete="new-password"></label><p class="pnote" style="margin-top:-6px">${t('passNote')}</p>`}
        <label class="fld"><span>${t('notes')}</span><textarea id="qNotes">${esc(dlg.dataset.o || '')}</textarea></label>
        <button class="btn solid" type="submit">${t('send')}</button>
      </form>`;
    $('#qdX').onclick = () => dlg.close();
    const keep = () => { dlg.dataset.n = $('#qName').value; dlg.dataset.p = $('#qPhone').value; dlg.dataset.o = $('#qNotes').value; };
    $$('[data-zp]').forEach(b => b.onclick = e => { e.stopPropagation(); keep(); sz[b.dataset.zp] = (sz[b.dataset.zp] || 0) + 1; draw(); });
    $$('[data-zm]').forEach(b => b.onclick = e => { e.stopPropagation(); keep(); sz[b.dataset.zm] = Math.max(0, (sz[b.dataset.zm] || 0) - 1); draw(); });
    $$('[data-zt]').forEach(d => d.onclick = e => { if (e.target.closest('button')) return; keep(); if (!sz[d.dataset.zt]) { sz[d.dataset.zt] = 1; draw(); } });
    $('#qForm').onsubmit = async e => {
      e.preventDefault(); keep();
      if (!Object.values(sz).some(v => v)){ api.toast(t('needSize')); return; }
      if (!$('#qName').value.trim() || !$('#qPhone').value.trim()){ api.toast(t('needName')); return; }
      if (!api.me()){
        const pass = $('#qPass').value; if (pass.length < 4){ api.toast(t('needPass')); $('#qPass').focus(); return; }
        try { await api.register({ name:$('#qName').value.trim(), phone:$('#qPhone').value.trim(), pass }); }
        catch (err) { if (err.message !== 'exists'){ api.toast(api.T(err.message)); return; } try { await api.login({ phone:$('#qPhone').value.trim(), pass }); } catch { api.toast(api.T('badLogin')); return; } }
      }
      const btn = $('#qForm button[type=submit]'); btn.disabled = true;
      const q = await api.saveQuote({ name:$('#qName').value.trim(), phone:$('#qPhone').value.trim(), notes:$('#qNotes').value.trim(), garment:st.g, color:st.color, method:st.method, parts:info.used, elements:info.n, lowRes:info.low, sizes:{ ...sz }, shot:shots[info.used[0]], shotB:info.used[1] ? shots[info.used[1]] : null, design:{ g:st.g, views:Object.fromEntries(info.used.map(v => [v, JSON.parse(st.json[v])])) } }).catch(err => { btn.disabled = false; api.toast(api.T(err.message)); return null; });
      if (!q) return;
      box.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding-block:10px"><img src="${asset('/img/logo.png')}" alt="" style="width:110px"><h2>${t('sent')}</h2><p>${t('sentSub').replace('{n}', N(q.no))}</p><img src="${shots[info.used[0]]}" alt="" style="width:200px;border-radius:12px"><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn solid" id="qCart">${t('viewCart')}</button><button class="btn ghost ln" id="qKeep">${t('keep')}</button></div></div>`;
      $('#qCart').onclick = () => { dlg.close(); api.openCart(); };
      $('#qKeep').onclick = () => dlg.close();
    };
  };
  draw();
}

/* ---------- preview ---------- */
async function openPreview(){
  st.json[st.view] = snap();
  const views = ['front','back'].filter(v => GAR[st.g][v]);
  const pv = $('#preview'); pv.hidden = false; requestAnimationFrame(() => pv.classList.add('on'));
  pv.innerHTML = `<div class="pv-load"><img src="${asset('/img/tail.png')}" alt=""></div>`;
  const shots = {}; for (const v of views) shots[v] = await composite(v, 1000, true);
  let cur = views.includes(st.view) ? st.view : views[0];
  const draw = () => {
    pv.innerHTML = `<div class="pv-top"><div><b>${t('prevH')}</b><span>${esc(api.gcfg()[st.g][L() === 'ar' ? 'ar' : 'en'])} · ${t(st.method)}</span></div><button class="ico" id="pvX" aria-label="${t('close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="pv-stage" id="pvStage">${views.map(v => `<img src="${shots[v]}" alt="${t(v)}" data-pv="${v}" class="${v === cur ? 'on' : ''}">`).join('')}</div>
      <div class="pv-bot">${views.length > 1 ? `<div class="views pv-views">${views.map(v => `<button data-pvv="${v}" aria-pressed="${v === cur}">${t(v)}</button>`).join('')}</div>` : '<span></span>'}<span class="pv-hint">${t('prevZoom')}</span><div style="display:flex;gap:8px"><a class="btn ghost ln" id="pvDl" download="jo-brand-${st.g}-${cur}.png" href="${shots[cur]}">${t('save')}</a><button class="btn solid" id="pvQ">${api.T('quote')}</button></div></div>`;
    $('#pvX').onclick = closePreview;
    $$('[data-pvv]').forEach(b => b.onclick = () => { cur = b.dataset.pvv; draw(); });
    $('#pvQ').onclick = () => { closePreview(); openQuote(); };
    const stg = $('#pvStage');
    stg.onclick = e => { const im = stg.querySelector('img.on'); const r = im.getBoundingClientRect(); im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; stg.classList.toggle('z'); };
    stg.onpointermove = e => { if (!stg.classList.contains('z')) return; const im = stg.querySelector('img.on'); const r = stg.getBoundingClientRect(); im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; };
    let sx = null; stg.ontouchstart = e => { sx = e.touches[0].clientX; }; stg.ontouchend = e => { if (sx === null || views.length < 2 || stg.classList.contains('z')) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50){ cur = cur === 'front' ? 'back' : 'front'; draw(); } sx = null; };
  };
  draw();
}
function closePreview(){ const pv = $('#preview'); pv.classList.remove('on'); setTimeout(() => { pv.hidden = true; pv.innerHTML = ''; }, 350); }
addEventListener('keydown', e => { const p = $('#preview'); if (e.key === 'Escape' && p && !p.hidden) closePreview(); });

function applyCfg(){
  const cf = api.gcfg();
  if (!cf[st.g].on){ const first = GORDER.find(k => cf[k].on); if (first) setGarment(first); }
  const cols = cf[st.g].colors; if (!cols.some(c => c[0].toLowerCase() === st.color.toLowerCase())) setColor(cols[0][0]);
  if (st.tool === 'garment') renderPanel();
}
