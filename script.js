const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const startOverlay = document.getElementById("startOverlay");
const startBtn = document.getElementById("startBtn");
const hudControls = document.getElementById("hudControls");

const decisionEl = document.getElementById("decision");
const letterEl = document.getElementById("letter");
const letterTextEl = document.getElementById("letterText");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const replayFromLetter = document.getElementById("replayFromLetter");
const skipBtn = document.getElementById("skipBtn");

const bgMusic = document.getElementById("bgMusic");
const fwPool = [
  document.getElementById("fwSound1"),
  document.getElementById("fwSound2"),
  document.getElementById("fwSound3")
];
const audioBtn = document.getElementById("audioBtn");

// ==========================================
// CONTROL DE AUDIO CON POOL PRECARGADO
// ==========================================
let audioEnabled = false;
let musicStarted = false;
let fwIndex = 0;

bgMusic.volume = 0.45;
fwPool.forEach(a => { a.volume = 0.65; });

// Desbloquea los audios en el primer clic del usuario (crucial para Firefox)
function unlockAllAudio() {
  fwPool.forEach(a => {
    a.muted = true;
    a.play().then(() => {
      a.pause();
      a.currentTime = 0;
      a.muted = false;
    }).catch(() => {});
  });
}

function playFireworkSound(isBig = false) {
  if (!audioEnabled) return;
  const sound = fwPool[fwIndex % fwPool.length];
  fwIndex++;
  sound.volume = isBig ? 0.95 : 0.6;
  sound.currentTime = 0;
  sound.play().catch((err) => console.warn("Audio pirotecnia:", err));
}

function startBackgroundMusic() {
  if (!audioEnabled || musicStarted) return;
  musicStarted = true;
  bgMusic.currentTime = 0;
  bgMusic.play().catch(() => {
    console.log("Aviso: aún falta agregar el archivo musica.mp3 en la carpeta.");
  });
}

startBtn.addEventListener("click", () => {
  audioEnabled = true;
  unlockAllAudio();
  startOverlay.classList.add("hidden");
  hudControls.classList.remove("hidden");
  audioBtn.textContent = "🔊 Sonido: ON";
  resetStory();
});

audioBtn.addEventListener("click", () => {
  audioEnabled = !audioEnabled;
  if (audioEnabled) {
    audioBtn.textContent = "🔊 Sonido: ON";
    if (state !== "fireworks" && musicStarted) {
      bgMusic.play().catch(() => {});
    }
  } else {
    audioBtn.textContent = "🔇 Sonido: OFF";
    bgMusic.pause();
    fwPool.forEach(a => a.pause());
  }
});

// ==========================================
// CARTA OFICIAL PARA OSWA
// ==========================================
const CARTA_PARA_OSWA = `Una nueva historia, bajo la misma luna.

Año nuevo, una nueva historia y un universo entero de posibilidades por descubrir.

No sé qué caminos nos tenga preparados este año, ni cuántas páginas nos falten por escribir, pero hay algo que sí deseo: que me permitas compartir contigo un capítulo más de esta historia.

Te deseo lo más bonito que la vida pueda ofrecerte, porque mereces que el mundo te devuelva un poquito de toda la luz que llevas contigo. Y, si me lo permites, quisiera estar ahí para acompañarte, no solamente en los días en los que todo parece florecer, sino también cuando las cosas se tornen difíciles.

Quisiera que escribiéramos una historia de la que ambos seamos partícipes, con risas, aventuras, momentos inesperados y recuerdos que algún día podamos mirar con nostalgia.

Y ojalá nunca me falten oportunidades para contemplar esa sonrisa tan dulce y esa mirada tan cálida y hermosa que, aunque quizá no lo sepas, tienen una manera muy particular de alegrarme los días.

Tal vez parezca un disco rayado, pero no me cansaré de repetírtelo: te amo de una manera casi estúpida. Y, como aquella famosa frase que se atribuye a Einstein, la estupidez humana parece no tener límites... así que supongo que mi cariño por ti tampoco ha encontrado los suyos.

Y hablando de cosas imposibles, esta noche también quiero entregarte algo más: la luna que alguna vez te dediqué.

Dicen que no se puede bajar la luna por alguien, y quizá tengan razón. Pero, si no puedo alcanzarla para ponerla entre tus manos, puedo crearla a mi manera; dibujarla con mis palabras, encenderla con pequeños detalles y convertirla en un pedacito de cielo que sea solamente tuyo.

Porque hay regalos que no necesitan tocar las estrellas para llevar un poquito de ellas.

Gracias por coincidir conmigo, por formar parte de mis días y por permitirme guardar un espacio para ti entre mis recuerdos favoritos.

No sé qué nos depare este nuevo año, Oswa, pero me gustaría descubrirlo contigo.

Feliz Año Nuevo.

Que nunca te falten motivos para sonreír, sueños por cumplir y estrellas que iluminen tu camino.

Con muchísimo cariño,
para ti, bajo la misma luna.`;

