// PAPER ENGINE, cut-skip: the Skip button. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look
PE.CutSkip = () => PE.CutSkip.one || (PE.CutSkip.one = (() => {
document.body.insertAdjacentHTML('beforeend', PE.LOOK.skip); const SkipBtn = (() => {
  const SEEN = 4, b = document.getElementById('skip'); let fn = null, text = null, t = 0;
  function show(f, label = 'Skip') { fn = f; text = label; t = SEEN; b.hidden = false; write(); }
  const write = () => { const w = typeof text === 'function' ? text() : text; if (b.textContent !== w) b.textContent = w; }, hide = () => { fn = null; t = 0; b.hidden = true; };
  function tick(dt) { if (!fn) return; if ((t -= dt) <= 0) hide(); else write(); }
  b.onclick = () => fn && fn();
  return {show, hide, tick, get on() { return !!fn; }};
})();
return {show: SkipBtn.show, hide: SkipBtn.hide, tick: SkipBtn.tick, get on() { return SkipBtn.on; }};
})());
