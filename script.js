// 👇 change this to the special 4-digit code
const SECRET_CODE = "2003";

const DEFAULT_MESSAGE = "Enter the four digits to begin your surprise.";
const ERROR_MESSAGE = "Not quite — try again ♡";
const ERROR_COLOR = "#C2596B";

const safe = document.getElementById("safe");
const dots = document.getElementById("dots");
const dotEls = dots.querySelectorAll(".dot");
const subtitle = document.getElementById("subtitle");
const keypad = document.getElementById("keypad");
const flash = document.getElementById("unlockFlash");
const stage = document.querySelector(".stage");
const pageTwo = document.getElementById("pageTwo");
const pageThree = document.getElementById("pageThree");
const confettiLayer = document.getElementById("confettiLayer");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const noNote = document.getElementById("noNote");
const cakeStage = document.getElementById("cakeStage");
const wishStep = document.getElementById("wishStep");
const wishBtn = document.getElementById("wishBtn");
const countdownStep = document.getElementById("countdownStep");
const countdownNumber = document.getElementById("countdownNumber");
const blowStep = document.getElementById("blowStep");
const blowBtn = document.getElementById("blowBtn");
const fireworksCanvas = document.getElementById("fireworksCanvas");
const fireworksMessage = document.getElementById("fireworksMessage");
const nextStep = document.getElementById("nextStep");
const nextBtn = document.getElementById("nextBtn");
const pageFour = document.getElementById("pageFour");

const NO_MESSAGES = [
  "The “No” is feeling a little shy today ♡",
  "Nice try — it keeps slipping away ♡",
  "The universe says this is a “Yes” kind of day ♡",
  "Okay, it can run, but it can't hide ♡",
];
const CONFETTI_COLORS = ["#B87998", "#E5D9F5", "#F4B8C7", "#F2D28C", "#BCA3E3", "#FFF9F7"];
const FIREWORK_COLORS = ["#FFCE82", "#FF9FBE", "#D9B8FF", "#FFF2D6", "#B9A0FF", "#FFB07C"];

let entered = "";
let locked = false;
let verifying = false;
let verifyTimer = null;
let resetTimer = null;

let pageTwoReady = false;
let noAttempts = 0;
let celebrationStarted = false;
let confettiTimer = null;

let pageThreeReady = false;
let pageThreePhase = "idle";
const p3Timers = new Set();
let fireworksCtx = null;
let fireworksRaf = null;
let fireworksStopTimer = null;
let fireworksParticles = [];
let fireworksActive = false;
let fireworksNextBurst = 0;
let fireworksLastFrame = 0;
let fireworksWidth = 0;
let fireworksHeight = 0;

function renderDots() {
  dotEls.forEach((dot, i) => {
    dot.classList.toggle("filled", i < entered.length);
  });
}

function updateSubtitle(text, isError) {
  subtitle.textContent = text;
  subtitle.style.color = isError ? ERROR_COLOR : "";
}

function cancelVerify() {
  if (verifyTimer !== null) {
    clearTimeout(verifyTimer);
    verifyTimer = null;
  }
  verifying = false;
}

function addDigit(digit) {
  if (locked || verifying || entered.length >= 4) return;
  entered += digit;
  renderDots();

  if (entered.length === 4) {
    verifying = true;
    if (verifyTimer !== null) clearTimeout(verifyTimer);
    verifyTimer = setTimeout(checkCode, 220);
  }
}

function checkCode() {
  verifyTimer = null;
  verifying = false;

  if (entered === SECRET_CODE) {
    unlock();
  } else {
    fail();
  }
}

function fail() {
  locked = true;
  dots.classList.add("error");
  safe.classList.add("shake");
  updateSubtitle(ERROR_MESSAGE, true);

  resetTimer = setTimeout(() => {
    entered = "";
    renderDots();
    dots.classList.remove("error");
    safe.classList.remove("shake");
    updateSubtitle(DEFAULT_MESSAGE, false);
    locked = false;
    resetTimer = null;
  }, 900);
}

