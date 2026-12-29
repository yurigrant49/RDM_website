/* Shared header, footer and helpers for the three store pages. */
window.esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.pad2 = n => String(n).padStart(2, "0");
window.findBook = () => {
  const id = new URLSearchParams(location.search).get("id");
  return window.BOOKS.find(b => b.id === id) || null;
};
(function () {
  const links = [
    ["../index.html", "Home"], ["../framework.html", "Frameworks"],
    ["../Tennis_theory/Stringing_math.html", "Innovations & Inventions"],
    ["book_sale.html", "Publications"], ["../about_us/about.html", "About us"],
    ["../comments.html", "Comments"], ["../index.html#contact", "Contact"]
  ];
  document.getElementById("siteHeader").innerHTML = `
    <div class="bar">
      <a class="brand" href="../index.html">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <polygon points="35,35 65,35 75,50 65,65 35,65 25,50" fill="#1a5f7a"/>
          <g fill="#57c5b6"><circle cx="40" cy="45" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="60" cy="55" r="4"/></g>
          <g stroke="#57c5b6" fill="none"><path d="M40,45 L50,50 L60,55" stroke-width="2"/>
          <path d="M30,70 Q40,65 50,70 T70,65" stroke-width="3"/><path d="M25,75 Q35,70 45,75 T65,70" stroke-width="2" opacity=".7"/></g>
        </svg>
        <span><b>Robust <i>Data</i> Modeling</b><small>Advanced Data Theory Solutions</small></span>
      </a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="mainNav">Menu</button>
      <nav id="mainNav">${links.map(([h, t]) => `<a href="${h}"${t === "Publications" ? ' class="on"' : ""}>${esc(t)}</a>`).join("")}</nav>
    </div>`;
  const btn = document.querySelector(".menu"), nav = document.getElementById("mainNav");
  btn.addEventListener("click", () => btn.setAttribute("aria-expanded", nav.classList.toggle("open")));
  document.getElementById("siteFooter").innerHTML =
    `<p>Read something here? <a href="../comments.html">Leave a comment</a>.</p><p>© ${new Date().getFullYear()} Robust Data Modeling LLC</p>`;
})();
