// PAPER ENGINE, hud: puts the buttons you play with on the page: the joystick, A and B, the button that turns the view round and the compass (engine/look.js), and what the town hasn't: C, for
// crouching, above A, and the camera, hidden until a page has a use for it. The compass stands between the turn button and C.
// PE.Hud() puts them there and gives them by their id: {stick, bA, bB, bC, turn, comp, cam}.
// PART needs: look
PE.Hud = () => {
  const L = PE.LOOK, d = document.createElement('div'); d.innerHTML = L.stick + '<button class="btn" id="bC" aria-label="Crouch, hold to lie flat"><svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v17M8.500 14l7.500 7.500 7.500-7.500M6 28h20"/></svg></button>' + L.bB + L.bA + L.turn + L.comp + '<button class="btn" id="cam" aria-label="First person" aria-pressed="false"><svg viewBox="0 0 32 32" width="28" height="28" fill="#fff"><path fill-rule="evenodd" d="M4 9h6l2-4h8l2 4h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2zM16 11.500a6 6 0 1 0 0 12a6 6 0 1 0 0-12z"/><circle cx="16" cy="17.500" r="3"/></svg></button>'; const all = [...d.children]; document.getElementById('view').after(...all);
  for (const e of all) e.hidden = e.id === 'cam'; return Object.fromEntries(all.map(e => [e.id, e]));
};