function unlock() {
  locked = true;
  updateSubtitle("Unlocked ♡", false);
  flash.classList.add("active");
  safe.classList.add("unlocked");

  setTimeout(() => {
    pageTwo.inert = false;
    pageTwo.setAttribute("aria-hidden", "false");
    pageTwo.classList.add("show");
    pageTwo.tabIndex = -1;
    document.body.classList.add("celebrating");
    stage.inert = true;
    stage.setAttribute("aria-hidden", "true");
    initPageTwo();
    pageTwo.focus({ preventScroll: true });
  }, 850);
}

keypad.addEventListener("click", (e) => {
  const btn = e.target.closest(".key");
  if (!btn) return;

  const action = btn.dataset.action;
  if (action === "clear") {
    if (locked) return;
    cancelVerify();
    entered = "";
    renderDots();
  } else if (action === "back") {
    if (locked) return;
    cancelVerify();
    entered = entered.slice(0, -1);
    renderDots();
  } else if (btn.dataset.key) {
    addDigit(btn.dataset.key);
  }
});

document.addEventListener("keydown", (e) => {
  if (locked) return;

  if (e.key >= "0" && e.key <= "9") {
    addDigit(e.key);
  } else if (e.key === "Backspace") {
    cancelVerify();
    entered = entered.slice(0, -1);
    renderDots();
  } else if (e.key === "Escape") {
    cancelVerify();
    entered = "";
    renderDots();
  }
});

function initPageTwo() {
  if (pageTwoReady) return;
  pageTwoReady = true;
}

function handleNoAttempt() {
  if (!pageTwoReady || celebrationStarted) return;
  noBtn.dataset.position = noAttempts;
  noNote.textContent = NO_MESSAGES[noAttempts];
  noNote.classList.add("is-alert");
  noAttempts = (noAttempts + 1) % NO_MESSAGES.length;
}

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  confettiLayer.innerHTML = "";
  if (confettiTimer !== null) clearTimeout(confettiTimer);

  const count = window.innerWidth < 600 ? 30 : 48;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    const isHeart = i % 6 === 0;
    const size = isHeart ? 14 + Math.random() * 14 : 5 + Math.random() * 6;

    piece.className = isHeart
      ? "p2-confetti__piece p2-confetti__piece--heart"
      : "p2-confetti__piece";
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--w", `${size}px`);
    piece.style.setProperty("--c", CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]);
    piece.style.setProperty("--dur", `${2.4 + Math.random() * 1.9}s`);
    piece.style.setProperty("--delay", `${Math.random() * 0.4}s`);
    piece.style.setProperty("--drift", `${(Math.random() * 2 - 1) * 140}px`);
    piece.style.setProperty("--spin", `${(Math.random() * 2 - 1) * 720}deg`);

    if (isHeart) {
      piece.textContent = Math.random() > 0.5 ? "♡" : "✦";
    } else {
      piece.style.setProperty("--h", `${6 + Math.random() * 10}px`);
      piece.style.setProperty("--r", Math.random() > 0.5 ? "999px" : "2px");
    }

    confettiLayer.appendChild(piece);
  }

  confettiTimer = setTimeout(() => {
    confettiLayer.innerHTML = "";
    confettiTimer = null;
  }, 5200);
}

function celebrate() {
  if (celebrationStarted) return;
  celebrationStarted = true;

  pageTwo.classList.add("is-leaving");
  yesBtn.disabled = true;
  noBtn.disabled = true;
  launchConfetti();

  setTimeout(() => {
    pageTwo.inert = true;
    pageTwo.setAttribute("aria-hidden", "true");
    initPageThree();
    pageThree.inert = false;
    pageThree.setAttribute("aria-hidden", "false");
    pageThree.classList.add("show");
    pageThree.tabIndex = -1;
    pageThree.focus({ preventScroll: true });
  }, 1400);

  setTimeout(() => {
    pageTwo.classList.remove("show");
  }, 2300);
}

function p3Later(callback, delay) {
  const id = window.setTimeout(() => {
    p3Timers.delete(id);
    callback();
  }, delay);
  p3Timers.add(id);
  return id;
}

function clearP3Timers() {
  p3Timers.forEach((id) => clearTimeout(id));
  p3Timers.clear();
}

function initPageThree() {
  if (pageThreeReady) return;
  pageThreeReady = true;
  pageThreePhase = "wish";
  fireworksCtx = fireworksCanvas.getContext("2d");
  resizeFireworksCanvas();
}

