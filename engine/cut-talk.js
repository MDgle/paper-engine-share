// PAPER ENGINE, cut-talk: the green A over whoever or whatever A is for, and the bubbles people talk and ask in. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.CutTalk = ({S, P3, topOf, g, stick, stickRest, size}) => {
const PAPER = PE.PAPER, $ = id => document.getElementById(id); let W = 0, H = 0; const see = () => { [W, H] = size(); };
function drawBubble(c) {
  const p = P3(c.x, topOf(c) + .08 * Math.sin(S.t * 5), c.z); if (!p) return;
  const r = Math.max(11, .3 * p[2]);
  g.fillStyle = PAPER; g.strokeStyle = '#232034'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(p[0], p[1] - r, r, 0, 7); g.moveTo(p[0] - r * .35, p[1] - r * .2); g.lineTo(p[0], p[1] + r * .45); g.lineTo(p[0] + r * .35, p[1] - r * .2);
  g.fill(); g.stroke();
  g.fillStyle = '#2fb85a'; g.font = `700 ${Math.round(r * 1.15)}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('A', p[0], p[1] - r);
}
const askBtns = () => [...document.querySelectorAll('#askB .pb')];
function askSel(i) {
  const bs = askBtns(); S.sel = Math.max(0, Math.min(bs.length - 1, i));
  bs.forEach((b, k) => b.classList.toggle('sel', k === S.sel));
}
function place(el, who) {
  if (el.hidden) return; see();
  const w = el.offsetWidth, h = el.offsetHeight, a = who || S.anchor;
  const p = a && P3(a.x, topOf(a) + .35, a.z);
  if (!p) { el.style.left = (W - w) / 2 + 'px'; el.style.top = '12px'; el.classList.remove('below'); el.style.setProperty('--tx', '50%'); return; }
  let top = p[1] - h - 18, below = false;
  if (top < 8) { const q = P3(a.x, 0, a.z); top = (q ? q[1] : p[1]) + 18; below = true; }
  top = Math.max(8, Math.min(H - h - 8, top));
  const left = Math.max(8, Math.min(W - w - 8, p[0] - w / 2));
  el.style.left = left + 'px'; el.style.top = top + 'px'; el.classList.toggle('below', below);
  el.style.setProperty('--tx', Math.max(20, Math.min(w - 20, p[0] - left)) + 'px');
}
function showTalk() {
  const el = document.getElementById('talk');
  document.body.classList.toggle('talking', !!S.talk);
  if (!S.talk) { el.hidden = true; return; }
  el.hidden = false;
  document.getElementById('who').textContent = S.talk.name;
  const line = S.talk.lines[S.line];
  document.getElementById('say').textContent = line.slice(0, Math.floor(S.shown));
  document.getElementById('more').style.visibility = S.shown >= line.length ? 'visible' : 'hidden';
}
const dlg = () => !!S.talk || S.menu === 'ask';
let pad = null;
function dpadMode() {
  const on = dlg();
  if (on !== stick.classList.contains('dpad')) { stickRest(); stick.classList.toggle('dpad', on); }
}
function dpadDir(dx, dy) { return Math.hypot(dx, dy) < 14 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'); }
function dpadPress(dir) {
  stick.querySelectorAll('#dpad b').forEach(b => b.classList.toggle('on', b.classList.contains(dir || '-')));
  if (!dir || (pad && pad.dir === dir)) return;
  pad = {dir, t: 0};
  if (S.menu === 'ask') askSel(S.sel + (dir === 'u' || dir === 'l' ? -1 : 1));
}
function dpadTick(dt) { if (!pad || S.menu !== 'ask') return; pad.t += dt; if (pad.t > .4) { pad.t -= .18; askSel(S.sel + (pad.dir === 'u' || pad.dir === 'l' ? -1 : 1)); } }
function ask(q, btns) {
    $('ask').hidden = false; $('askQ').textContent = q; const row = $('askB'); row.textContent = '';
    for (const [w, fn] of btns) { const b = document.createElement('button'); b.className = 'pb'; b.textContent = w; b.onclick = fn; row.appendChild(b); }
    askSel(0);
  }
return {drawBubble, askBtns, askSel, place, dpadMode, dpadDir, dpadPress, dpadTick, ask, showTalk};
};
