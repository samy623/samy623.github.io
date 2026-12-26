// Démonstrations animées : le fil chauffant (accueil) et l'entrepôt (projets).
// Aucune dépendance. Les textes suivent la langue choisie dans main.js.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isEn = () => document.documentElement.lang === "en";
  const el = (name, attrs = {}, parent = null) => {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  };
  const onLangChange = fn =>
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ==================== Fil chauffant ====================
     La pièce est découpée en cases de 40. On construit un arbre couvrant des cases libres,
     puis le fil fait le tour de cet arbre : il passe partout, à pas constant de 20,
     sans jamais se croiser, et revient au thermostat. */
  function heatingWire(svg) {
    // Sur grand écran, la pièce s'élargit au lieu de grandir en hauteur.
    const wide = q => window.matchMedia(`(min-width: ${q}px)`).matches;
    const COLS = wide(2100) ? 27 : wide(1700) ? 21 : wide(1100) ? 16 : 12, ROWS = 9, CELL = 40, HALF = CELL / 2;
    const WIDTH = COLS * CELL, HEIGHT = ROWS * CELL;
    svg.setAttribute("viewBox", `0 0 ${WIDTH} ${HEIGHT}`);
    const furnitureLayer = svg.querySelector(".furniture");
    const base = svg.querySelector(".wire-path");
    const heat = svg.querySelector(".wire-heat");
    const readout = document.getElementById("wire-readout");

    const pieces = [
      { kind: "sofa", fr: "Canapé", en: "Sofa", c: 2, r: 0, w: 3, h: 2 },
      { kind: "bed", fr: "Lit", en: "Bed", c: COLS - 3, r: 1, w: 2, h: 3 },
      { kind: "table", fr: "Table", en: "Table", c: COLS > 12 ? COLS >> 1 : 5, r: 5, w: 2, h: 2 }
    ];

    const key = (c, r) => r * COLS + c;

    function blockedCells() {
      const set = new Set();
      for (const p of pieces)
        for (let r = p.r; r < p.r + p.h; r++)
          for (let c = p.c; c < p.c + p.w; c++) set.add(key(c, r));
      return set;
    }

    // Valide : dans la pièce, sans chevauchement, thermostat dégagé, sol d'un seul tenant.
    function isValid(piece, c, r) {
      if (c < 0 || r < 0 || c + piece.w > COLS || r + piece.h > ROWS) return false;
      for (const o of pieces) {
        if (o === piece) continue;
        if (c < o.c + o.w && o.c < c + piece.w && r < o.r + o.h && o.r < r + piece.h) return false;
      }
      const old = [piece.c, piece.r];
      [piece.c, piece.r] = [c, r];
      const blocked = blockedCells();
      [piece.c, piece.r] = old;
      const start = key(0, ROWS - 1);
      if (blocked.has(start)) return false;
      const seen = new Set([start]), stack = [start];
      while (stack.length) {
        const k = stack.pop(), kc = k % COLS, kr = (k - kc) / COLS;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nc = kc + dc, nr = kr + dr, n = key(nc, nr);
          if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || blocked.has(n) || seen.has(n)) continue;
          seen.add(n); stack.push(n);
        }
      }
      return seen.size === COLS * ROWS - blocked.size;
    }

    function route() {
      const blocked = blockedCells();
      // Kruskal : liaisons verticales d'abord, puis horizontales en partant du bas.
      const parent = Array.from({ length: COLS * ROWS }, (_, i) => i);
      const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])));
      const right = new Set(), down = new Set();
      const join = (a, b, set) => {
        if (blocked.has(a) || blocked.has(b)) return;
        const ra = find(a), rb = find(b);
        if (ra !== rb) { parent[ra] = rb; set.add(a); }
      };
      for (let c = 0; c < COLS; c++)
        for (let r = 0; r < ROWS - 1; r++) join(key(c, r), key(c, r + 1), down);
      for (let r = ROWS - 1; r >= 0; r--)
        for (let c = 0; c < COLS - 1; c++) join(key(c, r), key(c + 1, r), right);

      // Chaque case contient quatre points ; chaque point a exactement deux voisins.
      const next = (x, y) => {
        const c = x >> 1, r = y >> 1, k = key(c, r), isRight = x & 1, isLow = y & 1;
        const up = r > 0 && down.has(key(c, r - 1)), dn = down.has(k);
        const lf = c > 0 && right.has(key(c - 1, r)), rt = right.has(k);
        const vertical = isLow ? dn : up, horizontal = isRight ? rt : lf;
        return [
          vertical ? [x, y + (isLow ? 1 : -1)] : [x + (isRight ? -1 : 1), y],
          horizontal ? [x + (isRight ? 1 : -1), y] : [x, y + (isLow ? -1 : 1)]
        ];
      };
      const start = [0, ROWS * 2 - 1], end = [1, ROWS * 2 - 1];
      const same = (a, b) => a[0] === b[0] && a[1] === b[1];
      const points = [start];
      let prev = end, cur = start;
      while (!same(cur, end)) {
        const [a, b] = next(cur[0], cur[1]);
        const step = same(a, prev) ? b : a;
        prev = cur; cur = step; points.push(cur);
      }
      return points;
    }

    let points = [];
    function draw() {
      points = route();
      const at = p => `${p[0] * HALF + HALF / 2} ${p[1] * HALF + HALF / 2}`;
      const d = "M" + points.map(at).join("L");
      base.setAttribute("d", d);
      heat.setAttribute("d", d);
      base.setAttribute("pathLength", 1000);
      heat.setAttribute("pathLength", 1000);
      showReadout();
    }

    // Échelle : 100 unités = 1 mètre.
    function showReadout() {
      const metres = ((points.length - 1) * HALF / 100).toFixed(1);
      let turns = 0;
      for (let i = 2; i < points.length; i++)
        if ((points[i][0] === points[i - 1][0]) !== (points[i - 1][0] === points[i - 2][0])) turns++;
      readout.textContent = isEn()
        ? `${metres} m of wire, ${turns} turns`
        : `${metres.replace(".", ",")} m de fil, ${turns} virages`;
      for (const p of pieces)
        p.node.setAttribute("aria-label", isEn()
          ? `${p.en}: drag, or move with the arrow keys`
          : `${p.fr} : à glisser, ou à déplacer avec les flèches`);
    }

    const place = (p, x = p.c * CELL, y = p.r * CELL) => { p.node.style.transform = `translate(${x}px, ${y}px)`; };

    function moveTo(p, c, r) {
      if ((c === p.c && r === p.r) || !isValid(p, c, r)) return false;
      p.c = c; p.r = r;
      draw();
      return true;
    }

    const art = {
      sofa: g => {
        el("rect", { x: 5, y: 5, width: 110, height: 70, rx: 9 }, g);
        el("path", { d: "M22 5V52H98V5M22 22H98M60 22V52" , class: "line" }, g);
      },
      bed: g => {
        el("rect", { x: 5, y: 5, width: 70, height: 110, rx: 5 }, g);
        el("rect", { x: 12, y: 12, width: 25, height: 19, rx: 4, class: "soft" }, g);
        el("rect", { x: 43, y: 12, width: 25, height: 19, rx: 4, class: "soft" }, g);
        el("path", { d: "M5 42H75M5 54H75", class: "line" }, g);
      },
      table: g => {
        for (const [x, y] of [[29, 3], [29, 65], [3, 29], [65, 29]])
          el("rect", { x: x, y: y, width: x === 29 ? 22 : 12, height: x === 29 ? 12 : 22, rx: 4, class: "soft" }, g);
        el("circle", { cx: 40, cy: 40, r: 26 }, g);
      }
    };

    let touched = false;
    for (const p of pieces) {
      const g = p.node = el("g", { class: "piece", tabindex: 0, role: "button" }, furnitureLayer);
      el("rect", { width: p.w * CELL, height: p.h * CELL, class: "hit" }, g);
      art[p.kind](g);
      place(p);

      let grab = null;
      const toRoom = e => {
        const box = svg.getBoundingClientRect();
        return [(e.clientX - box.left) * WIDTH / box.width, (e.clientY - box.top) * 360 / box.height];
      };
      g.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
      g.addEventListener("pointerdown", e => {
        if (grab) return; // un second doigt ne reprend pas le meuble
        touched = true;
        g.classList.remove("clavier");
        const [x, y] = toRoom(e);
        grab = [x - p.c * CELL, y - p.r * CELL];
        g.setPointerCapture(e.pointerId);
        g.classList.add("held");
        furnitureLayer.appendChild(g);
      });
      g.addEventListener("pointermove", e => {
        if (!grab) return;
        const [mx, my] = toRoom(e);
        const x = Math.max(0, Math.min(WIDTH - p.w * CELL, mx - grab[0]));
        const y = Math.max(0, Math.min(HEIGHT - p.h * CELL, my - grab[1]));
        place(p, x, y);
        moveTo(p, Math.round(x / CELL), Math.round(y / CELL));
      });
      const release = () => {
        if (!grab) return;
        grab = null;
        g.classList.remove("held");
        place(p);
      };
      g.addEventListener("pointerup", release);
      g.addEventListener("pointercancel", release);
      g.addEventListener("keydown", e => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        touched = true;
        g.classList.add("clavier");
        if (moveTo(p, p.c + d[0], p.r + d[1])) place(p);
      });
    }

    // Mélange : chaque meuble part vers une place valide tirée au hasard.
    document.getElementById("melanger").addEventListener("click", () => {
      touched = true;
      for (const p of pieces) {
        for (let essai = 0; essai < 60; essai++) {
          p.node.classList.remove("clavier");
        const c = Math.floor(Math.random() * (COLS - p.w + 1)), r = Math.floor(Math.random() * (ROWS - p.h + 1));
          if (moveTo(p, c, r)) break;
        }
        place(p);
      }
    });

    draw();
    onLangChange(showReadout);
    new IntersectionObserver(([e]) => svg.classList.toggle("pause", !e.isIntersecting)).observe(svg);

    // Au chargement : le fil se trace, puis le canapé se déplace seul pour montrer que tout est interactif.
    if (!calm.matches) {
      svg.classList.add("tracing");
      base.addEventListener("animationend", () => {
        svg.classList.remove("tracing");
        svg.classList.add("live");
        const path = [[2, 1], [2, 2], [3, 2], [3, 3]];
        const walk = () => {
          if (touched || !path.length) return;
          const [c, r] = path.shift();
          if (moveTo(pieces[0], c, r)) place(pieces[0]);
          setTimeout(walk, 420);
        };
        setTimeout(walk, 700);
      }, { once: true });
    }
  }

  /* ==================== Entrepôt ====================
     Un vrai Dijkstra sur le graphe des allées. Le robot orange va au point choisi ;
     les autres circulent et cèdent le passage. */
  function warehouse(svg) {
    const XS = [32, 122, 212, 296, 368], YS = [30, 108, 190, 270];
    const W = XS.length, H = YS.length;
    // Allées fermées : une étagère occupe toute la largeur du passage.
    const closed = new Set(["1-6", "3-8", "10-11", "12-13"]);
    const readout = document.getElementById("bot-readout");
    const nodes = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) nodes.push({ id: r * W + c, c, r, x: XS[c], y: YS[r], out: [] });
    const layer = name => svg.querySelector("." + name);
    const edgeEls = new Map();
    const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

    const link = (a, b) => {
      if (closed.has(edgeKey(a, b))) return;
      const A = nodes[a], B = nodes[b], w = Math.hypot(A.x - B.x, A.y - B.y);
      A.out.push([b, w]); B.out.push([a, w]);
      edgeEls.set(edgeKey(a, b), el("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y }, layer("aisles")));
    };
    for (const n of nodes) {
      if (n.c < W - 1) link(n.id, n.id + 1);
      if (n.r < H - 1) link(n.id, n.id + W);
    }

    // Étagères : [colonne, rangée, largeur, hauteur] en intervalles entre les allées.
    for (const [c, r, w, h] of [[0, 0, 2, 1], [2, 0, 2, 1], [0, 1, 1, 2], [1, 1, 1, 1], [2, 1, 1, 1], [3, 1, 1, 1], [1, 2, 1, 1], [2, 2, 1, 1], [3, 2, 1, 1]]) {
      const x = XS[c] + 17, y = YS[r] + 17, sw = XS[c + w] - XS[c] - 34, sh = YS[r + h] - YS[r] - 34;
      el("rect", { x, y, width: sw, height: sh, rx: 2 }, layer("shelves"));
      const along = sw >= sh, n = Math.max(2, Math.round((along ? sw : sh) / 18));
      let d = "";
      for (let i = 1; i < n; i++) d += along ? `M${x + sw * i / n} ${y}v${sh}` : `M${x} ${y + sh * i / n}h${sw}`;
      el("path", { d }, layer("shelves"));
    }

    function dijkstra(from, to) {
      const dist = nodes.map(() => Infinity), prev = nodes.map(() => -1), done = new Set(), order = [];
      dist[from] = 0;
      while (true) {
        let u = -1;
        for (const n of nodes) if (!done.has(n.id) && dist[n.id] < Infinity && (u < 0 || dist[n.id] < dist[u])) u = n.id;
        if (u < 0) break;
        done.add(u); order.push([u, prev[u]]);
        if (u === to) break;
        for (const [v, w] of nodes[u].out)
          if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      }
      const path = [];
      for (let v = to; v >= 0; v = prev[v]) path.unshift(v);
      return { path, order };
    }

    const dots = nodes.map(n => {
      const g = el("g", { class: "stop", role: "button", tabindex: n.id === 0 ? 0 : -1 }, layer("stops"));
      el("circle", { cx: n.x, cy: n.y, r: 21, class: "hit" }, g);
      el("circle", { cx: n.x, cy: n.y, r: 5.5, class: "dot" }, g);
      g.addEventListener("click", () => { touched = true; go(n.id); });
      g.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); touched = true; go(n.id); return; }
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        const c = n.c + d[0], r = n.r + d[1];
        if (c < 0 || r < 0 || c >= W || r >= H) return;
        dots.forEach(x => x.setAttribute("tabindex", -1));
        dots[r * W + c].setAttribute("tabindex", 0);
        dots[r * W + c].focus();
      });
      return g;
    });

    const makeBot = (id, main) => {
      const g = el("g", { class: main ? "bot bot-main" : "bot" }, layer("bots"));
      el("rect", { x: -10, y: -8.5, width: 20, height: 17, rx: 4 }, g);
      el("path", { d: "M3 -4L7 0L3 4" }, g);
      return { g, at: id, to: -1, t: 0, path: [], angle: 0, speed: main ? 105 : 58, main };
    };
    const helpers = [makeBot(4, false), makeBot(16, false)];
    const hero = makeBot(5, true);
    const bots = [...helpers, hero];
    const routeEl = layer("route");
    let touched = false, target = -1, search = null, rest = 0, last = null;

    function pose(b) {
      const A = nodes[b.at], B = b.to >= 0 ? nodes[b.to] : A;
      const x = A.x + (B.x - A.x) * b.t, y = A.y + (B.y - A.y) * b.t;
      b.g.setAttribute("transform", `translate(${x} ${y}) rotate(${b.angle})`);
      return [x, y];
    }
    const taken = (id, self) => bots.some(b => b !== self && (b.at === id || b.to === id));

    function clearSearch() {
      dots.forEach(d => d.classList.remove("seen", "goal"));
      edgeEls.forEach(e => e.classList.remove("seen"));
    }
    function mark([id, from]) {
      dots[id].classList.add("seen");
      if (from >= 0) edgeEls.get(edgeKey(id, from)).classList.add("seen");
    }
    function drawRoute() {
      const start = pose(hero);
      const ids = hero.to >= 0 ? [hero.to, ...hero.path] : hero.path;
      routeEl.setAttribute("points", ids.length ? [start, ...ids.map(i => [nodes[i].x, nodes[i].y])].map(p => p.join(",")).join(" ") : "");
    }

    function report() {
      if (!last) {
        readout.textContent = isEn() ? "Or pick an intersection on the map." : "Ou choisissez une intersection sur le plan.";
      } else {
        const [seen, steps] = last;
        readout.textContent = isEn()
          ? `Nodes explored: ${seen} of ${nodes.length}. Route: ${steps} ${steps === 1 ? "aisle" : "aisles"}.`
          : `Nœuds explorés : ${seen} sur ${nodes.length}. Trajet : ${steps} ${steps === 1 ? "allée" : "allées"}.`;
      }
      nodes.forEach(n => dots[n.id].setAttribute("aria-label", isEn()
        ? `Send the robot to row ${n.r + 1}, aisle ${n.c + 1}`
        : `Envoyer le robot à la rangée ${n.r + 1}, allée ${n.c + 1}`));
    }

    function go(id) {
      const from = hero.to >= 0 ? hero.to : hero.at;
      if (id === from) return;
      target = id;
      clearSearch();
      hero.path = [];
      drawRoute();
      dots[id].classList.add("goal");
      const res = dijkstra(from, id);
      last = [res.order.length, res.path.length - 1];
      if (calm.matches) {
        // Sans animation : le résultat complet s'affiche, le robot reste au départ jusqu'au prochain choix.
        if (hero.pending >= 0) return finishCalm(id);
        res.order.forEach(mark);
        hero.path = res.path.slice(1);
        drawRoute();
        hero.pending = id;
        report();
        return;
      }
      search = { ...res, i: 0, clock: 0 };
    }
    function finishCalm(id) {
      hero.at = hero.pending; hero.pending = -1;
      pose(hero);
      if (id !== hero.at) go(id); else { clearSearch(); drawRoute(); }
    }

    function advance(b, dt) {
      if (b.to < 0) {
        if (!b.path.length) return;
        if (taken(b.path[0], b)) {
          if (!b.main) b.path = [];
          return;
        }
        b.to = b.path.shift(); b.t = 0;
        const A = nodes[b.at], B = nodes[b.to];
        const goal = Math.atan2(B.y - A.y, B.x - A.x) * 180 / Math.PI;
        b.turn = ((goal - b.angle + 540) % 360) - 180;
      }
      if (Math.abs(b.turn) > .5) {
        const s = Math.sign(b.turn) * Math.min(Math.abs(b.turn), 520 * dt);
        b.angle += s; b.turn -= s;
        return;
      }
      const A = nodes[b.at], B = nodes[b.to];
      b.t += b.speed * dt / Math.hypot(A.x - B.x, A.y - B.y);
      if (b.t >= 1) { b.at = b.to; b.to = -1; b.t = 0; }
    }

    function wander(b) {
      if (b.to >= 0 || b.path.length) return;
      const path = dijkstra(b.at, Math.floor(Math.random() * nodes.length)).path.slice(1);
      if (path.length && !taken(path[0], b)) { b.path = path; return; }
      const free = nodes[b.at].out.map(o => o[0]).filter(i => !taken(i, b));
      if (free.length) b.path = [free[Math.floor(Math.random() * free.length)]];
    }

    function tick(dt) {
      for (const b of helpers) { wander(b); advance(b, dt); pose(b); }
      if (search) {
        search.clock += dt;
        while (search.i < search.order.length && search.clock > search.i * .07) mark(search.order[search.i++]);
        if (search.i === search.order.length && search.clock > search.i * .07 + .25 && hero.to < 0) {
          hero.path = search.path.slice(1);
          search = null;
          report();
        }
      }
      advance(hero, dt);
      drawRoute();
      if (target >= 0 && !search && hero.at === target && hero.to < 0) {
        target = -1; rest = 0;
        dots.forEach(d => d.classList.remove("goal"));
      }
      // Tant que personne n'a cliqué, le robot choisit lui-même ses destinations.
      if (target < 0 && !touched && (rest += dt) > 1.4) go(farFrom());
    }

    const farFrom = () => {
      const at = nodes[hero.to >= 0 ? hero.to : hero.at];
      const far = nodes.filter(n => Math.abs(n.c - at.c) + Math.abs(n.r - at.r) >= 3);
      return far[Math.floor(Math.random() * far.length)].id;
    };
    document.getElementById("bot-go").addEventListener("click", () => { touched = true; go(farFrom()); });

    hero.pending = -1;
    bots.forEach(pose);
    report();
    onLangChange(report);

    if (calm.matches) { go(14); return; }
    let frame = 0, before = 0;
    const loop = now => {
      tick(Math.min(.05, (now - before) / 1000 || 0));
      before = now;
      frame = requestAnimationFrame(loop);
    };
    // L'animation s'arrête dès que l'entrepôt sort de l'écran.
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) { before = performance.now(); frame = requestAnimationFrame(loop); }
    }).observe(svg);
  }

  const room = document.getElementById("wire-demo");
  if (room) heatingWire(room);
  const floor = document.getElementById("bot-demo");
  if (floor) warehouse(floor);
})();