function pulseCountdown(value) {
  countdownNumber.textContent = String(value);
  countdownNumber.classList.remove("is-pulsing");
  void countdownNumber.offsetWidth;
  countdownNumber.classList.add("is-pulsing");
}

function startWishCountdown() {
  if (!pageThreeReady || pageThreePhase !== "wish") return;

  pageThreePhase = "countdown";
  wishBtn.disabled = true;
  wishStep.hidden = true;
  countdownStep.hidden = false;
  const seconds = 5;
  pulseCountdown(seconds);
  for (let elapsed = 1; elapsed < seconds; elapsed++) {
    p3Later(() => {
      if (pageThreePhase === "countdown") pulseCountdown(seconds - elapsed);
    }, elapsed * 1000);
  }

  p3Later(() => {
    if (pageThreePhase !== "countdown") return;
    pageThreePhase = "blow";
    countdownStep.hidden = true;
    blowStep.hidden = false;
    blowBtn.focus({ preventScroll: true });
  }, seconds * 1000);
}

function blowCandles() {
  if (pageThreePhase !== "blow") return;

  pageThreePhase = "afterglow";
  blowBtn.disabled = true;
  cakeStage.classList.add("candles-out");
  pageThree.classList.add("is-afterglow");
  blowStep.hidden = true;

  fireworksMessage.hidden = false;
  void fireworksMessage.offsetWidth;
  fireworksMessage.classList.add("is-visible");

  startFireworks();
}

function resizeFireworksCanvas() {
  if (!fireworksCanvas) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, pageThree.clientWidth || window.innerWidth);
  const height = Math.max(1, pageThree.clientHeight || window.innerHeight);

  fireworksWidth = width;
  fireworksHeight = height;
  fireworksCanvas.width = Math.round(width * dpr);
  fireworksCanvas.height = Math.round(height * dpr);

  if (fireworksCtx) {
    fireworksCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function spawnFireworkBurst() {
  const centerX = fireworksWidth * (Math.random() < 0.5 ? 0.08 + Math.random() * 0.24 : 0.68 + Math.random() * 0.24);
  const centerY = fireworksHeight * (0.12 + Math.random() * 0.58);
  const count = fireworksWidth < 600 ? 52 : 72;
  const mainColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
  const accentColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.08 + Math.random() * 0.22;
    const colorRoll = Math.random();

    fireworksParticles.push({
      x: centerX,
      y: centerY,
      prevX: centerX,
      prevY: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      maxAge: 820 + Math.random() * 650,
      size: 1.4 + Math.random() * 2.2,
      color: colorRoll < 0.16 ? "#fff9f7" : colorRoll < 0.38 ? accentColor : mainColor,
      flicker: 0.8 + Math.random() * 0.2,
    });
  }
}

function drawFireworks(now) {
  if (!fireworksActive || !fireworksCtx) return;

  const dt = Math.min(48, Math.max(1, now - fireworksLastFrame));
  fireworksLastFrame = now;

  if (now >= fireworksNextBurst) {
    spawnFireworkBurst();
    fireworksNextBurst = now + 240 + Math.random() * 260;
  }

  const ctx = fireworksCtx;
  ctx.clearRect(0, 0, fireworksWidth, fireworksHeight);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";

  for (let i = fireworksParticles.length - 1; i >= 0; i--) {
    const p = fireworksParticles[i];
    p.age += dt;

    if (p.age >= p.maxAge) {
      fireworksParticles.splice(i, 1);
      continue;
    }

    p.prevX = p.x;
    p.prevY = p.y;
    p.vx *= 0.998;
    p.vy = p.vy * 0.998 + 0.00014 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    const life = p.age / p.maxAge;
    const alpha = Math.pow(1 - life, 1.05) * p.flicker;
    const width = p.size * (1 - life * 0.45);

    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.prevX, p.prevY);
    ctx.lineTo(p.x, p.y);

    ctx.globalAlpha = alpha * 0.16;
    ctx.lineWidth = width * 3.2;
    ctx.stroke();

    ctx.globalAlpha = Math.min(1, alpha * 1.35);
    ctx.lineWidth = width;
    ctx.stroke();

    ctx.globalAlpha = alpha * 0.95;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.globalAlpha = 1;

  fireworksRaf = requestAnimationFrame(drawFireworks);
}

