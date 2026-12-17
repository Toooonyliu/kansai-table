// UI decorations use the same coordinate system as each square of friends.webp.
// Nothing is painted over the eyes, ears, mouths or other identifying features.
const Travellers = (() => {
  const ornaments = {
    // 大海 · folded paper crane
    A: '<g transform="rotate(-16 24 21)"><path fill="#267577" d="M2 12l14 7 5-17 7 17 18-6-15 14-10 4-6-6-8-9-5-1z"/><path fill="#65c7b7" d="M21 2l7 17 3 8-10 4 2-10z"/><path fill="#bde5cf" d="M15 25l12-6 19-6-25 18z"/><path fill="#309e9c" d="M2 12l15 7 4 12-6-6-7-9-6-1z"/><path fill="#fac555" d="M2 12l6 3-8 2z"/></g>',
    // Sylvia · camellia and pendant hairpin, beside the original crown
    B: '<g transform="rotate(9 78 30)"><path fill="#d69827" d="M60 37L97 15l2 3-38 21zM84 36l2-1 2 19-2 1zM90 36h2l2 13h-2z"/><path fill="#137668" d="M77 27l-5-14 9 5 3 10 13-5-3 10-12 1z"/><path fill="#ef5946" d="M80 22l3-5 5 1 2 4-1 5 5 1 2 5-4 5-6-1-1 5-5 2-5-3v-6l-5 1-4-4 1-6 6-1-1-5 4-2z"/><path fill="#ffaf9c" d="M75 26l5-3 4 3 4 6-4 4-6-1-5-3z"/><path fill="#ffe482" d="M78 27h5l2 5-5 2-4-3zM87 48l3 6-3 5-3-5zM93 43l3 5-2 5-3-4z"/></g>',
    // Tony · indigo kabuto with gold kuwagata
    C: '<g transform="rotate(-10 47 21)"><path fill="#222d4e" d="M12 28l8-9 5-12L34 1l13-2 10 3 10 8 4 11 7 6-17-3-15-4-22 6z"/><path fill="#33539b" d="M20 19l5-12 12-6-7 13-1 5zM52 2l12 6 7 12-9-3z"/><path fill="#da5532" d="M15 24l12-5 13-2-2 3-20 7zM58 19l11 1 7 5-15-3z"/><path fill="#f4b834" d="M16-9l8 3 6 10 15 8 14-7 8-11 7-2-5 15-10 9-15 5-12-4-12-11z"/><path fill="#ffe07d" d="M16-9l8 3 6 10 15 8-1 4-17-8zM45 12l14-7 8-11 7-2-12 16-16 8z"/><path fill="#c88424" d="M39 14l6-5 6 6-5 6z"/><path fill="#ffe393" d="M41 13l4-4 4 5-4 3z"/></g>',
    // 军儿 · small festival mask pinned at the temple
    D: '<g transform="translate(75 23) rotate(28)"><path fill="#43352e" d="M-15-17l9 6 8 1 10-7 2 6-1 9 2 7-4 7-10 7-7-3-8-8-1-9 2-5z"/><path fill="#fff4d7" d="M-14-15l9 6h8l9-6-1 12 2 7-4 7-9 6-7-4-6-7 1-12z"/><path fill="#d94b2b" d="M-12-11l5 4-4 4zM6-7l5-4-1 8zM-2-7l2 6 3-6-3 2zM-12 3l8 4-6-1zM5 7l7-4-2 4z"/><path fill="#2a3434" d="M-10-1l7 2 1 3-5-1zM2 4l2-3 6-2-3 4zM-3 9h6l-3 3z"/></g>'
  };
  function decoration(id) {
    return '<svg aria-hidden="true" class="paper-accessory" viewBox="0 0 100 100" focusable="false">'+ornaments[id]+'</svg>';
  }
  // Each group gets its own shuffled turn order. Changing dates never repeats
  // the previous speaker. Ordinary re-renders preserve a tap or current line.
  const queues = new Map();
  let sceneKey = '';
  function enter(day) {
    const key = day.id + (day.id === splitDate ? period : '');
    if (key === sceneKey) return;
    const ids = Object.keys(linesFor(day));
    let queue = queues.get(ids.join('')) || [];
    if (!queue.some(id => id !== speaker)) queue = ids.slice();
    const pool = queue.filter(id => id !== speaker);
    speaker = pool[Math.floor(Math.random() * pool.length)] || ids[0];
    queues.set(ids.join(''), queue.filter(id => id !== speaker));
    sceneKey = key;
  }
  return {decoration, enter};
})();
