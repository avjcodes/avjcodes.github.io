// The San Francisco clock in the top strip, on the same split-flap letters as the home page.
// Timers decide when a flip is done, so the time still lands when the browser isn't drawing frames.
(() => {
  const el = document.getElementById("sfclock");
  if (!el) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  function flaps(box) {
    const n = +box.dataset.n, cells = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span"); c.className = "f";
      c.innerHTML = '<span class="u"><b></b></span><span class="l"><b></b></span>';
      c._u = c.querySelector(".u b"); c._l = c.querySelector(".l b"); c._ch = " ";
      box.appendChild(c); cells.push(c);
    }
    return cells;
  }
  function once(c, nxt, d) {
    return new Promise(done => {
      const top = document.createElement("span"); top.className = "ft"; top.innerHTML = "<b></b>"; top.firstChild.textContent = c._ch;
      const bot = document.createElement("span"); bot.className = "fb"; bot.innerHTML = "<b></b>"; bot.firstChild.textContent = nxt;
      bot.style.transform = "rotateX(90deg)";
      c._u.textContent = nxt; c.append(top, bot);
      void c.offsetWidth;
      top.style.transition = `transform ${d}ms ease-in`;
      bot.style.transition = `transform ${d}ms ease-out ${d}ms`;
      top.style.transform = "rotateX(-90deg)"; bot.style.transform = "rotateX(0deg)";
      setTimeout(() => top.remove(), d);
      setTimeout(() => { c._l.textContent = nxt; bot.remove(); c._ch = nxt; done(); }, d * 2 + 4);
    });
  }
  async function run(c, spins, d, delay) {
    c._busy = true;
    if (delay) await wait(delay);
    let n = spins;
    while (c._ch !== c._want) {
      const nxt = n-- > 0 ? POOL[(Math.random() * POOL.length) | 0] : c._want;
      if (nxt === c._ch) continue;
      await once(c, nxt, d);
    }
    c._busy = false;
  }
  function say(cells, text, o = {}) {
    const t = text.toUpperCase().padEnd(cells.length).slice(0, cells.length);
    cells.forEach((c, i) => {
      const ch = t[i];
      if (still) { c._u.textContent = c._l.textContent = c._ch = c._want = ch; return; }
      if (ch === c._ch && !c._busy) return;
      c._want = ch;
      if (!c._busy) run(c, ch === " " ? 1 : (o.spins || 3) + ((Math.random() * 3) | 0), o.d || 42, (o.delay || 0) + i * (o.stagger || 22));
    });
  }

  const clock = flaps(el);
  const fmt = new Intl.DateTimeFormat("en-US", {timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit"});
  const tick = () => say(clock, fmt.format(new Date()).padStart(8), {spins: 2, stagger: 30});
  tick(); setInterval(tick, 15000);
})();
