(function () {
  const b = findBook(), main = document.getElementById("main");
  if (!b) {
    main.innerHTML = `<div class="lead"><h1>We could not find that title</h1><p>The link may be out of date. <a href="book_sale.html">See all publications</a>.</p></div>`;
    return;
  }
  document.title = b.title + " · Robust Data Modeling";
  const pdf = encodeURIComponent(b.pdf), forSale = b.amazon || b.direct, isBook = b.shelf === "books";
  const viz = b.visualization
    ? `<a class="btn viz" href="visualization.html?id=${b.id}">Visualization</a>`
    : `<span class="btn off" role="link" aria-disabled="true" title="This title contains no program code">Visualization</span>`;
  const buy = forSale
    ? `<h2>Get this book</h2>${b.price ? `<p class="price">${esc(b.price)}</p>` : ""}
       ${b.amazon ? `<a class="btn amz" href="${b.amazon}" target="_blank" rel="noopener">Buy on Amazon</a>`
                  : `<span class="btn off" role="link" aria-disabled="true">Buy on Amazon</span>`}
       ${b.direct ? `<a class="btn us payhip-buy-button" data-theme="none" data-product="${b.direct.split("/").pop()}" href="${b.direct}">Buy on Us</a>` : ""}
       ${viz}<p>${b.amazon ? "" : "This edition is sold only here. "}${b.direct ? "Buy on Us opens our secure Payhip checkout." : ""}${b.visualization ? " Visualization runs the book’s methods in your browser." : ""}</p>`
    : isBook
    ? `<h2>Not on sale yet</h2>${viz}<a class="btn viz" href="#look">Read the sample</a><p>Purchase links will appear here when the book goes on sale.</p>`
    : `<h2>Free to read</h2><a class="btn us" href="${pdf}" target="_blank" rel="noopener">Read the full text (PDF)</a>${viz}
       <p>Visualization is available for titles that contain program code.</p>`;
  const pages = Array.from({ length: b.pages }, (_, i) =>
    `<img src="store/preview/${b.preview}/${pad2(i + 1)}.webp" width="1000" height="${b.shelf === "books" && i === 0 && !["lead-generation", "paradoxes", "paradoxes-ru"].includes(b.preview) ? 1500 : 1294}" loading="${i < 2 ? "eager" : "lazy"}" alt="Sample page ${i + 1} of ${b.pages}">`).join("");

  main.innerHTML = `
    <p class="crumb"><a href="book_sale.html">Publications</a> / ${esc(b.kind)}</p>
    <div class="detail">
      <div class="bigcover"><img src="store/covers/${b.cover}.webp" alt="Cover of ${esc(b.title)}"><a href="#look">Look inside</a></div>
      <div class="info">
        <div class="ttl"${b.lang ? ` lang="${b.lang}"` : ""}><h1>${esc(b.title)}</h1><p class="sub">${esc(b.subtitle)}</p>
        ${b.authors ? `<p class="by2">By ${esc(b.authors)}</p>` : ""}</div>
        <div class="about"><h2>Summary</h2>${b.summary.map(p => `<p>${esc(p)}</p>`).join("")}
          <h2>What it covers</h2><ul>${b.topics.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          ${b.audience ? `<h2>Who it is for</h2><p>${esc(b.audience)}</p>` : ""}
          <dl class="facts">${b.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>
      </div>
      <aside class="buy" aria-label="Purchase options">${buy}</aside>
    </div>
    <section class="look" id="look"><h2>Look inside</h2>
      <p>${isBook ? "Selected pages from the book." : "Pages from the text."} Scroll the pages or drag the slider. <a href="${pdf}" target="_blank" rel="noopener">${b.pdfLabel ? esc(b.pdfLabel) : isBook ? "Open the longer sample (PDF)" : "Open the full text (PDF)"}</a></p>
      <div class="reader"><div class="pages" tabindex="0" role="region" aria-label="Sample pages">${pages}</div>
        <div class="ctl"><button type="button" id="prev">Previous</button>
          <input type="range" id="slide" min="1" max="${b.pages}" step="0.01" value="1" aria-label="Sample page">
          <output id="pos"></output><button type="button" id="next">Next</button></div></div></section>
    <div class="other">${shelfHTML({ title: "More publications" }, BOOKS.filter(x => x !== b))}</div>`;
  wireShelves();

  /* Slider and scroll position drive each other. */
  const box = document.querySelector(".pages"), imgs = [...box.querySelectorAll("img")];
  const sl = document.getElementById("slide"), out = document.getElementById("pos");
  const prev = document.getElementById("prev"), next = document.getElementById("next");
  const top = i => i === 0 ? 0 : imgs[i].offsetTop - 10;
  let cur = 0;
  const place = () => {
    const y = box.scrollTop, end = box.scrollHeight - box.clientHeight;
    if (y >= end - 3) return imgs.length - 1;
    let i = imgs.length - 1; while (i > 0 && top(i) > y + 1) i--;
    const span = i < imgs.length - 1 ? Math.min(top(i + 1), end) - top(i) : 1;
    return i + Math.min(1, (y - top(i)) / span);
  };
  const show = p => {
    cur = Math.min(imgs.length - 1, Math.floor(p + .5));
    out.textContent = `Page ${cur + 1} of ${imgs.length}`; sl.setAttribute("aria-valuetext", out.textContent);
    prev.disabled = cur === 0; next.disabled = cur === imgs.length - 1;
  };
  let dragging = false;
  sl.addEventListener("input", () => {
    dragging = true;
    const p = sl.value - 1, i = Math.min(imgs.length - 1, Math.floor(p)), f = p - i;
    box.scrollTop = i < imgs.length - 1 ? top(i) + f * (top(i + 1) - top(i)) : top(i);
    show(p); clearTimeout(sl.t); sl.t = setTimeout(() => dragging = false, 150);
  });
  box.addEventListener("scroll", () => { if (!dragging) { const p = place(); sl.value = p + 1; show(p); } }, { passive: true });
  const go = i => box.scrollTo({ top: top(i), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  prev.onclick = () => go(Math.max(0, cur - 1)); next.onclick = () => go(Math.min(imgs.length - 1, cur + 1));
  show(0);
})();
