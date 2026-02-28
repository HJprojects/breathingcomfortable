const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const videoA = $("#bgVideoA");
const videoB = $("#bgVideoB");

let currentVideo = videoA;
let nextVideo = videoB;

const messageEl = $("#message");
const momentBtn = $("#momentBtn");
const newMsgBtn = $("#newMsgBtn");
const calmToggle = $("#calmToggle");
const statusEl = $("#status");

const breathCore = $("#breathCore");
const breathText = $("#breathText");

/* ✅ 3 background modes (direct mp4 files) */
const VIDEO_MODES = {
  field1: "https://videos.pexels.com/video-files/20241376/20241376-uhd_3840_2160_60fps.mp4",
  field2: "https://videos.pexels.com/video-files/4828773/4828773-hd_1920_1080_25fps.mp4",
  rain:   "https://videos.pexels.com/video-files/5197762/5197762-uhd_3840_2160_25fps.mp4"
};

const MESSAGES = [
  "You don’t have to fix everything right now.",
  "It’s okay to pause. You’re still moving forward.",
  "You are allowed to rest without guilt.",
  "Breathe. The moment will pass, and you will remain.",
  "Nothing is chasing you. Take your time.",
  "You’ve survived 100% of your hardest days.",
  "Be gentle with yourself today.",
  "You are doing better than you think.",
  "It’s okay to feel this. Let it be here, softly.",
  "Small steps still count. Even tiny ones."
];

let calm = false;

/* ---------- Smooth crossfade background switching ---------- */
async function setVideo(modeKey){
  const url = VIDEO_MODES[modeKey];
  if(!url) return;

  // button active state
  $$(".chip").forEach(btn => {
    const isActive = btn.dataset.mode === modeKey;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  // prepare next video
  nextVideo.pause();
  nextVideo.innerHTML = "";

  const src = document.createElement("source");
  src.src = url;
  src.type = "video/mp4";
  nextVideo.appendChild(src);

  nextVideo.load();

  try{
    await nextVideo.play();
  } catch (e){
    statusEl.textContent = "";
  }

  // crossfade
  nextVideo.classList.add("active");
  currentVideo.classList.remove("active");

  // swap refs
  const temp = currentVideo;
  currentVideo = nextVideo;
  nextVideo = temp;
}

$$(".chip").forEach(btn => {
  btn.addEventListener("click", () => setVideo(btn.dataset.mode));
});

/* ---------- Messages ---------- */
function pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }

function newMessage(){
  const msg = pick(MESSAGES);
  messageEl.animate(
    [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }],
    { duration: 1500, easing: "ease-out" }
  );
  messageEl.textContent = msg;
}

momentBtn.addEventListener("click", newMessage);
newMsgBtn.addEventListener("click", newMessage);

/* ---------- Calm mode ---------- */
calmToggle.addEventListener("click", () => {
  calm = !calm;
  document.body.classList.toggle("calm", calm);
  calmToggle.textContent = calm ? "🌙 Calm: On" : "🌙 Calm: Off";
  statusEl.textContent = calm ? "Calm mode: On" : "Calm mode: Off";
});

/* ---------- Breathing (4-4-6) ---------- */
let phase = 0; // 0 inhale, 1 hold, 2 exhale
let t = 0;

function setBreathLabel(){
  breathText.textContent = phase === 0 ? "Inhale…" : (phase === 1 ? "Hold…" : "Exhale…");
}
setBreathLabel();

function breatheLoop(){
  const inhale = 4, hold = 4, exhale = 6;
  const dt = 0.04;
  t += dt;

  if(phase === 0){
    const p = Math.min(t / inhale, 1);
    breathCore.style.transform = `scale(${0.92 + p * 0.22})`;
    if(p >= 1){ phase = 1; t = 0; setBreathLabel(); }
  } else if(phase === 1){
    breathCore.style.transform = `scale(1.14)`;
    if(t >= hold){ phase = 2; t = 0; setBreathLabel(); }
  } else {
    const p = Math.min(t / exhale, 1);
    breathCore.style.transform = `scale(${1.14 - p * 0.22})`;
    if(p >= 1){ phase = 0; t = 0; setBreathLabel(); }
  }

  requestAnimationFrame(breatheLoop);
}
requestAnimationFrame(breatheLoop);

//music
const bgm = document.getElementById("bgm");
const btn = document.getElementById("musicToggle");

let isPlaying = false;
let fadeInterval = null;
const maxVolume = 0.35;

function fadeIn(audio, duration = 2000) {
  clearInterval(fadeInterval);
  audio.volume = 0;
  audio.play();

  const step = 0.02;
  const intervalTime = duration / (1 / step);

  fadeInterval = setInterval(() => {
    if (audio.volume < maxVolume) {
      audio.volume = Math.min(audio.volume + step, maxVolume);
    } else {
      clearInterval(fadeInterval);
    }
  }, intervalTime);
}

function fadeOut(audio, duration = 2000) {
  clearInterval(fadeInterval);

  const step = 0.02;
  const intervalTime = duration / (1 / step);

  fadeInterval = setInterval(() => {
    if (audio.volume > 0) {
      audio.volume = Math.max(audio.volume - step, 0);
    } else {
      clearInterval(fadeInterval);
      audio.pause();
      audio.currentTime = 0;
    }
  }, intervalTime);
}

btn.addEventListener("click", () => {
  if (!isPlaying) {
    fadeIn(bgm);
    btn.textContent = "Music";
    isPlaying = true;

    btn.classList.add("is-on");   // ✅ 추가
  } else {
    fadeOut(bgm);
    btn.textContent = "Music";
    isPlaying = false;

    btn.classList.remove("is-on"); // ✅ 추가
  }
});
/* init */
setVideo("field1");

