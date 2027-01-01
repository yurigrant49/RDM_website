/* A horizontal row of covers, used on the store page and under each book. */
window.shelfHTML = function (s, items) {
  return `<section class="shelf" aria-label="${esc(s.title)}">
    <div class="shelf-head"><div><h2>${esc(s.title)}</h2>${s.note ? `<p>${esc(s.note)}</p>` : ""}</div>
      <div class="arrows" hidden><button type="button" aria-label="Scroll back">‹</button><button type="button" aria-label="Scroll forward">›</button></div></div>
    <ul class="row">${items.map(b => {
      const has = [b.amazon && "Amazon", b.direct && "Direct purchase", b.visualization && "Visualization"].filter(Boolean);
      return `<li><a class="item" href="book.html?id=${b.id}">
        <div class="tile"><img src="store/covers/${b.cover}.webp" alt="Cover of ${esc(b.title)}">${/ edition$/.test(b.kind) ? `<span class="ribbon">${esc(b.kind)}</span>` : ""}</div>
        <h3${b.lang ? ` lang="${b.lang}"` : ""}>${esc(b.title)}</h3>
        ${b.authors ? `<p class="by">${esc(b.authors)}</p>` : ""}
        ${b.price ? `<p class="price">${esc(b.price)}</p>` : ""}
        <p class="tease">${esc(b.teaser)}</p>
        <p class="has">${esc(has.length ? has.join(", ") : b.kind + ", free to read")}${b.shelf === "books" && !b.amazon && !b.direct ? ", not on sale yet" : ""}</p></a></li>`;
    }).join("")}</ul></section>`;
};
window.wireShelves = function () {
  document.querySelectorAll(".shelf").forEach(sh => {
    const row = sh.querySelector(".row"), box = sh.querySelector(".arrows"), [back, fwd] = box.children;
    const upd = () => {
      const max = row.scrollWidth - row.clientWidth;
      box.hidden = max < 8; back.disabled = row.scrollLeft < 8; fwd.disabled = row.scrollLeft > max - 8;
    };
    back.onclick = () => row.scrollBy({ left: -row.clientWidth * .8, behavior: "smooth" });
    fwd.onclick = () => row.scrollBy({ left: row.clientWidth * .8, behavior: "smooth" });
    row.addEventListener("scroll", upd, { passive: true }); new ResizeObserver(upd).observe(row); upd();
  });
};