function stopFireworks() {
  fireworksActive = false;

  if (fireworksRaf !== null) {
    cancelAnimationFrame(fireworksRaf);
    fireworksRaf = null;
  }

  if (fireworksStopTimer !== null) {
    clearTimeout(fireworksStopTimer);
    fireworksStopTimer = null;
  }

  fireworksParticles = [];

  if (fireworksCtx) {
    fireworksCtx.clearRect(0, 0, fireworksWidth, fireworksHeight);
    fireworksCtx.globalAlpha = 1;
  }

  fireworksCanvas.hidden = true;
}

function finishFireworks() {
  stopFireworks();

  if (pageThreePhase !== "afterglow") return;

  fireworksMessage.classList.remove("is-visible");
  fireworksMessage.hidden = true;
  pageThreePhase = "next";
  nextStep.hidden = false;
  nextBtn.disabled = false;
  nextBtn.focus({ preventScroll: true });
}

function startFireworks() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !fireworksCtx) {
    fireworksStopTimer = window.setTimeout(finishFireworks, 5000);
    return;
  }

  resizeFireworksCanvas();
  fireworksCanvas.hidden = false;
  fireworksParticles = [];
  fireworksActive = true;
  fireworksLastFrame = performance.now();
  fireworksNextBurst = fireworksLastFrame;
  fireworksStopTimer = window.setTimeout(finishFireworks, 5000);
  fireworksRaf = requestAnimationFrame(drawFireworks);
}

function goToPageFour() {
  if (pageThreePhase !== "next") return;

  pageThreePhase = "leaving";
  nextBtn.disabled = true;
  stopFireworks();
  clearP3Timers();
  pageThree.inert = true;
  pageThree.classList.add("is-leaving");
  pageThree.classList.remove("show");

  p3Later(() => {
    pageThree.inert = true;
    pageThree.setAttribute("aria-hidden", "true");
    pageFour.inert = false;
    pageFour.setAttribute("aria-hidden", "false");
    initMemoryCards();
    pageFour.classList.add("show");
    pageFour.tabIndex = -1;
    pageFour.focus({ preventScroll: true });
  }, 700);
}

yesBtn.addEventListener("click", celebrate);
noBtn.addEventListener("click", handleNoAttempt);
wishBtn.addEventListener("click", startWishCountdown);
blowBtn.addEventListener("click", blowCandles);
nextBtn.addEventListener("click", goToPageFour);

window.addEventListener("resize", () => {
  if (pageThreeReady) resizeFireworksCanvas();
});

// floating background sparkles
const sky = document.getElementById("sky");
const symbols = ["✦", "✧", "♡"];
const count = window.innerWidth < 600 ? 10 : 16;

for (let i = 0; i < count; i++) {
  const s = document.createElement("span");
  s.className = "spark";
  s.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  s.style.left = Math.random() * 100 + "%";
  s.style.fontSize = 9 + Math.random() * 14 + "px";
  s.style.animationDuration = 12 + Math.random() * 10 + "s";
  s.style.animationDelay = -Math.random() * 18 + "s";
  s.style.opacity = (0.25 + Math.random() * 0.4).toFixed(2);
  sky.appendChild(s);
}

