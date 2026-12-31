// PAPER ENGINE, base: the name every tool hangs on (PE), small helpers, and the two shared looks. Each file in engine/ is one tool. Load this one first.
// PART needs: nothing
window.PE = window.PE || {};
// VERSION: the engine's version. A module says the least it needs in its module.json ("engine"); one that needs a newer engine is not loaded (engine/modules.js, docs/MODULES.md).
// Raise the second number when something is added that a module may use, the first when something a module may use changes or goes.
PE.VERSION = '0.1.0';
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  // The paper look: INK draws every edge, PAPER is the page.
  Object.assign(PE, {clamp, mix, INK: '#232034', PAPER: '#fbf6e9',
    // shade(hex, k): a colour lighter (k over 1) or darker.
    shade(hex, k) { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(clamp((n >> s & 255) * k, 0, 255)).toString(16).padStart(2, '0')).join(''); },
    // inside(name): a page carried in a one-file build (tools/bundle.py), by this page or the one it is shown in; or undefined.
    // The engine's own files are in that build once: a page has @@PART:name@@ where one goes, filled in here from PE_PARTS or from the scripts of the page that carries it.
    inside(name) {
      for (const w of [window, parent]) try {
        if (w.PE_INLINE && w.PE_INLINE[name]) return w.PE_INLINE[name].replace(/@@PART:([\w.-]+)@@/g, (_, n) => w.PE_PARTS && w.PE_PARTS[n] != null ? w.PE_PARTS[n] : w.document.querySelector(`[data-part="${n}"]`).textContent);
      } catch (_) {}
    },
    // Keep(prefix): what a game keeps on the phone: get(name, if there is none), set(name, value). works(): false where the browser keeps nothing.
    Keep: prefix => ({
      get(k, d) { try { const v = localStorage.getItem(prefix + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
      clear() { try { for (const k of Object.keys(localStorage)) if (k.startsWith(prefix)) localStorage.removeItem(k); } catch (_) {} },
      set(k, v) { try { localStorage.setItem(prefix + k, JSON.stringify(v)); return true; } catch (_) { return false; } },
      works() { return this.set('try', 1) && this.get('try', 0) === 1; }})});
})();