letterTextEl.textContent = CARTA_PARA_OSWA;

// ==========================================
// MOTOR PIXEL ART HD-2D (16:9)
// ==========================================
const W = 480;
const H = 270;
canvas.width = W;
canvas.height = H;
ctx.imageSmoothingEnabled = false;

let state = "waiting"; // waiting | fireworks | flying | perched | reading
let t = 0;
let sceneTime = 0;

let noMoves = 0;
const MAX_NO_MOVES = 6;

const stars = Array.from({ length: 150 }, () => ({
  x: Math.floor(Math.random() * W),
  y: Math.floor(Math.random() * (H * 0.65)),
  phase: Math.random() * Math.PI * 2,
  size: Math.random() > 0.82 ? 2 : 1,
  twinkleSpeed: 1.4 + Math.random() * 2.2
}));

const clouds = [
  { x: 20, y: 54, w: 88, h: 12, speed: 2.2 },
  { x: 185, y: 38, w: 112, h: 14, speed: 1.5 },
  { x: 340, y: 68, w: 96, h: 12, speed: 1.9 },
  { x: 110, y: 88, w: 72, h: 10, speed: 2.5 }
];

const fireflies = Array.from({ length: 24 }, () => ({
  x: Math.random() * W,
  y: 125 + Math.random() * 125,
  phase: Math.random() * Math.PI * 2,
  speed: 0.35 + Math.random() * 0.5,
  drift: 0.22 + Math.random() * 0.38
}));

const treeClusters = [];
function buildHeroTree() {
  const blobs = [
    { x: 382, y: 68, rx: 38, ry: 22 },
    { x: 422, y: 78, rx: 34, ry: 20 },
    { x: 338, y: 84, rx: 36, ry: 22 },
    { x: 300, y: 108, rx: 38, ry: 22 },
    { x: 356, y: 108, rx: 46, ry: 26 },
    { x: 416, y: 108, rx: 44, ry: 26 },
    { x: 454, y: 126, rx: 32, ry: 24 },
    { x: 276, y: 132, rx: 28, ry: 18 },
    { x: 324, y: 134, rx: 32, ry: 18 },
    { x: 392, y: 136, rx: 34, ry: 18 },
    { x: 186, y: 178, rx: 14, ry: 10 }
  ];

  const palette = ["#231d2d", "#233a2c", "#3a6b35", "#68a33e", "#a8d855", "#dcf29b"];

  for (const b of blobs) {
    for (let i = 0; i < 68; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const lx = Math.round((b.x + Math.cos(a) * b.rx * r) / 2) * 2;
      const ly = Math.round((b.y + Math.sin(a) * b.ry * r) / 2) * 2;

      const light = ((b.x - lx) / b.rx) * 0.35 + ((b.y - ly) / b.ry) * 0.65 + (Math.random() - 0.5) * 0.45;
      let idx = 2;
      if (light < -0.35) idx = 0;
      else if (light < -0.08) idx = 1;
      else if (light < 0.18) idx = 2;
      else if (light < 0.42) idx = 3;
      else if (light < 0.66) idx = 4;
      else idx = 5;

      treeClusters.push({
        x: lx,
        y: ly,
        w: Math.random() > 0.4 ? 6 : 4,
        h: Math.random() > 0.5 ? 4 : 6,
        color: palette[idx],
        depth: idx
      });
    }
  }
  treeClusters.sort((a, b) => a.depth - b.depth);
}
buildHeroTree();

