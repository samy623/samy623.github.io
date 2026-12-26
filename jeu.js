// Nobody Should Stay Alone : captures du jeu à éclairer à la lampe, ou avec le courant.
(() => {
  const scene = document.getElementById("scene");
  if (!scene) return;
  const image = document.getElementById("scene-img");
  const power = document.getElementById("courant");
  const hint = document.querySelector(".jeu-aide");
  const strip = document.getElementById("vignettes");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lang = () => (document.documentElement.lang === "en" ? "en" : "fr");

  const places = [
    { file: "bureaux", fr: "Bureaux vides aux cloisons grises, sous des néons", en: "Empty offices with grey partitions under fluorescent lights", x: 62, y: 48 },
    { file: "poste", fr: "Poste de travail de 1993 : ordinateur, téléphone, photos et ourson", en: "A 1993 workstation: computer, phone, photos and a teddy bear", x: 45, y: 50 },
    { file: "atelier", fr: "Atelier de l'électricien, avec établi et outils au mur", en: "The electrician's workshop, with a bench and tools on the wall", x: 46, y: 36 },
    { file: "generateur", fr: "Salle du générateur et son armoire de commande", en: "The generator room and its control cabinet", x: 40, y: 42 },
    { file: "monte-charge", fr: "Cabine du monte-charge en bois et en grilles, avec une vieille télé", en: "Freight elevator cabin in wood and steel grilles, with an old TV", x: 20, y: 38 },
    { file: "commandes", fr: "Page des commandes, dans le style d'un magnétoscope", en: "Controls page, in the style of a VCR", screen: true }
  ];

  let current = 0, lit = calm.matches, steered = false;

  const aim = (x, y) => {
    scene.style.setProperty("--x", x + "%");
    scene.style.setProperty("--y", y + "%");
  };

  const buttons = places.map((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    const thumb = document.createElement("img");
    thumb.src = `assets/jeu/${p.file}.jpg`;
    thumb.width = 1280; thumb.height = 720; thumb.loading = "lazy"; thumb.alt = "";
    b.appendChild(thumb);
    b.addEventListener("click", () => { current = i; steered = false; show(); });
    strip.appendChild(b);
    return b;
  });

  function show() {
    const p = places[current];
    image.src = `assets/jeu/${p.file}.jpg`;
    if (!p.screen) aim(p.x, p.y);
    render();
  }

  function render() {
    const p = places[current], l = lang(), clear = lit || !!p.screen;
    image.alt = p[l];
    scene.classList.toggle("claire", clear);
    if (!lit) scene.classList.remove("allume");
    power.disabled = !!p.screen;
    hint.hidden = clear;
    power.setAttribute("aria-pressed", lit);
    power.textContent = l === "en"
      ? (lit ? "Cut the power" : "Restore the power")
      : (lit ? "Couper le courant" : "Rétablir le courant");
    buttons.forEach((b, i) => {
      b.setAttribute("aria-pressed", i === current);
      b.setAttribute("aria-label", places[i][l]);
    });
  }

  power.addEventListener("click", () => {
    lit = !lit;
    if (lit) scene.classList.add("allume");
    render();
  });

  const follow = e => {
    steered = true;
    const r = scene.getBoundingClientRect();
    aim((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
  };
  scene.addEventListener("pointermove", follow);
  scene.addEventListener("pointerdown", follow);

  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  show();

  // Tant que personne ne tient la lampe, elle balaie lentement la pièce.
  if (!calm.matches) {
    let frame = 0;
    const sway = t => {
      const p = places[current];
      if (!steered && !lit && !p.screen) aim(p.x + Math.sin(t / 2300) * 16, p.y + Math.sin(t / 1700) * 6);
      frame = requestAnimationFrame(sway);
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(sway);
    }).observe(scene);
  }
})();
