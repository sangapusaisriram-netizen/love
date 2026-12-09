// Personalize all surprise details here. Use DD/MM/YYYY for birthdayDate.
const CONFIG = {
  birthdayDate: "31/12/2006",
  letterLines: [
    "You make even the most ordinary days feel full of light. ♡",
    "I feel lucky for every laugh, every little adventure, and every quiet moment with you. ♡",
    "I hope this new year brings you the same kindness and joy you give to everyone around you. ♡",
    "No matter where life takes us, I will always be cheering for you. ♡",
    "You are deeply loved, today and every day. Happy birthday, Bangaram! ♡"
  ],
  photoFiles: [
    "./images/photo1.jpg",
    "./images/photo2.jpg",
    "./images/photo3.jpg",
    "./images/photo4.jpg",
    "./images/photo5.jpg",
    "./images/photo6.jpg",
    "./images/photo7.jpg",
    "./images/photo8.jpg",
    "./images/photo9.jpg",
    "./images/photo10.jpg"
  ],
  videoFile: "./videos/memory.mp4",
  captions: [
    "My favourite smile, captured in a moment. ♡",
    "A little moment I wish I could keep forever. ✨",
    "Every day is brighter with you in it. 🌸",
    "You and me: my happy place. 💕",
    "Here’s to all the little things I love about us. ♡",
    "A memory that always makes me smile. 🌷",
    "To so many more beautiful moments together. 💖",
    "My favourite person, in my favourite moments. ✨",
    "You make every little moment feel special. 💞",
    "More memories with you, always. ♡",
    "One of our sweetest memories. 🎞️"
  ]
};

const timers = new Set();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const media = [
  ...CONFIG.photoFiles.map((src, index) => ({
    type: "image",
    src,
    caption: CONFIG.captions[index] || ""
  })),
  { type: "video", src: CONFIG.videoFile, caption: CONFIG.captions[10] || "" }
];
const STEP_PAGES = {
  "home-gift": "home-page",
  "home-reveal": "home-page",
  letter: "letter-page",
  memories: "memories-page"
};
const historySession = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const music = document.getElementById("background-music");
const musicSourcePath = music.querySelector("source").getAttribute("src");
const musicButton = document.getElementById("music-toggle");
const musicHeart = document.getElementById("music-heart");
const musicStatus = document.getElementById("music-status");
const backButton = document.getElementById("back-button");
const videoPlayButton = document.getElementById("video-play-button");
const lockCard = document.querySelector(".lock-card");
const lockIcon = document.querySelector(".lock-icon");
const lockMessage = document.getElementById("lock-message");
const birthdayInput = document.getElementById("birthday-input");
const confettiCanvas = document.getElementById("confetti");
const confettiContext = confettiCanvas.getContext("2d");
const particles = [];
let currentPage = "lock-page";
let currentStep = "lock";
let hasUnlocked = false;
let musicStarted = false;
let musicWanted = false;
let musicNeedsGesture = false;
let firstInteractionHandled = false;
let musicPausedForVideo = false;
let slideTimer = 0;
let giftSequence = 0;
let currentSlide = 0;
let slideshowPaused = false;
let swipeStartX = null;
let canvasWidth = 0;
let canvasHeight = 0;
let pixelRatio = 1;

history.replaceState({ birthdaySession: historySession, birthdayStep: "lock" }, "", window.location.href);

function later(callback, delay) {
  const timer = window.setTimeout(() => {
    timers.delete(timer);
    callback();
  }, delay);
  timers.add(timer);
  return timer;
}

function cancelTimer(timer) {
  if (!timer) return;
  window.clearTimeout(timer);
  timers.delete(timer);
}

function showPage(id) {
  backButton.hidden = id === "lock-page";
  if (currentPage === id) return;
  const previous = document.getElementById(currentPage);
  const next = document.getElementById(id);
  currentPage = id;

  if (previous) {
    previous.classList.remove("page--active");
    previous.classList.add("page--leaving");
    later(() => {
      if (currentPage !== previous.id) {
        previous.hidden = true;
        previous.classList.remove("page--leaving");
      }
    }, 560);
  }

  next.hidden = false;
  next.classList.remove("page--leaving");
  requestAnimationFrame(() => next.classList.add("page--active"));
}