// Chapter 04: edit these six photographs and messages to personalize the deck.
const memories = [
  { image: 'asset/memory1.jpg', title: 'That beautiful smile.', description: 'Some smiles make the whole day a little better. Yours does.' },
  { image: 'asset/memory2.jpg', title: 'Your little craziness.', description: 'Life would be a lot more boring without it.' },
  { image: 'asset/memory3.jpg', title: 'Your kind heart.', description: 'Never lose that beautiful kindness in you.' },
  { image: 'asset/memory4.jpg', title: 'Your endless talks.', description: 'Even the most random conversations become memories.' },
  { image: 'asset/memory5.jpg', title: 'The way you laugh.', description: 'A little happiness that deserves to last forever.' },
  { image: 'asset/memory6.jpg', title: 'Just being you.', description: "Never change who you are. You're special in your own way." }
];
const memoryDeck = document.getElementById('memoryDeck');
const memoryProgress = document.getElementById('memoryProgress');
const memoryCounter = document.getElementById('memoryCounter');
const memoryInstruction = document.getElementById('memoryInstruction');
const memoryFinish = document.getElementById('memoryFinish');
const memoryNext = document.getElementById('memoryNext');
let memoryIndex = 0, memoryBusy = false, memoryClicks = 0;
const memoryCards = [];
function initMemoryCards() {
  if (memoryCards.length) return;
  memories.forEach((memory, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'p4-card';
    const photo = document.createElement('span');
    photo.className = 'p4-photo';
    photo.textContent = ['☀','✿','♡','♫','☻','K'][i];
    const img = document.createElement('img');
    img.alt = `Memory ${i + 1}`;
    img.addEventListener('error', () => { img.hidden = true; });
    img.src = memory.image;
    photo.append(img);
    const title = document.createElement('span');
    title.className = 'p4-card-title'; title.textContent = memory.title;
    const description = document.createElement('span');
    description.className = 'p4-card-description'; description.textContent = memory.description;
    card.append(photo, title, description);
    card.addEventListener('click', () => advanceMemory(i));
    memoryDeck.append(card); memoryCards.push(card);
    const dot = document.createElement('span'); memoryProgress.append(dot);
  });
  updateMemoryStack();
}
function updateMemoryStack() {
  memoryCards.forEach((card, i) => {
    const depth = (i - memoryIndex + memories.length) % memories.length;
    const d = Math.min(depth, 5);
    card.style.zIndex = memories.length - depth;
    card.style.transform = `translateY(${d * 4}px) rotate(${depth === 0 ? -2 : (depth % 2 ? 1 : -1) * (4 + d * 2)}deg) scale(${1 - d * .018})`;
    card.disabled = depth !== 0;
    card.setAttribute('aria-hidden', String(depth !== 0));
  });
  [...memoryProgress.children].forEach((dot, i) => dot.classList.toggle('active', i === memoryIndex));
  memoryCounter.textContent = `${String(memoryIndex + 1).padStart(2, '0')} / ${String(memories.length).padStart(2, '0')}`;
  memoryInstruction.textContent = 'Tap the card to discover the next one ♡';
}
function advanceMemory(i) {
  if (memoryBusy || i !== memoryIndex) return;
  memoryBusy = true;
  const card = memoryCards[i], direction = i % 2 === 0 ? -1 : 1;
  card.disabled = true;
  card.style.transform = `translateX(${direction * 85}%) rotate(${direction * 22}deg)`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => {
    memoryIndex = (memoryIndex + 1) % memories.length;
    memoryClicks++;
    updateMemoryStack();
    if (memoryClicks >= memories.length - 1) memoryFinish.hidden = false;
    setTimeout(() => {
      memoryBusy = false;
      memoryCards[memoryIndex].focus({preventScroll:true});
    }, reduced ? 0 : 550);
  }, reduced ? 0 : 550);
}
memoryNext.dataset.next = 'album';