let sparks = [];
let shootingStars = [];

const owl = {
  x: -80,
  y: 110,
  scale: 1,
  targetX: 242,
  targetY: 162,
  wingPhase: 0,
  hasScroll: true
};

const FW_COLORS = [
  ["#fff9e0", "#ffd57a", "#ff9e4a"],
  ["#fff4fa", "#ff94bf", "#ff4f86"],
  ["#e8fbff", "#87ebff", "#3ca8ff"],
  ["#f3ffe0", "#a8ff7c", "#4fd16e"],
  ["#f5e8ff", "#d2a2ff", "#9a5cff"]
];

function px(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function spawnFirework(cx, cy, count = 64, special = false) {
  const palette = special
    ? ["#ffffff", "#fff2bd", "#ffcf66", "#ff9f43"]
    : FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
    const speed = (special ? 1.5 : 0.9) + Math.random() * (special ? 2.7 : 1.8);
    sparks.push({
      x: cx,
      y: cy,
      px: cx,
      py: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.007 + Math.random() * 0.01,
      color: palette[Math.floor(Math.random() * palette.length)],
      size: special && Math.random() > 0.5 ? 2 : 1.5
    });
  }

  playFireworkSound(special);
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#070b1a");
  sky.addColorStop(0.5, "#111a34");
  sky.addColorStop(1, "#1e243a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  for (const s of stars) {
    const a = 0.25 + 0.75 * Math.abs(Math.sin(t * s.twinkleSpeed + s.phase));
    ctx.globalAlpha = a;
    px(s.x, s.y, s.size, s.size, "#fff6df");
    if (s.size === 2 && a > 0.8) {
      ctx.globalAlpha = a * 0.35;
      px(s.x - 1, s.y, 4, 2, "#ffecc4");
      px(s.x, s.y - 1, 2, 4, "#ffecc4");
    }
  }
  ctx.globalAlpha = 1;

  for (const c of clouds) {
    const cx = ((c.x + t * c.speed) % (W + c.w)) - c.w;
    px(cx, c.y, c.w, c.h, "rgba(44, 58, 96, 0.22)");
    px(cx + 12, c.y - 5, c.w - 24, 5, "rgba(62, 80, 126, 0.18)");
    px(cx + 22, c.y - 8, c.w - 44, 3, "rgba(92, 114, 165, 0.14)");
  }

  if (Math.random() < 0.008 && shootingStars.length < 1) {
    shootingStars.push({
      x: 40 + Math.random() * 250,
      y: 12 + Math.random() * 55,
      vx: 4.8,
      vy: 1.6,
      life: 1
    });
  }
  shootingStars = shootingStars.filter(s => s.life > 0);
  for (const s of shootingStars) {
    s.x += s.vx;
    s.y += s.vy;
    s.life -= 0.028;
    for (let i = 0; i < 11; i++) {
      ctx.globalAlpha = s.life * (1 - i * 0.085);
      px(s.x - i * 3, s.y - i * 1, 2, 1, "#fff8e0");
    }
  }
  ctx.globalAlpha = 1;

  const mx = 74, my = 56, r = 28;
  const glow = ctx.createRadialGradient(mx, my, r * 0.45, mx, my, r * 4);
  glow.addColorStop(0, "rgba(255, 246, 204, 0.42)");
  glow.addColorStop(0.4, "rgba(230, 215, 175, 0.16)");
  glow.addColorStop(1, "rgba(230, 215, 175, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 245, 210);

  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= r * r) {
        let col = "#fff8e2";
        if (dx > 7 || dy > 9) col = "#e6dcc3";
        if (Math.sqrt(d) / r > 0.88) col = "#cfc3a6";
        if (Math.hypot(dx + 8, dy + 4) < 6) col = "#d4c8ae";
        if (Math.hypot(dx - 9, dy - 7) < 5) col = "#ccc0a5";
        if (Math.hypot(dx + 2, dy - 13) < 4) col = "#d1c5ab";
        px(mx + dx, my + dy, 1, 1, col);
      }
    }
  }

  ctx.fillStyle = "#121a30";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 14) {
    ctx.lineTo(x, 202 + Math.sin(x * 0.018) * 14 + Math.cos(x * 0.045) * 5);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0b101f";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 14) {
    ctx.lineTo(x, 222 + Math.cos(x * 0.025) * 9);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  const mist = ctx.createLinearGradient(0, 190, 0, H);
  mist.addColorStop(0, "rgba(210, 205, 185, 0)");
  mist.addColorStop(1, "rgba(180, 175, 155, 0.16)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, 190, W, H - 190);

  px(290, 256, 190, 14, "#233a2c");
  px(300, 252, 180, 6, "#3a6b35");
  px(320, 248, 150, 4, "#68a33e");
}

function drawTree() {
  const sway = Math.sin(t * 1.4) * 1.1;

  const BARK_DARK = "#2c1d2e";
  const BARK_MID = "#6b4235";
  const BARK_LIGHT = "#a86b4c";
  const BARK_HI = "#d99d66";

  px(326, 246, 128, 14, BARK_DARK);
  px(344, 232, 92, 24, BARK_MID);
  px(358, 210, 62, 42, BARK_MID);
  px(364, 134, 48, 118, BARK_MID);
  px(364, 134, 12, 118, BARK_LIGHT);
  px(366, 134, 6, 110, BARK_HI);
  px(398, 134, 14, 118, BARK_DARK);

  for (let y = 144; y < 246; y += 16) {
    px(376 + (y % 5), y, 4, 10, BARK_DARK);
    px(388 - (y % 4), y + 4, 3, 12, BARK_DARK);
    px(368, y + 2, 4, 8, BARK_HI);
  }
  px(336, 240, 22, 8, BARK_LIGHT);
  px(332, 246, 16, 4, BARK_HI);

  px(190, 186, 180, 11, BARK_MID);
  px(180, 182, 18, 8, BARK_MID);
  px(324, 194, 46, 10, BARK_DARK);
  px(192, 185, 174, 3, BARK_HI);
  px(196, 188, 170, 2, BARK_LIGHT);
  px(204, 195, 164, 3, BARK_DARK);

  px(330, 142, 42, 9, BARK_MID);
  px(332, 141, 36, 3, BARK_LIGHT);
  px(398, 122, 28, 8, BARK_MID);
  px(302, 128, 38, 7, BARK_MID);

  for (let i = 0; i < treeClusters.length; i++) {
    const f = treeClusters[i];
    const ox = f.x + sway * (0.35 + f.depth * 0.14);
    const oy = f.y + Math.cos(t * 1.1 + f.x * 0.05) * 0.4;
    px(ox, oy, f.w, f.h, f.color);
  }
}

function drawArticulatedWing(side, flap, lag) {
  const TAN = "#c68b59";
  const BROWN = "#754430";
  const DARK = "#321c18";
  const CREAM_SHADE = "#e0bc94";
  const OUTLINE = "#1d1112";

  const segments = 12;
  for (let i = 0; i < segments; i++) {
    const u = i / (segments - 1);
    const bend = u < 0.45
      ? flap * (u * 2.1)
      : flap * 0.94 + lag * ((u - 0.45) * 2.4);

    const wx = side * (12 + i * 4.2);
    const wy = -6 - bend * 14 - Math.sin(u * Math.PI) * 3;
    const h = Math.max(4, Math.round(11 * (1 - u * 0.55)));

    const col = u < 0.4 ? TAN : (u < 0.78 ? BROWN : DARK);
    px(wx - (side < 0 ? 4 : 0), wy, 5, h, col);
    px(wx - (side < 0 ? 4 : 0), wy - 1, 5, 2, u < 0.55 ? CREAM_SHADE : TAN);
    if (i % 2 === 1 || i > 7) {
      px(wx - (side < 0 ? 3 : 0), wy + h, 3, 3 + (i % 2), i > 6 ? OUTLINE : DARK);
    }
  }
}

function drawOwl() {
  const x = Math.round(owl.x);
  const y = Math.round(owl.y);
  const isFlying = state === "flying";
  const flap = isFlying ? Math.sin(owl.wingPhase) : 0;
  const lag = isFlying ? Math.sin(owl.wingPhase - 0.85) : 0;
  const bodyBob = isFlying ? Math.round(Math.sin(owl.wingPhase + 0.5) * 3) : Math.round(Math.sin(t * 2.2) * 0.6);

  ctx.save();
  ctx.translate(x, y + bodyBob);
  ctx.scale(owl.scale, owl.scale);

  const CREAM_BRIGHT = "#fff1dd";
  const CREAM = "#f2d6b3";
  const CREAM_SHADE = "#e0bc94";
  const TAN = "#c68b59";
  const BROWN = "#754430";
  const DARK = "#321c18";
  const OUTLINE = "#1d1112";

  if (isFlying) {
    drawArticulatedWing(-1, flap, lag);
    drawArticulatedWing(1, flap, lag);
  }

  px(-9, 13, 18, 12, BROWN);
  px(-11, 21, 22, 6, DARK);
  px(-6, 16, 3, 3, TAN);
  px(2, 16, 3, 3, TAN);
  px(-2, 20, 3, 3, TAN);
  px(6, 20, 3, 3, TAN);

  px(-13, -7, 26, 20, CREAM_SHADE);
  px(-11, -9, 22, 24, CREAM);
  px(-9, -7, 16, 19, CREAM_BRIGHT);
  px(-6, 2, 2, 2, TAN);
  px(1, 3, 2, 2, TAN);
  px(-3, 7, 2, 2, TAN);
  px(3, 8, 2, 2, TAN);

  if (!isFlying) {
    px(-15, -5, 5, 16, TAN);
    px(-16, 0, 4, 13, BROWN);
    px(-15, 10, 4, 6, DARK);
    px(9, -5, 6, 17, TAN);
    px(11, -1, 6, 15, BROWN);
    px(12, 9, 5, 8, DARK);
  }

  px(-14, -24, 28, 17, BROWN);
  px(-15, -21, 30, 12, TAN);
  px(-12, -23, 24, 15, CREAM);
  px(-10, -21, 20, 11, CREAM_BRIGHT);
  px(-2, -24, 4, 3, BROWN);
  px(-12, -25, 4, 2, BROWN);
  px(8, -25, 4, 2, BROWN);

  const blink = !isFlying && Math.sin(t * 0.9) > 0.97;
  if (blink) {
    px(-9, -16, 5, 1, OUTLINE);
    px(4, -16, 5, 1, OUTLINE);
  } else {
    px(-9, -19, 5, 5, OUTLINE);
    px(4, -19, 5, 5, OUTLINE);
    px(-8, -19, 2, 2, "#ffffff");
    px(5, -19, 2, 2, "#ffffff");
    px(-6, -15, 2, 1, "#d99d4e");
    px(7, -15, 2, 1, "#d99d4e");
  }

  px(-2, -13, 4, 5, DARK);
  px(-1, -12, 2, 4, "#d99d4e");

  px(-9, 15, 5, 6, TAN);
  px(-10, 21, 7, 2, DARK);
  px(3, 15, 5, 6, TAN);
  px(2, 21, 7, 2, DARK);

  if (owl.hasScroll) {
    const sx = -11, sy = -10;
    px(sx, sy, 22, 6, "#f5e6c8");
    px(sx, sy + 4, 22, 2, "#d4b487");
    px(sx - 2, sy - 1, 3, 8, "#b88d5c");
    px(sx + 21, sy - 1, 3, 8, "#b88d5c");
    px(-2, sy + 1, 4, 4, "#a82d2d");
  }

  ctx.restore();
}

function drawFireflies() {
  for (const f of fireflies) {
    const fx = f.x + Math.sin(t * f.speed + f.phase) * 14;
    const fy = f.y + Math.cos(t * f.drift + f.phase) * 8;
    const glow = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.5 + f.phase));
    ctx.globalAlpha = glow * 0.35;
    px(fx - 1, fy - 1, 3, 3, "#ffe49e");
    ctx.globalAlpha = glow;
    px(fx, fy, 1, 1, "#fff8d6");
  }
  ctx.globalAlpha = 1;
}