function resetHomeToGift() {
  giftSequence += 1;
  const giftScene = document.getElementById("gift-scene");
  const giftButton = document.getElementById("gift-button");
  document.getElementById("countdown-display").hidden = true;
  document.getElementById("birthday-reveal").hidden = true;
  giftScene.hidden = false;
  giftButton.disabled = false;
  giftButton.classList.remove("is-shaking", "is-open");
}

function applyStep(step) {
  const pageId = STEP_PAGES[step];
  if (!pageId) return;

  if (currentPage === "memories-page" && pageId !== "memories-page") leaveMemories();
  currentStep = step;

  if (step === "home-gift") resetHomeToGift();
  if (step === "home-reveal") {
    document.getElementById("gift-scene").hidden = true;
    document.getElementById("countdown-display").hidden = true;
    document.getElementById("birthday-reveal").hidden = false;
  }

  showPage(pageId);
  if (step === "memories") {
    document.getElementById("gallery").hidden = false;
    document.getElementById("final-message").hidden = true;
    slideshowPaused = false;
    currentSlide = 0;
    buildGalleryDots();
    showSlide(0);
  }
}

function navigateToStep(step) {
  if (!STEP_PAGES[step]) return;
  history.pushState({ birthdaySession: historySession, birthdayStep: step }, "", window.location.href);
  applyStep(step);
}

function goBack() {
  if (!hasUnlocked || currentStep === "home-gift") {
    resetHomeToGift();
    return;
  }
  history.back();
}

window.addEventListener("popstate", (event) => {
  if (!hasUnlocked) return;
  const state = event.state;
  const step = state && state.birthdaySession === historySession && state.birthdayStep;
  if (STEP_PAGES[step]) {
    applyStep(step);
    return;
  }
  history.pushState({ birthdaySession: historySession, birthdayStep: currentStep }, "", window.location.href);
});

function updateMusicButton() {
  const isPlaying = !music.paused;
  const buttonText = isPlaying ? "Pause Music" : musicNeedsGesture ? "Tap to play music 🎵" : "Play Music";
  musicHeart.textContent = isPlaying ? "Ⅱ" : "▶";
  musicStatus.textContent = buttonText;
  musicButton.setAttribute("aria-label", buttonText);
  musicButton.setAttribute("aria-pressed", String(isPlaying));
}

function startMusic() {
  musicWanted = true;
  if (!music.paused) return;
  musicStarted = true;
  musicNeedsGesture = false;
  music.loop = true;
  const playAttempt = music.play();
  updateMusicButton();
  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch((error) => {
      if (error.name === "AbortError" && (musicPausedForVideo || music.paused)) return;
      musicNeedsGesture = true;
      console.error(`Audio playback failed for ${musicSourcePath}`, error);
      musicButton.title = `Could not play ${musicSourcePath}. Check the file path and serve the site from a local web server.`;
      updateMusicButton();
    });
  }
}

function toggleMusic() {
  firstInteractionHandled = true;
  const video = document.getElementById("memory-video");
  if (currentSlide === media.length - 1 && video && !video.paused) {
    return;
  }
  if (music.paused) startMusic();
  else {
    musicWanted = false;
    music.pause();
  }
}

function parseConfiguredDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function unlockSurprise(event) {
  event.preventDefault();
  startMusic();
  const expectedDate = parseConfiguredDate(CONFIG.birthdayDate);
  if (!expectedDate) {
    lockMessage.textContent = "Please set birthdayDate in the CONFIG section of script.js (DD/MM/YYYY).";
    return;
  }
  if (birthdayInput.value !== expectedDate) {
    lockCard.classList.remove("is-shaking");
    void lockCard.offsetWidth;
    lockCard.classList.add("is-shaking");
    lockMessage.textContent = "Oops Bangaram, try again 💕";
    return;
  }

  lockMessage.textContent = "Opening your surprise, Bangaram…";
  lockIcon.classList.add("is-unlocking");
  later(() => {
    hasUnlocked = true;
    navigateToStep("home-gift");
    addConfetti(65);
  }, 650);
}

