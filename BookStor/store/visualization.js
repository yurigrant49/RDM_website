/* Interactive companions. Each runs entirely in the browser.
   fraudData  : generate_fraud_dataset() from Appendix J.3
   network    : FraudModel and its training loop from Appendix G.5, with Shapley values from Chapter 31
   pingTree   : buyer ordering, Chapters 14 and 15
   bertrand, birthday, parrondo : Paradoxes, Sections 1.5, 2.3, 3.3 and 3.4 */
(function () {
  const LEGIT = "#1a5f7a", FRAUD = "#c2571a", GRID = "#d5dfe0", INK = "#0c2a33", SOFT = "#526870";
  const main = document.getElementById("main"), b = findBook();
  if (!b || !b.visualization) {
    main.innerHTML = `<div class="lead"><h1>No visualization for this title</h1><p>Visualizations accompany books that contain program code. <a href="book_sale.html">See all publications</a>.</p></div>`;
    return;
  }
  document.title = "Visualization: " + b.title;

  /* ---------- helpers ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = (r, m, s) => m + s * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const expo = (r, scale) => -scale * Math.log(1 - r());
  const npdf = (x, m, s) => Math.exp(-.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  const epdf = (x, s) => x < 0 ? 0 : Math.exp(-x / s) / s;
  const pct = (x, d = 1) => (100 * x).toFixed(d) + "%", ratio = (a, c) => c ? a / c : NaN;
  const show = x => Number.isFinite(x) ? pct(x) : "n/a";
  const $ = id => document.getElementById(id);
  const eq = t => `<div class="eq" data-tex="${esc(t)}">${esc(t)}</div>`, im = t => `<span data-tex="${esc(t)}" data-in="1">${esc(t)}</span>`;
  const slider = (id, label, min, max, step, val) => `<label><span>${label}<b id="${id}V"></b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  const code = (cap, src) => `<details><summary>${cap}</summary><pre>${esc(src)}</pre></details>`;
  const key = `<div class="key"><span><i style="background:${LEGIT}"></i>Legitimate lead</span><span><i style="background:${FRAUD}"></i>Fraudulent lead</span></div>`;

  /* Small SVG plot: returns scales, a frame and a wrapper. */
  function plot(xd, yd, o = {}) {
    const W = 360, H = o.h || 240, L = o.l || 44, R = 14, T = 12, B = 40;
    const x = v => L + (v - xd[0]) / (xd[1] - xd[0]) * (W - L - R), y = v => H - B - (v - yd[0]) / (yd[1] - yd[0]) * (H - B - T);
    const ticks = (d, n = 4) => Array.from({ length: n + 1 }, (_, i) => d[0] + (d[1] - d[0]) * i / n);
    const fx = o.fx || (v => +v.toFixed(2)), fy = o.fy || (v => +v.toFixed(2));
    const frame = ticks(yd, o.ny).map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" fill="${SOFT}">${fy(v)}</text>`).join("") +
      ticks(xd, o.nx).map(v => `<text x="${x(v)}" y="${H - B + 17}" text-anchor="middle" fill="${SOFT}">${fx(v)}</text>`).join("") +
      `<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle" fill="${INK}">${o.xl || ""}</text>`;
    return { x, y, svg: (inner, alt) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">${frame}${inner}</svg>` };
  }
  const line = (pts, p, c, w = 2) => `<path d="${pts.map((q, i) => (i ? "L" : "M") + p.x(q[0]).toFixed(1) + "," + p.y(q[1]).toFixed(1)).join("")}" fill="none" stroke="${c}" stroke-width="${w}"/>`;

  /* ---------- the book's synthetic data, Appendix J.3 ---------- */
  function generate(n, rate, seed) {
    const r = rng(seed), nl = Math.trunc(n * (1 - rate) + 1e-9), D = [];
    for (let i = 0; i < nl; i++) D.push([gauss(r, .8, .1), gauss(r, .7, .15), expo(r, 60), 0]);
    for (let i = nl; i < n; i++) D.push([gauss(r, .2, .15), gauss(r, .3, .2), expo(r, 10), 1]);
    return D;
  }
  const f0 = d => npdf(d[0], .8, .1) * npdf(d[1], .7, .15) * epdf(d[2], 60);
  const f1 = d => npdf(d[0], .2, .15) * npdf(d[1], .3, .2) * epdf(d[2], 10);
  const J3 = `def generate_fraud_dataset(n_samples=10000, fraud_rate=0.05):
    """
    Generate synthetic fraud detection dataset.
    """
    # Generate legitimate data
    n_legit = int(n_samples * (1 - fraud_rate))
    legit = {
        'ip_reputation': np.random.normal(0.8, 0.1, n_legit),
        'device_trust': np.random.normal(0.7, 0.15, n_legit),
        'session_duration': np.random.exponential(60, n_legit),
        'is_fraud': np.zeros(n_legit)
    }

    # Generate fraudulent data
    n_fraud = n_samples - n_legit
    fraud = {
        'ip_reputation': np.random.normal(0.2, 0.15, n_fraud),
        'device_trust': np.random.normal(0.3, 0.2, n_fraud),
        'session_duration': np.random.exponential(10, n_fraud),
        'is_fraud': np.ones(n_fraud)
    }

    # Combine
    data = {k: np.concatenate([legit[k], fraud[k]])
            for k in legit.keys()}

    return pd.DataFrame(data)`;
  const G5 = `class FraudModel(nn.Module):
    def __init__(self, input_dim, hidden_dim, output_dim):
        super().__init__()
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.fc2 = nn.Linear(hidden_dim, output_dim)
        self.relu = nn.ReLU()
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        x = self.relu(self.fc1(x))
        x = self.sigmoid(self.fc2(x))
        return x

# Training loop
model = FraudModel(input_dim=10, hidden_dim=64, output_dim=1)
optimizer = torch.optim.Adam(model.parameters())
loss_fn = nn.BCELoss()

for epoch in range(100):
    optimizer.zero_grad()
    pred = model(X)
    loss = loss_fn(pred, y)
    loss.backward()
    optimizer.step()`;

  function scatter(D, extra = "", inner2 = "") {
    const p = plot([-.4, 1.2], [-.5, 1.5], { xl: "IP reputation", h: 300 });
    const step = Math.max(1, Math.floor(D.length / 1200)); let s = "";
    /* Every fraud case up to 400 is drawn, so rare fraud stays visible. */
    const L = D.filter(d => !d[3]).filter((_, i) => i % step === 0), F0 = D.filter(d => d[3]), k = Math.max(1, Math.ceil(F0.length / 400));
    for (const d of L.concat(F0.filter((_, i) => i % k === 0))) {
      if (d[0] < -.4 || d[0] > 1.2 || d[1] < -.5 || d[1] > 1.5) continue;
      s += `<circle cx="${p.x(d[0]).toFixed(1)}" cy="${p.y(d[1]).toFixed(1)}" r="2.2" fill="${d[3] ? FRAUD : LEGIT}" fill-opacity=".55"/>`;
    }
    return p.svg((extra && extra(p)) + s + inner2, "Scatter plot of device trust against IP reputation for both classes");
  }

  /* ---------- module 1: data and Bayes' rule ---------- */
  function fraudData(host) {
    host.innerHTML = `<h2>Generate fraud data and classify it with Bayes’ rule</h2>
      <p>The book’s generator creates legitimate and fraudulent leads with three features. Because the generating distributions are known, Bayes’ rule gives the exact probability that each lead is fraudulent. Move the controls and watch the errors change.</p>
      <div class="lab"><div class="panel">
        ${slider("n", "Leads, n_samples", 1000, 20000, 1000, 10000)}${slider("fr", "Fraud rate", .01, .5, .01, .05)}${slider("th", "Flag above probability", .01, .99, .01, .5)}
        <button type="button" id="again">Draw a new sample</button></div>
        <div>${key}<div class="charts"><figure><figcaption>IP reputation, density by class</figcaption><div id="h0"></div></figure><figure><figcaption>Device trust, density by class</figcaption><div id="h1"></div></figure><figure><figcaption>Session duration, density by class</figcaption><div id="h2"></div></figure><figure><figcaption>Device trust by IP reputation</figcaption><div id="sc"></div></figure></div>
        <div class="stats" id="st"></div><p class="say" id="say"></p></div></div>
      <div class="fm"><p>With ${im("x=(x_1,x_2,x_3)")} the IP reputation, device trust and session duration, ${im("Z\\in\\{0,1\\}")} the fraud indicator and ${im("\\pi")} the fraud rate, the features are conditionally independent given ${im("Z")}:</p>
        ${eq("f_0(x)=\\varphi(x_1;0.8,0.1^2)\\,\\varphi(x_2;0.7,0.15^2)\\,\\tfrac{1}{60}e^{-x_3/60}\\,\\mathbf 1_{\\{x_3\\ge 0\\}}\\tag{1}")}
        ${eq("f_1(x)=\\varphi(x_1;0.2,0.15^2)\\,\\varphi(x_2;0.3,0.2^2)\\,\\tfrac{1}{10}e^{-x_3/10}\\,\\mathbf 1_{\\{x_3\\ge 0\\}}\\tag{2}")}
        ${eq("P(Z=1\\mid X=x)=\\frac{\\pi f_1(x)}{\\pi f_1(x)+(1-\\pi)f_0(x)}\\tag{3}")}
        <p>Here ${im("\\varphi(\\cdot\\,;\\mu,\\sigma^2)")} is the normal density. A lead is flagged when the posterior in (3) exceeds the threshold ${im("\\tau")}.</p></div>
      ${code("Show the Python listing from Appendix J.3", J3)}`;
    let seed = 7;
    const run = () => {
      const n = +$("n").value, fr = +$("fr").value, th = +$("th").value;
      $("nV").textContent = n.toLocaleString("en-US"); $("frV").textContent = pct(fr, 0); $("thV").textContent = th.toFixed(2);
      const D = generate(n, fr, seed);
      [[0, -.4, 1.2], [1, -.5, 1.5], [2, 0, 240]].forEach(([j, lo, hi]) => {
        const K = 40, w = (hi - lo) / K, c = [new Float64Array(K), new Float64Array(K)], m = [0, 0];
        for (const d of D) { m[d[3]]++; const k = Math.floor((d[j] - lo) / w); if (k >= 0 && k < K) c[d[3]][k]++; }
        const dens = z => [...c[z]].map(v => v / (m[z] * w)), a = dens(0), f = dens(1), raw = Math.max(...a, ...f) / 4, mag = 10 ** Math.floor(Math.log10(raw)), top = 4 * mag * [1, 1.5, 2, 2.5, 3, 4, 5, 10].find(u => u * mag >= raw);
        const p = plot([lo, hi], [0, top], { xl: j === 2 ? "Seconds" : "Score", fy: v => +v.toFixed(3), fx: v => +v.toFixed(1) });
        const area = (v, col) => { let q = `M${p.x(lo)},${p.y(0)}`; v.forEach((u, i) => q += `L${p.x(lo + i * w).toFixed(1)},${p.y(u).toFixed(1)}L${p.x(lo + (i + 1) * w).toFixed(1)},${p.y(u).toFixed(1)}`); return `<path d="${q}L${p.x(hi)},${p.y(0)}Z" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.6"/>`; };
        $("h" + j).innerHTML = p.svg(area(a, LEGIT) + area(f, FRAUD), "Histogram by class");
      });
      $("sc").innerHTML = scatter(D);
      let tp = 0, fp = 0, fn = 0, tn = 0;
      for (const d of D) { const g = fr * f1(d), q = g / (g + (1 - fr) * f0(d)); q > th ? d[3] ? tp++ : fp++ : d[3] ? fn++ : tn++; }
      const P = ratio(tp, tp + fp), Rr = ratio(tp, tp + fn);
      $("st").innerHTML = [["Fraud caught", tp], ["Fraud missed", fn], ["False alarms", fp], ["Precision", show(P)], ["Recall", show(Rr)], ["F1 score", show(2 * tp / (2 * tp + fp + fn))]].map(([k, v]) => `<div><b>${typeof v === "number" ? v.toLocaleString("en-US") : v}</b>${k}</div>`).join("");
      $("say").textContent = "Lower the threshold to catch more fraud at the cost of more false alarms. Raise it for the opposite.";
    };
    ["n", "fr", "th"].forEach(i => $(i).addEventListener("input", run)); $("again").onclick = () => { seed = seed * 31 + 11 | 0; run(); }; run();
  }

  /* ---------- module 2: base rate ---------- */
  function baseRate(host) {
    host.innerHTML = `<h2>Why a good detector still raises false alarms</h2>
      <p>This is the numerical example from Chapter 3. A pattern appears in 90% of fraudulent leads and only 5% of legitimate ones, yet with a 2% fraud rate a suspicious lead is fraudulent only about 27% of the time.</p>
      <div class="lab"><div class="panel">${slider("pf", "Fraud rate, P(F)", .002, .5, .002, .02)}${slider("se", "P(E | F)", .5, 1, .01, .9)}${slider("fa", "P(E | not F)", .005, .3, .005, .05)}</div>
        <figure style="max-width:540px"><figcaption>Probability of fraud given a suspicious pattern</figcaption><div id="br"></div><p class="say" id="brS"></p></figure></div>
      <div class="fm">${eq("P(F\\mid E)=\\frac{P(E\\mid F)\\,P(F)}{P(E\\mid F)\\,P(F)+P(E\\mid F^{c})\\,\\bigl(1-P(F)\\bigr)}\\tag{4}")}</div>`;
    const run = () => {
      const pf = +$("pf").value, se = +$("se").value, fa = +$("fa").value, post = q => se * q / (se * q + fa * (1 - q));
      $("pfV").textContent = pct(pf); $("seV").textContent = se.toFixed(2); $("faV").textContent = fa.toFixed(3);
      const p = plot([0, .5], [0, 1], { nx: 5, xl: "Fraud rate, P(F)", fx: v => pct(v, 0), fy: v => pct(v, 0) }), v = post(pf);
      $("br").innerHTML = p.svg(line(Array.from({ length: 201 }, (_, i) => [i / 400, post(i / 400)]), p, FRAUD, 2.5) +
        `<line x1="${p.x(pf)}" x2="${p.x(pf)}" y1="${p.y(0)}" y2="${p.y(v)}" stroke="${INK}" stroke-dasharray="3 3"/><circle cx="${p.x(pf)}" cy="${p.y(v)}" r="5" fill="${INK}"/><text x="${p.x(pf) + (pf > .4 ? -10 : 10)}" y="${p.y(v) + 18}" text-anchor="${pf > .4 ? "end" : "start"}" fill="${INK}" font-weight="600">${pct(v)}</text>`, "Posterior probability of fraud by base rate");
      $("brS").textContent = `Of 1,000 leads, about ${Math.round(1000 * pf * se)} are fraudulent and look suspicious, while about ${Math.round(1000 * (1 - pf) * fa)} are legitimate and look suspicious.`;
    };
    ["pf", "se", "fa"].forEach(i => $(i).addEventListener("input", run)); run();
  }

  /* ---------- module 3: FraudModel training and Shapley values ---------- */
  function network(host) {
    host.innerHTML = `<h2>Train the book’s neural network</h2>
      <p>FraudModel from Appendix G.5 learns from the synthetic leads of Appendix J.3. Here it takes the three generated features as input. Of 2,000 leads, 80% train the model and 20% test it. The shaded map shows where the model expects fraud.</p>
      <div class="lab"><div class="panel">${slider("nfr", "Fraud rate", .02, .5, .01, .2)}${slider("hd", "Hidden units", 4, 128, 4, 64)}${slider("ep", "Epochs", 20, 400, 20, 100)}${slider("lr", "Learning rate, log₁₀", -4, -1, .25, -3)}<button type="button" id="train">Train the model</button></div>
        <div>${key}<div class="charts"><figure><figcaption>Training loss by epoch</figcaption><div id="ls"></div></figure><figure><figcaption>Learned fraud probability, session of 30 seconds</figcaption><div id="mp"></div></figure></div><div class="stats" id="ns" aria-live="polite"></div></div></div>
      <div class="fm"><p>With standardized features ${im("\\tilde x")}, the model and its loss are</p>
        ${eq("\\hat p(x)=\\sigma\\!\\left(w_2^{\\top}\\max(0,\\,W_1\\tilde x+b_1)+b_2\\right),\\qquad \\sigma(t)=\\frac{1}{1+e^{-t}}\\tag{1}")}
        ${eq("\\mathcal L=-\\frac1n\\sum_{i=1}^{n}\\Bigl[y_i\\log\\hat p(x_i)+(1-y_i)\\log\\bigl(1-\\hat p(x_i)\\bigr)\\Bigr]\\tag{2}")}
        <p>The loss is minimized by full-batch Adam, as in the book’s training loop.</p></div>
      ${code("Show the Python listing from Appendix G.5", G5)}${code("Show the Python listing from Appendix J.3", J3)}
      <div class="mod"><h2>Explain one decision with Shapley values</h2>
        <p>Describe a lead and see how much each feature moves the trained model’s prediction away from its average. The method is the subject of Section 31.3.</p>
        <div class="lab"><div class="panel">${slider("s0", "IP reputation", 0, 1, .01, .35)}${slider("s1", "Device trust", 0, 1, .01, .6)}${slider("s2", "Session, seconds", 0, 180, 1, 12)}</div>
        <figure style="max-width:760px"><figcaption id="shC"></figcaption><div id="sh"></div></figure></div>
        <div class="fm">${eq("\\phi_i(v)=\\sum_{S\\subseteq N\\setminus\\{i\\}}\\frac{|S|!\\,(|N|-|S|-1)!}{|N|!}\\Bigl[v(S\\cup\\{i\\})-v(S)\\Bigr]\\tag{3}")}
        ${eq("v(S)=\\frac1m\\sum_{k=1}^{m}\\hat p\\bigl(x_S,\\,x^{(k)}_{N\\setminus S}\\bigr),\\qquad \\hat p(x)=v(\\varnothing)+\\sum_{i\\in N}\\phi_i(v)\\tag{4}")}
        <p>All ${im("2^{3}=8")} coalitions are evaluated exactly against ${im("m=200")} training leads.</p></div></div>`;
    let M = null, job = 0;
    const labels = () => { $("nfrV").textContent = pct(+$("nfr").value, 0); $("hdV").textContent = $("hd").value; $("epV").textContent = $("ep").value; $("lrV").textContent = (10 ** +$("lr").value).toPrecision(2); };
    const fwd = (m, x) => { let o = m.w[m.H * 4]; for (let h = 0; h < m.H; h++) { const k = h * 4; let a = m.w[k + 3]; for (let j = 0; j < 3; j++) a += m.w[k + j] * (x[j] - m.mu[j]) / m.sd[j]; if (a > 0) o += m.w[m.H * 4 + 1 + h] * a; } return 1 / (1 + Math.exp(-o)); };
    function train() {
      const id = ++job, H = +$("hd").value, E = +$("ep").value, lr = 10 ** +$("lr").value, r = rng(Date.now() & 0xffff);
      const D = generate(2000, +$("nfr").value, r() * 1e9); for (let i = D.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; }
      const A = D.slice(0, 1600), T = D.slice(1600), mu = [0, 1, 2].map(j => A.reduce((s, d) => s + d[j], 0) / A.length), sd = mu.map((m, j) => Math.sqrt(A.reduce((s, d) => s + (d[j] - m) ** 2, 0) / A.length));
      const X = A.map(d => mu.map((m, j) => (d[j] - m) / sd[j]));
      const nW = H * 5 + 1, w = new Float64Array(nW), g = new Float64Array(nW), m1 = new Float64Array(nW), m2 = new Float64Array(nW), a = new Float64Array(H), O = H * 4;
      /* PyTorch's default nn.Linear initialization: uniform on +-1/sqrt(inputs). */
      for (let i = 0; i < O; i++) w[i] = (2 * r() - 1) / Math.sqrt(3); for (let i = O; i < nW; i++) w[i] = (2 * r() - 1) / Math.sqrt(H);
      M = { w, H, mu, sd, A }; const losses = []; let e = 0;
      const epoch = () => {
        g.fill(0); let L = 0;
        for (let i = 0; i < X.length; i++) {
          const x = X[i], y = A[i][3]; let o = w[O];
          for (let h = 0; h < H; h++) { const k = h * 4, v = w[k] * x[0] + w[k + 1] * x[1] + w[k + 2] * x[2] + w[k + 3]; a[h] = v > 0 ? v : 0; o += w[O + 1 + h] * a[h]; }
          const q = 1 / (1 + Math.exp(-o)), dl = (q - y) / X.length;
          L += Math.max(o, 0) - o * y + Math.log1p(Math.exp(-Math.abs(o))); g[O] += dl;
          for (let h = 0; h < H; h++) if (a[h] > 0) { const k = h * 4, z = dl * w[O + 1 + h]; g[O + 1 + h] += dl * a[h]; g[k] += z * x[0]; g[k + 1] += z * x[1]; g[k + 2] += z * x[2]; g[k + 3] += z; }
        }
        e++; losses.push([e, L / X.length]);
        for (let i = 0; i < nW; i++) { m1[i] = .9 * m1[i] + .1 * g[i]; m2[i] = .999 * m2[i] + .001 * g[i] * g[i]; w[i] -= lr * (m1[i] / (1 - .9 ** e)) / (Math.sqrt(m2[i] / (1 - .999 ** e)) + 1e-8); }
      };
      const draw = () => {
        const top = .8 * Math.ceil(Math.max(...losses.map(l => l[1])) / .8), p = plot([0, E], [0, top], { xl: "Epoch", h: 300, fx: v => Math.round(v) });
        $("ls").innerHTML = p.svg(line(losses, p, INK, 2.5) + `<text x="${p.x(e) - 4}" y="${p.y(losses[e - 1][1]) - 10}" text-anchor="end" fill="${INK}" font-weight="600">${losses[e - 1][1].toFixed(3)}</text>`, "Loss curve");
        $("mp").innerHTML = scatter(T, q => { let s = ""; const N = 24, dx = 1.6 / N, dy = 2 / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const u = -.4 + i * dx, v = -.5 + j * dy, z = fwd(M, [u + dx / 2, v + dy / 2, 30]); s += `<rect x="${q.x(u)}" y="${q.y(v + dy)}" width="${q.x(u + dx) - q.x(u)}" height="${q.y(v) - q.y(v + dy)}" shape-rendering="crispEdges" fill="${z > .5 ? FRAUD : LEGIT}" fill-opacity="${(Math.abs(z - .5) * .6).toFixed(3)}"/>`; } return s; });
        const S = T.map(d => [fwd(M, d), d[3]]); let tp = 0, fp = 0, fn = 0, tn = 0; for (const [q, y] of S) q > .5 ? y ? tp++ : fp++ : y ? fn++ : tn++;
        const P = S.filter(s => s[1]), Q = S.filter(s => !s[1]); let c = 0; for (const u of P) for (const v of Q) c += u[0] > v[0] ? 1 : u[0] === v[0] ? .5 : 0;
        $("ns").innerHTML = [["Accuracy", show((tp + tn) / S.length)], ["Precision", show(ratio(tp, tp + fp))], ["Recall", show(ratio(tp, tp + fn))], ["F1 score", show(ratio(2 * tp, 2 * tp + fp + fn))], ["AUC", P.length ? (c / (P.length * Q.length)).toFixed(3) : "n/a"]].map(([k, v]) => `<div><b>${v}</b>${k}, test set</div>`).join("");
        shap();
      };
      const still = matchMedia("(prefers-reduced-motion:reduce)").matches, batch = still ? E : Math.max(1, Math.round(E / 25));
      const tick = () => { if (id !== job) return; for (let i = 0; i < batch && e < E; i++) epoch(); draw(); if (e < E) setTimeout(tick, 30); }; tick();
    }
    function shap() {
      const x = [0, 1, 2].map(j => +$("s" + j).value); $("s0V").textContent = x[0].toFixed(2); $("s1V").textContent = x[1].toFixed(2); $("s2V").textContent = x[2];
      if (!M) return; const BG = M.A.slice(0, 200), v = [];
      for (let S = 0; S < 8; S++) v[S] = BG.reduce((s, d) => s + fwd(M, [0, 1, 2].map(j => S >> j & 1 ? x[j] : d[j])), 0) / BG.length;
      const c = [1 / 3, 1 / 6, 1 / 3], phi = [0, 1, 2].map(i => { let t = 0; for (let S = 0; S < 8; S++) if (!(S >> i & 1)) t += c[(S & 1) + (S >> 1 & 1) + (S >> 2 & 1)] * (v[S | 1 << i] - v[S]); return t; });
      const W = Math.max(330, Math.min(640, $("sh").clientWidth)), X = u => 100 + u * (W - 170), names = ["IP reputation", "Device trust", "Session"]; let at = v[0], s = "";
      for (let i = 0; i <= 4; i++) s += `<line x1="${X(i / 4)}" x2="${X(i / 4)}" y1="8" y2="196" stroke="${GRID}"/><text x="${X(i / 4)}" y="214" text-anchor="middle" fill="${SOFT}">${i * 25}%</text>`;
      const row = (k, a, z, col, name, lab) => `<text x="92" y="${27 + k * 38}" text-anchor="end" fill="${INK}">${name}</text><rect x="${X(Math.min(a, z))}" y="${10 + k * 38}" width="${Math.max(1.5, Math.abs(X(z) - X(a)))}" height="25" fill="${col}"/><text x="${X(Math.max(a, z)) + 6}" y="${27 + k * 38}" fill="${INK}" font-weight="600">${lab}</text>`;
      s += row(0, 0, v[0], "#8a9ba0", "Average lead", pct(v[0]));
      phi.forEach((f, i) => { s += row(i + 1, at, at + f, f >= 0 ? FRAUD : LEGIT, names[i], (f >= 0 ? "+" : "−") + (Math.abs(f) * 100).toFixed(1)); at += f; });
      s += row(4, 0, at, INK, "This lead", pct(at));
      $("sh").innerHTML = `<svg viewBox="0 0 ${W} 220" role="img" aria-label="Shapley waterfall">${s}</svg>`;
      $("shC").textContent = `Predicted fraud probability: ${pct(at)}`;
    }
    ["nfr", "hd", "ep", "lr"].forEach(i => $(i).addEventListener("input", labels)); ["s0", "s1", "s2"].forEach(i => $(i).addEventListener("input", shap));
    $("train").onclick = train; labels(); shap(); train();
  }

  /* ---------- module 4: ping tree ---------- */
  function pingTree(host) {
    const B = [["A", 40, .30], ["B", 65, .12], ["C", 25, .60], ["D", 90, .05], ["E", 55, .25]];
    host.innerHTML = `<h2>Order the buyers in a ping tree</h2>
      <p>A lead is offered to buyers one at a time until one accepts. The time limit allows only a few offers, so the order decides how much each lead earns. Change the bids, acceptance rates and time limit, then compare four ways to order the same buyers. The starting values are illustrative.</p>
      <div class="lab"><div class="panel">${slider("K", "Offers before timeout", 1, 5, 1, 3)}${B.map((q, i) => slider("b" + i, `Buyer ${q[0]} bid`, 5, 120, 1, q[1]) + slider("p" + i, `Buyer ${q[0]} accepts`, .01, .95, .01, q[2])).join("")}</div>
        <div><figure style="max-width:800px"><figcaption>Expected revenue per lead</figcaption><div id="rv"></div></figure><p class="say" id="rvS"></p>
        <figure style="max-width:800px;margin-top:24px"><figcaption>Path of a lead under the best order</figcaption><div class="tw" id="pt"></div></figure></div></div>
      <div class="fm"><p>Buyer ${im("j")} bids ${im("b_j")} and accepts with probability ${im("p_j")}, independently of the others. For an order ${im("\\sigma")} and a limit of ${im("K")} offers, the expected revenue per lead is</p>
        ${eq("R_K(\\sigma)=\\sum_{k=1}^{K} b_{\\sigma(k)}\\,p_{\\sigma(k)}\\prod_{i=1}^{k-1}\\bigl(1-p_{\\sigma(i)}\\bigr)\\tag{1}")}
        ${eq("\\sigma^{*}=\\arg\\max_{\\sigma}R_K(\\sigma)\\tag{2}")}
        <p>Exchanging two neighbouring buyers ${im("i,j")} changes the revenue in proportion to ${im("p_ip_j(b_i-b_j)")}, so the chosen buyers should always be offered the lead from highest to lowest bid. The harder question is which ${im("K")} buyers to choose. The page checks every order.</p></div>`;
    const perms = a => a.length < 2 ? [a] : a.flatMap((v, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [v, ...r])), all = perms([0, 1, 2, 3, 4]);
    const usd = v => "$" + v.toFixed(2);
    const run = () => {
      const K = +$("K").value, b = B.map((_, i) => +$("b" + i).value), p = B.map((_, i) => +$("p" + i).value);
      $("KV").textContent = K; B.forEach((_, i) => { $("b" + i + "V").textContent = "$" + b[i]; $("p" + i + "V").textContent = pct(p[i], 0); });
      const R = o => { let s = 0, q = 1; for (let k = 0; k < K; k++) { s += q * p[o[k]] * b[o[k]]; q *= 1 - p[o[k]]; } return s; }, by = f => [0, 1, 2, 3, 4].sort((x, y) => f(y) - f(x));
      /* Among equal orders keep the one sorted by bid, which is always optimal for its set. */
      let best = by(i => b[i]); for (const o of all) if (R(o) > R(best) + 1e-9) best = o;
      const rows = [["Fixed order, A to E", [0, 1, 2, 3, 4]], ["Highest bid first", by(i => b[i])], ["Highest bid × acceptance", by(i => b[i] * p[i])], ["Best order", best]], m = R(best);
      const W = Math.max(320, Math.min(640, $("rv").clientWidth)), nar = W < 560, x0 = nar ? 0 : 186, rh = nar ? 58 : 42;
      $("rv").innerHTML = `<svg viewBox="0 0 ${W} ${rh * 4 + 6}" role="img" aria-label="Expected revenue by ordering rule">${rows.map(([n, o], i) => { const w = (W - x0 - 140) * R(o) / m, y = (nar ? 20 : 6) + i * rh; return `<text x="${nar ? 0 : 176}" y="${nar ? y - 5 : y + 20}" text-anchor="${nar ? "start" : "end"}" fill="${INK}">${n}</text><rect x="${x0}" y="${y}" width="${w}" height="30" fill="${i === 3 ? FRAUD : LEGIT}"/><text x="${x0 + 8 + w}" y="${y + 20}" fill="${INK}"><tspan font-weight="600">${usd(R(o))}</tspan>  ${o.slice(0, K).map(j => B[j][0]).join(", ")}</text>`; }).join("")}</svg>`;
      const gain = 1000 * (m - R(rows[1][1])); $("rvS").textContent = gain > .5 ? `Over 1,000 leads, the best order earns about $${Math.round(gain).toLocaleString("en-US")} more than simply asking the highest bidder first.` : "With these values, asking the highest bidder first is already the best order.";
      let q = 1; $("pt").innerHTML = `<table><tr><th>Offer</th><th>Buyer</th><th>Lead reaches buyer</th><th>Buyer buys</th><th>Adds</th></tr>${best.slice(0, K).map((j, k) => { const h = q; q *= 1 - p[j]; return `<tr><td>${k + 1}</td><td>${B[j][0]}</td><td>${pct(h)}</td><td>${pct(h * p[j])}</td><td>${usd(h * p[j] * b[j])}</td></tr>`; }).join("")}<tr><td colspan="2">Unsold</td><td>${pct(q)}</td><td></td><td></td></tr></table>`;
    };
    ["K", ...B.flatMap((_, i) => ["b" + i, "p" + i])].forEach(i => $(i).addEventListener("input", run)); run();
  }

  /* ---------- Paradoxes, Section 1.5: Bertrand ---------- */
  const BERT = String.raw`import numpy as np
import matplotlib.pyplot as plt

# ----------------------------------------
# Parameters
# ----------------------------------------

N = 1_000_000
R = 1.0

# Side of the inscribed equilateral triangle
a = np.sqrt(3) * R

np.random.seed(42)

# ----------------------------------------
# Method 1: Two random endpoints
# ----------------------------------------

theta = np.random.uniform(0, 2*np.pi, N)

L1 = 2 * R * np.abs(np.sin(theta / 2))

p1 = np.mean(L1 > a)

# ----------------------------------------
# Method 2: Random distance from center
# ----------------------------------------

d2 = np.random.uniform(0, R, N)

L2 = 2 * np.sqrt(R**2 - d2**2)

p2 = np.mean(L2 > a)

# ----------------------------------------
# Method 3: Random midpoint in disk
# ----------------------------------------

# Generate uniformly distributed points
# inside a circular disk.

u = np.random.uniform(0, 1, N)
d3 = R * np.sqrt(u)

L3 = 2 * np.sqrt(R**2 - d3**2)

p3 = np.mean(L3 > a)

# ----------------------------------------
# Theoretical probabilities
# ----------------------------------------

theoretical = {
    "Random endpoints": 1/3,
    "Random distance": 1/2,
    "Random midpoint": 1/4
}

simulated = {
    "Random endpoints": p1,
    "Random distance": p2,
    "Random midpoint": p3
}

# ----------------------------------------
# Display results
# ----------------------------------------

print("BERTRAND'S PARADOX")
print("-" * 65)

for method in theoretical:

     print(f"\n{method}")
     print(f"Theoretical probability: "
           f"{theoretical[method]:.6f}")

     print(f"Simulated probability:    "
           f"{simulated[method]:.6f}")

     print(f"Absolute error:          "
           f"{abs(theoretical[method] - simulated[method]):.6f}")

# ----------------------------------------
# Visualization
# ----------------------------------------

methods = list(theoretical.keys())

theory_values = [
    theoretical[m] * 100 for m in methods
]

simulation_values = [
    simulated[m] * 100 for m in methods
]

x = np.arange(len(methods))
width = 0.35

plt.figure(figsize=(10, 6))

plt.bar(
    x - width/2,
    theory_values,
    width,
    label="Theoretical"
)

plt.bar(
    x + width/2,
    simulation_values,
    width,
    label="Monte Carlo"
)

plt.xticks(x, methods)

plt.ylabel("Probability (%)")

plt.title(
    "Bertrand's Paradox: "
    "Theoretical vs Simulated Probabilities"
)

plt.ylim(0, 60)

plt.legend()
plt.grid(axis="y", alpha=0.3)

plt.tight_layout()
plt.show()`;
  function bertrand(host) {
    const N3 = ["Random endpoints", "Random distance", "Random midpoint"], T3 = [1 / 3, 1 / 2, 1 / 4];
    host.innerHTML = `<h2>Bertrand’s Paradox: three meanings of “a random chord”</h2>
      <p>What is the probability that a random chord is longer than the side of the inscribed equilateral triangle? Each circle draws its chords in a different, equally reasonable way, and each gives a different answer.</p>
      <div class="lab"><div class="panel">${slider("bn", "Chords per method, log₁₀", 1, 6, .25, 4)}<button type="button" id="bgo">Draw new chords</button></div>
        <div><div class="key"><span><i style="background:${FRAUD}"></i>Longer than the side</span><span><i style="background:${LEGIT}"></i>Shorter</span></div>
        <div class="charts" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${N3.map((n, i) => `<figure><figcaption>${n}</figcaption><div id="bc${i}"></div></figure>`).join("")}</div>
        <div class="tw" id="bt" style="margin-top:18px"></div><p class="say">Up to 160 chords per circle are drawn. The table uses all of them.</p></div></div>
      <div class="fm"><p>A chord at distance ${im("d")} from the center of a circle of radius ${im("R")} has length ${im("L=2\\sqrt{R^2-d^2}")}, and the side of the triangle is ${im("a=\\sqrt3\\,R")}. Therefore</p>
        ${eq("L>a\\iff d<\\tfrac{R}{2}\\tag{1}")}
        ${eq("P_1=\\frac{4\\pi/3-2\\pi/3}{2\\pi}=\\frac13,\\qquad P_2=\\frac{R/2}{R}=\\frac12,\\qquad P_3=\\frac{\\pi(R/2)^2}{\\pi R^2}=\\frac14\\tag{2}")}</div>
      ${code("Show the Python listing from Section 1.5.7", BERT)}`;
    let seed = 42;
    const run = () => {
      const n = Math.round(10 ** +$("bn").value), r = rng(seed); $("bnV").textContent = n.toLocaleString("en-US");
      const est = T3.map((_, m) => {
        let hit = 0, s = "";
        for (let i = 0; i < n; i++) {
          const u = r(), d = m === 0 ? Math.abs(Math.cos(Math.PI * u)) : m === 1 ? u : Math.sqrt(u), long = d < .5; if (long) hit++;
          if (i < 160) { const t = 2 * Math.PI * r(), h = Math.sqrt(1 - d * d), c = Math.cos(t), q = Math.sin(t), X = v => (110 + 100 * v).toFixed(1); s += `<line x1="${X(d * c - h * q)}" y1="${X(d * q + h * c)}" x2="${X(d * c + h * q)}" y2="${X(d * q - h * c)}" stroke="${long ? FRAUD : LEGIT}" stroke-opacity=".6"/>`; }
        }
        $("bc" + m).innerHTML = `<svg viewBox="0 0 220 220" role="img" aria-label="Chords drawn by the method: ${N3[m]}">${s}<circle cx="110" cy="110" r="100" fill="none" stroke="${INK}" stroke-width="2"/><path d="M110,10L196.6,160L23.4,160Z" fill="none" stroke="${INK}" stroke-width="2.5"/></svg>`;
        return hit / n;
      });
      $("bt").innerHTML = `<table><tr><th>Method</th><th>Theoretical</th><th>Simulated</th><th>Absolute error</th></tr>${N3.map((k, i) => `<tr><td>${k}</td><td>${T3[i].toFixed(6)}</td><td>${est[i].toFixed(6)}</td><td>${Math.abs(est[i] - T3[i]).toFixed(6)}</td></tr>`).join("")}</table>`;
    };
    $("bn").addEventListener("input", run); $("bgo").onclick = () => { seed = seed * 31 + 11 | 0; run(); }; run();
  }

  /* ---------- Paradoxes, Section 2.3: Birthday ---------- */
  function birthday(host) {
    host.innerHTML = `<h2>The Birthday Paradox: 23 people are enough</h2>
      <p>Choose a group size and see how likely it is that two people share a birthday. The page also fills 10,000 groups with random birthdays and counts the matches.</p>
      <div class="lab"><div class="panel">${slider("gn", "People in the group", 2, 80, 1, 23)}<button type="button" id="ggo">Simulate again</button></div>
        <div><figure style="max-width:560px"><figcaption>Probability of at least one shared birthday</figcaption><div id="gc"></div></figure><div class="stats" id="gs"></div></div></div>
      <div class="fm"><p>For ${im("n")} people and ${im("D=365")} equally likely, independent birthdays, with ${im("A")} the event that at least two people share one,</p>
        ${eq("P(A)=1-\\prod_{k=0}^{n-1}\\left(1-\\frac{k}{365}\\right),\\qquad n\\le 365\\tag{3}")}
        ${eq("C_n^2=\\frac{n(n-1)}{2}\\tag{4}")}
        <p>The number of pairs in (4) grows much faster than the group, which is why matches become likely so soon.</p></div>`;
    let seed = 5; const P = n => { let q = 1; for (let k = 0; k < n; k++) q *= 1 - k / 365; return 1 - q; };
    const run = () => {
      const n = +$("gn").value, v = P(n), r = rng(seed); $("gnV").textContent = n; let hit = 0;
      for (let t = 0; t < 10000; t++) { const S = new Set(); for (let i = 0; i < n; i++) { const d = Math.floor(r() * 365); if (S.has(d)) { hit++; break; } S.add(d); } }
      const p = plot([0, 80], [0, 1], { xl: "People in the group", fy: x => pct(x, 0) }), left = n > 55;
      $("gc").innerHTML = p.svg(line(Array.from({ length: 80 }, (_, i) => [i + 1, P(i + 1)]), p, FRAUD, 2.5) + `<line x1="${p.x(0)}" x2="${p.x(80)}" y1="${p.y(.5)}" y2="${p.y(.5)}" stroke="${SOFT}" stroke-dasharray="4 4"/><circle cx="${p.x(n)}" cy="${p.y(v)}" r="5" fill="${INK}"/><text x="${p.x(n) + (left ? -8 : 10)}" y="${p.y(v) + 18}" text-anchor="${left ? "end" : "start"}" fill="${INK}" font-weight="600">${n} people: ${pct(v, 2)}</text>`, "Probability of a shared birthday by group size");
      $("gs").innerHTML = [["Exact probability", pct(v, 2)], ["Simulated, 10,000 groups", pct(hit / 1e4, 2)], ["Pairs of people", (n * (n - 1) / 2).toLocaleString("en-US")]].map(([k, x]) => `<div><b>${x}</b>${k}</div>`).join("");
    };
    $("gn").addEventListener("input", run); $("ggo").onclick = () => { seed = seed * 31 + 11 | 0; run(); }; run();
  }

  /* ---------- Paradoxes, Sections 3.3 and 3.4: Parrondo ---------- */
  function parrondo(host) {
    const pA = .495, p1 = .095, p2 = .745, GREY = "#7b8c92";
    host.innerHTML = `<h2>Parrondo’s Paradox: two losing games that win together</h2>
      <p>Game A is a slightly unfair coin. Game B uses a bad coin when your capital is a multiple of 3 and a good coin otherwise. Each loses money when played alone. Before every round, choose A at random with the probability you set, and B otherwise.</p>
      <div class="lab"><div class="panel">${slider("al", "Probability of choosing A", 0, 1, .01, .5)}<button type="button" id="pgo">Play 10,000 rounds</button></div>
        <div><div class="key"><span><i style="background:${LEGIT}"></i>Only A</span><span><i style="background:${GREY}"></i>Only B</span><span><i style="background:${FRAUD}"></i>Your mixture</span></div>
        <div class="charts"><figure><figcaption>Capital in one run</figcaption><div id="pc"></div></figure><figure><figcaption>Expected gain per round</figcaption><div id="pg"></div></figure></div><div class="stats" id="ps"></div></div></div>
      <div class="fm"><p>Let ${im("S_i")} be the state in which the capital equals ${im("i")} modulo 3, let ${im("\\alpha")} be the probability of choosing A, and take ${im("p_A=0.495,\\;p_1=0.095,\\;p_2=0.745")}. The probability of winning in each state is</p>
        ${eq("w_0=\\alpha p_A+(1-\\alpha)p_1,\\qquad w_1=w_2=\\alpha p_A+(1-\\alpha)p_2\\tag{5}")}
        ${eq("P_\\alpha=\\begin{pmatrix}0&w_0&1-w_0\\\\1-w_1&0&w_1\\\\w_2&1-w_2&0\\end{pmatrix},\\qquad \\pi P_\\alpha=\\pi,\\quad \\sum_{i=0}^{2}\\pi_i=1\\tag{6}")}
        ${eq("G(\\alpha)=\\sum_{i=0}^{2}\\pi_i\\,(2w_i-1)\\tag{7}")}
        <p>${im("G(1)=-0.0100")} and ${im("G(0)\\approx-0.0087")}, yet ${im("G(0.5)\\approx+0.0157")}. The maximum, ${im("G(\\alpha^{*})\\approx0.0166")}, is reached near ${im("\\alpha^{*}\\approx0.408")}.</p></div>`;
    const G = a => { const w = [a * pA + (1 - a) * p1, a * pA + (1 - a) * p2], u = w[0], v = w[1];
      /* Stationary distribution of (6), solved by hand from the balance equations. */
      const s = [1 - v + v * v, 1 - v + u * v, 1 - u + u * v], t = s[0] + s[1] + s[2]; return (s[0] * (2 * u - 1) + (s[1] + s[2]) * (2 * v - 1)) / t; };
    host.G = G;
    let seed = 3;
    const run = () => {
      const a = +$("al").value, r = rng(seed); $("alV").textContent = a.toFixed(2);
      const paths = [1, 0, a].map(q => { let c = 0; const P = [[0, 0]]; for (let i = 1; i <= 10000; i++) { const w = r() < q ? pA : ((c % 3) + 3) % 3 === 0 ? p1 : p2; c += r() < w ? 1 : -1; if (i % 50 === 0) P.push([i, c]); } return P; });
      const ys = paths.flat().map(z => z[1]), st = Math.max(50, 50 * Math.ceil((Math.max(...ys) - Math.min(...ys)) / 200)), lo = st * Math.floor(Math.min(...ys) / st), ny = Math.max(1, Math.ceil((Math.max(...ys) - lo) / st));
      const p = plot([0, 10000], [lo, lo + ny * st], { xl: "Rounds, thousands", ny, h: 280, fx: v => v / 1000 });
      $("pc").innerHTML = p.svg(`<line x1="${p.x(0)}" x2="${p.x(10000)}" y1="${p.y(0)}" y2="${p.y(0)}" stroke="${SOFT}"/>` + line(paths[0], p, LEGIT, 1.6) + line(paths[1], p, GREY, 1.6) + line(paths[2], p, FRAUD, 2.4), "Capital over 10,000 rounds for three strategies");
      const g = plot([0, 1], [-.01, .02], { xl: "Probability of choosing A", ny: 3, h: 280, l: 50, fy: v => v.toFixed(2) }), v = G(a);
      $("pg").innerHTML = g.svg(`<line x1="${g.x(0)}" x2="${g.x(1)}" y1="${g.y(0)}" y2="${g.y(0)}" stroke="${SOFT}" stroke-dasharray="4 4"/>` + line(Array.from({ length: 101 }, (_, i) => [i / 100, G(i / 100)]), g, FRAUD, 2.5) + `<circle cx="${g.x(a)}" cy="${g.y(v)}" r="5" fill="${INK}"/><text x="${g.x(a)}" y="${g.y(v) - 12}" text-anchor="${a < .2 ? "start" : a > .8 ? "end" : "middle"}" fill="${INK}" font-weight="600">${(v < 0 ? "−" : "+") + Math.abs(v).toFixed(4)}</text>`, "Expected gain by probability of choosing game A");
      const sg = x => (x < 0 ? "−" : "+") + Math.abs(x).toFixed(0);
      $("ps").innerHTML = [["Only A, final capital", sg(paths[0].at(-1)[1])], ["Only B, final capital", sg(paths[1].at(-1)[1])], ["Your mixture, final capital", sg(paths[2].at(-1)[1])], ["Your mixture, expected", sg(1e4 * v)]].map(([k, x]) => `<div><b>${x}</b>${k}</div>`).join("");
    };
    $("al").addEventListener("input", run); $("pgo").onclick = () => { seed = seed * 31 + 11 | 0; run(); }; run();
  }

  const MODS = { "paradoxes": [bertrand, birthday, parrondo], "paradoxes-ru": [bertrand, birthday, parrondo], "lead-generation": [pingTree], "mathematical-theory": [fraudData, baseRate], "math-theory-short": [fraudData, baseRate], "ai-fraud-detection": [network] }[b.id] || [];
  main.innerHTML = `<p class="crumb"><a href="book_sale.html">Publications</a> / <a href="book.html?id=${b.id}">${esc(b.title)}</a> / Visualization</p>
    <div class="vhead"><a href="book.html?id=${b.id}"><img src="store/covers/${b.cover}.webp" alt="Cover of ${esc(b.title)}"></a><div><h1>Visualization</h1><p class="sub">${esc(b.title)}</p></div></div>`;
  MODS.forEach(f => { const s = document.createElement("section"); s.className = "mod"; main.appendChild(s); f(s); });
  if (!MODS.length) main.insertAdjacentHTML("beforeend", "<p>The visualization for this title is not ready yet.</p>");
  if (window.katex) document.querySelectorAll("[data-tex]").forEach(e => katex.render(e.dataset.tex, e, { displayMode: !e.dataset.in, throwOnError: false }));
})();
