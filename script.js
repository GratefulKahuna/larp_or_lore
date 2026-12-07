// ── DEBUG ─────────────────────────────────────────────────────────
const DEBUG_THROW   = false;  // loop pokeball animation
const DEBUG_START_Q = -1;     // jump to question index on click (-1 = disabled, 8 = final)
// ─────────────────────────────────────────────────────────────────

// ── Ditto transform timing ────────────────────────────────────────
// How long (ms) to let ditto_transform_wooper.gif play before freezing
// on its last frame. Adjust to match the actual gif duration.
const DITTO_TRANSFORM_MS = 3900;
// ─────────────────────────────────────────────────────────────────

// ═══════════════════════════════════════════════════════════════════
// AUDIO
// ═══════════════════════════════════════════════════════════════════
const BGM = (() => {
  let current = null;
  function play(src, { loop = true, volume = 1 } = {}) {
    if (current) { current.pause(); current = null; }
    const a = new Audio(src);
    a.loop   = loop;
    a.volume = volume;
    a.play().catch(() => {});
    current = a;
    return a;
  }
  function stop() {
    if (current) { current.pause(); current = null; }
  }
  return { play, stop };
})();

function sfx(src, volume = 1) {
  const a = new Audio(src);
  a.volume = volume;
  a.play().catch(() => {});
  return a;
}

// ═══════════════════════════════════════════════════════════════════
// DATA
// ═══════════════════════════════════════════════════════════════════

// The Pokemon that represents the player (back sprite)
const TRAINER = { id: 194, name: "Wooper" };

// Replace placeholder questions/gifts with real ones when ready.
// 'correct' is the 0-based index into 'choices'.
// 'pokemon' determines which wild Pokemon appears for that question.
const QUESTIONS = [
  {
    type: "multiple",
    pokemon: { id: 6, name: "Storm Esmeralda", sprite: "assets/storm.gif", level: 67, nameColor: "#3CB371", cryId: 384 },
    text: "To which pokemon might one say,\nbless you?",
    choices: ["Hakunamatata", "Pikachu", "Alakazam", "Turtwig"],
    correct: 1,
  },
  {
    type: "multiple",
    pokemon: { id: 25, name: "Storm Esmeralda", sprite: "assets/storm.gif", level: 999, nameColor: "#3CB371", cryId: 384 },
    text: "At what level does\nWooper evolve?",
    choices: ["15", "20", "25", "30"],
    correct: 1,
  },
  {
    type: "multiple",
    pokemon: { id: 10253, name: "Paldean Wooper", sprite: "assets/wooper-paldean-wooper.gif", catchName: "Storm Esmeralda", level: 1609, nameColor: "#3CB371", cryId: 10253, statusIcon: "assets/psn.jpg" },
    text: "What type is\nPaldean Wooper?",
    choices: ["Water/Ground", "Ground/Rock", "Poison/Ground", "Poison/Water"],
    correct: 2,
  },
  {
    type: "multiple",
    pokemon: { id: 133, name: "Eevee", catchName: "Storm Esmeralda", level: 1405, nameColor: "#3CB371", cryId: 133,
               spriteStyle: "width: 118px; image-rendering: pixelated;",
               wrapStyle: "left: 61%; top: 38%;" },
    text: "How many evolutions\ndoes Eevee have?",
    choices: ["5", "6", "7", "8"],
    correct: 3,
  },
  {
    type: "multiple",
    pokemon: { id: 194, name: "30TH CELEBRATIONS", sprite: "assets/30th.gif", level: 3005, nameColor: "#ffcf21ff", cryId: 25 },
    text: "How many special Pikachu cards are\nin the Celebrations set?",
    choices: ["20", "25", "30", "33"],
    correct: 2,
  },
  {
    type: "multiple",
    pokemon: { id: 952, name: "30TH CELEBRATIONS", sprite: "assets/30th.gif", level: 1908, nameColor: "#ffcf21ff", cryId: 25 },
    text: "What does SIR\nstand for?",
    choices: ["Special Illustration Rare", "Super Image Rare", "Secret Incredible Rare", "Secret Illustration Rare"],
    correct: 0,
    choicesFontSize: ["0.8rem", "1rem", "0.9rem", "0.8rem"],
  },
  // ── Q8: Wordle ── delete this entry + wordle.js + its <script> tag to remove
  {
    type: "wordle",
    pokemon: { id: 25, name: "30TH CELEBRATIONS", sprite: "assets/30th.gif", level: 30, nameColor: "#ffcf21ff", cryId: 25 },
    text: "Guess the 4-characters!\n",
  },
  // ── Q9: Sudoku ── delete this entry (+ wordle.js if removing both) to remove
  {
    type: "sudoku",
    pokemon: { id: 25, name: "30TH CELEBRATIONS", sprite: "assets/30th.gif", level: 30, nameColor: "#ffcf21ff", cryId: 25 },
    text: "Solve the 6x6 sudoku!\n(use numbers 1-6)",
    puzzle: [
      [1, 0, 0, 0, 5, 6],
      [0, 5, 0, 1, 0, 3],
      [0, 3, 4, 0, 6, 0],
      [5, 0, 1, 2, 0, 0],
      [0, 4, 0, 0, 1, 2],
      [6, 0, 2, 3, 0, 0],
    ],
    solution: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 4, 5, 6, 1],
      [5, 6, 1, 2, 3, 4],
      [3, 4, 5, 6, 1, 2],
      [6, 1, 2, 3, 4, 5],
    ],
  },
  {
    type: "open",
    pokemon: { id: 493, name: "DITTO", sprite: "assets/ditto_transform_wooper.gif", level: "0403",
               spriteStyle: "width: 160px; image-rendering: pixelated;" },
    text: "Name 3 birthdays from anyone in our group\nDD-MM-NAME format.\n(Je mag erom smeken van de anderen lmao).",
  },
  
];