// Final letter: open once, then reveal the editable HTML message.
const openEnvelope = document.getElementById('openEnvelope');
const personalLetter = document.getElementById('personalLetter');
openEnvelope.addEventListener('click', () => {
  if (openEnvelope.disabled) return;
  openEnvelope.disabled = true;
  setVolume(.025);
  openEnvelope.classList.add('is-open');
  document.getElementById('letterHint').textContent = 'Opening your little letter...';
  setTimeout(() => {
    openEnvelope.setAttribute('aria-expanded', 'true');
    document.getElementById('letterScene').hidden = true;
    document.getElementById('letterHint').hidden = true;
    personalLetter.hidden = false;
    document.getElementById('letterEnding').hidden = false;
    document.getElementById('letterReplay').hidden = false;
    personalLetter.focus({preventScroll:true});
    personalLetter.scrollIntoView({block:"start"});
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500);
});

 document.getElementById('letterReplay').addEventListener('click', () => {
  personalLetter.hidden = true;
  document.getElementById('letterEnding').hidden = true;
  document.getElementById('letterReplay').hidden = true;
  document.getElementById('letterScene').hidden = false;
  const hint = document.getElementById('letterHint');
  hint.hidden = false;
  hint.textContent = 'Tap the envelope to open it ✧';
  openEnvelope.classList.remove('is-open');
  openEnvelope.disabled = false;
  setVolume(.08);
  openEnvelope.setAttribute('aria-expanded', 'false');
  openEnvelope.focus();
});

// Personalize the scrapbook and stars here.
const scrapbook = [
  ['memory4.jpg', 'The talks', 'When one story turns into five and we forget where we started.'],
  ['memory2.jpg', 'The silly bits', 'The jokes that make absolutely no sense to anyone else.'],
  ['memory5.jpg', 'The best part', 'That moment when we try to stop laughing and make it worse.']
];
const birthdayWishes = [
  'May you get good news on an ordinary Tuesday and smile about it all week.',
  'May you have the courage to try the thing you keep talking yourself out of.',
  'May there always be someone who laughs at the same ridiculous things you do.',
  'May you find time for the things you love, even when life gets busy.',
  'May your next birthday find you living a little piece of what you wished for today.'
];

const byId = id => document.getElementById(id);
scrapbook.forEach(([file, title, caption], i) => {
  const print = document.createElement('figure');
  print.innerHTML = '<div><span></span><img alt=""></div><figcaption><strong></strong><p></p></figcaption>';
  const image = print.querySelector('img');
  image.onerror = () => image.hidden = true;
  image.src = 'asset/' + file;
  print.querySelector('span').textContent = ['♫','☀','✿'][i];
  print.querySelector('strong').textContent = title;
  print.querySelector('p').textContent = caption;
  byId('prints').append(print);
});

birthdayWishes.forEach((wish, i) => {
  const star = document.createElement('button');
  star.setAttribute('aria-label', 'Birthday wish ' + (i+1));
  star.setAttribute('aria-pressed', 'false');
  star.addEventListener('click', () => {
    star.setAttribute('aria-pressed', 'true');
    byId('wishText').textContent = wish;
  });
  byId('stars').append(star);
  star.textContent = '✦';
  star.style.left = [9,29,49,70,91][i] + '%';
  star.style.top = [62,24,56,16,46][i] + '%';
});

document.querySelectorAll('[data-next]').forEach(button => {
  button.addEventListener('click', () => {
    const from = button.closest('section');
    const to = byId(button.dataset.next);
    from.inert = true;
    from.setAttribute('aria-hidden','true');
    from.classList.remove('show');
    to.inert = false;
    to.setAttribute('aria-hidden','false');
    to.classList.add('show');
    to.scrollTop = 0;
    to.focus({preventScroll:true});
    stopFireworks();
    const reading = to.id === 'pageFive' && !personalLetter.hidden;
    setVolume(reading ? .025 : .08);
    if (reading) personalLetter.scrollIntoView({block:'start'});
    if (to.id === 'finale') {
      to.prepend(fireworksCanvas);
      startFireworks();
    }
  });
});
byId('again').onclick = () => location.reload();

// A quiet, looping music-box melody. Start only on request.
let audio, volume, musicTimer, level = .08;
function setVolume(value) {
  level = value;
  if (volume) volume.gain.setTargetAtTime(value, audio.currentTime, .25);
}
function playPhrase() {
  const notes = [60,64,67,72,71,67,64,0,57,64,69,72,76,72,69,0,
                 53,60,65,69,72,69,65,64,55,62,67,71,72,67,60,0];
  notes.forEach((note,i) => {
    if (!note) return;
    const t = audio.currentTime + i * .43;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = 440 * 2 ** ((note-69)/12);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.7,t+.018);
    gain.gain.exponentialRampToValueAtTime(.001,t+1.8);
    tone.connect(gain).connect(volume);
    tone.start(t);
    tone.stop(t+1.85);
  });
  musicTimer = setTimeout(playPhrase, notes.length * 430);
}
const music = byId('music');
music.hidden = !window.AudioContext;
music.onclick = () => {
  if (audio) {
    clearTimeout(musicTimer);
    audio.close();
    audio = volume = null;
  } else {
    audio = new AudioContext();
    audio.resume();
    volume = audio.createGain();
    volume.gain.value = level;
    volume.connect(audio.destination);
    playPhrase();
  }
  music.textContent = audio ? '♫ Music on' : '♫ Music off';
  music.setAttribute('aria-pressed',String(!!audio));
};