function drawParticles() {
  for (const s of sparks) {
    ctx.globalAlpha = Math.max(0, s.life * 0.45);
    px(s.px, s.py, s.size, s.size, s.color);
    ctx.globalAlpha = Math.max(0, s.life);
    px(s.x, s.y, s.size, s.size, s.color);
  }
  ctx.globalAlpha = 1;
}

function resetNoButton() {
  noMoves = 0;
  noBtn.classList.remove("btn-fleeing", "btn-vanish", "hidden");
  noBtn.style.left = "";
  noBtn.style.top = "";
}

function fleeNoButton() {
  if (noMoves >= MAX_NO_MOVES) {
    noBtn.classList.add("btn-vanish");
    setTimeout(() => noBtn.classList.add("hidden"), 400);
    return;
  }

  noMoves++;
  if (!noBtn.classList.contains("btn-fleeing")) {
    const rect = noBtn.getBoundingClientRect();
    noBtn.style.left = `${rect.left}px`;
    noBtn.style.top = `${rect.top}px`;
    noBtn.classList.add("btn-fleeing");
  }

  const pad = 24;
  const maxX = Math.max(pad, window.innerWidth - noBtn.offsetWidth - pad);
  const maxY = Math.max(pad, window.innerHeight - noBtn.offsetHeight - pad);
  const nextX = pad + Math.random() * (maxX - pad);
  const nextY = pad + Math.random() * (maxY - pad);

  requestAnimationFrame(() => {
    noBtn.style.left = `${nextX}px`;
    noBtn.style.top = `${nextY}px`;
  });

  if (noMoves >= MAX_NO_MOVES) {
    setTimeout(() => {
      noBtn.classList.add("btn-vanish");
      setTimeout(() => noBtn.classList.add("hidden"), 400);
    }, 350);
  }
}