// ═══════════════════════════════════════════════════════════════════
// BIRTHDAY VALIDATION
// ═══════════════════════════════════════════════════════════════════
const BIRTHDAYS = [
  { date: "14-05", names: ["yi"] },
  { date: "17-08", names: ["willem"] },
  { date: "30-07", names: ["angi", "anqi"] },
  { date: "06-02", names: ["annie"] },
  { date: "16-09", names: ["dennis"] },
  { date: "29-09", names: ["febi"] },
  { date: "04-03", names: ["chongen", "chong", "jaccie", "jac"] },
  { date: "29-04", names: ["jan"] },
  { date: "30-05", names: ["jesse"] },
  { date: "03-10", names: ["meizhai", "fangxin"] },
  { date: "30-10", names: ["noach", "chris"] },
  { date: "05-09", names: ["tian"] },
  { date: "11-08", names: ["xiao"] },
  { date: "19-08", names: ["rosa"] },
];

function validateBirthdays(input) {
  const norm = input.toLowerCase().replace(/[\s,]+/g, "");
  const matches = [...norm.matchAll(/(\d{2}-\d{2})-([a-z]+)/g)];
  const usedDates = new Set();
  let validCount = 0;
  const wrongEntries = [];
  for (const [full, date, name] of matches) {
    const entry = BIRTHDAYS.find(b => b.date === date && b.names.includes(name));
    if (entry && !usedDates.has(date)) {
      usedDates.add(date);
      validCount++;
    } else {
      const reused = !!entry && usedDates.has(date);
      wrongEntries.push({ label: `${date}-${name}`, reused });
    }
  }
  return { validCount, wrongEntries };
}

// ═══════════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════════
let currentQ      = 0;
let score         = 0;
let results       = [];
let playerHP      = 9;
let activePokeball = null;
let waitingNext   = false;
let isTyping      = false;
let skipType      = false;

// ═══════════════════════════════════════════════════════════════════
// DOM REFS
// ═══════════════════════════════════════════════════════════════════
const screens      = {
  title:  document.getElementById("screen-title"),
  battle: document.getElementById("screen-battle"),
  result: document.getElementById("screen-result"),
};

const enemyName       = document.getElementById("enemy-name");
const enemyLevel      = document.getElementById("enemy-level");
const playerStatusIcon = document.getElementById("player-status-icon");
const enemyWrap    = document.getElementById("enemy-wrap");
const enemySprite  = document.getElementById("enemy-sprite");
const enemyHpFill  = document.getElementById("enemy-hp-fill");
const enemyHpImg   = document.getElementById("enemy-hp-img");
const enemyHpNum   = document.getElementById("enemy-hp-num");
function setEnemyHp(pct) {
  enemyHpImg.src = pct > 0 ? "assets/enemy-hp.png" : "assets/enemy-low-hp.png";
  if (enemyHpNum) enemyHpNum.textContent = pct > 0 ? "100/100" : "15/100";
}

const playerWrap   = document.getElementById("player-wrap");
const playerSprite = document.getElementById("player-sprite");
const playerHpFill = document.getElementById("player-hp-fill");
const playerHpImg  = document.getElementById("player-hp-img");
const hpNumbers    = document.getElementById("hp-numbers");
const hpCurrent    = document.getElementById("hp-current");
const hpMax        = document.getElementById("hp-max");

const battleText      = document.getElementById("battle-text");
const textCursor      = document.getElementById("text-cursor");
const battleMenu      = document.getElementById("battle-menu");
const battleMenuStart = document.getElementById("battle-menu-start");
const battleMovesUi   = document.getElementById("battle-moves-ui");
const qCounter        = document.getElementById("q-counter");
const scoreDisplay = document.getElementById("score-display");

// ═══════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════
const wait = ms => new Promise(r => setTimeout(r, ms));