function addFloatingHearts() {
  const layer = document.getElementById("background-hearts");
  const count = reducedMotion ? 5 : 17;
  for (let index = 0; index < count; index += 1) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = Math.random() > .35 ? "♥" : "♡";
    heart.style.setProperty("--left", `${Math.random() * 100}%`);
    heart.style.setProperty("--size", `${14 + Math.random() * 20}px`);
    heart.style.setProperty("--duration", `${18 + Math.random() * 20}s`);
    heart.style.setProperty("--delay", `${-Math.random() * 30}s`);
    layer.appendChild(heart);
  }
}

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  confettiCanvas.width = Math.round(canvasWidth * pixelRatio);
  confettiCanvas.height = Math.round(canvasHeight * pixelRatio);
  confettiContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function addConfetti(amount = 90) {
  if (reducedMotion) return;
  const colors = ["#fff7fb", "#ff6da5", "#f7b9d1", "#ffe4a8", "#cf9de0"];
  for (let index = 0; index < amount; index += 1) {
    particles.push({
      x: canvasWidth * (.15 + Math.random() * .7),
      y: canvasHeight * (.2 + Math.random() * .35),
      vx: (Math.random() - .5) * 8,
      vy: -2 - Math.random() * 8,
      gravity: .12 + Math.random() * .08,
      size: 3 + Math.random() * 6,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - .5) * .2,
      life: 75 + Math.random() * 50,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

function animateConfetti() {
  confettiContext.clearRect(0, 0, canvasWidth, canvasHeight);
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += particle.gravity;
    particle.rotation += particle.spin;
    particle.life -= 1;
    confettiContext.save();
    confettiContext.globalAlpha = Math.min(1, particle.life / 24);
    confettiContext.translate(particle.x, particle.y);
    confettiContext.rotate(particle.rotation);
    confettiContext.fillStyle = particle.color;
    confettiContext.fillRect(-particle.size / 2, -particle.size, particle.size, particle.size * 2);
    confettiContext.restore();
    if (particle.life <= 0) particles.splice(index, 1);
  }
  requestAnimationFrame(animateConfetti);
}

function releaseBalloons() {
  const layer = document.getElementById("balloon-layer");
  layer.replaceChildren();
  const colors = ["#ff85b4", "#ffd0e1", "#e7b5ee", "#ffb56e", "#ffffff"];
  for (let index = 0; index < 9; index += 1) {
    const balloon = document.createElement("span");
    balloon.className = "balloon";
    balloon.style.setProperty("--balloon-left", `${4 + Math.random() * 92}%`);
    balloon.style.setProperty("--balloon-color", colors[index % colors.length]);
    balloon.style.setProperty("--balloon-delay", `${Math.random() * .8}s`);
    balloon.style.setProperty("--balloon-duration", `${5 + Math.random() * 3}s`);
    layer.appendChild(balloon);
  }
}

function startGiftCountdown() {
  startMusic();
  const sequence = ++giftSequence;
  const laterInSequence = (callback, delay) => later(() => {
    if (sequence === giftSequence) callback();
  }, delay);
  const giftButton = document.getElementById("gift-button");
  const giftScene = document.getElementById("gift-scene");
  const countdown = document.getElementById("countdown-display");
  const reveal = document.getElementById("birthday-reveal");
  giftButton.disabled = true;
  giftButton.classList.add("is-shaking");
  laterInSequence(() => giftButton.classList.add("is-open"), 420);
  laterInSequence(() => {
    giftScene.hidden = true;
    countdown.hidden = false;
    let number = 3;
    const tick = () => {
      countdown.textContent = String(number);
      countdown.classList.remove("count-pop");
      void countdown.offsetWidth;
      countdown.classList.add("count-pop");
      if (number > 1) {
        number -= 1;
        laterInSequence(tick, 850);
      } else {
        laterInSequence(() => {
          countdown.hidden = true;
          navigateToStep("home-reveal");
          addConfetti(140);
          releaseBalloons();
        }, 850);
      }
    };
    tick();
  }, 950);
}

function openLetter() {
  const envelopeButton = document.getElementById("envelope-button");
  const paper = document.getElementById("letter-paper");
  const linesContainer = document.getElementById("letter-lines");
  const memoriesButton = document.getElementById("memories-button");
  if (envelopeButton.disabled) return;
  envelopeButton.disabled = true;
  envelopeButton.classList.add("is-open");
  paper.hidden = false;
  linesContainer.replaceChildren();
  memoriesButton.hidden = true;

  CONFIG.letterLines.forEach((line, index) => {
    later(() => {
      const paragraph = document.createElement("p");
      paragraph.className = "letter-line";
      paragraph.textContent = line;
      paragraph.style.animationDelay = `${reducedMotion ? 0 : .08}s`;
      linesContainer.appendChild(paragraph);
      if (index === CONFIG.letterLines.length - 1) {
        later(() => { memoriesButton.hidden = false; }, reducedMotion ? 0 : 550);
      }
    }, 750 + index * (reducedMotion ? 80 : 720));
  });
  if (CONFIG.letterLines.length === 0) memoriesButton.hidden = false;
}

function pauseSlideshow() {
  slideshowPaused = true;
  cancelTimer(slideTimer);
  slideTimer = 0;
}

function updateDots() {
  document.querySelectorAll(".gallery-dot").forEach((dot, index) => {
    dot.setAttribute("aria-current", String(index === currentSlide));
  });
}

function showFinalMessage() {
  pauseSlideshow();
  const video = document.getElementById("memory-video");
  if (!video.paused) video.pause();
  resumeMusicAfterVideo();
  videoPlayButton.hidden = true;
  document.getElementById("gallery").hidden = true;
  document.getElementById("final-message").hidden = false;
  addConfetti(65);
}

function playMemoryVideo() {
  const video = document.getElementById("memory-video");
  const playAttempt = video.play();
  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch((error) => {
      if (error.name === "AbortError") {
        if (currentPage === "memories-page" && currentSlide === media.length - 1) {
          videoPlayButton.hidden = false;
        }
        return;
      }
      console.error(`Video playback failed for ${CONFIG.videoFile}`, error);
      videoPlayButton.hidden = false;
    });
  }
}

function showSlide(index, playVideoOnOpen = false) {
  if (index < 0 || index >= media.length) return;
  cancelTimer(slideTimer);
  slideTimer = 0;
  currentSlide = index;
  const item = media[index];
  const image = document.getElementById("memory-image");
  const video = document.getElementById("memory-video");
  const videoSource = document.getElementById("memory-video-source");
  const fallback = document.getElementById("media-fallback");
  const caption = document.getElementById("memory-caption");

  if (!video.paused) video.pause();
  video.hidden = true;
  videoPlayButton.hidden = true;
  image.hidden = true;
  fallback.hidden = true;
  caption.textContent = item.caption;
  updateDots();

  if (item.type === "video") {
    videoSource.src = item.src;
    video.load();
    video.hidden = false;
    videoPlayButton.hidden = false;
    if (playVideoOnOpen) playMemoryVideo();
    return;
  }

  image.onload = null;
  image.onerror = null;
  image.src = item.src;
  image.alt = item.caption || `A memory with Bangaram, photo ${index + 1}`;
  image.hidden = false;
  image.onerror = () => {
    if (currentSlide !== index) return;
    image.hidden = true;
    fallback.textContent = `Unable to load ${item.src}. Check the images folder.`;
    fallback.hidden = false;
  };
  if (!slideshowPaused) {
    slideTimer = later(() => showSlide((index + 1) % media.length), 4000);
  }
}

function buildGalleryDots() {
  const dots = document.getElementById("gallery-dots");
  dots.replaceChildren();
  media.forEach((item, index) => {
    const dot = document.createElement("button");
    dot.className = "gallery-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Show ${item.type === "video" ? "video" : `photo ${index + 1}`}`);
    dot.setAttribute("aria-current", "false");
    dot.addEventListener("click", () => {
      pauseSlideshow();
      showSlide(index, true);
    });
    dots.appendChild(dot);
  });
}

function startGallery() {
  navigateToStep("memories");
}

function finishVideo() {
  if (currentSlide === media.length - 1) {
    resumeMusicAfterVideo();
    showFinalMessage();
  }
}

function videoPlayed() {
  if (!musicWanted) return;
  musicPausedForVideo = true;
  music.pause();
}

function videoPlaybackStarted() {
  videoPlayButton.hidden = true;
}

function resumeMusicAfterVideo() {
  if (!musicPausedForVideo) return;
  musicPausedForVideo = false;
  if (musicWanted) startMusic();
}

function videoPaused() {
  if (currentSlide === media.length - 1 && !document.getElementById("memory-video").ended) {
    videoPlayButton.hidden = false;
  }
  resumeMusicAfterVideo();
}

function leaveMemories() {
  pauseSlideshow();
  const video = document.getElementById("memory-video");
  if (!video.paused) video.pause();
  resumeMusicAfterVideo();
}

function goPrevious() {
  pauseSlideshow();
  showSlide((currentSlide - 1 + media.length) % media.length, true);
}

function goNext() {
  pauseSlideshow();
  if (currentSlide === media.length - 1) {
    showFinalMessage();
    return;
  }
  showSlide(currentSlide + 1, true);
}

document.addEventListener("pointerdown", (event) => {
  if (firstInteractionHandled) return;
  firstInteractionHandled = true;
  if (!event.target.closest("#music-toggle")) startMusic();
});

document.getElementById("birthday-form").addEventListener("submit", unlockSurprise);
document.getElementById("gift-button").addEventListener("click", startGiftCountdown);
document.getElementById("letter-button").addEventListener("click", () => navigateToStep("letter"));
document.getElementById("envelope-button").addEventListener("click", openLetter);
document.getElementById("memories-button").addEventListener("click", startGallery);
backButton.addEventListener("click", goBack);
videoPlayButton.addEventListener("click", playMemoryVideo);
musicButton.addEventListener("click", toggleMusic);
document.getElementById("previous-button").addEventListener("click", goPrevious);
document.getElementById("next-button").addEventListener("click", goNext);

const video = document.getElementById("memory-video");
video.addEventListener("play", videoPlayed);
video.addEventListener("playing", videoPlaybackStarted);
video.addEventListener("pause", videoPaused);
video.addEventListener("ended", finishVideo);
video.addEventListener("error", () => {
  if (currentSlide !== media.length - 1) return;
  console.error(`Video failed to load: ${CONFIG.videoFile}`, video.error);
  document.getElementById("media-fallback").textContent = `Unable to load ${CONFIG.videoFile}. Check the file path and open this site through a local web server.`;
  document.getElementById("media-fallback").hidden = false;
  videoPlayButton.hidden = false;
});

const photoFrame = document.getElementById("photo-frame");
photoFrame.addEventListener("pointerdown", (event) => {
  pauseSlideshow();
  if (event.target.closest("video")) return;
  swipeStartX = event.clientX;
});
photoFrame.addEventListener("pointerup", (event) => {
  if (swipeStartX === null) return;
  const distance = event.clientX - swipeStartX;
  swipeStartX = null;
  if (Math.abs(distance) < 45) return;
  if (distance < 0) goNext();
  else goPrevious();
});
photoFrame.addEventListener("pointercancel", () => { swipeStartX = null; });

music.addEventListener("play", updateMusicButton);
music.addEventListener("pause", updateMusicButton);
music.addEventListener("error", () => {
  musicNeedsGesture = true;
  console.error(`Audio failed to load: ${musicSourcePath}`, music.error);
  musicButton.title = `Could not load ${musicSourcePath}. Check the file path.`;
  updateMusicButton();
});
window.addEventListener("resize", resizeCanvas);

addFloatingHearts();
resizeCanvas();
animateConfetti();
updateMusicButton();
