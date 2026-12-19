/* ===== Données ===== */
const ANNEE = 2027;
const NOMS_MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre"
];

/* Jours fériés fixes (mois-jour, mois de 1 à 12). À vérifier et ajuster. */
const FERIES_FIXES = ["1-1", "1-13", "4-27", "5-1", "8-15", "11-1", "12-25"];

/* Calcul de Pâques (algorithme de Meeus) */
function paques(annee) {
  const a = annee % 19;
  const b = Math.floor(annee / 100);
  const c = annee % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31);
  const jour = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(annee, mois - 1, jour);
}

/* Fériés mobiles : lundi de Pâques, Ascension, lundi de Pentecôte */
function feriesMobiles(annee) {
  const p = paques(annee);
  const decale = (n) => {
    const d = new Date(p);
    d.setDate(d.getDate() + n);
    return `${d.getMonth() + 1}-${d.getDate()}`;
  };
  return [decale(1), decale(39), decale(50)];
}

const FERIES = [...FERIES_FIXES, ...feriesMobiles(ANNEE)];

/* ===== Éléments de la page ===== */
const accueil = document.getElementById("accueil");
const calendrier = document.getElementById("calendrier");
const grille = document.getElementById("grille");
const nomMois = document.getElementById("nom-mois");
const btnOuvrir = document.getElementById("btn-ouvrir");
const btnPrec = document.getElementById("btn-prec");
const btnSuiv = document.getElementById("btn-suiv");

let moisCourant = 0; // 0 = janvier

/* ===== Affichage d'un mois ===== */
function afficherMois(m) {
  nomMois.textContent = NOMS_MOIS[m];
  grille.innerHTML = "";

  // Jour de la semaine du 1er (0 = dimanche) converti pour commencer le lundi
  const premier = new Date(ANNEE, m, 1).getDay();
  const decalage = (premier + 6) % 7;
  const nbJours = new Date(ANNEE, m + 1, 0).getDate();

  // Cases vides avant le 1er
  for (let i = 0; i < decalage; i++) {
    const vide = document.createElement("div");
    vide.className = "jour vide";
    grille.appendChild(vide);
  }

  const aujourdhui = new Date();

  for (let j = 1; j <= nbJours; j++) {
    const case_ = document.createElement("div");
    case_.className = "jour";
    case_.textContent = j;

    const jourSemaine = new Date(ANNEE, m, j).getDay();
    if (jourSemaine === 0 || jourSemaine === 6) case_.classList.add("weekend");
    if (FERIES.includes(`${m + 1}-${j}`)) case_.classList.add("ferie");

    if (
      aujourdhui.getFullYear() === ANNEE &&
      aujourdhui.getMonth() === m &&
      aujourdhui.getDate() === j
    ) {
      case_.classList.add("aujourdhui");
    }

    grille.appendChild(case_);
  }

  // Petite animation de changement de mois
  grille.style.animation = "none";
  void grille.offsetWidth;
  grille.style.animation = "apparition 0.5s ease";

  choisirAmbiance(m);
}

/* ===== Boutons ===== */
btnOuvrir.addEventListener("click", () => {
  accueil.classList.add("cache");
  calendrier.classList.remove("cache");
  afficherMois(moisCourant);
});

btnPrec.addEventListener("click", () => {
  moisCourant = (moisCourant + 11) % 12;
  afficherMois(moisCourant);
});

btnSuiv.addEventListener("click", () => {
  moisCourant = (moisCourant + 1) % 12;
  afficherMois(moisCourant);
});

/* ===== Animations (canvas) ===== */
const canvas = document.getElementById("effets");
const ctx = canvas.getContext("2d");
let ambiance = "feux"; // "feux", "neige" ou "aucune"
let particules = [];
let flocons = [];

function redimensionner() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", redimensionner);
redimensionner();

/* Feux d'artifice */
function lancerFeu() {
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height * 0.5 + 40;
  const couleur = `hsl(${Math.random() * 360}, 100%, 65%)`;
  for (let i = 0; i < 40; i++) {
    const angle = (Math.PI * 2 * i) / 40;
    const vitesse = Math.random() * 3 + 1.5;
    particules.push({
      x, y,
      vx: Math.cos(angle) * vitesse,
      vy: Math.sin(angle) * vitesse,
      vie: 80,
      couleur
    });
  }
}

/* Neige de Noël */
function creerFlocons() {
  flocons = [];
  for (let i = 0; i < 90; i++) {
    flocons.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3 + 1,
      v: Math.random() * 1 + 0.5,
      d: Math.random() * Math.PI * 2
    });
  }
}

function boucle() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (ambiance === "feux") {
    if (Math.random() < 0.04) lancerFeu();
    particules.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.vie--;
      ctx.globalAlpha = Math.max(p.vie / 80, 0);
      ctx.fillStyle = p.couleur;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
    particules = particules.filter((p) => p.vie > 0);
  }

  if (ambiance === "neige") {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#fff";
    flocons.forEach((f) => {
      f.y += f.v;
      f.d += 0.02;
      f.x += Math.sin(f.d) * 0.6;
      if (f.y > canvas.height) {
        f.y = -5;
        f.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(boucle);
}

/* Choix de l'ambiance selon le mois */
function choisirAmbiance(m) {
  if (m === 11) {            // décembre : Noël
    ambiance = "neige";
    creerFlocons();
  } else if (m === 0) {      // janvier : nouvel an
    ambiance = "feux";
  } else {
    ambiance = "aucune";
    particules = [];
  }
}

boucle();