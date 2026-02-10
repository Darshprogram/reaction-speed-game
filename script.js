const startBtn = document.getElementById("startBtn");
const message = document.getElementById("message");
const result = document.getElementById("result");
const bestText = document.getElementById("best");
const modes = document.querySelectorAll(".mode");

let state = "idle";
let startTime = 0;
let timeoutId = null;
let currentMode = "easy";

const delays = {
  easy: [1500, 3000],
  medium: [1000, 2500],
  hard: [500, 2000],
};

let bestScores = {
  easy: null,
  medium: null,
  hard: null,
};

/* =========================
   🔊 AUDIO (CORRECT WAY)
========================= */

let audioCtx = null;
let sounds = {};

async function loadSound(name, file) {
  const res = await fetch(file);
  const buffer = await res.arrayBuffer();
  sounds[name] = await audioCtx.decodeAudioData(buffer);
}

function playSound(name) {
  if (!audioCtx || !sounds[name]) return;
  const source = audioCtx.createBufferSource();
  source.buffer = sounds[name];
  source.connect(audioCtx.destination);
  source.start(0);
}

async function unlockAudio() {
  if (audioCtx) return;

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  await loadSound("go", "sounds/go.mp3");
  await loadSound("fail", "sounds/fail.mp3");
  await loadSound("ready", "sounds/ready.mp3");

  // silent unlock
  const buffer = audioCtx.createBuffer(1, 1, 22050);
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.connect(audioCtx.destination);
  source.start(0);
}

/* ========================= */

modes.forEach(btn => {
  btn.onclick = async () => {
    await unlockAudio();
    modes.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    bestText.textContent = `Best (${currentMode}): ${bestScores[currentMode] ?? "--"} ms`;
  };
});

startBtn.onclick = async () => {
  await unlockAudio();

  if (state === "waiting") {
    playSound("fail");
    tooEarly();
    return;
  }

  if (state === "ready") {
    recordReaction();
    return;
  }

  startGame();
};

function startGame() {
  state = "waiting";
  result.textContent = "";
  message.textContent = "Wait for green...";
  startBtn.classList.remove("ready");

  const [min, max] = delays[currentMode];
  const delay = Math.random() * (max - min) + min;

  timeoutId = setTimeout(() => {
    state = "ready";
    startTime = performance.now();
    message.textContent = "CLICK!";
    startBtn.classList.add("ready");
    playSound("go");
  }, delay);
}

function tooEarly() {
  clearTimeout(timeoutId);
  state = "idle";
  message.textContent = "Too early!";
  result.textContent = "❌";
  startBtn.classList.remove("ready");
}

function recordReaction() {
  const reaction = Math.round(performance.now() - startTime);
  state = "idle";

  message.textContent = "Click START to play again";
  result.textContent = `Reaction: ${reaction} ms`;
  startBtn.classList.remove("ready");

  if (!bestScores[currentMode] || reaction < bestScores[currentMode]) {
    bestScores[currentMode] = reaction;
  }

  bestText.textContent = `Best (${currentMode}): ${bestScores[currentMode]} ms`;
}
