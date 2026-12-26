// Bascule français / anglais. Le français est dans le HTML ; l'anglais est ici.
const EN = {
  "skip": "Skip to content",
  "nav.exp": "Experience",
  "nav.projects": "Projects",
  "nav.edu": "Education",
  "nav.contact": "Contact",
  "hero.lede": "Software engineering student at Université Laval. I build full-stack web apps and well-tested backends in C#, Java and TypeScript.",
  "hero.avail": "Available part-time now (about 15 hours a week, in Quebec City or remote) and for a credited internship in summer 2027.",
  "hero.cv": "Download my resume",
  "hero.mail": "Email me",
  "hero.demo": "Room plan with a heating wire and movable furniture",
  "hero.try": "Or move it yourself.",
  "hero.shuffle": "Shuffle the furniture",
  "hero.caption": "The wire covers the whole floor without crossing itself.",
  "nav.label": "Main navigation",
  "k.1": "A portal delivered solo for 830 employees.",
  "k.2": "45 out of 45 on the internship evaluation.",
  "k.3": "A game checked by more than 1,300 tests.",
  "exp.shots": "Portal screenshots",
  "exp.title": "Experience",
  "exp.role": "Full-stack developer intern, TAQA Morocco",
  "exp.when": "May to July 2026, Casablanca",
  "exp.p1": "TAQA Morocco is the largest private electricity producer in Morocco. I designed and built, on my own, an internal training portal deployed on the company's internal server and open to its roughly 830 employees (intranet portal integration in progress).",
  "exp.f1t": "API", "exp.f1": "REST in C# .NET 8 with Entity Framework Core, Vue.js front end, PostgreSQL database containerized with Docker.",
  "exp.f5t": "Courses and quizzes", "exp.f5": "Lessons, graded quizzes, per-user progress and roles, on a schema that evolved through 13 migrations.",
  "exp.f2t": "Videos", "exp.f2": "Up to 500 MB, stored outside the database to keep the API fast.",
  "exp.f3t": "Dashboard", "exp.f3": "Completion rate, quiz results and progress by topic, for administrators.",
  "exp.f4t": "Training", "exp.f4": "Five Microsoft 365 learning paths published (32 lessons) and sessions run for employees.",
  "exp.f6t": "Evaluation", "exp.f6": "45 out of 45 from my supervisor, and a final internship grade of 99%.",
  "exp.link": "See the project showcase on GitHub",
  "proj.title": "Projects",
  "proj.link": "See the showcase on GitHub",
  "p1.title": "The Inn and the Consulate",
  "p1.meta": "Course project GLO-4002, team of 9, fall 2026. Java 25, Jersey, SQLite, React, Docker.",
  "p1.body": "Two REST services in hexagonal architecture that exchange a nightly log. I built the Consulate service, delivered private-room booking end to end (domain, persistence, endpoint, React form) and led the persistence refactoring. All code is test-driven with JUnit and Mockito.",
  "p1.demo": "Hexagonal architecture: REST, application, domain, SQLite",
  "hex.rest": "REST interfaces", "hex.dom": "domain",
  "hex.ok": "Book a room", "hex.bad": "Send an invalid request",
  "p2.try": "Try the wire routing", "p2.hint": "The simplified version is at the top of the page.",
  "p3.go": "Send the robot",
  "p2.meta": "Course project GLO-2004, team of 5, fall 2025. Java, Swing, Java2D.",
  "p2.body": "Desktop app for planning heated floors. I wrote the algorithm that routes the heating wire around furniture and no-go zones, undo/redo (Command pattern) and input in feet and fractional inches.",
  "p2.alt": "Room plan in HeatMyFloor, with the heating wire routed around the furniture",
  "p3.title": "Automated warehouse",
  "p3.meta": "Course project. C++, STL.",
  "p3.body": "Simulation of a fleet of autonomous robots in a dynamic warehouse. Routes are computed with Dijkstra on a graph, and memory is managed with smart pointers.",
  "p3.demo": "Warehouse plan: pick an intersection to send the robot there",
  "jeu.places": "Places in the game",
  "jeu.pitch": "1993. Ray goes down alone, at night, into the abandoned offices of Aldren. The power is out, and only one area can be lit at a time.",
  "jeu.k1": "Genre", "jeu.v1": "First-person horror",
  "jeu.k2": "Status", "jeu.v2": "Two parts playable, the third in the works",
  "jeu.k3": "Platform", "jeu.v3": "Windows, text in English and French",
  "jeu.k4": "Made with",
  "jeu.play": "What you live through",
  "jeu.p1": "Lighting one area turns off all the others: you choose where you accept the dark.",
  "jeu.p2": "A flashlight battery lasts four minutes. Staying in the dark has a price.",
  "jeu.p3": "The answers are in the notes and tapes left by the people who worked there.",
  "jeu.p4": "Some things are no longer where you left them.",
  "jeu.p5": "The place is empty. At least, that is what Ray was told.",
  "jeu.m5": "A presence designed for the game, from its silhouette to its gestures. You will not see it here.",
  "jeu.m6": "The sets and objects, rebuilt in Blender for a 1993 office.",
  "jeu.m7": "Saving, inventory, objectives and remappable keys.",
  "jeu.make": "What I built",
  "jeu.m1": "The whole game, from concept to playable build: story, mechanics, levels, audio and UI.",
  "jeu.m2": "A C++ architecture separating game rules from the Unreal engine, with 1,300+ tests and about 50 scripted scenarios.",
  "jeu.m3": "Specialized AI agents (code, testing, 3D modeling, audio), guided by written specs and acceptance criteria.",
  "jeu.m4": "About 15 playable builds, refined through playtesting.",
  "edu.aria": "Education and skills",
  "edu.title": "Education",
  "edu.body": "Bachelor of Software Engineering",
  "edu.where": "Université Laval. Expected April 2028.",
  "edu.courses": "Web application development, Software quality and metrics, Object-oriented software engineering, Databases, Web application security (winter 2027).",
  "skills.title": "Tools",
  "skills.lang": "Languages",
  "skills.tools": "Data and tools",
  "skills.langs": "Spoken",
  "skills.langsv": "French and English",
  "contact.title": "Let's talk",
  "contact.body": "I'm looking for a summer 2027 internship and part-time work starting now.",
  "contact.mail": "Email",
  "contact.cvlabel": "Resume",
  "contact.cv": "Download (PDF)"
};