function frontSprite(id) {
  // Animated Gen 5 sprite, falls back to static if not found
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`;
}
function backSprite(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/${id}.gif`;
}
function staticFront(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}
function staticBack(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`;
}

function playCry(id) {
  try {
    const a = new Audio(
      `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${id}.ogg`
    );
    a.volume = 0.4;
    a.play().catch(() => {});
  } catch (_) {}
}

// Parse "{#color}text{/}" markers into segments
function parseSegments(raw) {
  const segs = [];
  const re   = /\{(#[\da-fA-F]{3,8}|[a-z]+)\}([\s\S]*?)\{\/\}/g;
  let last = 0, m;
  while ((m = re.exec(raw)) !== null) {
    if (m.index > last) segs.push({ text: raw.slice(last, m.index), color: null });
    segs.push({ text: m[2], color: m[1] });
    last = m.index + m[0].length;
  }
  if (last < raw.length) segs.push({ text: raw.slice(last), color: null });
  return segs;
}
function segmentsToHTML(segs) {
  return segs.map(s => {
    const esc = s.text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>');
    return s.color ? `<span style="color:${s.color}">${esc}</span>` : esc;
  }).join('');
}

// Typewriter with click-to-skip and colored-text support
async function typeText(raw, speed = 32) {
  textCursor.classList.add("hidden");
  isTyping = true;
  skipType = false;

  const segs  = parseSegments(raw);
  const plain = segs.map(s => s.text).join('');

  battleText.textContent = "";
  for (const ch of plain) {
    if (skipType) break;
    battleText.textContent += ch;
    await wait(speed);
  }

  // Always end with fully-colored HTML
  battleText.innerHTML = segmentsToHTML(segs);
  isTyping = false;
  skipType = false;
  textCursor.classList.remove("hidden");
}

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function updateHUD() {
  qCounter.textContent     = `${currentQ + 1} / ${QUESTIONS.length}`;
  scoreDisplay.textContent = `${score}`;
  hpNumbers.textContent    = `${playerHP}/9`;
  if (hpCurrent) hpCurrent.textContent = playerHP;
  if (hpMax)     hpMax.textContent     = 9;

  const pct = playerHP / 9;
  playerHpFill.style.width = `${pct * 100}%`;
  playerHpFill.classList.toggle("low",    pct <= 0.5 && pct > 0.25);
  playerHpFill.classList.toggle("danger", pct <= 0.25);

  if (playerHpImg) {
    playerHpImg.src = playerHP === 9
      ? "assets/our-hp.png"
      : `assets/our-hp-${playerHP}:9.png`;
  }
}

// Removes an animation class once it finishes
function animOnce(el, cls) {
  return new Promise(resolve => {
    el.classList.add(cls);
    el.addEventListener("animationend", () => {
      el.classList.remove(cls);
      resolve();
    }, { once: true });
  });
}

// Draw the current displayed frame of an img element to a canvas dataURL
function freezeImgFrame(img) {
  try {
    const w = img.naturalWidth  || img.offsetWidth  || 96;
    const h = img.naturalHeight || img.offsetHeight || 96;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL();
  } catch (e) {
    return img.src; // fallback if canvas tainted (e.g. file://)
  }
}

// Load a fresh copy of a gif and return a frozen first-frame dataURL
function captureGifFirstFrame(src) {
  return new Promise(resolve => {
    const tmp = new Image();
    tmp.onload = () => { resolve(freezeImgFrame(tmp)); };
    tmp.onerror = () => { resolve(src); }; // fallback
    tmp.src = src + (src.includes('?') ? '&' : '?') + 'frame0=1&t=' + Date.now();
  });
}

// ═══════════════════════════════════════════════════════════════════
// POKÉBALL ANIMATION
// ═══════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════
// POKÉBALL THROW
// Each entry: { x, y } crop offset into the sprite sheet (px),
// and ms = how long this frame is shown.
// x: slides left along the sheet (0 = first frame)
// y: shifts up/down within the 29px tall sheet (0 = top-aligned)
// ═══════════════════════════════════════════════════════════════════
// Frames 0–14: shown during the arc (2s total → ~133ms each)
// Frames 15–21: shown after landing, ball shakes in place (2s total → ~286ms each)
const POKEBALL_FRAMES = [
  { x:   0, y: 0, w: 14, ms: 133 },
  { x:  16, y: 0, w: 14, ms: 133 },
  { x:  32, y: 0, w: 14, ms: 133 },
  { x:  48, y: 0, w: 14, ms: 133 },
  { x:  64, y: 0, w: 14, ms: 133 },
  { x:  80, y: 0, w: 14, ms: 133 },
  { x:  96, y: 0, w: 14, ms: 133 },
  { x: 112, y: 0, w: 14, ms: 133 },
  { x: 128, y: 0, w: 16, ms: 200 },
  { x: 146, y: 0, w: 14, ms: 300 }, // open
  { x: 162, y: 0, w: 14, ms: 133 },
  { x: 178, y: 0, w: 14, ms: 133 },
  { x: 194, y: 0, w: 14, ms: 133 },
  { x: 210, y: 0, w: 14, ms: 133 },
  { x: 226, y: 0, w: 14, ms: 133 }, // ← last arc frame (index 14)
  { x: 242, y: 0, w: 14, ms: 700 }, // ← shake frames start (index 15)
  { x: 258, y: 0, w: 15, ms: 286 },
  { x: 275, y: 0, w: 14, ms: 286 },
  { x: 291, y: 0, w: 15, ms: 286 },
  { x: 242, y: 0, w: 14, ms: 700 }, // ← shake frames start (index 15)
  { x: 258, y: 0, w: 15, ms: 286 },
  { x: 275, y: 0, w: 14, ms: 286 },
  { x: 291, y: 0, w: 15, ms: 286 },
  { x: 242, y: 0, w: 14, ms: 400 },
  { x: 308, y: 0, w: 14, ms: 286 },
  { x: 324, y: 0, w: 14, ms: 406 },
  { x: 340, y: 0, w: 14, ms: 700 },
];

const POKEBALL_ARC_FRAMES  = 15; // indices 0–14 play during the arc
const POKEBALL_ARC_MS      = 2000;
const POKEBALL_SHAKE_MS    = 2000;

function throwPokeball() {
  return new Promise(resolve => {
    const ball = document.createElement("div");
    ball.className = "pokeball-throw";
    document.querySelector(".battle-field").appendChild(ball);

    sfx("assets/throw.mp3");

    // ── Phase 1: arc frames (0–14) ──
    function runFrames(from, to, onDone) {
      let i = from;
      function next() {
        if (i >= to) { onDone(); return; }
        if (i === 8)  sfx("assets/hit.mp3");
        if (i === 9)  enemyWrap.classList.add("anim-captured");
        if (i === 16 || i === 20) sfx("assets/shake.mp3");
        if (i === 25) sfx("assets/caught.mp3");
        const f = POKEBALL_FRAMES[i++];
        // Convert px offset to % of sheet so it scales with div size
        const xPct = (f.x / (338 - 16)) * 100;
        ball.style.backgroundPosition = `${xPct}% 0%`;
        setTimeout(next, f.ms);
      }
      next();
    }

    runFrames(0, POKEBALL_ARC_FRAMES, () => {
      // ── Phase 2: freeze ball at its current visual position ──
      // Use position:fixed + document.body so overflow:hidden on
      // .battle-field can't clip the ball during the shake phase.
      const rect    = ball.getBoundingClientRect();
      const landedW = rect.width;
      const landedH = rect.height;

      document.body.appendChild(ball);
      ball.style.position  = "fixed";
      ball.style.left      = `${rect.left}px`;
      ball.style.top       = `${rect.top}px`;
      ball.style.bottom    = "auto";
      ball.style.width     = `${landedW}px`;
      ball.style.height    = `${landedH}px`;
      ball.style.transform = "none";
      ball.style.animation = "none";

      runFrames(POKEBALL_ARC_FRAMES, POKEBALL_FRAMES.length, () => {
        // Stay on last frame — don't remove, just resolve
        activePokeball = ball;
      });
    });

    // Safety timeout: arc (2s) + shake (2s) + buffer
    setTimeout(() => { activePokeball = ball; resolve(); }, 5000);
  });
}

// ═══════════════════════════════════════════════════════════════════
// BATTLE TRANSITION  — Diamond & Pearl "venetian blind" bars
//   Alternating horizontal strips slide in from left / right,
//   covering the screen in black, then the overlay fades out.
// ═══════════════════════════════════════════════════════════════════
function playFlash(type = "full") {
  return new Promise(resolve => {
    const isQuick   = type === "quick";
    const barCount  = isQuick ? 8  : 12;
    const slideDur  = isQuick ? 220 : 320;   // ms per bar slide
    const stagger   = isQuick ? 18  : 22;    // ms delay between bars
    const holdMs    = 500;                   // ms to hold full-black
    const fadeMs    = 280;                   // ms fade-out

    const wrap = document.createElement("div");
    Object.assign(wrap.style, {
      position: "fixed", inset: "0",
      zIndex: "999", overflow: "hidden",
      pointerEvents: "none",
    });
    document.body.appendChild(wrap);

    const barH = window.innerHeight / barCount;

    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement("div");
      const fromLeft = i % 2 === 0;
      Object.assign(bar.style, {
        position:   "absolute",
        left: "0", right: "0",
        top:        `${i * barH}px`,
        height:     `${barH + 1}px`,        // +1 avoids hairline gaps
        background: "#000",
        transform:  `translateX(${fromLeft ? "-100%" : "100%"})`,
        transition: `transform ${slideDur}ms ease-in ${i * stagger}ms`,
      });
      wrap.appendChild(bar);
    }

    // Force reflow → start all slides
    wrap.getBoundingClientRect();
    wrap.querySelectorAll("div").forEach(b => { b.style.transform = "translateX(0)"; });

    // After all bars land: resolve immediately (caller loads new content
    // while screen is still black), hold briefly, then fade out
    const totalSlide = slideDur + (barCount - 1) * stagger;
    setTimeout(() => {
      resolve();
      setTimeout(() => {
        wrap.style.transition = `opacity ${fadeMs}ms ease`;
        wrap.style.opacity    = "0";
        setTimeout(() => { wrap.remove(); }, fadeMs + 20);
      }, holdMs);
    }, totalSlide);
  });
}

// ═══════════════════════════════════════════════════════════════════
// SPRITE SLIDE IN/OUT
// ═══════════════════════════════════════════════════════════════════
function setSpriteInstant(el, transform) {
  el.style.transition = "none";
  el.style.transform  = transform;
  el.style.opacity    = "1";
  el.getBoundingClientRect(); // force reflow
}
function slideSpriteIn(el, fromTransform, duration = 450) {
  setSpriteInstant(el, fromTransform);
  el.style.transition = `transform ${duration}ms ease-out, opacity ${duration}ms`;
  el.style.transform  = "translateX(0) translateY(0)";
}

// ═══════════════════════════════════════════════════════════════════
// LOAD QUESTION
// ═══════════════════════════════════════════════════════════════════
async function loadQuestion(index) {
  const q = QUESTIONS[index];
  waitingNext = false;


  battleMenuStart.classList.add("hidden");
  battleMovesUi.classList.add("hidden");
  battleMenu.innerHTML  = "";
  battleMenu.classList.add("hidden");
  battleMenu.style.cssText = "";
  textCursor.classList.add("hidden");

  // Reset HP bars
  enemyHpFill.style.width = "100%";
  enemyHpFill.className   = "hp-fill";
  setEnemyHp(1.0);
  updateHUD();

  // For the open (final) question: capture first frame of ditto gif before slide-in
  const dittoFirstFrame = q.type === "open"
    ? await captureGifFirstFrame('assets/ditto_transform_wooper.gif')
    : null;

  // Load sprites (custom sprite overrides PokeAPI; fallback to static on error)
  enemySprite.onerror = () => { enemySprite.src = staticFront(q.pokemon.id); };
  playerSprite.onerror = () => { playerSprite.src = staticBack(TRAINER.id); };
  enemySprite.src  = dittoFirstFrame ?? (q.pokemon.sprite || frontSprite(q.pokemon.id));
  playerSprite.src = backSprite(TRAINER.id);

  enemyName.textContent  = q.pokemon.name.toUpperCase();
  enemyLevel.textContent = `${q.pokemon.level ?? "??"}`;
  if (q.pokemon.statusIcon) {
    playerStatusIcon.src = q.pokemon.statusIcon;
    playerStatusIcon.classList.remove("hidden");
  } else {
    playerStatusIcon.classList.add("hidden");
  }

  // Reset faint / opacity / capture from previous round
  enemyWrap.classList.remove("anim-faint", "anim-shake", "anim-flash", "anim-captured");
  enemyWrap.style.cssText   = "";
  enemySprite.classList.remove("anim-faint", "anim-shake", "anim-flash");
  enemySprite.style.cssText = ""; // clear any lingering filter/transform from capture
  playerWrap.classList.remove("anim-shake", "anim-flash");
  playerWrap.style.cssText  = "";
  // Apply per-question sprite/wrap overrides after the reset
  if (q.pokemon.spriteStyle) enemySprite.style.cssText = q.pokemon.spriteStyle;

  // Park both sprites off-screen so they're invisible during the fade
  setSpriteInstant(enemyWrap,  "translateX( 220%)");
  setSpriteInstant(playerWrap, "translateX(-220%)");

  // Wait for the transition overlay to finish fading before sliding in
  await wait(950);
  slideSpriteIn(enemyWrap,  "translateX( 220%)", 450);
  await wait(180);
  slideSpriteIn(playerWrap, "translateX(-220%)", 450);
  await wait(500);

  // Apply wrap position override after slide so the final resting spot is correct
  if (q.pokemon.wrapStyle) {
    const props = Object.fromEntries(
      q.pokemon.wrapStyle.split(';').filter(s => s.trim()).map(s => {
        const [k, v] = s.split(':');
        return [k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v.trim()];
      })
    );
    // Clear conflicting axis so only one side drives each dimension
    if ('right'  in props) props.left   = '';
    if ('left'   in props) props.right  = '';
    if ('bottom' in props) props.top    = '';
    if ('top'    in props) props.bottom = '';
    Object.assign(enemyWrap.style, props);
  }

  // Cry
  playCry(q.pokemon.cryId ?? q.pokemon.id);
  await wait(300);

  // Show battle menu locked during intro
  battleMenuStart.classList.remove("hidden");
  battleMenuStart.classList.add("locked");

  // "A wild [Name] appeared!" — name in its color if set
  const nc = q.pokemon.nameColor;
  const introRaw = nc
    ? `A wild {${nc}}${q.pokemon.name}{/} appeared!`
    : `A wild ${q.pokemon.name.toUpperCase()} appeared!`;
  // For the open (final) question: start the ditto gif and its timer NOW,
  // in parallel with the intro text, so the transform finishes independently.
  if (q.type === "open") {
    enemySprite.src = 'assets/ditto_transform_wooper.gif?t=' + Date.now();
    setTimeout(() => {
      enemySprite.src = 'assets/WooperAQ117.jpg';
      setTimeout(() => { enemySprite.src = 'assets/wooper-dance.gif'; }, 5000);
    }, DITTO_TRANSFORM_MS);
  }

  await typeText(introRaw);
  await wait(600);

  // Question text — still locked
  await typeText(q.text);

  // Unlock battle menu / show open input
  if (q.type === "open") {
    battleMenuStart.classList.add("hidden");
    renderOpenInput();
  } else if (q.type === "wordle") {
    battleMenuStart.classList.add("hidden");
    renderWordleInput(q);
  } else if (q.type === "sudoku") {
    battleMenuStart.classList.add("hidden");
    renderSudokuInput(q);
  } else {
    battleMenuStart.classList.remove("locked");
  }
}

// ═══════════════════════════════════════════════════════════════════
// CHOICES
// ═══════════════════════════════════════════════════════════════════
function renderMovesMenu(q) {
  battleMenuStart.classList.add("hidden");
  battleMovesUi.classList.remove("hidden");
  document.querySelectorAll(".move-slot").forEach((slot, i) => {
    slot.textContent = q.choices[i] ?? "";
    slot.disabled    = false;
    slot.className   = "move-slot";
    slot.style.fontSize = Array.isArray(q.choicesFontSize) ? (q.choicesFontSize[i] ?? "") : (q.choicesFontSize ?? "");
    slot.onclick     = () => handleChoice(i, q);
  });
  textCursor.classList.add("hidden");
}

function renderOpenInput() {
  battleMenu.classList.remove("hidden");
  battleMenu.style.display        = "flex";
  battleMenu.style.flexDirection  = "column";
  battleMenu.style.padding        = "0.6rem";
  battleMenu.style.gap            = "0.5rem";

  const ta  = document.createElement("textarea");
  ta.className   = "open-input";
  ta.placeholder = "Type your answer…";
  ta.rows        = 3;

  const btn = document.createElement("button");
  btn.className   = "btn-confirm";
  btn.textContent = "✔ Submit";

  btn.addEventListener("click", () => {
    if (!ta.value.trim()) return;
    const result = validateBirthdays(ta.value);
    btn.disabled = true;
    ta.disabled  = true;
    handleOpenAnswer(result);
  });
  ta.addEventListener("keydown", e => { if (e.key === "Enter" && e.ctrlKey) btn.click(); });

  battleMenu.appendChild(ta);
  battleMenu.appendChild(btn);
  ta.focus();
  textCursor.classList.add("hidden");
}

// ═══════════════════════════════════════════════════════════════════
// ANSWER HANDLERS
// ═══════════════════════════════════════════════════════════════════
async function handleChoice(chosen, q) {
  const correct = chosen === q.correct;

  // Highlight correct/wrong move slots
  document.querySelectorAll(".move-slot").forEach((s, i) => {
    s.disabled = true;
    if (i === q.correct) s.classList.add("correct");
    if (i === chosen && !correct) s.classList.add("wrong");
  });

  await wait(350);
  battleMovesUi.classList.add("hidden");
  await processAnswer(correct, q);
}

async function handleOpenAnswer({ validCount = 0, wrongEntries = [] } = {}) {
  const q = QUESTIONS[currentQ];

  // Animate one damage hit per wrong entry; explode immediately on the killing blow
  for (const entry of wrongEntries) {
    await typeText(`${entry.label} was ${entry.reused ? "Reused" : "Incorrect"}`);
    await wait(400);

    if (playerHP === 1) {
      // Killing blow — use explosion instead of normal hit
      playerHP = 0;
      updateHUD();
      await processAnswer(false, q);
      return;
    }

    sfx("assets/dmg_hit.mpeg");
    await Promise.all([
      animOnce(playerWrap, "anim-shake"),
      animOnce(playerSprite, "anim-flash"),
    ]);
    playerHP = Math.max(0, playerHP - 1);
    updateHUD();
    await wait(500);
  }

  if (validCount >= 3) {
    // 3 correct in one submission → win
    await processAnswer(true, q);
  } else {
    // Survived but not enough correct → try again
    await typeText(`Try again! Name 3 correct\nbirthdays in DD-MM-NAME format.`);
    await wait(800);
    renderOpenInput();
  }
}

// Called by Sudoku: apply N damage hits; on kill → processAnswer(false,q); on survive → onSurvived()
async function applyHits(count, q, onSurvived) {
  for (let i = 0; i < count; i++) {
    if (playerHP <= 1) {
      playerHP = 0; updateHUD();
      await processAnswer(false, q);
      return;
    }
    playerHP = Math.max(0, playerHP - 1);
    sfx("assets/dmg_hit.mpeg");
    await Promise.all([animOnce(playerWrap, "anim-shake"), animOnce(playerSprite, "anim-flash")]);
    updateHUD();
    await wait(350);
  }
  if (onSurvived) onSurvived();
}

async function processAnswer(correct, q) {
  if (!results.some(r => r.qIndex === currentQ)) results.push({ qIndex: currentQ, correct });
  const pokemonName  = q.pokemon.name;
  const catchName    = q.pokemon.catchName ?? q.pokemon.name;
  const nc           = q.pokemon.nameColor;
  // Hide all menus
  battleMenuStart.classList.add("hidden");
  battleMovesUi.classList.add("hidden");
  battleMenu.innerHTML = "";
  battleMenu.classList.add("hidden");

  if (correct) {
    score++;
    setEnemyHp(0);
    sfx("assets/dmg_hit.mpeg");
    await Promise.all([
      animOnce(enemyWrap, "anim-shake"),
      animOnce(enemySprite, "anim-flash"),
    ]);
    enemyHpFill.style.width = "0%";
    await wait(200);

    await typeText("The answer was super effective!");

    await throwPokeball();

    enemyWrap.style.transition = "transform 0.55s ease, opacity 0.55s";
    enemyWrap.style.transform  = "translateY(90px)";
    enemyWrap.style.opacity    = "0";
    await wait(600);

    const caughtRaw = nc
      ? `You caught a {${nc}}${catchName}{/}!`
      : `You caught a ${catchName.toUpperCase()}!`;
    await typeText(caughtRaw);

    textCursor.classList.remove("hidden");
    waitingNext = true;
    battleText.innerHTML += "<br><br>▼ Tap to continue";

  } else {
    playerHP = Math.max(0, playerHP - 1);

    await typeText(`${pokemonName} used Explode!`);
    await wait(300);

    // Show explosion gif + sound over the enemy sprite
    sfx("assets/Explosion.mp3");
    const explosion = document.createElement("img");
    explosion.src = "assets/explosion.gif";
    explosion.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:10;";
    enemyWrap.appendChild(explosion);

    await wait(1200);
    explosion.remove();

    // Enemy takes damage then faints
    sfx("assets/dmg_hit.mpeg");
    enemyHpImg.src = "assets/enemy-hp-0.png";
    await Promise.all([
      animOnce(enemyWrap, "anim-shake"),
      animOnce(enemySprite, "anim-flash"),
    ]);
    await wait(200);
    // Don't use animOnce — removing the class strips forwards fill and causes a flash
    await new Promise(resolve => {
      enemySprite.classList.add("anim-faint");
      enemySprite.addEventListener("animationend", resolve, { once: true });
    });
    enemyWrap.style.opacity = "0";

    // Player also takes splash damage
    sfx("assets/dmg_hit.mpeg");
    await Promise.all([
      animOnce(playerWrap, "anim-shake"),
      animOnce(playerSprite, "anim-flash"),
    ]);
    updateHUD();
    await wait(300);

    const correctChoice = q.choices?.[q.correct];
    const wrongText = correctChoice
      ? `Too bad! Wrong answer.\nThe correct answer was ${correctChoice}`
      : `Too bad! Wrong answer.`;
    await typeText(wrongText);
    await wait(2500);

    // Auto-advance to next question
    currentQ++;
    if (currentQ < QUESTIONS.length) {
      if (currentQ === QUESTIONS.length - 1) BGM.play("assets/final-fight-background.mp3");
      await playFlash("quick");
      await loadQuestion(currentQ);
    } else {
      showResult();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════
// ADVANCE ON TAP (anywhere on battle screen except buttons)
// ═══════════════════════════════════════════════════════════════════
screens.battle.addEventListener("click", async e => {
  // Skip typing on tap
  if (isTyping) { skipType = true; return; }

  // Don't intercept clicks on interactive menus
  if (e.target.closest("#battle-menu-start, #battle-moves-ui, #battle-menu")) return;

  if (!waitingNext) return;
  waitingNext = false;
  currentQ++;

  if (currentQ < QUESTIONS.length) {
    if (currentQ === QUESTIONS.length - 1) BGM.play("assets/final-fight-background.mp3");
    await playFlash("quick");
    await loadQuestion(currentQ);
  } else {
    showResult();
  }
});

// ═══════════════════════════════════════════════════════════════════
// BATTLE MENU BUTTONS
// ═══════════════════════════════════════════════════════════════════
document.getElementById("btn-fight").addEventListener("click", () => {
  renderMovesMenu(QUESTIONS[currentQ]);
});

async function showBattleMenuMsg(msg) {
  battleMenuStart.classList.add("locked");
  await typeText(msg);
  await wait(2000);
  await typeText(QUESTIONS[currentQ].text);
  battleMenuStart.classList.remove("locked");
}

document.getElementById("btn-bag").addEventListener("click", () => {
  showBattleMenuMsg("You brokie got no possessions");
});
document.getElementById("btn-run").addEventListener("click", () => {
  showBattleMenuMsg("MIJN MOEITE BRO, SPEELLLL");
});
document.getElementById("btn-pokemon").addEventListener("click", () => {
  showBattleMenuMsg("Nobody loves you");
});

document.getElementById("btn-cancel").addEventListener("click", () => {
  battleMovesUi.classList.add("hidden");
  battleMenuStart.classList.remove("hidden");
});

// ═══════════════════════════════════════════════════════════════════
// TITLE → START
// ═══════════════════════════════════════════════════════════════════

// Global A-button sound on every click
document.addEventListener("click", () => sfx("assets/pokemon-a-button.mp3"), true);

// Title BGM starts on first user interaction (browsers block autoplay before that)
screens.title.addEventListener("click", () => BGM.play("assets/title-background-music.mp3"), { once: true });

screens.title.addEventListener("click", async () => {
  if (DEBUG_THROW) return;
  currentQ = DEBUG_START_Q >= 0 ? DEBUG_START_Q : 0;
  score    = 0;
  results  = [];
  playerHP = 9;

  // Wooper cry — # must be encoded so browsers don't treat it as a URL fragment
  sfx("assets/Pokemon%20Cries%20-%20%23194%20Wooper.mp3");
  await playFlash("full");

  // Cut to battle BGM as the transition plays
  BGM.play("assets/wild-fight-bg.mp3", { volume: 0.5 });

  showScreen("battle");
  await loadQuestion(currentQ);
});

// ── Debug: skip to battle screen and loop the throw animation ──
if (DEBUG_THROW) {
  showScreen("battle");

  // Create a single stationary ball in the center of the field
  const debugBall = document.createElement("div");
  debugBall.className = "pokeball-throw";
  debugBall.style.animation = "none";   // no arc
  debugBall.style.left   = "50%";
  debugBall.style.bottom = "50%";
  document.querySelector(".battle-field").appendChild(debugBall);

  // Loop frames indefinitely
  let fi = 0;
  function debugFrame() {
    const f = POKEBALL_FRAMES[fi % POKEBALL_FRAMES.length];
    const xPct = (f.x / (338 - 16)) * 100;
    debugBall.style.backgroundPosition = `${xPct}% 0%`;
    fi++;
    setTimeout(debugFrame, f.ms);
  }
  debugFrame();
}

// ═══════════════════════════════════════════════════════════════════
// RESULT SCREEN
// ═══════════════════════════════════════════════════════════════════
function showResult() {
  showScreen("result");

  const total = QUESTIONS.length;
  const pct   = Math.round((score / total) * 100);

  let title;
  if      (pct === 100) title = "🤓☝\nLORE CONNOISSEUR\n... Possible cheat";
  else if (pct >= 70)   title = "LORE ENJOYER👏👏";
  else if (pct >= 40)   title = "BRUH BE LARPING🤢";
  else                  title = "🚨LARPING FRAUD🚨";

  document.getElementById("result-title").textContent = title;
  document.getElementById("result-score").textContent =
    `${score} / ${total} correct  •  ${pct}%`;

  // Pack breakdown
  // Storm Esmeralda: Q1-Q4 (indices 0-3)
  // 30th Celebrations: Q5-Q8 (indices 4-7, includes wordle & sudoku)
  // Wooper Card: Q9 (index 8)
  const packs = [
    { label: "Storm Esmeralda",   indices: [0,1,2,3] },
    { label: "30th Celebrations", indices: [4,5,6,7] },
  ];

  const wooперResult = results.find(r => r.qIndex === 8);

  let html = "";
  for (const pack of packs) {
    const packResults = results.filter(r => pack.indices.includes(r.qIndex));
    const packScore   = packResults.filter(r => r.correct).length;
    const packTotal   = pack.indices.length;
    const icon = packScore === packTotal ? "✅" : packScore === 0 ? "❌" : "🔶";
    html += `<div class="pack-row">${icon} ${pack.label}: ${packScore} / ${packTotal}</div>`;
  }

  if (wooперResult !== undefined) {
    const icon = wooперResult.correct ? "✅" : "❌";
    html += `<div class="pack-row">${icon} Wooper Card: ${wooперResult.correct ? "Won" : "Lost"}</div>`;
  }

  document.getElementById("gift-list").innerHTML = html;
}

document.getElementById("btn-replay").addEventListener("click", () => {
  currentQ = 0; score = 0; results = []; playerHP = 9;
  showScreen("title");
});
