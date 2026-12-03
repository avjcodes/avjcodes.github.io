// Shared by the app pages: the running line, the contact address, and lighting each step as it arrives.
(() => {
  const em = ["theangelvallejr", "gmail.com"].join("@");   // put together here so it isn't sitting in the HTML for scrapers
  document.querySelectorAll("[data-mail]").forEach(a => { a.href = "mailto:" + em + (a.dataset.mail ? "?subject=" + encodeURIComponent(a.dataset.mail) : ""); });
  const addr = document.getElementById("addr"); if (addr) addr.textContent = em;
  const copy = document.getElementById("copy");
  if (copy) copy.addEventListener("click", () => {
    if (navigator.clipboard) navigator.clipboard.writeText(em);
    copy.textContent = "Copied"; setTimeout(() => copy.textContent = "Copy email", 1600);
  });

  const words = ["Open for client work", "Websites", "Tools", "Agents", "Games", "Everything here runs"];
  const tape = document.getElementById("tape");
  if (tape) tape.innerHTML = Array(8).fill(words.map(w => `<span>${w}</span>`).join("")).join("");

  // A sheet counts as arrived once a good part of it is on screen; its lamp ring fades in then.
  const sheets = document.querySelectorAll(".sheet");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("on"); }), { threshold: 0.3 });
    sheets.forEach(s => io.observe(s));
  } else sheets.forEach(s => s.classList.add("on"));
})();