// Liens vers les vitrines : version française dans href, version anglaise dans data-href-en.
document.querySelectorAll("[data-href-en]").forEach(a => { a.dataset.hrefFr = a.getAttribute("href"); });

const FR = {};
document.querySelectorAll("[data-i18n]").forEach(el => { FR[el.dataset.i18n] = el.textContent; });
document.querySelectorAll("[data-i18n-alt]").forEach(el => { FR[el.dataset.i18nAlt] = el.alt; });
document.querySelectorAll("[data-i18n-aria]").forEach(el => { FR[el.dataset.i18nAria] = el.getAttribute("aria-label"); });

const toggle = document.getElementById("lang-toggle");

function apply(lang) {
  const dict = lang === "en" ? EN : FR;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const v = dict[el.dataset.i18n]; if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(el => {
    const v = dict[el.dataset.i18nAlt]; if (v) el.alt = v;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => {
    const v = dict[el.dataset.i18nAria]; if (v) el.setAttribute("aria-label", v);
  });
  document.querySelectorAll("[data-cv]").forEach(a => {
    a.href = lang === "en" ? "assets/Resume_Samy_Mouchrek_EN.pdf" : "assets/CV_Samy_Mouchrek_FR.pdf";
  });
  document.querySelectorAll("[data-href-en]").forEach(a => {
    a.href = lang === "en" ? a.dataset.hrefEn : a.dataset.hrefFr;
  });
  document.documentElement.lang = lang;
  document.title = lang === "en" ? "Samy Mouchrek | Software engineering" : "Samy Mouchrek | Génie logiciel";
  toggle.textContent = lang === "en" ? "FR" : "EN";
  toggle.setAttribute("aria-label", lang === "en" ? "Passer en français" : "Switch to English");
  try { localStorage.setItem("lang", lang); } catch (e) { /* stockage indisponible */ }
}

let saved = null;
try { saved = localStorage.getItem("lang"); } catch (e) { /* stockage indisponible */ }
const initial = saved || (navigator.language && navigator.language.startsWith("fr") ? "fr" : "en");
if (initial === "en") apply("en");

toggle.addEventListener("click", () => {
  apply(document.documentElement.lang === "en" ? "fr" : "en");
});

// Souligne dans le menu la section en cours de lecture.
// La section Contact est courte : tout en bas de la page, c'est elle qui est active.
const navLinks = [...document.querySelectorAll('.top nav a[href^="#"]')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute("href")));

// Après un clic dans le menu, le lien cliqué reste souligné jusqu'à ce que la personne défile elle-même.
let clicked = null;
navLinks.forEach((a, i) => a.addEventListener("click", () => { clicked = i; markActive(); }));
["wheel", "touchstart", "keydown"].forEach(ev =>
  window.addEventListener(ev, () => { clicked = null; }, { passive: true }));

function markActive() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  let current = -1;
  if (clicked !== null) {
    current = clicked;
  } else if (atBottom) {
    current = sections.length - 1;
  } else {
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = i; });
  }
  navLinks.forEach((a, i) => {
    if (i === current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", markActive, { passive: true });
window.addEventListener("resize", markActive);
markActive();