function resetStory() {
  state = "fireworks";
  sceneTime = 0;
  sparks = [];
  owl.x = -80;
  owl.y = 110;
  owl.scale = 1.05;
  owl.hasScroll = true;
  musicStarted = false;
  bgMusic.pause();
  bgMusic.currentTime = 0;
  resetNoButton();
  decisionEl.classList.add("hidden");
  letterEl.classList.add("hidden");
  skipBtn.classList.remove("hidden");
}

function update(dt) {
  t += dt;
  if (state === "waiting") return;

  sceneTime += dt;

  if (state === "fireworks") {
    if (Math.random() < dt * 1.15 && sceneTime < 6.4) {
      spawnFirework(55 + Math.random() * 370, 32 + Math.random() * 92, 56, false);
    }
    if (sceneTime >= 6.8) {
      spawnFirework(240, 88, 120, true);
      state = "flying";
      sceneTime = 0;
      startBackgroundMusic();
    }
  }

  if (state === "flying") {
    owl.wingPhase += dt * 11.5;
    const progress = Math.min(1, sceneTime / 3.2);
    const ease = 1 - Math.pow(1 - progress, 3);
    owl.x = -80 + (owl.targetX + 80) * ease;
    owl.y = 92 + (owl.targetY - 92) * ease - Math.sin(progress * Math.PI) * 34;
    owl.scale = 0.85 + 0.48 * ease;

    if (progress >= 1) {
      state = "perched";
      owl.x = owl.targetX;
      owl.y = owl.targetY;
      owl.scale = 1.33;
      resetNoButton();
      decisionEl.classList.remove("hidden");
      skipBtn.classList.add("hidden");
    }
  }

  sparks = sparks.filter(s => s.life > 0);
  for (const s of sparks) {
    s.px = s.x;
    s.py = s.y;
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.036;
    s.life -= s.decay;
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  update(dt);
  drawBackground();
  drawParticles();
  drawTree();
  drawFireflies();
  if (state !== "waiting") drawOwl();

  requestAnimationFrame(loop);
}

yesBtn.addEventListener("click", () => {
  decisionEl.classList.add("hidden");
  owl.hasScroll = false;
  state = "reading";
  letterEl.classList.remove("hidden");
});

noBtn.addEventListener("mouseenter", fleeNoButton);
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  fleeNoButton();
}, { passive: false });

skipBtn.addEventListener("click", () => {
  state = "perched";
  owl.x = owl.targetX;
  owl.y = owl.targetY;
  owl.scale = 1.33;
  startBackgroundMusic();
  resetNoButton();
  decisionEl.classList.remove("hidden");
  skipBtn.classList.add("hidden");
});

replayFromLetter.addEventListener("click", resetStory);

requestAnimationFrame(loop);