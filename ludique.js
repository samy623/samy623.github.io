// Interactions du site : lumière générale, captures du portail TAQA, requête dans l'architecture hexagonale.
(() => {
  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const en = () => root.lang === "en";
  const t = (fr, eng) => (en() ? eng : fr);
  const redraw = [];
  new MutationObserver(() => redraw.forEach(f => f())).observe(root, { attributes: true, attributeFilter: ["lang"] });

  /* Lumière générale : éteinte, la page se lit à la lampe. */
  const sw = document.getElementById("lumiere");
  let dark = false;
  const label = () => {
    sw.textContent = dark ? t("Rallumer", "Lights on") : t("Éteindre", "Lights off");
    sw.setAttribute("aria-pressed", dark);
  };
  const halo = document.querySelector(".halo");
  const setDark = (on, flicker = true) => {
    dark = on;
    if (dark) follow();
    root.classList.toggle("eteint", dark);
    root.classList.toggle("rallume", !dark && flicker && !calm.matches);
    label();
  };
  sw.addEventListener("click", () => setDark(!dark));
  addEventListener("keydown", e => { if (e.key === "Escape" && dark) setDark(false, false); });
  // La lampe suit la main avec un léger retard, comme un objet qui a un poids.
  let aim = [innerWidth / 2, innerHeight * .45], at = [...aim], frame = 0;
  const place = () => { halo.style.transform = `translate3d(${at[0]}px, ${at[1]}px, 0)`; };
  const follow = () => {
    cancelAnimationFrame(frame);
    const ease = calm.matches ? 1 : .28;
    at = at.map((v, i) => v + (aim[i] - v) * ease);
    place();
    if (dark && Math.hypot(aim[0] - at[0], aim[1] - at[1]) > .3) frame = requestAnimationFrame(follow);
  };
  const lamp = e => { aim = [e.clientX, e.clientY]; if (dark) follow(); };
  addEventListener("pointermove", lamp, { passive: true });
  addEventListener("pointerdown", lamp, { passive: true });
  redraw.push(label);
  label();

  /* Captures du portail TAQA */
  const shots = [
    { file: "taqa-catalogue.jpg", fr: "Le catalogue des formations, filtrable par domaine.", en: "The training catalog, filterable by topic." },
    { file: "taqa-accueil.jpg", fr: "La page d'accueil du portail.", en: "The portal's home page." },
    { file: "taqa-dashboard.jpg", fr: "Le tableau de bord des administrateurs.", en: "The administrators' dashboard." },
    { file: "taqa-architecture.png", fr: "L'architecture back-end.", en: "The back-end architecture." }
  ];
  const img = document.getElementById("taqa-img"), caption = document.getElementById("taqa-legende");
  let shown = 0;
  const thumbs = shots.map((s, i) => {
    const b = document.createElement("button"), im = document.createElement("img");
    b.type = "button";
    im.src = "assets/" + s.file; im.alt = ""; im.loading = "lazy";
    b.appendChild(im);
    b.addEventListener("click", () => { shown = i; showShot(); });
    document.getElementById("taqa-vignettes").appendChild(b);
    return b;
  });
  function showShot() {
    const s = shots[shown], text = t(s.fr, s.en);
    img.src = "assets/" + s.file;
    img.alt = text;
    caption.textContent = text;
    thumbs.forEach((b, i) => {
      b.setAttribute("aria-pressed", i === shown);
      b.setAttribute("aria-label", t(shots[i].fr, shots[i].en));
    });
  }
  redraw.push(showShot);
  showShot();

  /* Une requête traverse les couches : acceptée, elle va jusqu'à SQLite ; invalide, le domaine la refuse. */
  const token = document.getElementById("jeton"), state = document.getElementById("hexa-etat");
  const layers = [...document.querySelectorAll("#hexa .couche")];
  const START = [70, 34];
  const paths = {
    ok: [
      [[150, 42], "rest", "REST reçoit la demande.", "REST receives the request."],
      [[176, 100], "app", "L'application cherche une chambre libre.", "The application looks for a free room."],
      [[240, 172], "dom", "Le domaine applique ses règles : chambre libre, tarif privé.", "The domain applies its rules: free room, private rate."],
      [[300, 262], "rest", "SQLite enregistre le séjour.", "SQLite saves the stay."],
      [[410, 34], "", "Réservation confirmée.", "Booking confirmed."]
    ],
    bad: [
      [[150, 42], "rest", "REST reçoit la demande.", "REST receives the request."],
      [[176, 100], "app", "L'application la transmet au domaine.", "The application passes it to the domain."],
      [[240, 172], "dom", "Le domaine la refuse : elle n'atteint jamais SQLite.", "The domain rejects it: it never reaches SQLite."],
      [[410, 34], "", "Réponse : erreur 400, avec la raison.", "Response: a 400 error, with the reason."]
    ]
  };
  let run = 0, last = ["Suivez la demande à travers les couches.", "Follow the request through the layers."];
  const say = () => { state.textContent = t(last[0], last[1]); };
  const put = ([x, y]) => { token.style.transform = `translate(${x}px, ${y}px)`; };
  function send(kind) {
    const id = ++run, steps = paths[kind];
    token.classList.add("saut"); token.classList.remove("refus"); put(START);
    token.getBoundingClientRect();
    token.classList.remove("saut");
    const step = i => {
      if (id !== run) return;
      const [at, layer, fr, eng] = steps[i];
      put(at);
      if (kind === "bad" && i >= 2) token.classList.add("refus");
      layers.forEach(l => l.classList.toggle("active", l.dataset.couche === layer));
      last = [fr, eng]; say();
      if (i + 1 < steps.length) setTimeout(() => step(i + 1), 1150);
    };
    step(calm.matches ? steps.length - 1 : 0);
  }
  put(START); say(); redraw.push(say);
  document.getElementById("hexa-ok").addEventListener("click", () => send("ok"));
  document.getElementById("hexa-non").addEventListener("click", () => send("bad"));
})();
