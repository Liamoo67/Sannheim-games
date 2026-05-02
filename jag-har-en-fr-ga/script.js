const screens = {
  start: document.getElementById("start-screen"),
  menu: document.getElementById("menu-screen"),
  clicker: document.getElementById("clicker-screen"),
  spend: document.getElementById("spend-screen"),
  taste: document.getElementById("taste-screen"),
  flag: document.getElementById("flag-screen"),
  buttonChaos: document.getElementById("button-chaos-screen"),
  timing: document.getElementById("timing-screen"),
  stack: document.getElementById("stack-screen"),
  impostor: document.getElementById("impostor-screen"),
  kit: document.getElementById("kit-screen")
};

let currentScreenName = "start";

function showScreen(name) {
  if (!screens[name]) return;
  const previousScreen = currentScreenName;
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
  currentScreenName = name;
  document.getElementById("global-home-button").hidden = name === "start";
  if (name === "start" && devPanel) devPanel.hidden = true;
  handleScreenActivity(name);
  if (previousScreen !== name) playSound(["clicker", "spend", "taste", "flag", "buttonChaos", "timing", "stack", "impostor", "kit"].includes(name) ? "gameStart" : "open");
}

function handleScreenActivity(name) {
  if (name === "timing") startTimingLoop();
  if (name === "stack") startStackLoop();
  if (name === "kit") startKitRotationLoop();
}

function onClick(id, action) {
  const element = document.getElementById(id);
  if (element) element.addEventListener("click", action);
}

const soundToggle = document.getElementById("sound-toggle");
const soundSettings = {
  enabled: localStorage.getItem("sannheim-sound-enabled") !== "false",
  unlocked: false,
  context: null,
  volume: 0.045,
  lastHover: 0
};

function getAudioContext() {
  if (!soundSettings.context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    soundSettings.context = new AudioContextClass();
  }
  return soundSettings.context;
}

function unlockAudio() {
  soundSettings.unlocked = true;
  const context = getAudioContext();
  if (context?.state === "suspended") context.resume();
}

function playBeep(frequency, duration = 0.06, delay = 0, type = "sine", gain = 1) {
  const context = getAudioContext();
  if (!context || !soundSettings.enabled || !soundSettings.unlocked) return;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  const start = context.currentTime + delay;
  const end = start + duration;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * 0.82), end);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(soundSettings.volume * gain, start + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.01);
}

function playSound(type = "click") {
  if (!soundSettings.enabled || !soundSettings.unlocked) return;
  const sequences = {
    click: [[520, 0.045, 0, "triangle", 0.7]],
    hover: [[760, 0.025, 0, "sine", 0.28]],
    cash: [[420, 0.045, 0, "triangle", 0.55], [720, 0.055, 0.045, "sine", 0.42]],
    success: [[540, 0.055, 0, "sine", 0.55], [760, 0.07, 0.06, "sine", 0.5], [980, 0.08, 0.13, "sine", 0.4]],
    error: [[180, 0.09, 0, "sawtooth", 0.42], [118, 0.12, 0.07, "square", 0.25]],
    open: [[420, 0.04, 0, "sine", 0.34], [650, 0.06, 0.035, "sine", 0.28]],
    close: [[580, 0.04, 0, "sine", 0.28], [300, 0.055, 0.035, "triangle", 0.26]],
    gameStart: [[380, 0.05, 0, "triangle", 0.4], [560, 0.06, 0.055, "triangle", 0.38], [780, 0.08, 0.12, "sine", 0.34]],
    gameOver: [[220, 0.11, 0, "sawtooth", 0.45], [140, 0.16, 0.1, "triangle", 0.34]],
    win: [[620, 0.07, 0, "sine", 0.5], [820, 0.08, 0.07, "sine", 0.45], [1120, 0.11, 0.15, "triangle", 0.38]],
    reveal: [[260, 0.08, 0, "triangle", 0.4], [920, 0.1, 0.09, "sine", 0.34]],
    glitch: [[120, 0.05, 0, "square", 0.32], [340, 0.045, 0.04, "sawtooth", 0.25], [90, 0.07, 0.08, "square", 0.22]]
  };
  (sequences[type] || sequences.click).forEach(([frequency, duration, delay, wave, gain]) => {
    playBeep(frequency, duration, delay, wave, gain);
  });
}

function updateSoundToggle() {
  if (!soundToggle) return;
  soundToggle.textContent = soundSettings.enabled ? "Sound On" : "Sound Off";
  soundToggle.setAttribute("aria-pressed", String(soundSettings.enabled));
  soundToggle.classList.toggle("muted", !soundSettings.enabled);
}

document.addEventListener("pointerdown", unlockAudio, { once: true });

document.addEventListener("click", (event) => {
  const clickable = event.target.closest("button, .game-card, .dev-game-card, .role-card, .impostor-category-card, .impostor-vote-card");
  if (clickable && !clickable.disabled) playSound("click");
});

document.addEventListener("pointerover", (event) => {
  const hoverTarget = event.target.closest(".play-button, .game-card, .dev-game-card, .impostor-primary, .impostor-secondary, .spend-button, .upgrade-card button, .sound-toggle");
  const now = performance.now();
  if (hoverTarget && now - soundSettings.lastHover > 90) {
    soundSettings.lastHover = now;
    playSound("hover");
  }
});

onClick("sound-toggle", () => {
  unlockAudio();
  soundSettings.enabled = !soundSettings.enabled;
  localStorage.setItem("sannheim-sound-enabled", soundSettings.enabled ? "true" : "false");
  updateSoundToggle();
  if (soundSettings.enabled) playSound("success");
});

updateSoundToggle();

onClick("play-button", () => showScreen("menu"));
onClick("home-button", () => showScreen("start"));
onClick("global-home-button", () => showScreen("start"));
onClick("open-clicker", () => showScreen("clicker"));
onClick("open-spend", () => showScreen("spend"));
onClick("open-kit", () => showScreen("kit"));
onClick("back-button", () => showScreen("menu"));
onClick("spend-back-button", () => showScreen("menu"));
onClick("taste-back-button", () => showScreen("menu"));
onClick("flag-back-button", () => showScreen("menu"));
onClick("button-chaos-back-button", () => showScreen("menu"));
onClick("timing-back-button", () => showScreen("menu"));
onClick("stack-back-button", () => showScreen("menu"));
onClick("stack-games-button", () => showScreen("menu"));
onClick("impostor-back-button", () => showScreen("menu"));
onClick("kit-back-button", () => showScreen("menu"));

const toastZone = document.getElementById("toast-zone");
const megaBanner = document.getElementById("mega-banner");
const devPanel = document.getElementById("dev-panel");
const devGamesGrid = document.getElementById("dev-games-grid");
const gameList = document.getElementById("game-list");
const adminLoginModal = document.getElementById("admin-login-modal");
const adminCodeInput = document.getElementById("admin-code-input");
const adminError = document.getElementById("admin-error");
const adminStatus = document.getElementById("admin-status");

let adminMode = localStorage.getItem("sannheim-admin-mode") === "active";

const gameCatalog = [
  {
    id: "clicker",
    title: "Pengabanken",
    status: "released",
    description: "Klicka på sedeln, bygg banken, levla och gör rebirth.",
    image: "assets/images/thumb-pengabanken.svg",
    icon: "🏦",
    progress: 100,
    badge: "Released",
    updated: "Live now",
    colors: ["#52d273", "#ffc857"],
    alt: "Pengabanken med sedlar, valv och guld",
    screen: "clicker"
  },
  {
    id: "spend",
    title: "Spendera Elon Musks Pengar",
    status: "released",
    description: "Köp Big Macs, raketer, öar och en Marskoloni.",
    image: "assets/images/thumb-elon-spend.svg",
    icon: "🚀",
    progress: 100,
    badge: "Released",
    updated: "Live now",
    colors: ["#58c7d8", "#ff6f91"],
    alt: "Lyx, pengar och raketer i miljardärsstil",
    screen: "spend"
  },
  {
    id: "football-shirt-creator",
    title: "Football Shirt Creator",
    status: "development",
    description: "Create realistic football shirts with colors, patterns, sponsors and 3D preview.",
    image: "assets/images/thumb-kit-creator.svg",
    alt: "Fotbollströjor, stadionljus och designverktyg",
    icon: "👕",
    progress: 72,
    badge: "Coming Soon",
    updated: "Latest update: 3D jersey preview pipeline",
    colors: ["#58c7d8", "#ffc857"],
    screen: "kit"
  },
  {
    id: "expensive-taste",
    title: "How Expensive Is Your Taste?",
    status: "development",
    description: "Choose your favorites and discover how expensive your taste really is.",
    image: "assets/images/thumb-expensive-taste.svg",
    alt: "Lyxig quiz-upplevelse med mode, bilar och resor",
    icon: "💎",
    progress: 84,
    badge: "Coming Soon",
    updated: "Latest update: playable quiz prototype",
    colors: ["#ff6f91", "#ffc857"],
    screen: "taste"
  },
  {
    id: "mystery-project",
    title: "New Mystery Project",
    status: "development",
    description: "A secret Sannheim game with surprises, upgrades and a bigger world to explore.",
    icon: "✦",
    progress: 14,
    badge: "Coming Soon",
    updated: "Latest update: first prototype notes",
    colors: ["#7b2cff", "#58c7d8"]
  },
  {
    id: "make-your-own-flag",
    title: "Make Your Own Flag",
    status: "development",
    description: "Design your own country flag in seconds with colors, layouts, symbols and a generated nation.",
    image: "assets/images/thumb-flag-maker.svg",
    alt: "Färgglad flaggskapare med moderna designverktyg",
    icon: "🚩",
    progress: 76,
    badge: "Coming Soon",
    updated: "Latest update: playable flag creator",
    colors: ["#58c7d8", "#52d273"],
    screen: "flag"
  },
  {
    id: "dont-click-the-button",
    title: "Don't Click The Button",
    status: "development",
    description: "A forbidden button gets more chaotic, glitchy and weird every time you click it.",
    image: "assets/images/thumb-dont-click.svg",
    alt: "Röd rund knapp med texten do not click",
    icon: "🔴",
    progress: 68,
    badge: "Coming Soon",
    updated: "Latest update: chaos prototype",
    colors: ["#ff6f91", "#ffc857"],
    screen: "buttonChaos"
  },
  {
    id: "perfect-timing",
    title: "Perfect Timing",
    status: "development",
    description: "Click at the exact center while the marker speeds up and the perfect zone shrinks.",
    image: "assets/images/thumb-perfect-timing.svg",
    alt: "Timingbar med markerad perfekt zon",
    icon: "🎯",
    progress: 61,
    badge: "Coming Soon",
    updated: "Latest update: playable timing prototype",
    colors: ["#58c7d8", "#52d273"],
    screen: "timing"
  },
  {
    id: "stack-it",
    title: "Stack It",
    status: "development",
    description: "Drop moving blocks, chase perfect hits and build the tallest clean stack.",
    image: "assets/images/thumb-stack-it.svg",
    alt: "Staplade färgglada block med glow",
    icon: "🧱",
    progress: 64,
    badge: "Coming Soon",
    updated: "Latest update: playable stack prototype",
    colors: ["#ffc857", "#58c7d8"],
    screen: "stack"
  },
  {
    id: "impostor-word-game",
    title: "Impostor Word Game",
    status: "development",
    description: "Ett svenskt partyspel där alla får ett ord utom impostorn.",
    image: "assets/images/thumb-impostor-word.svg",
    alt: "Mystiskt partyspel med hemligt ord och impostor",
    icon: "🕵️",
    progress: 80,
    badge: "Coming Soon",
    updated: "Latest update: pass-and-play prototype",
    colors: ["#8b5cf6", "#58c7d8"],
    category: "Party",
    playableForAdmin: true,
    screen: "impostor"
  }
];

function loadGameStatuses() {
  try {
    return {
      ...Object.fromEntries(gameCatalog.map((game) => [game.id, game.status || "development"])),
      ...JSON.parse(localStorage.getItem("sannheim-game-statuses") || "{}")
    };
  } catch {
    return Object.fromEntries(gameCatalog.map((game) => [game.id, game.status || "development"]));
  }
}

let gameStatuses = loadGameStatuses();
let playableGames = [];
let devGames = [];

function syncGameBuckets() {
  playableGames = gameCatalog.filter((game) => gameStatuses[game.id] === "released" && game.screen);
  devGames = gameCatalog.filter((game) => gameStatuses[game.id] !== "released" || !game.screen);
}

syncGameBuckets();

let playableOrder = loadOrder("sannheim-playable-order", playableGames);
let devOrder = loadOrder("sannheim-dev-order", devGames);

function loadOrder(key, list) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    const ids = list.map((item) => item.id);
    if (!Array.isArray(saved)) return ids;
    return [...saved.filter((id) => ids.includes(id)), ...ids.filter((id) => !saved.includes(id))];
  } catch {
    return list.map((item) => item.id);
  }
}

function orderedItems(list, order) {
  const ordered = order.map((id) => list.find((item) => item.id === id)).filter(Boolean);
  return [...ordered, ...list.filter((item) => !ordered.some((orderedItem) => orderedItem.id === item.id))];
}

function moveOrderedItem(order, id, direction) {
  const index = order.indexOf(id);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= order.length) return order;
  const copy = [...order];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}

function adminControlsHtml(kind, id, index, total) {
  if (!adminMode) return "";
  return `
    <div class="admin-card-controls">
      <button class="admin-move-button" data-admin-move="${kind}" data-id="${id}" data-dir="-1" ${index === 0 ? "disabled" : ""}>Flytta upp</button>
      <button class="admin-move-button" data-admin-move="${kind}" data-id="${id}" data-dir="1" ${index === total - 1 ? "disabled" : ""}>Flytta ner</button>
    </div>
  `;
}

function gameStatusLabel(game) {
  return gameStatuses[game.id] === "released" ? "Released" : "In Development";
}

function renderPlayableGames() {
  const games = orderedItems(playableGames, playableOrder);
  gameList.innerHTML = games.map((game, index) => `
    <article class="game-card playable-game-card" data-screen="${game.screen}" data-id="${game.id}">
      ${game.image ? `<img src="${game.image}" alt="${game.alt || game.title}">` : `<div class="game-card-icon" aria-hidden="true">${game.icon || "🎮"}</div>`}
      <span>
        <strong>${game.title}</strong>
        <small>${game.description}</small>
        <em>Spela</em>
      </span>
      ${adminMode ? `<div class="admin-card-controls"><button class="admin-release-button unreleased" data-unrelease="${game.id}">Unrelease</button></div>` : ""}
      ${adminControlsHtml("playable", game.id, index, games.length)}
    </article>
  `).join("");
}

function renderDevGames() {
  const games = orderedItems(devGames, devOrder);
  devGamesGrid.innerHTML = games.map((game, index) => `
    <article class="dev-game-card ${adminMode && game.screen ? "admin-unlocked" : ""}" style="--dev-a:${game.colors[0]}; --dev-b:${game.colors[1]};">
      <div class="dev-game-visual" title="${game.badge}">
        ${game.image ? `<img src="${game.image}" alt="${game.alt || game.title}">` : `<span>${game.icon}</span>`}
      </div>
      <div class="dev-game-meta">
        <h3>${game.title}</h3>
        <span class="dev-status">${gameStatusLabel(game)}</span>
      </div>
      <span class="dev-badge">${game.badge}</span>
      <p>${game.description}</p>
      <div class="dev-progress-row" aria-label="${game.progress}% klart">
        <div class="dev-progress-track"><div class="dev-progress-fill" style="--progress:${game.progress}%"></div></div>
        <strong>${game.progress}%</strong>
      </div>
      <small class="dev-update">${game.updated}</small>
      <div class="dev-card-actions">
        ${adminMode && game.screen ? `<button class="dev-test-button" data-test-screen="${game.screen}">Testa spel</button>` : `<button class="locked-button" disabled>Locked</button>`}
        ${adminMode && game.screen ? `<button class="admin-release-button" data-release="${game.id}">Release</button>` : ""}
      </div>
      ${adminControlsHtml("dev", game.id, index, games.length)}
    </article>
  `).join("");
}

function openDevPanel() {
  renderDevGames();
  devPanel.hidden = false;
  playSound("open");
}

function closeDevPanel() {
  devPanel.hidden = true;
  playSound("close");
}

function renderAdminUi() {
  adminStatus.hidden = !adminMode;
  renderPlayableGames();
  if (!devPanel.hidden) renderDevGames();
}

function openAdminLogin() {
  adminError.hidden = true;
  adminCodeInput.value = "";
  adminLoginModal.hidden = false;
  playSound("open");
  setTimeout(() => adminCodeInput.focus(), 0);
}

function closeAdminLogin() {
  adminLoginModal.hidden = true;
  playSound("close");
}

function loginAdmin() {
  // Detta är bara frontend-admin och inte riktig säkerhet.
  if (adminCodeInput.value === "2008") {
    adminMode = true;
    localStorage.setItem("sannheim-admin-mode", "active");
    closeAdminLogin();
    renderAdminUi();
    showToast("Admin Mode Active");
    playSound("success");
    return;
  }
  adminError.hidden = false;
  playSound("error");
}

function logoutAdmin() {
  adminMode = false;
  localStorage.removeItem("sannheim-admin-mode");
  renderAdminUi();
  showToast("Admin utloggad.");
  playSound("close");
}

function setReleaseStatus(id, status) {
  const game = gameCatalog.find((item) => item.id === id);
  if (!game) return;
  gameStatuses[id] = status;
  localStorage.setItem("sannheim-game-statuses", JSON.stringify(gameStatuses));
  if (status === "released" && !playableOrder.includes(id)) playableOrder.push(id);
  if (status === "development" && !devOrder.includes(id)) devOrder.push(id);
  localStorage.setItem("sannheim-playable-order", JSON.stringify(playableOrder));
  localStorage.setItem("sannheim-dev-order", JSON.stringify(devOrder));
  syncGameBuckets();
  renderAdminUi();
}

function releaseGame(id) {
  const game = gameCatalog.find((item) => item.id === id);
  if (!game || !confirm("Är du säker på att du vill släppa detta spel?")) return;
  setReleaseStatus(id, "released");
  closeDevPanel();
  showScreen("menu");
  showToast(`${game.title} är släppt.`);
  playSound("success");
}

function unreleaseGame(id) {
  const game = gameCatalog.find((item) => item.id === id);
  if (!game) return;
  setReleaseStatus(id, "development");
  showToast(`${game.title} flyttades till Upcoming Games.`);
  playSound("close");
}

onClick("dev-menu-button", openDevPanel);
onClick("dev-panel-close", closeDevPanel);
onClick("dev-panel-home", () => showScreen("start"));
onClick("admin-button", openAdminLogin);
onClick("admin-cancel-button", closeAdminLogin);
onClick("admin-login-button", loginAdmin);
onClick("admin-logout-button", logoutAdmin);
onClick("taste-start-button", () => startTasteQuiz(false));
onClick("taste-random-start", () => startTasteQuiz(true));
onClick("taste-again-button", resetTasteGame);
onClick("taste-random-button", () => startTasteQuiz(true));
onClick("taste-share-button", () => {
  const text = `My result: ${tasteEls.resultTitle.textContent} (${tasteEls.resultScore.textContent})`;
  navigator.clipboard?.writeText(text);
  showToast("Resultat kopierat.");
});
devPanel.addEventListener("click", (event) => {
  if (event.target === devPanel) closeDevPanel();
});
adminLoginModal.addEventListener("click", (event) => {
  if (event.target === adminLoginModal) closeAdminLogin();
});
adminCodeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") loginAdmin();
});
gameList.addEventListener("click", (event) => {
  const unreleaseButton = event.target.closest("[data-unrelease]");
  if (unreleaseButton && adminMode) {
    event.stopPropagation();
    unreleaseGame(unreleaseButton.dataset.unrelease);
    return;
  }
  const moveButton = event.target.closest("[data-admin-move='playable']");
  if (moveButton) {
    playableOrder = moveOrderedItem(playableOrder, moveButton.dataset.id, Number(moveButton.dataset.dir));
    localStorage.setItem("sannheim-playable-order", JSON.stringify(playableOrder));
    renderPlayableGames();
    return;
  }
  const card = event.target.closest("[data-screen]");
  if (card) showScreen(card.dataset.screen);
});
devGamesGrid.addEventListener("click", (event) => {
  const releaseButton = event.target.closest("[data-release]");
  if (releaseButton && adminMode) {
    releaseGame(releaseButton.dataset.release);
    return;
  }
  const moveButton = event.target.closest("[data-admin-move='dev']");
  if (moveButton) {
    devOrder = moveOrderedItem(devOrder, moveButton.dataset.id, Number(moveButton.dataset.dir));
    localStorage.setItem("sannheim-dev-order", JSON.stringify(devOrder));
    renderDevGames();
    return;
  }
  const testButton = event.target.closest("[data-test-screen]");
  if (testButton && adminMode) {
    closeDevPanel();
    showScreen(testButton.dataset.testScreen);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !adminLoginModal.hidden) closeAdminLogin();
  if (event.key === "Escape" && !devPanel.hidden) closeDevPanel();
});

function formatNumber(value) {
  return Math.floor(value).toLocaleString("sv-SE");
}

function formatKronor(value) {
  return `${formatNumber(value)} kr`;
}

function formatDollars(value) {
  return `$${Math.floor(value).toLocaleString("en-US")}`;
}

function showToast(text) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  toastZone.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function showMegaBanner(title, detail) {
  megaBanner.innerHTML = `<strong>${title}</strong><span>${detail}</span>`;
  megaBanner.hidden = false;
  megaBanner.classList.remove("show");
  playSound("win");
  requestAnimationFrame(() => megaBanner.classList.add("show"));
  setTimeout(() => {
    megaBanner.classList.remove("show");
    setTimeout(() => {
      megaBanner.hidden = true;
    }, 350);
  }, 2500);
}

const tasteCategories = [
  { id: "car", label: "Bil", scoreLabel: "Car Taste Score", question: "Choose your favorite car", options: [["Volvo", 8, "🚙"], ["BMW", 36, "🚘"], ["Mercedes", 42, "🚗"], ["Porsche", 68, "🏎️"], ["Ferrari", 82, "🏁"], ["Lamborghini", 88, "🔥"], ["Tesla", 52, "⚡"], ["Bugatti", 100, "💎"]] },
  { id: "club", label: "Fotbollsklubb", scoreLabel: "Overall Flex Score", question: "Choose your club", options: [["Barcelona", 70, "🔵"], ["Real Madrid", 76, "⚪"], ["Tottenham", 45, "🐓"], ["PSG", 82, "🗼"], ["AC Milan", 58, "🔴"], ["Bayern Munich", 62, "🏆"], ["Manchester City", 73, "🌙"]] },
  { id: "fashion", label: "Kläder", scoreLabel: "Fashion Score", question: "Choose your fit", options: [["H&M", 8, "🛍️"], ["Zara", 22, "👕"], ["Nike", 34, "👟"], ["Adidas", 32, "✨"], ["Ralph Lauren", 48, "🐎"], ["Gucci", 78, "💚"], ["Louis Vuitton", 88, "👜"], ["Balenciaga", 84, "🖤"]] },
  { id: "tech", label: "Mobil", scoreLabel: "Tech Score", question: "Choose your phone", options: [["Samsung", 42, "📱"], ["iPhone", 58, "🍎"], ["Xiaomi", 18, "🔋"], ["Google Pixel", 38, "📷"], ["Nothing Phone", 36, "💡"], ["Vertu", 95, "💎"]] },
  { id: "travel", label: "Semester", scoreLabel: "Travel Score", question: "Choose your vacation", options: [["Hemma", 3, "🏠"], ["Spanien", 24, "☀️"], ["Grekland", 28, "🌊"], ["Dubai", 72, "🏙️"], ["Maldiverna", 80, "🏝️"], ["Tokyo", 56, "🗼"], ["New York", 52, "🌃"], ["Privat ö", 100, "🏖️"]] },
  { id: "watch", label: "Klocka", scoreLabel: "Fashion Score", question: "Choose your watch", options: [["Casio", 10, "⌚"], ["Apple Watch", 36, "🍎"], ["Seiko", 30, "⚙️"], ["Tissot", 42, "✨"], ["Rolex", 78, "👑"], ["Patek Philippe", 94, "💎"], ["Richard Mille", 100, "🏎️"]] },
  { id: "home", label: "Boende", scoreLabel: "Overall Flex Score", question: "Choose your dream home", options: [["Lägenhet", 18, "🏢"], ["Villa", 42, "🏡"], ["Penthouse", 72, "🌃"], ["Strandhus", 70, "🌊"], ["Slott", 90, "🏰"], ["Privat ö", 100, "🏝️"]] }
];

const tasteEls = {
  start: document.getElementById("taste-start"),
  quiz: document.getElementById("taste-quiz"),
  result: document.getElementById("taste-result"),
  step: document.getElementById("taste-step-label"),
  fill: document.getElementById("taste-progress-fill"),
  kicker: document.getElementById("taste-category-kicker"),
  question: document.getElementById("taste-question"),
  options: document.getElementById("taste-options"),
  resultTitle: document.getElementById("taste-result-title"),
  resultScore: document.getElementById("taste-result-score"),
  resultCopy: document.getElementById("taste-result-copy"),
  comment: document.getElementById("taste-comment"),
  stats: document.getElementById("taste-stats")
};

let tasteStep = 0;
let tasteAnswers = {};

function startTasteQuiz(random = false) {
  tasteAnswers = {};
  tasteStep = 0;
  tasteEls.start.hidden = true;
  tasteEls.result.hidden = true;
  tasteEls.quiz.hidden = false;
  if (random) {
    tasteCategories.forEach((category) => {
      const pick = category.options[Math.floor(Math.random() * category.options.length)];
      tasteAnswers[category.id] = { name: pick[0], value: pick[1], icon: pick[2], scoreLabel: category.scoreLabel };
    });
    showTasteResult();
    return;
  }
  renderTasteStep();
}

function renderTasteStep() {
  const category = tasteCategories[tasteStep];
  tasteEls.step.textContent = `Step ${tasteStep + 1} / ${tasteCategories.length}`;
  tasteEls.fill.style.width = `${(tasteStep / tasteCategories.length) * 100}%`;
  tasteEls.kicker.textContent = category.label;
  tasteEls.question.textContent = category.question;
  tasteEls.options.innerHTML = category.options.map(([name, value, icon]) => `
    <button class="taste-option" data-name="${name}" data-value="${value}" data-icon="${icon}">
      <span>${icon}</span>
      <strong>${name}</strong>
    </button>
  `).join("");
}

function chooseTasteOption(name, value, icon) {
  const category = tasteCategories[tasteStep];
  tasteAnswers[category.id] = { name, value: Number(value), icon, scoreLabel: category.scoreLabel };
  tasteStep += 1;
  if (tasteStep >= tasteCategories.length) showTasteResult();
  else renderTasteStep();
}

function getTasteResult(score) {
  if (score <= 20) return ["Budget Legend", "Du gillar smarta köp och tänker med hjärnan."];
  if (score <= 40) return ["Balanced Taste", "Du gillar fina saker men håller dig rimlig."];
  if (score <= 60) return ["Premium Energy", "Du gillar kvalitet och lite lyx."];
  if (score <= 80) return ["Luxury Addict", "Din smak kostar ordentligt."];
  return ["Billionaire Taste", "Din smak är helt galen. Banken är rädd för dig."];
}

function showTasteResult() {
  const values = Object.values(tasteAnswers);
  const score = Math.round(values.reduce((sum, item) => sum + item.value, 0) / values.length);
  const [title, copy] = getTasteResult(score);
  const comments = ["Din plånbok gråter.", "Du lever dyrt bro.", "Lowkey miljardärsvibbar.", "Ekonomiskt kaos.", "Du har bra smak... men dyr smak."];
  tasteEls.quiz.hidden = true;
  tasteEls.start.hidden = true;
  tasteEls.result.hidden = false;
  tasteEls.resultTitle.textContent = title;
  tasteEls.resultCopy.textContent = copy;
  tasteEls.comment.textContent = comments[Math.floor(Math.random() * comments.length)];
  animateTasteScore(score);
  renderTasteStats(score);
  localStorage.setItem("taste-last-result", JSON.stringify({ score, title, answers: tasteAnswers }));
  playSound(score >= 61 ? "win" : "success");
}

function animateTasteScore(score) {
  let current = 0;
  const timer = setInterval(() => {
    current += Math.max(1, Math.ceil(score / 24));
    if (current >= score) {
      current = score;
      clearInterval(timer);
    }
    tasteEls.resultScore.textContent = `${current}/100`;
  }, 24);
}

function renderTasteStats(overall) {
  const grouped = { "Car Taste Score": [], "Fashion Score": [], "Travel Score": [], "Tech Score": [], "Overall Flex Score": [overall] };
  Object.values(tasteAnswers).forEach((answer) => {
    if (grouped[answer.scoreLabel]) grouped[answer.scoreLabel].push(answer.value);
  });
  tasteEls.stats.innerHTML = Object.entries(grouped).map(([label, values]) => {
    const value = Math.round(values.reduce((sum, item) => sum + item, 0) / values.length);
    return `<div class="taste-stat"><span>${label}</span><strong>${value}/100</strong></div>`;
  }).join("");
}

function resetTasteGame() {
  tasteEls.start.hidden = false;
  tasteEls.quiz.hidden = true;
  tasteEls.result.hidden = true;
  tasteEls.fill.style.width = "0%";
}

tasteEls.options.addEventListener("click", (event) => {
  const button = event.target.closest(".taste-option");
  if (!button) return;
  button.classList.add("selected");
  setTimeout(() => chooseTasteOption(button.dataset.name, button.dataset.value, button.dataset.icon), 180);
});

const flagDefaults = {
  colors: ["#d71920", "#ffffff", "#0057b8", "#ffc857", "#101114"],
  layout: "horizontal",
  symbol: "star",
  position: "center",
  size: 24,
  rotation: 0
};

let flagState = loadFlagState();

const flagEls = {
  start: document.getElementById("flag-start"),
  app: document.getElementById("flag-app"),
  preview: document.getElementById("flag-preview"),
  symbol: document.getElementById("flag-symbol-preview"),
  layout: document.getElementById("flag-layout"),
  symbolSelect: document.getElementById("flag-symbol"),
  position: document.getElementById("flag-position"),
  size: document.getElementById("flag-size"),
  rotation: document.getElementById("flag-rotation"),
  rating: document.getElementById("flag-rating"),
  country: document.getElementById("flag-country"),
  colors: [1, 2, 3, 4, 5].map((index) => document.getElementById(`flag-color-${index}`))
};

function loadFlagState() {
  try {
    return { ...flagDefaults, ...JSON.parse(localStorage.getItem("make-your-own-flag-save") || "{}") };
  } catch {
    return structuredClone(flagDefaults);
  }
}

function saveFlagState() {
  localStorage.setItem("make-your-own-flag-save", JSON.stringify(flagState));
}

function startFlagDesigner(random = false) {
  flagEls.start.hidden = true;
  flagEls.app.hidden = false;
  if (random) randomizeFlag();
  syncFlagInputs();
  renderFlag();
}

function syncFlagInputs() {
  flagEls.colors.forEach((input, index) => {
    input.value = flagState.colors[index];
  });
  flagEls.layout.value = flagState.layout;
  flagEls.symbolSelect.value = flagState.symbol;
  flagEls.position.value = flagState.position;
  flagEls.size.value = flagState.size;
  flagEls.rotation.value = flagState.rotation;
}

function flagSymbolGlyph(symbol) {
  return {
    star: "★",
    moon: "☾",
    sun: "☀",
    crown: "♛",
    shield: "⬟",
    circle: "●",
    triangle: "▲"
  }[symbol] || "★";
}

function flagBackground() {
  const [a, b, c, d] = flagState.colors;
  if (flagState.layout === "vertical") return `linear-gradient(90deg, ${a} 0 33.33%, ${b} 33.33% 66.66%, ${c} 66.66% 100%)`;
  if (flagState.layout === "diagonal") return `linear-gradient(135deg, ${a} 0 44%, ${b} 44% 56%, ${c} 56% 100%)`;
  if (flagState.layout === "nordic") {
    return `linear-gradient(90deg, transparent 0 29%, ${b} 29% 35%, ${c} 35% 43%, ${b} 43% 49%, transparent 49%), linear-gradient(0deg, transparent 0 38%, ${b} 38% 44%, ${c} 44% 56%, ${b} 56% 62%, transparent 62%), ${a}`;
  }
  if (flagState.layout === "solid") return a;
  if (flagState.layout === "quarters") return `linear-gradient(90deg, transparent 50%, ${b} 50%), linear-gradient(0deg, ${c} 50%, ${a} 50%)`;
  return `linear-gradient(180deg, ${a} 0 33.33%, ${b} 33.33% 66.66%, ${c} 66.66% 100%)`;
}

function renderFlag() {
  const positions = {
    center: ["50%", "50%"],
    left: ["25%", "50%"],
    right: ["75%", "50%"],
    top: ["50%", "24%"],
    corner: ["22%", "24%"]
  };
  const [x, y] = positions[flagState.position] || positions.center;
  flagEls.preview.style.background = flagBackground();
  flagEls.symbol.textContent = flagSymbolGlyph(flagState.symbol);
  flagEls.symbol.style.left = x;
  flagEls.symbol.style.top = y;
  flagEls.symbol.style.fontSize = `${flagState.size * 3}px`;
  flagEls.symbol.style.transform = `translate(-50%, -50%) rotate(${flagState.rotation}deg)`;
  flagEls.symbol.style.color = flagState.colors[3];
  saveFlagState();
}

function randomizeFlag() {
  const palettes = [
    ["#d71920", "#ffffff", "#0057b8", "#ffc857", "#111316"],
    ["#101114", "#52d273", "#ffffff", "#ffc857", "#58c7d8"],
    ["#7b2cff", "#ff6f91", "#fff7e8", "#52d273", "#101114"],
    ["#003049", "#f77f00", "#fcbf49", "#eae2b7", "#d62828"]
  ];
  const layouts = ["horizontal", "vertical", "diagonal", "nordic", "solid", "quarters"];
  const symbols = ["star", "moon", "sun", "crown", "shield", "circle", "triangle"];
  const positions = ["center", "left", "right", "top", "corner"];
  flagState.colors = [...palettes[Math.floor(Math.random() * palettes.length)]];
  flagState.layout = layouts[Math.floor(Math.random() * layouts.length)];
  flagState.symbol = symbols[Math.floor(Math.random() * symbols.length)];
  flagState.position = positions[Math.floor(Math.random() * positions.length)];
  flagState.size = 16 + Math.floor(Math.random() * 24);
  flagState.rotation = -35 + Math.floor(Math.random() * 70);
  syncFlagInputs();
  renderFlag();
  generateCountry();
  playSound("success");
}

function resetFlag() {
  flagState = structuredClone(flagDefaults);
  flagEls.rating.textContent = "Click Rate My Flag.";
  flagEls.country.textContent = "Create a nation for your flag.";
  syncFlagInputs();
  renderFlag();
}

function rateFlag() {
  const uniqueColors = new Set(flagState.colors.slice(0, 3)).size;
  const creativity = ["diagonal", "nordic", "quarters"].includes(flagState.layout) ? 9 : 7;
  const realism = flagState.size < 34 && Math.abs(flagState.rotation) < 45 ? 8 : 6;
  const hype = ["crown", "sun", "star"].includes(flagState.symbol) ? 9 : 7;
  const design = uniqueColors >= 3 ? 9 : 6;
  const lines = ["This looks like a real country 😳", "This flag is chaotic 😭", "Lowkey UN energy", "This country would win Eurovision"];
  flagEls.rating.innerHTML = `
    <p>Design Score <strong>${design}/10</strong></p>
    <p>Creativity <strong>${creativity}/10</strong></p>
    <p>Realism <strong>${realism}/10</strong></p>
    <p>Hype <strong>${hype}/10</strong></p>
    <p class="total-score">${lines[Math.floor(Math.random() * lines.length)]}</p>
  `;
  playSound("success");
}

function generateCountry() {
  const prefixes = ["Zar", "Nova", "San", "Val", "Kor", "Astra", "Lumi", "Drav"];
  const suffixes = ["novia", "land", "stan", "oria", "mark", " Isles", " Republic", "grad"];
  const governments = ["Republic", "Kingdom", "Federal Union", "Free State", "Grand Duchy"];
  const known = ["football and chaos", "luxury exports", "dramatic weather", "elite snacks", "midnight festivals", "fast trains and weird flags"];
  const name = `${governments[Math.floor(Math.random() * governments.length)]} of ${prefixes[Math.floor(Math.random() * prefixes.length)]}${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
  const population = `${(Math.random() * 88 + 1.2).toFixed(1)}M`;
  const gdp = `$${Math.floor(Math.random() * 1800 + 40)}B`;
  flagEls.country.innerHTML = `
    <p><strong>${name}</strong></p>
    <p>Population: ${population}</p>
    <p>GDP: ${gdp}</p>
    <p>Government: ${governments[Math.floor(Math.random() * governments.length)]}</p>
    <p>Known for ${known[Math.floor(Math.random() * known.length)]}.</p>
  `;
  playSound("success");
}

function downloadFlag() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720"><foreignObject width="1200" height="720"><div xmlns="http://www.w3.org/1999/xhtml" style="width:1200px;height:720px;background:${flagBackground()};display:flex;align-items:center;justify-content:center;font-size:${flagState.size * 9}px;color:${flagState.colors[3]};font-family:Arial,sans-serif;">${flagSymbolGlyph(flagState.symbol)}</div></foreignObject></svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "make-your-own-flag.svg";
  link.click();
  URL.revokeObjectURL(url);
}

flagEls.colors.forEach((input, index) => {
  input.addEventListener("input", () => {
    flagState.colors[index] = input.value;
    renderFlag();
  });
});
["layout", "symbolSelect", "position", "size", "rotation"].forEach((key) => {
  flagEls[key].addEventListener("input", () => {
    const stateKey = key === "symbolSelect" ? "symbol" : key;
    flagState[stateKey] = flagEls[key].value;
    renderFlag();
  });
});
onClick("flag-start-button", () => startFlagDesigner(false));
onClick("flag-random-start", () => startFlagDesigner(true));
onClick("flag-random-button", randomizeFlag);
onClick("flag-reset-button", resetFlag);
onClick("flag-rate-button", rateFlag);
onClick("flag-country-button", generateCountry);
onClick("flag-download-button", downloadFlag);
syncFlagInputs();
renderFlag();

const chaosEls = {
  stage: document.getElementById("chaos-stage"),
  field: document.getElementById("chaos-button-field"),
  button: document.getElementById("forbidden-button"),
  count: document.getElementById("chaos-count"),
  message: document.getElementById("chaos-message"),
  subtext: document.getElementById("chaos-subtext"),
  fakeZone: document.getElementById("fake-button-zone"),
  reset: document.getElementById("chaos-reset-button")
};

const chaosLines = [
  "I said don't click...",
  "Knappen flyttade sig. Bra jobbat.",
  "Bro why did you click again?",
  "Bakgrunden ändras nu. Det här är ditt fel.",
  "Fler knappar? Absolut inte.",
  "STOP 😭",
  "Bro varför klickar du fortfarande?",
  "Du kan inte sluta eller hur?",
  "Jag sa STOP",
  "Okej nu blir det personligt",
  "Du förstör allt 😭",
  "Ekonomiskt, moraliskt och visuellt kaos.",
  "Det här är inte längre en knapp. Det är ett problem."
];

let chaosClicks = Number(localStorage.getItem("dont-click-count") || 0);

function renderChaos() {
  chaosEls.count.textContent = chaosClicks;
  const level = Math.min(5, Math.floor(chaosClicks / 2));
  chaosEls.stage.dataset.chaos = level;
  chaosEls.stage.classList.toggle("glitching", chaosClicks >= 8);
  chaosEls.reset.hidden = chaosClicks < 10;
  chaosEls.message.textContent = chaosClicks === 0 ? "Seriöst. Klicka inte." : chaosLines[(chaosClicks - 1) % chaosLines.length];
  chaosEls.subtext.textContent = chaosClicks < 5 ? "Det här är ett test av självkontroll." : "Du har officiellt valt kaos.";
  chaosEls.button.style.setProperty("--chaos-hue", `${(chaosClicks * 37) % 360}deg`);
  chaosEls.button.style.setProperty("--chaos-x", `${Math.sin(chaosClicks) * Math.min(120, chaosClicks * 8)}px`);
  chaosEls.button.style.setProperty("--chaos-y", `${Math.cos(chaosClicks * 0.8) * Math.min(70, chaosClicks * 5)}px`);
  chaosEls.button.style.setProperty("--chaos-rotate", `${Math.sin(chaosClicks) * 5}deg`);
}

function addFakeButton() {
  const fake = document.createElement("button");
  fake.className = "fake-chaos-button";
  fake.textContent = ["NOPE", "CLICK ME", "DON'T", "RESET?", "STOP"][Math.floor(Math.random() * 5)];
  fake.style.left = `${8 + Math.random() * 74}%`;
  fake.style.top = `${18 + Math.random() * 64}%`;
  fake.style.setProperty("--fake-hue", `${Math.random() * 360}deg`);
  chaosEls.fakeZone.appendChild(fake);
  fake.addEventListener("click", () => {
    fake.textContent = "FAKE";
    fake.classList.add("popped");
  });
}

function clickForbiddenButton() {
  chaosClicks += 1;
  playSound(chaosClicks >= 8 ? "glitch" : "click");
  localStorage.setItem("dont-click-count", String(chaosClicks));
  chaosEls.button.classList.remove("clicked");
  requestAnimationFrame(() => chaosEls.button.classList.add("clicked"));
  if ([5, 7, 10, 12].includes(chaosClicks)) addFakeButton();
  if ([4, 9, 10, 14].includes(chaosClicks)) {
    chaosEls.stage.classList.remove("shake");
    requestAnimationFrame(() => chaosEls.stage.classList.add("shake"));
  }
  if (chaosClicks === 10) showMegaBanner("KAOS!", "Du klickade för mycket.");
  renderChaos();
}

function resetChaosReality() {
  playSound("glitch");
  chaosClicks = 0;
  localStorage.removeItem("dont-click-count");
  chaosEls.fakeZone.innerHTML = "";
  chaosEls.stage.classList.remove("shake", "glitching");
  chaosEls.button.style.removeProperty("--chaos-x");
  chaosEls.button.style.removeProperty("--chaos-y");
  chaosEls.button.style.removeProperty("--chaos-rotate");
  renderChaos();
}

chaosEls.button.addEventListener("click", clickForbiddenButton);
chaosEls.reset.addEventListener("click", resetChaosReality);
for (let i = 0; i < Math.min(3, Math.floor(chaosClicks / 5)); i += 1) addFakeButton();
renderChaos();

const timingEls = {
  stage: document.getElementById("timing-stage"),
  track: document.getElementById("timing-track"),
  marker: document.getElementById("timing-marker"),
  zone: document.getElementById("perfect-zone"),
  score: document.getElementById("timing-score"),
  highScore: document.getElementById("timing-high-score"),
  misses: document.getElementById("timing-misses"),
  result: document.getElementById("timing-result"),
  hit: document.getElementById("timing-hit-button"),
  gameOver: document.getElementById("timing-game-over"),
  finalScore: document.getElementById("timing-final-score"),
  playAgain: document.getElementById("timing-play-again")
};

let timingState = {
  position: 0.08,
  direction: 1,
  speed: 0.62,
  zone: 0.18,
  score: 0,
  misses: 0,
  running: true,
  lastTime: 0,
  highScore: Number(localStorage.getItem("perfect-timing-high-score") || 0)
};
let timingAnimationId = null;

function renderTiming() {
  timingEls.marker.style.left = `${timingState.position * 100}%`;
  timingEls.zone.style.width = `${timingState.zone * 100}%`;
  timingEls.score.textContent = timingState.score;
  timingEls.highScore.textContent = timingState.highScore;
  timingEls.misses.textContent = `${timingState.misses} / 3`;
  timingEls.gameOver.hidden = timingState.running;
  timingEls.finalScore.textContent = timingState.score;
}

function flashTiming(type, text) {
  timingEls.result.textContent = text;
  timingEls.stage.classList.remove("perfect-flash", "good-flash", "miss-flash");
  requestAnimationFrame(() => timingEls.stage.classList.add(`${type}-flash`));
  window.setTimeout(() => timingEls.stage.classList.remove(`${type}-flash`), 360);
}

function finishTimingGame() {
  timingState.running = false;
  playSound("gameOver");
  if (timingState.score > timingState.highScore) {
    timingState.highScore = timingState.score;
    localStorage.setItem("perfect-timing-high-score", String(timingState.highScore));
  }
  flashTiming("miss", "Game Over");
  renderTiming();
}

function hitTiming() {
  if (!timingState.running) return;
  const distance = Math.abs(timingState.position - 0.5);
  const perfectLimit = timingState.zone / 2;
  const goodLimit = perfectLimit + 0.12;

  if (distance <= perfectLimit) {
    playSound("success");
    timingState.score += 10;
    timingState.speed += 0.08;
    timingState.zone = Math.max(0.055, timingState.zone - 0.012);
    flashTiming("perfect", "Perfect +10");
  } else if (distance <= goodLimit) {
    playSound("click");
    timingState.score += 5;
    timingState.speed += 0.045;
    timingState.zone = Math.max(0.06, timingState.zone - 0.006);
    flashTiming("good", "Good +5");
  } else {
    playSound("error");
    timingState.misses += 1;
    flashTiming("miss", "Miss");
    if (timingState.misses >= 3) finishTimingGame();
  }

  if (timingState.score > timingState.highScore) {
    timingState.highScore = timingState.score;
    localStorage.setItem("perfect-timing-high-score", String(timingState.highScore));
  }
  renderTiming();
}

function resetTimingGame() {
  timingState = {
    ...timingState,
    position: 0.08,
    direction: 1,
    speed: 0.62,
    zone: 0.18,
    score: 0,
    misses: 0,
    running: true,
    lastTime: 0
  };
  timingEls.result.textContent = "Klicka när markören är i mitten.";
  renderTiming();
}

function animateTiming(time) {
  if (document.hidden || currentScreenName !== "timing") {
    timingAnimationId = null;
    timingState.lastTime = 0;
    return;
  }

  if (!timingState.lastTime) timingState.lastTime = time;
  const delta = Math.min(0.04, (time - timingState.lastTime) / 1000);
  timingState.lastTime = time;

  if (timingState.running) {
    timingState.position += timingState.direction * timingState.speed * delta;
    if (timingState.position >= 1) {
      timingState.position = 1;
      timingState.direction = -1;
    }
    if (timingState.position <= 0) {
      timingState.position = 0;
      timingState.direction = 1;
    }
    timingEls.marker.style.left = `${timingState.position * 100}%`;
  }

  timingAnimationId = requestAnimationFrame(animateTiming);
}

function startTimingLoop() {
  if (timingAnimationId || document.hidden) return;
  timingState.lastTime = 0;
  timingAnimationId = requestAnimationFrame(animateTiming);
}

timingEls.track.addEventListener("click", hitTiming);
timingEls.hit.addEventListener("click", hitTiming);
timingEls.playAgain.addEventListener("click", resetTimingGame);
renderTiming();

const stackEls = {
  stage: document.getElementById("stack-stage"),
  board: document.getElementById("stack-board"),
  world: document.getElementById("stack-world"),
  score: document.getElementById("stack-score"),
  highScore: document.getElementById("stack-high-score"),
  perfects: document.getElementById("stack-perfects"),
  combo: document.getElementById("stack-combo"),
  message: document.getElementById("stack-message"),
  gameOver: document.getElementById("stack-game-over"),
  finalScore: document.getElementById("stack-final-score"),
  finalHighScore: document.getElementById("stack-final-high-score"),
  playAgain: document.getElementById("stack-play-again")
};

const stackColors = ["#58c7d8", "#52d273", "#ffc857", "#ff6f91", "#8b5cf6", "#22d3ee"];
let stackState = {};
let stackLastTime = 0;
let stackLastRender = 0;
let stackAnimationId = null;

function resetStackGame() {
  const highScore = Number(localStorage.getItem("stack-it-high-score") || 0);
  stackState = {
    blocks: [{ x: 110, y: 0, width: 180, height: 34, color: "#58c7d8" }],
    moving: { x: 18, y: 42, width: 180, height: 34, direction: 1, speed: 150, color: "#52d273" },
    score: 0,
    highScore,
    perfects: 0,
    combo: 0,
    camera: 0,
    running: true
  };
  stackEls.message.textContent = "Klicka för att släppa blocket.";
  stackEls.gameOver.hidden = true;
  stackEls.stage.classList.remove("stack-shake", "stack-perfect-glow");
  renderStack();
}

function renderStack() {
  const allBlocks = [...stackState.blocks, stackState.running ? stackState.moving : null].filter(Boolean);
  stackEls.world.innerHTML = allBlocks.map((block, index) => `
    <div class="stack-block ${index === allBlocks.length - 1 && stackState.running ? "moving" : ""}" style="
      left:${block.x}px;
      bottom:${block.y - stackState.camera}px;
      width:${block.width}px;
      height:${block.height}px;
      background:${block.color};
    "></div>
  `).join("");
  stackEls.score.textContent = stackState.score;
  stackEls.highScore.textContent = stackState.highScore;
  stackEls.perfects.textContent = stackState.perfects;
  stackEls.combo.textContent = `${stackState.combo}x`;
  stackEls.finalScore.textContent = stackState.score;
  stackEls.finalHighScore.textContent = stackState.highScore;
}

function finishStackGame() {
  stackState.running = false;
  playSound("gameOver");
  stackState.highScore = Math.max(stackState.highScore, stackState.score);
  localStorage.setItem("stack-it-high-score", String(stackState.highScore));
  stackEls.message.textContent = "Game Over";
  stackEls.gameOver.hidden = false;
  stackEls.stage.classList.remove("stack-shake");
  requestAnimationFrame(() => stackEls.stage.classList.add("stack-shake"));
  renderStack();
}

function dropStackBlock() {
  if (!stackState.running) return;
  const previous = stackState.blocks[stackState.blocks.length - 1];
  const moving = stackState.moving;
  const overlapStart = Math.max(previous.x, moving.x);
  const overlapEnd = Math.min(previous.x + previous.width, moving.x + moving.width);
  const overlap = overlapEnd - overlapStart;

  if (overlap <= 0) {
    playSound("error");
    finishStackGame();
    return;
  }

  const perfect = Math.abs(moving.x - previous.x) <= 7;
  const nextWidth = perfect ? previous.width : overlap;
  const landed = {
    x: perfect ? previous.x : overlapStart,
    y: moving.y,
    width: nextWidth,
    height: moving.height,
    color: moving.color
  };

  stackState.blocks.push(landed);
  if (perfect) {
    playSound("success");
    stackState.perfects += 1;
    stackState.combo += 1;
    stackState.score += 3 + stackState.combo;
    stackEls.message.textContent = "Perfect!";
    stackEls.stage.classList.remove("stack-perfect-glow");
    requestAnimationFrame(() => stackEls.stage.classList.add("stack-perfect-glow"));
  } else {
    playSound("click");
    stackState.combo = 0;
    stackState.score += 1;
    stackEls.message.textContent = "Nice stack.";
  }

  stackState.highScore = Math.max(stackState.highScore, stackState.score);
  localStorage.setItem("stack-it-high-score", String(stackState.highScore));

  const nextY = landed.y + landed.height + 8;
  stackState.camera = Math.max(0, nextY - 250);
  stackState.moving = {
    x: stackState.blocks.length % 2 === 0 ? 18 : 400 - nextWidth - 18,
    y: nextY,
    width: nextWidth,
    height: landed.height,
    direction: stackState.blocks.length % 2 === 0 ? 1 : -1,
    speed: 150 + stackState.blocks.length * 14,
    color: stackColors[stackState.blocks.length % stackColors.length]
  };
  renderStack();
}

function animateStack(time) {
  if (document.hidden || currentScreenName !== "stack") {
    stackAnimationId = null;
    stackLastTime = 0;
    return;
  }

  if (!stackLastTime) stackLastTime = time;
  const delta = Math.min(0.04, (time - stackLastTime) / 1000);
  stackLastTime = time;

  if (stackState.running && stackState.moving) {
    const moving = stackState.moving;
    moving.x += moving.direction * moving.speed * delta;
    if (moving.x <= 0) {
      moving.x = 0;
      moving.direction = 1;
    }
    if (moving.x + moving.width >= 400) {
      moving.x = 400 - moving.width;
      moving.direction = -1;
    }
    if (time - stackLastRender > 33) {
      stackLastRender = time;
      renderStack();
    }
  }
  stackAnimationId = requestAnimationFrame(animateStack);
}

function startStackLoop() {
  if (stackAnimationId || document.hidden) return;
  stackLastTime = 0;
  stackAnimationId = requestAnimationFrame(animateStack);
}

stackEls.board.addEventListener("click", dropStackBlock);
stackEls.playAgain.addEventListener("click", resetStackGame);
document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && screens.stack.classList.contains("active")) {
    event.preventDefault();
    dropStackBlock();
  }
});
resetStackGame();

const wordBank = {
  "Film & TV": [
    "skräckfilm", "komedi", "actionfilm", "drama", "thriller", "romantik", "dokumentär", "fantasy", "sciencefiction", "superhjälte",
    "animation", "anime", "serie", "säsong", "avsnitt", "trailer", "bio", "popcorn", "regissör", "skådespelare",
    "manus", "kamera", "scen", "soundtrack", "huvudroll", "biroll", "skurk", "hjälte", "monster", "spöke",
    "zombie", "vampyr", "robot", "alien", "detektiv", "mysterium", "polis", "jakt", "explosion", "kärlek",
    "vänskap", "familj", "äventyr", "magi", "drake", "kung", "prinsessa", "pirat", "rymdskepp", "planet",
    "galax", "framtid", "dåtid", "western", "cowboy", "sheriff", "fängelse", "rättegång", "sjukhus", "skola",
    "hotell", "strand", "skog", "öken", "stad", "slott", "labb", "bunker", "källare", "vind",
    "tunnel", "bro", "bilkrasch", "tågjakt", "biljakt", "helikopter", "ubåt", "skepp", "flygplan", "kameraeffekt",
    "jumpscare", "mask", "clown", "docka", "förbannelse", "ritual", "grav", "kyrkogård", "mörker", "storm",
    "blixt", "regn", "snö", "eld", "is", "blod", "skrik", "viskning", "dörr", "nyckel",
    "karta", "skatt", "dagbok", "brev", "telefon", "dator", "tv", "fjärrkontroll", "mikrofon", "scenljus",
    "publik", "applåd", "pris", "gala", "Oscar", "festival", "premiär", "eftertexter", "cliffhanger", "plot twist",
    "flashback", "slowmotion", "närbild", "voiceover", "dubbning", "textning", "remake", "uppföljare", "prequel", "spin-off",
    "pilotavsnitt", "final", "öppningsscen", "slutscen", "humor", "skämt", "tårar", "sorg", "ilska", "rädsla",
    "panik", "mod", "svek", "hemlighet", "lögner", "bevis", "misstänkt", "vittne", "förhör", "ledtråd",
    "mördare", "offer", "överlevare", "räddning", "flykt", "kamp", "svärd", "pistol", "båge", "laser",
    "superkraft", "osynlighet", "teleportering", "tidsresa", "dimension", "portal", "maskin", "experiment", "virus", "epidemi",
    "katastrof", "jordbävning", "tsunami", "vulkan", "asteroid", "invasion", "kungarike", "drottning", "soldat", "general",
    "spion", "agent", "rån", "bank", "juvel", "museum", "tjuv", "vakt", "advokat", "läkare",
    "lärare", "elev", "granne", "vän", "fiende", "hund", "katt", "häst", "varg", "haj",
    "dinosaurie", "gorilla", "apa", "orm", "fågel", "fisk", "cirkus", "karneval", "dockhus", "spegel",
    "tavla", "piano", "gitarr", "dans", "scen", "klubb", "restaurang", "kök", "vardagsrum", "sovrum",
    "badrum", "hiss", "trappa", "fönster"
  ],
  "Spel": [
    "kontroll", "handkontroll", "tangentbord", "mus", "skärm", "headset", "mikrofon", "konsol", "dator", "Playstation",
    "Xbox", "Nintendo", "Steam", "Roblox", "Minecraft", "Fortnite", "FIFA", "FC26", "AmongUs", "Valorant",
    "CounterStrike", "GTA", "Skyrim", "Zelda", "Mario", "Sonic", "Pokémon", "Tetris", "PacMan", "FallGuys",
    "RocketLeague", "Overwatch", "ApexLegends", "LeagueOfLegends", "Terraria", "StardewValley", "Sims", "Halo", "Doom", "Portal",
    "Celeste", "Hades", "Cuphead", "HollowKnight", "Undertale", "Deltarune", "BrawlStars", "ClashRoyale", "ClashOfClans", "SubwaySurfers",
    "GeometryDash", "battlepass", "skin", "emote", "loot", "vapen", "svärd", "yxa", "båge", "pistol",
    "sniper", "shotgun", "granat", "sköld", "rustning", "hjälm", "potion", "hälsa", "liv", "mana",
    "stamina", "energi", "level", "bana", "boss", "miniboss", "fiende", "zombie", "skelett", "drake",
    "troll", "goblin", "creeper", "bybo", "npc", "quest", "uppdrag", "karta", "minimap", "inventory",
    "ryggsäck", "crafting", "mining", "bygge", "block", "trä", "sten", "järn", "guld", "diamant",
    "emerald", "nether", "end", "portal", "spawn", "checkpoint", "save", "autosave", "loading", "lobby",
    "match", "rank", "ranked", "casual", "arena", "server", "ping", "lagg", "fps", "grafik",
    "textur", "mod", "shader", "resourcepack", "achievement", "trophy", "leaderboard", "highscore", "xp", "skilltree",
    "perk", "ability", "ultimate", "cooldown", "combo", "critical hit", "headshot", "knockout", "respawn", "revive",
    "teammate", "squad", "duo", "solo", "team", "party", "guild", "clan", "chat", "voicechat",
    "mute", "report", "spectate", "replay", "cutscene", "tutorial", "pause", "meny", "settings", "sensitivity",
    "difficulty", "easy", "normal", "hard", "nightmare", "story mode", "campaign", "multiplayer", "coop", "split screen",
    "controller", "vibration", "haptic", "trigger", "joystick", "button", "shop", "item", "currency", "coin",
    "gem", "token", "battle royale", "zone", "storm", "safezone", "drop", "lootbox", "chest", "crate",
    "key", "door", "puzzle", "platformer", "racing", "car", "football", "goal", "goalkeeper", "striker",
    "midfielder", "defender", "career mode", "transfer", "budget", "scout", "youth academy", "pace", "shooting", "passing",
    "dribbling", "defending", "physical", "chemistry", "formation", "tactics", "manager", "stadium", "fans", "referee",
    "whistle", "red card", "yellow card", "penalty", "free kick", "corner", "offside"
  ],
  "Mat & Dryck": [
    "pizza", "hamburgare", "kebab", "tacos", "pasta", "lasagne", "spaghetti", "makaroner", "ris", "nudlar",
    "sushi", "ramen", "soppa", "sallad", "macka", "toast", "baguette", "korv", "köttbullar", "kyckling",
    "nötkött", "fläsk", "fisk", "lax", "tonfisk", "räkor", "krabba", "hummer", "musslor", "ägg",
    "omelett", "pannkaka", "våffla", "gröt", "flingor", "yoghurt", "fil", "mjölk", "ost", "smör",
    "bröd", "knäckebröd", "croissant", "bulle", "kanelbulle", "muffins", "kaka", "tårta", "paj", "glass",
    "sorbet", "choklad", "godis", "chips", "popcorn", "nötter", "mandel", "jordnöt", "cashew", "pistage",
    "frukt", "äpple", "banan", "päron", "apelsin", "mandarin", "citron", "lime", "mango", "ananas",
    "melon", "vattenmelon", "jordgubbe", "hallon", "blåbär", "vindruva", "kiwi", "persika", "plommon", "körsbär",
    "granatäpple", "dadel", "kokos", "avokado", "gurka", "tomat", "paprika", "morot", "potatis", "sötpotatis",
    "lök", "vitlök", "purjolök", "broccoli", "blomkål", "spenat", "salladsblad", "majs", "ärtor", "bönor",
    "linser", "kikärtor", "svamp", "champinjon", "aubergine", "zucchini", "oliv", "basilika", "oregano", "timjan",
    "persilja", "koriander", "chili", "peppar", "salt", "socker", "honung", "sirap", "ketchup", "senap",
    "majonnäs", "aioli", "dressing", "sås", "gräddsås", "brunsås", "bearnaise", "currysås", "tacosås", "soja",
    "teriyaki", "wasabi", "ingefära", "kanel", "vanilj", "kardemumma", "saffran", "mjöl", "jäst", "deg",
    "smet", "ugn", "spis", "stekpanna", "kastrull", "kniv", "gaffel", "sked", "tallrik", "glas",
    "kopp", "mugg", "servett", "sugrör", "vatten", "läsk", "cola", "fanta", "sprite", "saft",
    "juice", "smoothie", "kaffe", "te", "chokladmjölk", "milkshake", "energidryck", "bubbelvatten", "iste", "lemonad",
    "skärbräda", "mixer", "frys", "kylskåp", "mikrovågsugn", "grill", "nachos", "guacamole", "salsa", "pommes frites",
    "potatismos", "gratäng", "gryta", "curry", "falafel", "hummus", "pita", "schnitzel", "bacon", "skinka",
    "salami", "pepperoni", "mozzarella", "parmesan", "fetaost", "halloumi", "tofu", "quorn"
  ],
  "Kläder & Mode": [
    "tröja", "t-shirt", "hoodie", "sweatshirt", "jacka", "kappa", "rock", "väst", "skjorta", "blus",
    "linne", "topp", "crop top", "klänning", "kjol", "jeans", "byxor", "mjukisbyxor", "kostym", "kavaj",
    "slips", "fluga", "shorts", "badbyxor", "bikini", "baddräkt", "pyjamas", "morgonrock", "underkläder", "strumpor",
    "sockar", "skor", "sneakers", "kängor", "stövlar", "sandaler", "tofflor", "klackskor", "fotbollsskor", "löparskor",
    "vantar", "handskar", "mössa", "keps", "hatt", "bucket hat", "halsduk", "scarf", "solglasögon", "glasögon",
    "örhängen", "halsband", "armband", "ring", "klocka", "bälte", "väska", "ryggsäck", "handväska", "axelväska",
    "plånbok", "tygpåse", "accessoar", "outfit", "stil", "mode", "trend", "vintage", "streetwear", "sportkläder",
    "träningskläder", "matchtröja", "fotbollströja", "hemmatröja", "bortatröja", "tredjetröja", "målvaktströja", "supportertröja", "player version", "fan version",
    "namntryck", "nummer", "patch", "sponsor", "logga", "klubbmärke", "Nike", "Adidas", "Puma", "NewBalance",
    "Umbro", "Kappa", "Hummel", "Castore", "Jordan", "retro", "oversize", "slim fit", "regular fit", "loose fit",
    "storlek", "small", "medium", "large", "extra large", "material", "bomull", "polyester", "ull", "läder",
    "mocka", "denim", "fleece", "satin", "silke", "linne", "tyg", "dragkedja", "knapp", "ficka",
    "huva", "krage", "ärm", "söm", "tryck", "brodyr", "rand", "prick", "ruta", "kamouflage",
    "enfärgad", "svart", "vit", "grå", "blå", "röd", "grön", "gul", "orange", "rosa",
    "lila", "brun", "beige", "marinblå", "turkos", "silver", "guld", "neon", "pastell", "mörk",
    "ljus", "tvättad", "sliten", "trasig", "hel", "ren", "smutsig", "snygg", "ful", "tuff",
    "enkel", "lyxig", "billig", "dyr", "äkta", "falsk", "kopia", "original", "limited edition", "kollektion",
    "modell", "designer", "märke", "butik", "provrum", "rea", "rabatt", "kvitto", "galge", "spegel",
    "garderob", "byrå", "tvättmaskin", "torktumlare", "strykjärn", "parfym", "deodorant", "hårgel", "vax", "smink",
    "mascara", "läppstift", "nagellack"
  ],
  "Sport": [
    "fotboll", "basket", "hockey", "tennis", "padel", "badminton", "golf", "handboll", "volleyboll", "innebandy",
    "baseboll", "rugby", "cricket", "boxning", "MMA", "brottning", "simning", "löpning", "sprint", "maraton",
    "cykling", "skidåkning", "snowboard", "skridskor", "gymnastik", "friidrott", "längdhopp", "höjdhopp", "stavhopp", "kulstötning",
    "diskus", "spjut", "klättring", "surfing", "segling", "rodd", "hästsport", "formel ett", "motorsport", "rally",
    "karting", "skateboard", "parkour", "yoga", "gym", "styrketräning", "bänkpress", "knäböj", "marklyft", "hantel",
    "skivstång", "kettlebell", "löpband", "crosstrainer", "protein", "kalorier", "kondition", "uppvärmning", "stretch", "tränare",
    "coach", "lag", "spelare", "kapten", "domare", "publik", "arena", "stadion", "plan", "gräs",
    "konstgräs", "mål", "boll", "nät", "ribba", "stolpe", "straff", "frispark", "hörna", "inkast",
    "tackling", "passning", "dribbling", "skott", "nick", "räddning", "assist", "offside", "gult kort", "rött kort",
    "halvlek", "förlängning", "straffläggning", "final", "semifinal", "kvartsfinal", "gruppspel", "liga", "tabell", "poäng",
    "vinst", "förlust", "oavgjort", "derby", "rival", "klubb", "landslag", "VM", "EM", "ChampionsLeague",
    "PremierLeague", "LaLiga", "SerieA", "Bundesliga", "Ligue1", "Allsvenskan", "Barcelona", "Tottenham", "PSG", "Milan",
    "Bayern", "Sverige", "Spanien", "Brasilien", "Argentina", "England", "Frankrike", "Italien", "Tyskland", "Norge",
    "Danmark", "Portugal", "Neymar", "Messi", "Ronaldo", "LamineYamal", "Gyökeres", "Bergvall", "Zlatan", "Haaland",
    "Mbappe", "målvakt", "back", "mittback", "ytterback", "mittfältare", "anfallare", "ytter", "striker", "försvar",
    "press", "kontring", "possession", "formation", "taktik", "byte", "bänk", "startelva", "transfer", "scout",
    "talang", "akademi", "cup", "pokal", "medalj", "guld", "silver", "brons", "rekord", "supporter",
    "klack", "flagga", "halsduk", "sång", "ramsa"
  ],
  "Platser & Resor": [
    "Sverige", "Norge", "Danmark", "Finland", "Island", "Tyskland", "Frankrike", "Spanien", "Portugal", "Italien",
    "Grekland", "Turkiet", "England", "Skottland", "Irland", "Nederländerna", "Belgien", "Schweiz", "Österrike", "Polen",
    "Ukraina", "Japan", "Kina", "Sydkorea", "Thailand", "Indien", "Egypten", "Marocko", "Nigeria", "Sydafrika",
    "USA", "Kanada", "Mexiko", "Brasilien", "Argentina", "Chile", "Australien", "NyaZeeland", "Stockholm", "Göteborg",
    "Malmö", "Uppsala", "Trollhättan", "Vänersborg", "Oslo", "Köpenhamn", "Helsingfors", "Berlin", "Paris", "Madrid",
    "Barcelona", "Lissabon", "Rom", "Milano", "Aten", "Istanbul", "London", "Manchester", "Amsterdam", "Bryssel",
    "Zürich", "Wien", "Warszawa", "Tokyo", "Seoul", "Bangkok", "Delhi", "Kairo", "Marrakech", "Kapstaden",
    "NewYork", "LosAngeles", "Miami", "Toronto", "MexicoCity", "Rio", "Sydney", "stad", "by", "huvudstad",
    "förort", "centrum", "torg", "gata", "väg", "motorväg", "rondell", "bro", "tunnel", "station",
    "busshållplats", "flygplats", "hamn", "tåg", "buss", "spårvagn", "tunnelbana", "taxi", "Uber", "cykel",
    "elsparkcykel", "bil", "båt", "färja", "kryssning", "flygplan", "hotell", "hostel", "resort", "lägenhet",
    "stuga", "camping", "tält", "reception", "pass", "biljett", "resväska", "ryggsäck", "karta", "kompass",
    "GPS", "turist", "guide", "sevärdhet", "museum", "kyrka", "moské", "tempel", "slott", "borg",
    "palats", "ruin", "monument", "staty", "park", "nöjespark", "zoo", "akvarium", "strand", "hav",
    "sjö", "flod", "vattenfall", "berg", "dal", "skog", "djungel", "öken", "vulkan", "glaciär",
    "grotta", "klippa", "ö", "ögrupp", "hamnstad", "marknad", "butik", "restaurang", "café", "kiosk",
    "apotek", "sjukhus", "polisstation", "skola", "universitet", "bibliotek", "bio", "arena", "festival", "konsert",
    "resa", "semester", "weekend", "roadtrip", "backpacking", "solnedgång", "soluppgång", "väder", "regn", "snö",
    "storm", "värme", "kyla", "passkontroll", "tull", "säkerhetskontroll", "boarding", "gate", "terminal", "bagage",
    "rullband", "hotellrum", "nyckelkort", "frukostbuffé", "pool", "spa"
  ],
  "Skola & Jobb": [
    "skola", "klassrum", "lektion", "rast", "lärare", "elev", "rektor", "mentor", "vikarie", "klasskompis",
    "grupparbete", "prov", "läxförhör", "examen", "betyg", "omdöme", "närvaro", "frånvaro", "schema", "kalender",
    "deadline", "uppgift", "inlämning", "presentation", "redovisning", "tal", "debatt", "diskussion", "fråga", "svar",
    "bok", "lärobok", "häfte", "papper", "penna", "sudd", "linjal", "sax", "lim", "tejp",
    "pärm", "mapp", "dator", "chromebook", "iPad", "projektor", "whiteboard", "tavla", "krita", "marker",
    "stol", "bänk", "korridor", "matsal", "skolgård", "bibliotek", "idrottshall", "aula", "skåp", "nyckel",
    "nationella prov", "matte", "svenska", "engelska", "spanska", "tyska", "franska", "historia", "religion", "samhällskunskap",
    "geografi", "biologi", "fysik", "kemi", "ekonomi", "juridik", "psykologi", "filosofi", "media", "musik",
    "bild", "idrott", "demografi", "kolonialism", "källkritik", "analys", "resonemang", "slutsats", "argument", "motargument",
    "tes", "exempel", "fakta", "källa", "citat", "referens", "APA", "NE", "SO-rummet", "Wikipedia",
    "rapport", "uppsats", "text", "stycke", "rubrik", "underrubrik", "inledning", "brödtext", "avslut", "sammanfattning",
    "stödord", "anteckning", "planering", "repetition", "plugga", "förstå", "förklara", "fråga", "lyssna", "läsa",
    "skriva", "räkna", "öva", "jobba", "praktik", "sommarjobb", "chef", "kollega", "kund", "butik",
    "kontor", "möte", "intervju", "CV", "personligt brev", "lön", "rast", "lunch", "arbetstid", "övertid",
    "uniform", "kassa", "lager", "datorprogram", "mejl", "telefon", "headset", "projekt", "team", "ansvar",
    "uppdrag", "mål", "resultat", "feedback", "paus", "stress", "energi", "fokus", "motivation", "karriär",
    "företag", "arbetsplats", "anställning", "tjänst", "kontrakt", "arbetsmiljö", "utbildning", "kurs", "universitet", "gymnasium",
    "högstadiet", "lågstadiet", "förskola"
  ],
  "Teknik & Internet": [
    "mobil", "telefon", "iPhone", "Android", "Samsung", "dator", "laptop", "MacBook", "Windows", "Linux",
    "surfplatta", "skärm", "tangentbord", "mus", "hörlurar", "headset", "högtalare", "mikrofon", "kamera", "webbkamera",
    "laddare", "kabel", "USB", "HDMI", "Bluetooth", "wifi", "router", "modem", "internet", "webbläsare",
    "Chrome", "Safari", "Firefox", "Edge", "hemsida", "app", "program", "mjukvara", "hårdvara", "system",
    "uppdatering", "installation", "nedladdning", "fil", "mapp", "dokument", "bild", "video", "ljud", "musik",
    "zip", "moln", "iCloud", "GoogleDrive", "Dropbox", "OneDrive", "lösenord", "konto", "profil", "inloggning",
    "tvåfaktor", "kod", "verifiering", "bankid", "epost", "mejl", "Gmail", "Outlook", "kalender", "kontakt",
    "notis", "vibration", "skärmdump", "inspelning", "livestream", "stream", "YouTube", "TikTok", "Instagram", "Snapchat",
    "Discord", "Reddit", "Twitch", "Spotify", "Netflix", "DisneyPlus", "HBO", "Roblox", "Steam", "PlayStationNetwork",
    "XboxLive", "server", "databas", "backup", "säkerhet", "virus", "malware", "phishing", "scam", "cookie",
    "cache", "historik", "flik", "sök", "Google", "AI", "chatbot", "ChatGPT", "Codex", "prompt",
    "kod", "programmering", "HTML", "CSS", "JavaScript", "TypeScript", "Python", "React", "Vue", "Node",
    "npm", "Git", "Github", "terminal", "kommandon", "bug", "error", "debug", "compile", "build",
    "deploy", "frontend", "backend", "API", "JSON", "localStorage", "knapp", "meny", "modal", "formulär",
    "input", "checkbox", "dropdown", "slider", "kort", "animation", "responsiv design", "mörkt läge", "ljust läge", "pixel",
    "ikon", "emoji", "avatar", "bot", "automation", "sensor", "GPS", "karta", "QR kod", "betalning",
    "Swish", "kort", "ApplePay", "NFC", "printer", "scanner", "VR", "AR", "headset", "controller",
    "drönare", "smartklocka", "smart tv", "fjärrkontroll", "batteri", "processor", "grafikkort", "RAM", "SSD", "hårddisk",
    "fläkt", "kylning", "fps", "ping", "lagg", "upplösning", "4K"
  ],
  "Musik & Kultur": [
    "musik", "låt", "album", "singel", "EP", "artist", "band", "sångare", "rappare", "producent",
    "DJ", "beat", "melodi", "refräng", "vers", "brygga", "intro", "outro", "hook", "drop",
    "bas", "trumma", "kick", "snare", "hi-hat", "clap", "synth", "piano", "gitarr", "elgitarr",
    "basgitarr", "fiol", "cello", "trumpet", "saxofon", "flöjt", "dragspel", "kör", "autotune", "reverb",
    "delay", "mix", "master", "studio", "mikrofon", "hörlurar", "högtalare", "scen", "konsert", "festival",
    "publik", "applåd", "dans", "klubb", "disco", "rave", "pop", "hiphop", "rap", "trap",
    "rock", "metal", "punk", "indie", "country", "reggae", "afrobeat", "funk", "soul", "jazz",
    "blues", "klassisk", "techno", "house", "EDM", "dubstep", "hardstyle", "drill", "grime", "RnB",
    "latin", "kpop", "schlager", "visa", "folkmusik", "soundtrack", "filmmusik", "ballad", "kärlekslåt", "diss track",
    "freestyle", "cypher", "rim", "punchline", "flow", "bars", "adlib", "text", "lyric", "studioalbum",
    "mixtape", "demo", "remix", "cover", "sampling", "radio", "spellista", "stream", "Spotify", "SoundCloud",
    "YouTube", "musikvideo", "kamera", "ljus", "scenkläder", "merch", "affisch", "biljett", "backstage", "turné",
    "fan", "idol", "kultur", "teater", "opera", "musikal", "balett", "konst", "tavla", "skulptur",
    "museum", "galleri", "graffiti", "streetart", "fotografi", "film", "bok", "roman", "dikt", "poesi",
    "saga", "myt", "legend", "tradition", "högtid", "jul", "påsk", "midsommar", "halloween", "nyår",
    "födelsedag", "bröllop", "fest", "karneval", "cosplay", "meme", "trend", "viral", "challenge", "influencer",
    "streamer", "skapare", "humor", "satir", "kritik", "recension", "pris", "grammis", "melodifestivalen", "Eurovision",
    "publikfavorit", "topplista", "hit", "klassiker", "vinyl", "kassett", "CD", "skivspelare", "förstärkare", "mixer",
    "equalizer", "tempo", "bpm", "tonart", "ackord", "not", "känsla", "energi", "vibe", "nostalgi"
  ],
  "Djur & Natur": [
    "hund", "katt", "häst", "ko", "gris", "får", "get", "kanin", "hamster", "marsvin",
    "råtta", "mus", "ekorre", "räv", "varg", "björn", "älg", "rådjur", "ren", "hjort",
    "lejon", "tiger", "gepard", "leopard", "panter", "elefant", "noshörning", "flodhäst", "giraff", "zebra",
    "apa", "gorilla", "schimpans", "orangutang", "känguru", "koala", "panda", "kamel", "lama", "alpacka",
    "utter", "bäver", "säl", "val", "delfin", "haj", "späckhuggare", "bläckfisk", "krabba", "hummer",
    "räka", "fisk", "lax", "gädda", "abborre", "torsk", "clownfisk", "sköldpadda", "krokodil", "alligator",
    "orm", "ödla", "groda", "padda", "salamander", "fågel", "örn", "hök", "uggla", "kråka",
    "skata", "duva", "mås", "svan", "anka", "gås", "pingvin", "struts", "papegoja", "flamingo",
    "kolibri", "höna", "tupp", "kyckling", "bi", "geting", "humla", "myra", "fjäril", "fluga",
    "mygga", "spindel", "skalbagge", "mask", "snigel", "nyckelpiga", "gräshoppa", "skorpion", "natur", "skog",
    "träd", "gran", "tall", "björk", "ek", "lönn", "palm", "buske", "blomma", "ros",
    "tulpan", "solros", "lavendel", "gräs", "mossa", "svamp", "löv", "gren", "rot", "bark",
    "frö", "jord", "sten", "berg", "klippa", "grotta", "dal", "äng", "åker", "fält",
    "sjö", "hav", "flod", "bäck", "vattenfall", "strand", "ö", "öken", "djungel", "savann",
    "tundra", "regnskog", "glaciär", "vulkan", "moln", "himmel", "sol", "måne", "stjärna", "regn",
    "snö", "hagel", "dimma", "storm", "vind", "åska", "blixt", "eld", "is", "värme",
    "kyla", "vår", "sommar", "höst", "vinter", "klimat", "väder", "djurpark", "bondgård", "stall",
    "kennel", "akvarium", "terrarium", "bo", "näste", "håla", "tass", "klo", "svans", "päls",
    "fjäder", "vinge", "näbb", "horn"
  ]
};

const impostorEls = {
  views: {
    start: document.getElementById("impostor-start-view"),
    players: document.getElementById("impostor-players-view"),
    category: document.getElementById("impostor-category-view"),
    role: document.getElementById("impostor-role-view"),
    discussion: document.getElementById("impostor-discussion-view"),
    vote: document.getElementById("impostor-vote-view"),
    result: document.getElementById("impostor-result-view")
  },
  rulesModal: document.getElementById("impostor-rules-modal"),
  playerInput: document.getElementById("impostor-player-input"),
  playerList: document.getElementById("impostor-player-list"),
  playerError: document.getElementById("impostor-player-error"),
  playerCount: document.getElementById("impostor-player-count"),
  hintToggle: document.getElementById("impostor-hint-toggle"),
  categoryGrid: document.getElementById("impostor-category-grid"),
  rolePanel: document.getElementById("impostor-role-panel"),
  roleProgress: document.getElementById("impostor-role-progress"),
  roleCategory: document.getElementById("impostor-role-category"),
  passText: document.getElementById("impostor-pass-text"),
  roleCard: document.getElementById("impostor-role-card"),
  roleText: document.getElementById("impostor-role-text"),
  showRole: document.getElementById("impostor-show-role"),
  nextRole: document.getElementById("impostor-next-role"),
  discussionCategory: document.getElementById("impostor-discussion-category"),
  timer: document.getElementById("impostor-timer"),
  voteList: document.getElementById("impostor-vote-list"),
  voteCategory: document.getElementById("impostor-vote-category"),
  voteCount: document.getElementById("impostor-vote-count"),
  revealButton: document.getElementById("impostor-reveal-button"),
  winnerText: document.getElementById("impostor-winner-text"),
  resultCategory: document.getElementById("impostor-result-category"),
  resultWord: document.getElementById("impostor-result-word"),
  resultImpostor: document.getElementById("impostor-result-impostor"),
  resultVoted: document.getElementById("impostor-result-voted"),
  guessBox: document.getElementById("impostor-guess-box"),
  guessInput: document.getElementById("impostor-guess-input"),
  guessResult: document.getElementById("impostor-guess-result"),
  leaderboard: document.getElementById("impostor-leaderboard")
};

const categoryIcons = {
  "Film & TV": "🎬",
  "Spel": "🎮",
  "Mat & Dryck": "🍕",
  "Kläder & Mode": "👕",
  "Sport": "⚽",
  "Platser & Resor": "✈️",
  "Skola & Jobb": "📚",
  "Teknik & Internet": "💻",
  "Musik & Kultur": "🎧",
  "Djur & Natur": "🌲"
};

const hintBank = {
  pizza: ["ost", "italien", "deg"],
  hamburgare: ["bröd", "kött", "snabbmat"],
  kebab: ["sås", "rulle", "grill"],
  tacos: ["fredag", "salsa", "skal"],
  pasta: ["sås", "italien", "spaghetti"],
  sushi: ["ris", "fisk", "soja"],
  ramen: ["nudlar", "buljong", "Japan"],
  glass: ["kallt", "strut", "sommar"],
  popcorn: ["bio", "salt", "film"],
  kaffe: ["koffein", "mugg", "morgon"],
  cola: ["läsk", "bubblor", "burk"],

  fotboll: ["mål", "boll", "lag"],
  basket: ["korg", "dribbling", "plan"],
  hockey: ["is", "klubba", "puck"],
  tennis: ["racket", "nät", "serve"],
  padel: ["glas", "racket", "dubbel"],
  golf: ["klubba", "green", "hål"],
  simning: ["vatten", "bassäng", "bana"],
  löpning: ["tempo", "skor", "mål"],
  mål: ["nät", "poäng", "skott"],
  domare: ["visselpipa", "regel", "match"],
  Barcelona: ["Camp Nou", "katalonien", "blåröd"],
  Tottenham: ["London", "spur", "stadion"],
  PSG: ["Paris", "stjärnor", "blå"],
  Milan: ["San Siro", "rödsvart", "italien"],
  Neymar: ["brasilien", "dribbling", "ytter"],
  Messi: ["Argentina", "vänsterfot", "nummer 10"],
  Ronaldo: ["Portugal", "målmaskin", "Siu"],

  hund: ["husdjur", "skäller", "valp"],
  katt: ["mjau", "husdjur", "klor"],
  häst: ["stall", "hov", "ridning"],
  ko: ["mjölk", "bondgård", "mu"],
  lejon: ["savann", "mane", "kung"],
  tiger: ["ränder", "rovdjur", "djungel"],
  elefant: ["snabel", "stor", "savann"],
  haj: ["hav", "fena", "tänder"],
  delfin: ["hav", "smart", "hoppar"],
  örn: ["vinge", "himmel", "klor"],
  orm: ["slingrar", "gift", "reptil"],
  bi: ["honung", "blomma", "surr"],
  skog: ["träd", "mossa", "natur"],
  sol: ["ljus", "värme", "sommar"],
  måne: ["natt", "himmel", "krater"],
  regn: ["moln", "blöt", "paraply"],
  snö: ["vinter", "kallt", "flinga"],

  skola: ["lektion", "lärare", "klassrum"],
  klassrum: ["bänk", "tavla", "lektion"],
  lärare: ["lektion", "betyg", "klass"],
  elev: ["läxa", "klass", "prov"],
  prov: ["frågor", "betyg", "plugga"],
  rast: ["paus", "skolgård", "kompis"],
  schema: ["tid", "lektion", "kalender"],
  jobb: ["lön", "chef", "kollega"],
  chef: ["ansvar", "kontor", "möte"],
  intervju: ["frågor", "jobb", "CV"],

  Spotify: ["musik", "spellista", "stream"],
  YouTube: ["video", "kanal", "stream"],
  TikTok: ["scroll", "video", "viral"],
  Discord: ["server", "chat", "voice"],
  Instagram: ["bild", "story", "följare"],
  iPhone: ["Apple", "mobil", "kamera"],
  Android: ["mobil", "Google", "system"],
  Samsung: ["mobil", "skärm", "Android"],
  dator: ["skärm", "tangentbord", "mus"],
  laptop: ["bärbar", "skärm", "tangentbord"],
  internet: ["wifi", "webb", "sök"],
  wifi: ["router", "signal", "internet"],
  AI: ["chatbot", "prompt", "smart"],
  ChatGPT: ["AI", "prompt", "chat"],
  JavaScript: ["kod", "webb", "script"],
  HTML: ["webb", "tagg", "struktur"],
  CSS: ["design", "färg", "layout"],

  musik: ["låt", "melodi", "artist"],
  låt: ["refräng", "vers", "beat"],
  album: ["skiva", "låtar", "artist"],
  rappare: ["flow", "bars", "beat"],
  DJ: ["klubb", "mix", "drop"],
  gitarr: ["strängar", "ackord", "solo"],
  piano: ["tangenter", "melodi", "klassisk"],
  konsert: ["scen", "publik", "biljett"],
  Eurovision: ["final", "scen", "länder"],

  tröja: ["ärm", "tyg", "outfit"],
  hoodie: ["huva", "mysig", "streetwear"],
  sneakers: ["skor", "sula", "streetwear"],
  jeans: ["denim", "byxor", "blå"],
  keps: ["huvud", "skärm", "sport"],
  klocka: ["tid", "handled", "accessoar"],
  fotbollströja: ["klubbmärke", "sponsor", "match"],
  sponsor: ["logga", "bröst", "tryck"],
  Nike: ["swoosh", "sport", "skor"],
  Adidas: ["ränder", "sport", "skor"],
  Gucci: ["lyx", "mode", "dyrt"],

  skräckfilm: ["mörker", "jumpscare", "rädsla"],
  komedi: ["skämt", "skratt", "humor"],
  actionfilm: ["explosion", "jakt", "hjälte"],
  thriller: ["spänning", "mysterium", "jakt"],
  bio: ["popcorn", "stol", "film"],
  skådespelare: ["roll", "scen", "kamera"],
  regissör: ["kamera", "scen", "film"],
  zombie: ["odöd", "skräck", "hjärna"],
  vampyr: ["blod", "natt", "tänder"],
  alien: ["rymd", "planet", "ufo"],
  drake: ["eld", "vingar", "fantasy"],

  Minecraft: ["block", "creeper", "diamant"],
  Roblox: ["avatar", "spel", "obby"],
  Fortnite: ["storm", "skin", "battle royale"],
  FIFA: ["fotboll", "mål", "kontroll"],
  AmongUs: ["impostor", "crew", "sus"],
  Valorant: ["agent", "spike", "aim"],
  kontroll: ["knappar", "konsol", "joystick"],
  headset: ["ljud", "mikrofon", "gaming"],
  boss: ["fiende", "level", "svår"],
  skin: ["utseende", "shop", "cosmetic"],

  Sverige: ["norden", "blågul", "Stockholm"],
  Spanien: ["sol", "Madrid", "semester"],
  Italien: ["pizza", "Rom", "pasta"],
  Japan: ["Tokyo", "anime", "sushi"],
  USA: ["New York", "stort", "Hollywood"],
  Stockholm: ["huvudstad", "Sverige", "stad"],
  Paris: ["Eiffeltorn", "Frankrike", "mode"],
  London: ["England", "buss", "Big Ben"],
  Tokyo: ["Japan", "neon", "stad"],
  strand: ["sand", "hav", "semester"],
  hotell: ["rum", "nyckelkort", "resa"]
};

let gameState = {
  currentScreen: "start",
  players: [],
  scores: {},
  selectedCategory: "",
  actualCategory: "",
  currentWord: "",
  impostorIndex: -1,
  currentPlayerIndex: 0,
  votes: {},
  winner: "",
  guessAwarded: false,
  impostorHintEnabled: false,
  currentHint: "",
  isAdminTestMode: false
};

let impostorTimerSeconds = 180;
let impostorTimerId = null;

function saveToLocalStorage() {
  localStorage.setItem("impostor-word-players", JSON.stringify(gameState.players));
  localStorage.setItem("impostor-word-scores", JSON.stringify(gameState.scores));
  localStorage.setItem("impostor-word-hint-enabled", gameState.impostorHintEnabled ? "true" : "false");
}

function loadFromLocalStorage() {
  try {
    gameState.players = JSON.parse(localStorage.getItem("impostor-word-players") || "[]");
    gameState.scores = JSON.parse(localStorage.getItem("impostor-word-scores") || "{}");
  } catch {
    gameState.players = [];
    gameState.scores = {};
  }
  gameState.players.forEach((player) => {
    if (gameState.scores[player] === undefined) gameState.scores[player] = 0;
  });
  gameState.impostorHintEnabled = localStorage.getItem("impostor-word-hint-enabled") === "true";
}

function getRandomWord(category) {
  return getRandomWordEntry(category).word;
}

function getRandomWordEntry(category) {
  const categories = category === "Alla kategorier" ? Object.keys(wordBank) : [category];
  const pickedCategory = categories[Math.floor(Math.random() * categories.length)];
  const words = wordBank[pickedCategory] || [];
  return {
    word: words[Math.floor(Math.random() * words.length)],
    category: pickedCategory
  };
}

function getRandomImpostor(players) {
  return Math.floor(Math.random() * players.length);
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getHint(word, category) {
  const normalizedWord = String(word).trim().toLowerCase();
  const directHints = hintBank[word] || hintBank[normalizedWord];
  if (directHints?.length) {
    const safeHints = directHints.filter((hint) => hint.toLowerCase() !== normalizedWord);
    if (safeHints.length) return pickRandom(safeHints);
  }

  const relatedWords = (wordBank[category] || [])
    .filter((item) => item.toLowerCase() !== normalizedWord)
    .filter((item) => Math.abs(item.length - word.length) <= 8);

  if (relatedWords.length) return pickRandom(relatedWords);

  const categoryHints = {
    "Film & TV": "Det har med film eller serier att göra.",
    "Spel": "Det har med gaming att göra.",
    "Mat & Dryck": "Det är något man kan äta eller dricka.",
    "Kläder & Mode": "Det har med kläder eller stil att göra.",
    "Sport": "Det har med sport att göra.",
    "Platser & Resor": "Det har med platser eller resor att göra.",
    "Skola & Jobb": "Det har med skola eller arbete att göra.",
    "Teknik & Internet": "Det har med teknik eller internet att göra.",
    "Musik & Kultur": "Det har med musik eller kultur att göra.",
    "Djur & Natur": "Det har med djur eller natur att göra."
  };
  return categoryHints[category] || `Kategori: ${category}`;
}

function setImpostorView(name) {
  gameState.currentScreen = name;
  Object.values(impostorEls.views).forEach((view) => view.classList.remove("active"));
  impostorEls.views[name].classList.add("active");
}

function renderImpostorPlayers() {
  impostorEls.playerList.innerHTML = gameState.players.map((player, index) => `
    <article class="impostor-player-card">
      <strong>${player}</strong>
      <button data-remove-impostor-player="${index}" aria-label="Ta bort ${player}">×</button>
    </article>
  `).join("");
  impostorEls.playerCount.textContent = `${gameState.players.length} spelare`;
  renderLeaderboard();
  saveToLocalStorage();
}

function renderImpostorCategories() {
  const categories = ["Alla kategorier", ...Object.keys(wordBank)];
  impostorEls.categoryGrid.innerHTML = categories.map((category) => `
    <button class="impostor-category-card" data-impostor-category="${category}">
      <span>${category === "Alla kategorier" ? "✨" : categoryIcons[category]}</span>
      <strong>${category}</strong>
    </button>
  `).join("");
}

function startNewRound(category = gameState.selectedCategory || "Alla kategorier") {
  const wordEntry = getRandomWordEntry(category);
  gameState.selectedCategory = category;
  gameState.actualCategory = wordEntry.category;
  gameState.currentWord = wordEntry.word;
  gameState.currentHint = getHint(gameState.currentWord, gameState.actualCategory);
  gameState.impostorHintEnabled = impostorEls.hintToggle.checked;
  gameState.impostorIndex = getRandomImpostor(gameState.players);
  gameState.currentPlayerIndex = 0;
  gameState.votes = {};
  gameState.winner = "";
  gameState.guessAwarded = false;
  impostorTimerSeconds = 180;
  pauseImpostorTimer();
  impostorEls.guessInput.value = "";
  impostorEls.guessResult.textContent = "";
  showRoleForPlayer(false);
  setImpostorView("role");
}

function showRoleForPlayer(reveal = true) {
  const player = gameState.players[gameState.currentPlayerIndex];
  const isLastPlayer = gameState.currentPlayerIndex === gameState.players.length - 1;
  impostorEls.passText.textContent = `Skicka mobilen till: ${player}`;
  impostorEls.roleProgress.textContent = `Spelare ${gameState.currentPlayerIndex + 1} av ${gameState.players.length}`;
  impostorEls.roleCategory.textContent = `Kategori: ${gameState.actualCategory}`;
  impostorEls.roleCard.classList.toggle("revealed", reveal);
  impostorEls.roleCard.classList.remove("player-role", "impostor-role");
  impostorEls.showRole.hidden = reveal;
  impostorEls.nextRole.hidden = !reveal;
  impostorEls.nextRole.textContent = isLastPlayer ? "Starta diskussion" : "Nästa spelare";
  if (!reveal) {
    impostorEls.roleText.innerHTML = "";
    impostorEls.rolePanel.classList.remove("role-revealed");
    impostorEls.rolePanel.classList.remove("role-switching");
    requestAnimationFrame(() => impostorEls.rolePanel.classList.add("role-switching"));
    return;
  }
  const isImpostor = gameState.currentPlayerIndex === gameState.impostorIndex;
  playSound("reveal");
  impostorEls.rolePanel.classList.add("role-revealed");
  impostorEls.roleCard.classList.add(isImpostor ? "impostor-role" : "player-role");
  impostorEls.roleText.innerHTML = isImpostor
    ? `<strong>DU ÄR IMPOSTOR</strong>${gameState.impostorHintEnabled ? `<small>Hint: ${gameState.currentHint}</small>` : ""}`
    : `<span>Ordet är:</span><strong>${gameState.currentWord}</strong>`;
}

function hideRoleAndNextPlayer() {
  impostorEls.roleCard.classList.remove("revealed");
  impostorEls.roleCard.classList.remove("player-role", "impostor-role");
  impostorEls.roleText.innerHTML = "";
  impostorEls.rolePanel.classList.remove("role-revealed");
  gameState.currentPlayerIndex += 1;
  if (gameState.currentPlayerIndex >= gameState.players.length) {
    impostorEls.discussionCategory.textContent = gameState.actualCategory;
    updateTimerDisplay();
    setImpostorView("discussion");
    playSound("gameStart");
    return;
  }
  showRoleForPlayer(false);
}

function updateTimerDisplay() {
  const minutes = String(Math.floor(impostorTimerSeconds / 60)).padStart(2, "0");
  const seconds = String(impostorTimerSeconds % 60).padStart(2, "0");
  impostorEls.timer.textContent = `${minutes}:${seconds}`;
}

function startDiscussionTimer() {
  if (impostorTimerId) return;
  playSound("gameStart");
  impostorTimerId = window.setInterval(() => {
    impostorTimerSeconds = Math.max(0, impostorTimerSeconds - 1);
    updateTimerDisplay();
    if (impostorTimerSeconds === 0) {
      pauseImpostorTimer();
      setImpostorView("vote");
      renderVotes();
      playSound("open");
    }
  }, 1000);
}

function pauseImpostorTimer() {
  if (impostorTimerId) window.clearInterval(impostorTimerId);
  impostorTimerId = null;
}

function submitVote(player) {
  gameState.votes[player] = (gameState.votes[player] || 0) + 1;
  renderVotes();
}

function renderVotes() {
  const totalVotes = Object.values(gameState.votes).reduce((sum, value) => sum + value, 0);
  impostorEls.voteCategory.textContent = `Kategori: ${gameState.actualCategory}`;
  impostorEls.voteCount.textContent = `${totalVotes} röster`;
  impostorEls.voteList.innerHTML = gameState.players.map((player) => `
    <button class="impostor-vote-card" data-impostor-vote="${player}">
      <strong>${player}</strong>
      <span>${gameState.votes[player] || 0} röster</span>
    </button>
  `).join("");
  impostorEls.revealButton.hidden = totalVotes === 0;
}

function majorityVoteTarget() {
  const entries = Object.entries(gameState.votes).sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] || "-";
}

function calculateWinner() {
  const votedPlayer = majorityVoteTarget();
  const impostor = gameState.players[gameState.impostorIndex];
  return votedPlayer === impostor ? "Gruppen vann!" : "Impostorn vann!";
}

function updateScores() {
  const impostor = gameState.players[gameState.impostorIndex];
  const groupWon = gameState.winner === "Gruppen vann!";
  gameState.players.forEach((player) => {
    if (gameState.scores[player] === undefined) gameState.scores[player] = 0;
    if (groupWon && player !== impostor) gameState.scores[player] += 1;
  });
  if (!groupWon) gameState.scores[impostor] = (gameState.scores[impostor] || 0) + 2;
  saveToLocalStorage();
}

function revealImpostor() {
  pauseImpostorTimer();
  const impostor = gameState.players[gameState.impostorIndex];
  const votedPlayer = majorityVoteTarget();
  gameState.winner = calculateWinner();
  updateScores();
  playSound(gameState.winner === "Gruppen vann!" ? "win" : "gameOver");
  impostorEls.winnerText.textContent = gameState.winner;
  impostorEls.resultCategory.textContent = gameState.actualCategory;
  impostorEls.resultWord.textContent = gameState.currentWord;
  impostorEls.resultImpostor.textContent = impostor;
  impostorEls.resultVoted.textContent = votedPlayer;
  impostorEls.guessBox.hidden = gameState.winner !== "Gruppen vann!";
  renderLeaderboard();
  setImpostorView("result");
}

function renderLeaderboard() {
  const rows = Object.entries(gameState.scores)
    .sort((a, b) => b[1] - a[1])
    .map(([name, score], index) => `<div><span>${index + 1}. ${name}</span><strong>${score}p</strong></div>`)
    .join("");
  impostorEls.leaderboard.innerHTML = rows || "<p>Inga poäng än.</p>";
}

function initImpostorGame() {
  loadFromLocalStorage();
  impostorEls.hintToggle.checked = gameState.impostorHintEnabled;
  renderImpostorPlayers();
  renderImpostorCategories();
  updateTimerDisplay();
  setImpostorView("start");
}

onClick("impostor-start-game", () => {
  renderImpostorPlayers();
  setImpostorView("players");
});
onClick("impostor-menu-button", () => showScreen("menu"));
onClick("impostor-back-start", () => setImpostorView("start"));
onClick("impostor-category-back", () => setImpostorView("players"));
onClick("impostor-rules-button", () => {
  impostorEls.rulesModal.hidden = false;
  playSound("open");
});
onClick("impostor-close-rules", () => {
  impostorEls.rulesModal.hidden = true;
  playSound("close");
});
onClick("impostor-add-player", () => {
  const name = impostorEls.playerInput.value.trim();
  if (!name || gameState.players.length >= 12) return;
  if (!gameState.players.includes(name)) gameState.players.push(name);
  if (gameState.scores[name] === undefined) gameState.scores[name] = 0;
  impostorEls.playerInput.value = "";
  impostorEls.playerError.hidden = true;
  renderImpostorPlayers();
});
impostorEls.playerInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") document.getElementById("impostor-add-player").click();
});
impostorEls.playerList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-impostor-player]");
  if (!button) return;
  gameState.players.splice(Number(button.dataset.removeImpostorPlayer), 1);
  renderImpostorPlayers();
});
onClick("impostor-players-next", () => {
  if (gameState.players.length < 3) {
    impostorEls.playerError.hidden = false;
    playSound("error");
    return;
  }
  renderImpostorCategories();
  setImpostorView("category");
});
impostorEls.categoryGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-impostor-category]");
  if (button) startNewRound(button.dataset.impostorCategory);
});
impostorEls.hintToggle.addEventListener("change", () => {
  gameState.impostorHintEnabled = impostorEls.hintToggle.checked;
  saveToLocalStorage();
});
onClick("impostor-random-category", () => {
  const categories = Object.keys(wordBank);
  startNewRound(categories[Math.floor(Math.random() * categories.length)]);
});
onClick("impostor-show-role", () => showRoleForPlayer(true));
impostorEls.roleCard.addEventListener("click", () => showRoleForPlayer(true));
onClick("impostor-next-role", hideRoleAndNextPlayer);
onClick("impostor-start-timer", startDiscussionTimer);
onClick("impostor-pause-timer", pauseImpostorTimer);
onClick("impostor-go-vote", () => {
  pauseImpostorTimer();
  renderVotes();
  setImpostorView("vote");
});
impostorEls.voteList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-impostor-vote]");
  if (button) submitVote(button.dataset.impostorVote);
});
onClick("impostor-reveal-button", revealImpostor);
onClick("impostor-submit-guess", () => {
  if (gameState.guessAwarded) return;
  const impostor = gameState.players[gameState.impostorIndex];
  const correct = impostorEls.guessInput.value.trim().toLowerCase() === gameState.currentWord.toLowerCase();
  if (correct) {
    playSound("success");
    gameState.guessAwarded = true;
    gameState.scores[impostor] = (gameState.scores[impostor] || 0) + 1;
    impostorEls.guessResult.textContent = "Rätt! Impostorn får bonuspoäng.";
    saveToLocalStorage();
    renderLeaderboard();
  } else {
    playSound("error");
    impostorEls.guessResult.textContent = "Fel gissning. Gruppen håller vinsten.";
  }
});
onClick("impostor-play-again", () => startNewRound(gameState.selectedCategory));
onClick("impostor-new-match", () => setImpostorView("players"));
onClick("impostor-result-start", () => setImpostorView("start"));
onClick("impostor-result-menu", () => showScreen("menu"));
onClick("impostor-reset-scores", () => {
  gameState.scores = Object.fromEntries(gameState.players.map((player) => [player, 0]));
  saveToLocalStorage();
  renderLeaderboard();
});
impostorEls.rulesModal.addEventListener("click", (event) => {
  if (event.target === impostorEls.rulesModal) {
    impostorEls.rulesModal.hidden = true;
    playSound("close");
  }
});
initImpostorGame();

const bankDefaults = {
  money: 0,
  totalEarned: 0,
  clickPower: 1,
  employeePower: 1,
  passiveBase: 0,
  multiplier: 1,
  rebirths: 0,
  level: 1,
  xp: 0,
  achievements: [],
  luckyClick: false,
  upgrades: {
    betterPress: { owned: 0, cost: 50 },
    goldBill: { owned: 0, cost: 500 },
    diamondBill: { owned: 0, cost: 5000 },
    employee: { owned: 0, cost: 100 },
    office: { owned: 0, cost: 1000 },
    ads: { owned: 0, cost: 2500 },
    atm: { owned: 0, cost: 10000 },
    app: { owned: 0, cost: 50000 },
    crypto: { owned: 0, cost: 250000 },
    worldBank: { owned: 0, cost: 5000000 }
  },
  special: {
    doubleUntil: 0,
    autoUntil: 0
  }
};

const upgradeDefs = [
  { id: "betterPress", name: "Bättre sedeltryck", desc: "+1 kr per klick", start: 50, scale: 1.55, apply: (s) => { s.clickPower += 1; } },
  { id: "goldBill", name: "Guldsedel", desc: "+8 kr per klick", start: 500, scale: 1.62, apply: (s) => { s.clickPower += 8; } },
  { id: "diamondBill", name: "Diamantsedel", desc: "+75 kr per klick", start: 5000, scale: 1.68, apply: (s) => { s.clickPower += 75; } },
  { id: "employee", name: "Anställ person", desc: "+1 automatisk arbetare", start: 100, scale: 1.26, apply: () => {} },
  { id: "office", name: "Bankkontor", desc: "Alla anställda tjänar mer", start: 1000, scale: 1.58, apply: (s) => { s.employeePower += 1; } },
  { id: "ads", name: "Reklamkampanj", desc: "+5 klick och +2 passivt", start: 2500, scale: 1.6, apply: (s) => { s.clickPower += 5; s.passiveBase += 2; } },
  { id: "atm", name: "Bankomat-nätverk", desc: "+75 kr per sekund", start: 10000, scale: 1.7, apply: (s) => { s.passiveBase += 75; } },
  { id: "app", name: "Digital bankapp", desc: "Multiplicerar all inkomst", start: 50000, scale: 1.85, apply: (s) => { s.multiplier += 0.25; } },
  { id: "crypto", name: "Kryptoinvestering", desc: "Hög passiv inkomst, helt cooked", start: 250000, scale: 1.9, apply: (s) => { s.passiveBase += 2500; } },
  { id: "worldBank", name: "Världsbank", desc: "Absurd global bonus", start: 5000000, scale: 2.2, apply: (s) => { s.clickPower += 50000; s.passiveBase += 100000; s.multiplier += 1; } }
];

const specialDefs = [
  { id: "double", name: "Dubbel inkomst i 30 sekunder", cost: 25000 },
  { id: "auto", name: "Auto-clicker i 20 sekunder", cost: 40000 },
  { id: "lucky", name: "Lucky click", cost: 75000 }
];

const achievementDefs = [
  { id: "firstClick", name: "Första klicket", test: (s) => s.totalEarned >= 1 },
  { id: "k1", name: "1 000 kr", test: (s) => s.totalEarned >= 1000 },
  { id: "k10", name: "10 000 kr", test: (s) => s.totalEarned >= 10000 },
  { id: "million", name: "1 miljon kr", test: (s) => s.totalEarned >= 1000000 },
  { id: "employees10", name: "10 anställda", test: (s) => s.upgrades.employee.owned >= 10 },
  { id: "employees67", name: "67 anställda", test: (s) => s.upgrades.employee.owned >= 67 },
  { id: "firstRebirth", name: "Första Rebirth", test: (s) => s.rebirths >= 1 }
];

let bank = loadBank();
const bankMoney = document.getElementById("bank-money");
const bankPerClick = document.getElementById("bank-per-click");
const bankPerSecond = document.getElementById("bank-per-second");
const bankRebirths = document.getElementById("bank-rebirths");
const bankLevel = document.getElementById("bank-level");
const bankXpText = document.getElementById("bank-xp-text");
const bankXpBar = document.getElementById("bank-xp-bar");
const bankMessage = document.getElementById("bank-message");
const cashButton = document.getElementById("cash-button");
const employeeGrid = document.getElementById("employee-grid");
const employeeCount = document.getElementById("employee-count");
const upgradeList = document.getElementById("upgrade-list");
const specialList = document.getElementById("special-list");
const activeBonuses = document.getElementById("active-bonuses");
const rebirthButton = document.getElementById("rebirth-button");
const rebirthInfo = document.getElementById("rebirth-info");
const rebirthModal = document.getElementById("rebirth-modal");

function loadBank() {
  try {
    const saved = JSON.parse(localStorage.getItem("pengabanken-save"));
    return mergeBank(bankDefaults, saved || {});
  } catch {
    return structuredClone(bankDefaults);
  }
}

function mergeBank(base, saved) {
  const merged = structuredClone(base);
  Object.assign(merged, saved);
  merged.upgrades = structuredClone(base.upgrades);
  Object.entries(saved.upgrades || {}).forEach(([key, value]) => {
    if (merged.upgrades[key]) Object.assign(merged.upgrades[key], value);
  });
  merged.special = { ...base.special, ...(saved.special || {}) };
  merged.achievements = Array.isArray(saved.achievements) ? saved.achievements : [];
  return merged;
}

function saveBank() {
  localStorage.setItem("pengabanken-save", JSON.stringify(bank));
}

function rebirthRequirement() {
  return 50000 * (25 ** bank.rebirths);
}

function rebirthBonus() {
  return 1 + bank.rebirths * 0.25;
}

function timedMultiplier() {
  return Date.now() < bank.special.doubleUntil ? 2 : 1;
}

function getBankMultiplier() {
  return bank.multiplier * rebirthBonus() * timedMultiplier();
}

function getBankPerClick() {
  return bank.clickPower * getBankMultiplier();
}

function getBankPerSecond() {
  const employeeIncome = bank.upgrades.employee.owned * bank.employeePower;
  return (employeeIncome + bank.passiveBase) * getBankMultiplier();
}

function gainBankMoney(amount, sourceElement) {
  bank.money += amount;
  bank.totalEarned += amount;
  addXp(amount);
  if (sourceElement) createFloatText(sourceElement, `+${formatKronor(amount)}`, "kr-float");
  checkAchievements();
  updateBank();
  saveBank();
}

function addXp(amount) {
  bank.xp += Math.max(1, Math.floor(amount / 10));
  let needed = bank.level * 100;
  while (bank.xp >= needed) {
    bank.xp -= needed;
    bank.level += 1;
    bank.clickPower += 1;
    bank.passiveBase += bank.level;
    showToast(`Level ${bank.level}! Liten bankbonus upplåst.`);
    needed = bank.level * 100;
  }
}

function createFloatText(source, text, className) {
  const rect = source.getBoundingClientRect();
  const float = document.createElement("span");
  float.className = `float-text ${className}`;
  float.textContent = text;
  float.style.left = `${rect.left + rect.width / 2}px`;
  float.style.top = `${rect.top + rect.height / 2}px`;
  document.body.appendChild(float);
  setTimeout(() => float.remove(), 950);
}

function renderUpgrades() {
  upgradeList.innerHTML = "";
  upgradeDefs.forEach((def) => {
    const data = bank.upgrades[def.id];
    const button = document.createElement("button");
    button.className = "upgrade";
    button.disabled = bank.money < data.cost;
    button.dataset.upgrade = def.id;
    button.innerHTML = `<span><strong>${def.name}</strong><small>${def.desc} · Äger ${formatNumber(data.owned)}</small></span><em>${formatKronor(data.cost)}</em>`;
    upgradeList.appendChild(button);
  });
}

function renderSpecials() {
  specialList.innerHTML = "";
  specialDefs.forEach((def) => {
    const button = document.createElement("button");
    button.className = "upgrade special-upgrade";
    button.disabled = bank.money < def.cost || (def.id === "lucky" && bank.luckyClick);
    const ownedText = def.id === "lucky" && bank.luckyClick ? "Aktiv permanent" : "Special";
    button.dataset.special = def.id;
    button.innerHTML = `<span><strong>${def.name}</strong><small>${ownedText}</small></span><em>${formatKronor(def.cost)}</em>`;
    specialList.appendChild(button);
  });
}

function renderEmployees() {
  employeeGrid.innerHTML = "";
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < bank.upgrades.employee.owned; i += 1) {
    const worker = document.createElement("span");
    worker.className = "worker-icon";
    worker.textContent = "👤";
    worker.title = `Anställd ${i + 1}`;
    fragment.appendChild(worker);
  }
  employeeGrid.appendChild(fragment);
  employeeCount.textContent = formatNumber(bank.upgrades.employee.owned);
}

function renderAchievements() {
  const grid = document.getElementById("achievement-grid");
  grid.innerHTML = "";
  achievementDefs.forEach((achievement) => {
    const unlocked = bank.achievements.includes(achievement.id);
    const item = document.createElement("div");
    item.className = `achievement ${unlocked ? "unlocked" : ""}`;
    item.textContent = unlocked ? `✓ ${achievement.name}` : `• ${achievement.name}`;
    grid.appendChild(item);
  });
}

function renderActiveBonuses() {
  const now = Date.now();
  const parts = [];
  if (now < bank.special.doubleUntil) parts.push(`Dubbel inkomst ${Math.ceil((bank.special.doubleUntil - now) / 1000)}s`);
  if (now < bank.special.autoUntil) parts.push(`Auto-clicker ${Math.ceil((bank.special.autoUntil - now) / 1000)}s`);
  if (bank.luckyClick) parts.push("Lucky click aktiv");
  activeBonuses.innerHTML = parts.map((part) => `<span>${part}</span>`).join("");
}

function checkAchievements() {
  achievementDefs.forEach((achievement) => {
    if (!bank.achievements.includes(achievement.id) && achievement.test(bank)) {
      bank.achievements.push(achievement.id);
      showToast(`Achievement: ${achievement.name}`);
    }
  });
}

function updateBank() {
  bankMoney.textContent = formatKronor(bank.money);
  bankPerClick.textContent = formatKronor(getBankPerClick());
  bankPerSecond.textContent = formatKronor(getBankPerSecond());
  bankRebirths.textContent = formatNumber(bank.rebirths);
  bankLevel.textContent = formatNumber(bank.level);
  const needed = bank.level * 100;
  bankXpText.textContent = `${formatNumber(bank.xp)} / ${formatNumber(needed)} XP`;
  bankXpBar.style.width = `${Math.min((bank.xp / needed) * 100, 100)}%`;
  const canRebirth = bank.money >= rebirthRequirement();
  rebirthButton.disabled = !canRebirth;
  rebirthInfo.textContent = canRebirth
    ? `Redo. Du får 1 Rebirth-poäng och permanent bonus.`
    : `Nästa Rebirth kräver ${formatKronor(rebirthRequirement())}. Varje poäng ger +25% all inkomst.`;
  renderUpgrades();
  renderSpecials();
  renderEmployees();
  renderAchievements();
  renderActiveBonuses();
}

cashButton.addEventListener("click", () => {
  cashButton.classList.remove("pop");
  requestAnimationFrame(() => cashButton.classList.add("pop"));
  let amount = getBankPerClick();
  if (bank.luckyClick && Math.random() < 0.08) {
    amount *= 10;
    bankMessage.textContent = "Lucky click! Ekonomin är helt cooked.";
    playSound("success");
  } else {
    const messages = ["Bro banken går crazy", "Du trycker pengar som en maskin", "Pengarna flyger in", "Ekonomin är helt cooked"];
    bankMessage.textContent = messages[Math.floor(Math.random() * messages.length)];
    playSound("cash");
  }
  gainBankMoney(amount, cashButton);
});

upgradeList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const def = upgradeDefs.find((item) => item.id === button.dataset.upgrade);
  const data = bank.upgrades[def.id];
  if (bank.money < data.cost) {
    playSound("error");
    return;
  }
  bank.money -= data.cost;
  data.owned += 1;
  def.apply(bank);
  data.cost = Math.ceil(data.cost * def.scale);
  if (def.id === "employee" && data.owned === 67) bankMessage.textContent = "67 anställda? Nu börjar imperiet.";
  else if (def.id === "crypto") bankMessage.textContent = "Kryptoinvestering köpt. Volatilt men vibe.";
  else bankMessage.textContent = `${def.name} köpt.`;
  updateBank();
  saveBank();
  playSound("success");
});

specialList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const def = specialDefs.find((item) => item.id === button.dataset.special);
  if (!def || bank.money < def.cost) {
    playSound("error");
    return;
  }
  if (def.id === "lucky" && bank.luckyClick) {
    playSound("error");
    return;
  }
  bank.money -= def.cost;
  if (def.id === "double") bank.special.doubleUntil = Date.now() + 30000;
  if (def.id === "auto") bank.special.autoUntil = Date.now() + 20000;
  if (def.id === "lucky") bank.luckyClick = true;
  bankMessage.textContent = `${def.name} aktiverad.`;
  updateBank();
  saveBank();
  playSound("success");
});

document.getElementById("bank-reset-button").addEventListener("click", () => {
  localStorage.removeItem("pengabanken-save");
  bank = structuredClone(bankDefaults);
  bankMessage.textContent = "Spelet är återställt.";
  updateBank();
});

rebirthButton.addEventListener("click", () => {
  if (bank.money >= rebirthRequirement()) {
    rebirthModal.hidden = false;
    playSound("open");
  }
});

document.getElementById("cancel-rebirth").addEventListener("click", () => {
  rebirthModal.hidden = true;
  playSound("close");
});

document.getElementById("confirm-rebirth").addEventListener("click", () => {
  bank.rebirths += 1;
  const savedRebirths = bank.rebirths;
  localStorage.removeItem("pengabanken-save");
  bank = structuredClone(bankDefaults);
  bank.rebirths = savedRebirths;
  rebirthModal.hidden = true;
  bankMessage.textContent = `Rebirth klar. Permanent bonus: x${rebirthBonus().toFixed(2)}.`;
  checkAchievements();
  updateBank();
  saveBank();
  playSound("win");
});

rebirthModal.addEventListener("click", (event) => {
  if (event.target === rebirthModal) {
    rebirthModal.hidden = true;
    playSound("close");
  }
});

setInterval(() => {
  if (!screens.clicker.classList.contains("active")) return;
  const secondsIncome = getBankPerSecond();
  if (secondsIncome > 0) gainBankMoney(secondsIncome, null);
  if (Date.now() < bank.special.autoUntil) gainBankMoney(getBankPerClick(), cashButton);
  renderActiveBonuses();
}, 1000);

setInterval(saveBank, 5000);

const fortune = 778100000000;
const spendItems = [
  { name: "Big Mac", price: 6, icon: "🍔", image: "https://source.unsplash.com/640x420/?burger,fast-food" },
  { name: "iPhone", price: 1200, icon: "📱", image: "https://source.unsplash.com/640x420/?smartphone,iphone" },
  { name: "Gamingdator", price: 3000, icon: "🖥️", image: "https://source.unsplash.com/640x420/?gaming-pc,computer" },
  { name: "Märkesskor", price: 1500, icon: "👟", image: "https://source.unsplash.com/640x420/?designer-sneakers,shoes" },
  { name: "Fotbollströja", price: 120, icon: "👕", image: "https://source.unsplash.com/640x420/?football-jersey,soccer-shirt" },
  { name: "Tesla Model S", price: 90000, icon: "🚗", image: "https://source.unsplash.com/640x420/?electric-car,luxury-car" },
  { name: "Cybertruck", price: 100000, icon: "🛻", image: "https://source.unsplash.com/640x420/?futuristic-truck,electric-truck" },
  { name: "Privat kock i ett år", price: 250000, icon: "🧑‍🍳", image: "https://source.unsplash.com/640x420/?private-chef,fine-dining" },
  { name: "Herrgård", price: 25000000, icon: "🏰", image: "https://source.unsplash.com/640x420/?mansion,luxury-house" },
  { name: "Superyacht", price: 300000000, icon: "🛥️", image: "https://source.unsplash.com/640x420/?superyacht,luxury-yacht" },
  { name: "Privatjet", price: 70000000, icon: "🛩️", image: "https://source.unsplash.com/640x420/?private-jet,luxury-plane" },
  { name: "Fotbollsklubb", price: 2000000000, icon: "⚽", image: "https://source.unsplash.com/640x420/?football-stadium,soccer" },
  { name: "Raketuppskjutning", price: 100000000, icon: "🚀", image: "https://source.unsplash.com/640x420/?rocket-launch,space" },
  { name: "Privat ö", price: 500000000, icon: "🏝️", image: "https://source.unsplash.com/640x420/?private-island,tropical" },
  { name: "Skyskrapa", price: 1500000000, icon: "🏙️", image: "https://source.unsplash.com/640x420/?skyscraper,city" },
  { name: "Köp Twitter/X igen", price: 44000000000, icon: "𝕏", image: "https://source.unsplash.com/640x420/?social-media,technology-headquarters" },
  { name: "Marskoloni startpaket", price: 100000000000, icon: "🪐", image: "https://source.unsplash.com/640x420/?mars,space-colony" }
].map((item, id) => ({ ...item, id, owned: 0 }));

const remainingMoneyElement = document.getElementById("remaining-money");
const spentMoneyElement = document.getElementById("spent-money");
const spentPercentElement = document.getElementById("spent-percent");
const spendProgress = document.getElementById("spend-progress");
const spendMessage = document.getElementById("spend-message");
const itemsGrid = document.getElementById("items-grid");
const sortSelect = document.getElementById("sort-select");
let sortMode = "cheap";
let displayedRemaining = fortune;
let displayedSpent = 0;

function getSpent() {
  return spendItems.reduce((sum, item) => sum + item.price * item.owned, 0);
}

function getRemaining() {
  return fortune - getSpent();
}

function compactDollars(value) {
  if (value >= 1000000000) return `-$${(value / 1000000000).toFixed(value >= 10000000000 ? 0 : 1)}B`;
  if (value >= 1000000) return `-$${(value / 1000000).toFixed(0)}M`;
  if (value >= 1000) return `-$${(value / 1000).toFixed(0)}K`;
  return `-$${value}`;
}

function animateNumber(from, to, duration, formatter, onUpdate) {
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - ((1 - progress) ** 3);
    onUpdate(formatter(from + (to - from) * eased));
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function getSpendMessage(item, quantity) {
  const total = item.price * quantity;
  if (item.name === "Marskoloni startpaket") return "Mars fick precis en ganska dyr välkomstpresent.";
  if (item.name === "Köp Twitter/X igen") return "Internet håller andan. Igen.";
  if (total >= 10000000000) return "Pengarna rullar nu.";
  if (total >= 1000000000) return "Miljardnivå upplåst. Plånboken märkte knappt något.";
  if (total >= 100000000) return "Nu börjar kvittot bli längre än en raket.";
  if (quantity === 10) return `Du köpte 10 x ${item.name}. Effektivt och farligt satisfying.`;
  return `Du köpte ${item.name}.`;
}

function createSpendEffect(button, amount) {
  const rect = button.getBoundingClientRect();
  for (let i = 0; i < 5; i += 1) {
    const float = document.createElement("span");
    float.className = "spend-float";
    float.textContent = i === 0 ? compactDollars(amount) : "💸";
    float.style.left = `${rect.left + rect.width / 2 + (Math.random() * 70 - 35)}px`;
    float.style.top = `${rect.top + rect.height / 2}px`;
    document.body.appendChild(float);
    setTimeout(() => float.remove(), 1100);
  }
}

function flashNoMoney(button) {
  button.classList.remove("shake");
  requestAnimationFrame(() => button.classList.add("shake"));
  spendMessage.textContent = ["Inte råd än!", "Elons pengar räcker inte bro", "För dyrt just nu"][Math.floor(Math.random() * 3)];
  playSound("error");
}

function renderSpendItems() {
  const sorted = [...spendItems].sort((a, b) => sortMode === "cheap" ? a.price - b.price : b.price - a.price);
  itemsGrid.innerHTML = "";
  const remaining = getRemaining();
  const fragment = document.createDocumentFragment();

  sorted.forEach((item) => {
    const card = document.createElement("article");
    card.className = "item-card";
    card.dataset.id = item.id;
    card.innerHTML = `
      <div class="item-photo">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <span>${item.icon}</span>
      </div>
      <div class="item-top">
        <span class="item-icon">${item.icon}</span>
        <div>
          <h3>${item.name}</h3>
          <p>${formatDollars(item.price)}</p>
        </div>
      </div>
      <div class="owned-row"><span>Du äger</span><strong>${formatNumber(item.owned)}</strong></div>
      <div class="item-actions">
        <button data-action="buy" data-id="${item.id}">Köp</button>
        <button data-action="buy10" data-id="${item.id}">Köp 10</button>
        <button data-action="sell" data-id="${item.id}">Sälj</button>
      </div>
    `;
    card.querySelector('[data-action="buy"]').classList.toggle("cant-afford", remaining < item.price);
    card.querySelector('[data-action="buy10"]').classList.toggle("cant-afford", remaining < item.price * 10);
    card.querySelector('[data-action="sell"]').disabled = item.owned <= 0;
    fragment.appendChild(card);
  });
  itemsGrid.appendChild(fragment);
}

function updateSpendGame(animated = true) {
  const spent = getSpent();
  const remaining = getRemaining();
  const percent = (spent / fortune) * 100;

  if (animated) {
    animateNumber(displayedRemaining, remaining, 520, formatDollars, (value) => { remainingMoneyElement.textContent = value; });
    animateNumber(displayedSpent, spent, 520, formatDollars, (value) => { spentMoneyElement.textContent = value; });
  } else {
    remainingMoneyElement.textContent = formatDollars(remaining);
    spentMoneyElement.textContent = formatDollars(spent);
  }
  displayedRemaining = remaining;
  displayedSpent = spent;
  spentPercentElement.textContent = `${percent.toFixed(4)}%`;
  spendProgress.style.width = `${Math.min(percent, 100)}%`;
  renderSpendItems();
}

function changeItem(id, quantity, button) {
  const item = spendItems.find((entry) => entry.id === id);
  if (!item) return;
  const cost = item.price * Math.abs(quantity);
  const card = button.closest(".item-card");

  if (quantity > 0) {
    if (getRemaining() < cost) {
      flashNoMoney(button);
      return;
    }
    item.owned += quantity;
    spendMessage.textContent = getSpendMessage(item, quantity);
    playSound(cost >= 10000000000 ? "win" : "cash");
    createSpendEffect(button, cost);
    button.classList.add("bounce");
    card.classList.add("purchased");
    spendProgress.classList.add("pulse");
    if (cost >= 10000000000) showMegaBanner("MEGAKÖP!", `Du spenderade ${formatDollars(cost)}. Pengarna rullar nu!`);
    setTimeout(() => {
      button.classList.remove("bounce");
      card.classList.remove("purchased");
      spendProgress.classList.remove("pulse");
    }, 650);
  } else if (item.owned > 0) {
    item.owned -= 1;
    spendMessage.textContent = `Du sålde ${item.name}. Pengarna är tillbaka.`;
    playSound("click");
  }

  updateSpendGame(true);
}

itemsGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "buy") changeItem(id, 1, button);
  if (button.dataset.action === "buy10") changeItem(id, 10, button);
  if (button.dataset.action === "sell") changeItem(id, -1, button);
});

sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value;
  renderSpendItems();
});

document.getElementById("spend-reset-button").addEventListener("click", () => {
  spendItems.forEach((item) => { item.owned = 0; });
  spendMessage.textContent = "Återställt. Elon har alla pengar igen.";
  updateSpendGame(true);
});

updateBank();
updateSpendGame(false);

const kitPatterns = ["Enfärgad", "Vertikala ränder", "Horisontella ränder", "Diagonal stripe", "Fade gradient", "Halva-halva", "Retrostil", "Camo", "Minimal clean"];
const premiumPatterns = ["Gold trim", "Neon grid"];
const fanLines = ["Clean kit bro", "Champions League vibes", "This is cold", "Too much going on 😭", "Instant classic", "Stadium shop would sell out"];
const dailyChallenges = [
  "Skapa en retro 90s tröja",
  "Skapa en Barcelona-inspirerad tröja",
  "Skapa ett helsvart elite kit",
  "Skapa en landslagströja",
  "Gör världens fulaste kit"
];
const communityKits = [
  { name: "Tokyo Volt", likes: 812, colors: ["#00f5d4", "#111316"] },
  { name: "Nordic Ice", likes: 654, colors: ["#e8fbff", "#58c7d8"] },
  { name: "Lagos Fire", likes: 590, colors: ["#ff6f91", "#ffc857"] }
];

const kitState = {
  mode: "free",
  front: true,
  player: false,
  created: 0,
  fans: 0,
  coins: 0,
  saved: [],
  unlocked: [],
  likes: {},
  design: {
    club: "Sannheim FC",
    type: "Hemma",
    template: "Modern slim fit",
    primary: "#d71920",
    secondary: "#ffffff",
    accent: "#ffc857",
    shorts: "#101114",
    socks: "#d71920",
    pattern: "Vertikala ränder",
    collar: "Rund hals",
    sleeves: "Kontrastfärg",
    sponsor: "SANNHEIM BANK",
    sponsorStyle: "Bold",
    badge: "Shield",
    initials: "SFC",
    brand: "Nova",
    player: "SANNHEIM",
    number: "10",
    font: "Block"
  }
};

const kitEls = {
  modeMenu: document.getElementById("kit-mode-menu"),
  app: document.getElementById("kit-app"),
  modeLabel: document.getElementById("kit-mode-label"),
  challenge: document.getElementById("kit-challenge-title"),
  fans: document.getElementById("kit-fans"),
  coins: document.getElementById("kit-coins"),
  created: document.getElementById("kit-created-count"),
  pattern: document.getElementById("kit-pattern"),
  canvas: document.getElementById("kit-canvas"),
  svg: document.getElementById("kit-svg-wrap"),
  rotationControls: document.querySelector(".rotation-controls"),
  autoSpinButton: document.getElementById("auto-spin-button"),
  clubTitle: document.getElementById("club-title"),
  reaction: document.getElementById("kit-reaction"),
  rating: document.getElementById("rating-lines"),
  saved: document.getElementById("saved-kits"),
  market: document.getElementById("market-list"),
  unlocks: document.getElementById("unlock-list"),
  stage: document.getElementById("kit-stage"),
  stadium: document.getElementById("stadium-bg"),
  playerBody: document.getElementById("player-body"),
  shorts: document.getElementById("kit-shorts"),
  socks: document.getElementById("kit-socks")
};

const kitRotation = {
  x: 2,
  y: 0,
  targetX: 2,
  targetY: 0,
  velocityY: 0,
  dragging: false,
  lastX: 0,
  lastY: 0,
  auto: false
};
let kitRotationFrame = null;

const kitThree = {
  enabled: false,
  ready: false,
  loading: false,
  loaded: false,
  autoSpin: false,
  THREE: null,
  renderer: null,
  scene: null,
  camera: null,
  controls: null,
  model: null,
  jerseyMeshes: [],
  texture: null,
  material: null,
  textureCanvas: document.createElement("canvas"),
  textureCtx: null
};

kitThree.textureCanvas.width = 2048;
kitThree.textureCanvas.height = 2048;
kitThree.textureCtx = kitThree.textureCanvas.getContext("2d");

const kitInputs = {
  club: document.getElementById("club-name"),
  type: document.getElementById("kit-type"),
  template: document.getElementById("kit-template"),
  primary: document.getElementById("primary-color"),
  secondary: document.getElementById("secondary-color"),
  accent: document.getElementById("accent-color"),
  shorts: document.getElementById("shorts-color"),
  socks: document.getElementById("socks-color"),
  collar: document.getElementById("kit-collar"),
  sleeves: document.getElementById("kit-sleeves"),
  brand: document.getElementById("kit-brand"),
  sponsor: document.getElementById("kit-sponsor"),
  sponsorStyle: document.getElementById("sponsor-style"),
  badge: document.getElementById("kit-badge"),
  initials: document.getElementById("kit-initials"),
  player: document.getElementById("player-name"),
  number: document.getElementById("player-number"),
  font: document.getElementById("kit-font")
};

function loadKitState() {
  try {
    const saved = JSON.parse(localStorage.getItem("kit-creator-save"));
    if (!saved) return;
    Object.assign(kitState, saved);
    kitState.design = { ...kitState.design, ...(saved.design || {}) };
  } catch {}
}

function saveKitState() {
  localStorage.setItem("kit-creator-save", JSON.stringify({
    created: kitState.created,
    fans: kitState.fans,
    coins: kitState.coins,
    saved: kitState.saved,
    unlocked: kitState.unlocked,
    likes: kitState.likes,
    design: kitState.design
  }));
}

function normalizeRotation(angle) {
  let value = angle % 360;
  if (value > 180) value -= 360;
  if (value < -180) value += 360;
  return value;
}

function syncKitSideFromRotation() {
  const backVisible = Math.abs(normalizeRotation(kitRotation.targetY)) > 100;
  if (kitState.front === !backVisible) return;
  kitState.front = !backVisible;
  document.getElementById("kit-view-button").textContent = kitState.front ? "Visa baksida" : "Visa framsida";
  renderKit();
}

function setKitAngle(y, x = 2) {
  kitRotation.targetY = y;
  kitRotation.targetX = x;
  kitRotation.velocityY = 0;
  syncKitSideFromRotation();
}

function updateKitRotation() {
  if (document.hidden || currentScreenName !== "kit") {
    kitRotationFrame = null;
    return;
  }

  if (kitRotation.auto) {
    kitRotation.targetY += 0.32;
    syncKitSideFromRotation();
  }

  if (kitThree.enabled) {
    kitRotationFrame = requestAnimationFrame(updateKitRotation);
    return;
  }

  kitRotation.y += (kitRotation.targetY - kitRotation.y) * 0.12;
  kitRotation.x += (kitRotation.targetX - kitRotation.x) * 0.12;
  kitRotation.velocityY *= 0.92;
  if (!kitRotation.dragging && Math.abs(kitRotation.velocityY) > 0.01 && !kitRotation.auto) {
    kitRotation.targetY += kitRotation.velocityY;
  }

  const sideAmount = Math.min(Math.abs(Math.sin((kitRotation.y * Math.PI) / 180)), 0.92);
  const light = 1 - sideAmount * 0.22;
  const sideOpacity = Math.min(sideAmount * 1.35, 1);
  const sideShift = Math.sin((kitRotation.y * Math.PI) / 180) * 34;
  kitEls.svg.style.setProperty("--kit-rotate-y", `${kitRotation.y}deg`);
  kitEls.svg.style.setProperty("--kit-rotate-x", `${kitRotation.x}deg`);
  kitEls.svg.style.setProperty("--kit-scale-x", `${Math.max(0.42, 1 - sideAmount * 0.42)}`);
  kitEls.svg.style.setProperty("--kit-light", light.toFixed(2));
  kitEls.svg.style.setProperty("--kit-side-opacity", sideOpacity.toFixed(2));
  kitEls.svg.style.setProperty("--kit-side-shift", `${sideShift.toFixed(1)}px`);
  kitEls.shorts.style.setProperty("--kit-rotate-y", `${kitRotation.y * 0.85}deg`);
  kitEls.socks.style.setProperty("--kit-rotate-y", `${kitRotation.y * 0.72}deg`);
  kitEls.stage.style.setProperty("--model-shadow-x", `${(sideShift * 0.35).toFixed(1)}px`);
  drawKit3D();
  kitRotationFrame = requestAnimationFrame(updateKitRotation);
}

function startKitRotationLoop() {
  if (kitRotationFrame || document.hidden) return;
  kitRotationFrame = requestAnimationFrame(updateKitRotation);
}

async function initThreeKitPreview() {
  kitThree.enabled = false;
}

function resizeThreeKitPreview() {
  if (!kitThree.renderer || !kitThree.camera || !kitEls.threeViewer) return;
  const rect = kitEls.threeViewer.getBoundingClientRect();
  const width = Math.max(320, rect.width);
  const height = Math.max(420, rect.height);
  kitThree.camera.aspect = width / height;
  kitThree.camera.updateProjectionMatrix();
  kitThree.renderer.setSize(width, height, false);
}

function fitThreeModel() {
  if (!kitThree.THREE || !kitThree.model) return;
  const THREE = kitThree.THREE;
  const box = new THREE.Box3().setFromObject(kitThree.model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  kitThree.model.position.sub(center);
  const maxAxis = Math.max(size.x, size.y, size.z) || 1;
  kitThree.model.scale.setScalar(2.85 / maxAxis);
  kitThree.controls.target.set(0, 0.02, 0);
}

function animateThreeKitPreview() {
  if (!kitThree.renderer || !kitThree.scene || !kitThree.camera) return;
  requestAnimationFrame(animateThreeKitPreview);
  if (kitThree.autoSpin && kitThree.model) {
    kitThree.model.rotation.y += 0.008;
    kitRotation.targetY = kitThree.THREE.MathUtils.radToDeg(kitThree.model.rotation.y);
    syncKitSideFromRotation();
  }
  if (kitThree.controls) kitThree.controls.update();
  kitThree.renderer.render(kitThree.scene, kitThree.camera);
}

function drawTexturePattern(ctx, width, height) {
  const d = kitState.design;
  if (d.pattern === "Vertikala ränder") {
    for (let x = 0; x < width; x += 180) {
      ctx.fillStyle = Math.floor(x / 180) % 2 ? d.secondary : d.primary;
      ctx.fillRect(x, 0, 180, height);
    }
  } else if (d.pattern === "Horisontella ränder") {
    for (let y = 0; y < height; y += 150) {
      ctx.fillStyle = Math.floor(y / 150) % 2 ? d.secondary : d.primary;
      ctx.fillRect(0, y, width, 150);
    }
  } else if (d.pattern === "Diagonal stripe") {
    ctx.fillStyle = d.secondary;
    ctx.beginPath();
    ctx.moveTo(-180, height);
    ctx.lineTo(280, height);
    ctx.lineTo(width + 180, 0);
    ctx.lineTo(width - 280, 0);
    ctx.closePath();
    ctx.fill();
  } else if (d.pattern === "Fade gradient") {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, d.primary);
    gradient.addColorStop(0.55, d.primary);
    gradient.addColorStop(1, d.secondary);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  } else if (d.pattern === "Halva-halva") {
    ctx.fillStyle = d.secondary;
    ctx.fillRect(width / 2, 0, width / 2, height);
  } else if (d.pattern === "Retrostil") {
    ctx.fillStyle = d.secondary;
    for (let y = 120; y < height; y += 360) ctx.fillRect(0, y, width, 72);
    ctx.fillStyle = d.accent;
    for (let x = 100; x < width; x += 380) ctx.fillRect(x, 0, 28, height);
  } else if (d.pattern === "Camo") {
    for (let i = 0; i < 56; i += 1) {
      ctx.fillStyle = [d.secondary, d.accent, shadeColor(d.primary, 0.72)][i % 3];
      ctx.globalAlpha = i % 3 === 1 ? 0.34 : 0.52;
      ctx.beginPath();
      const x = Math.random() * width;
      const y = Math.random() * height;
      ctx.ellipse(x, y, 160 + Math.random() * 120, 70 + Math.random() * 90, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (d.pattern === "Minimal clean") {
    ctx.strokeStyle = d.accent;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(260, 330);
    ctx.bezierCurveTo(640, 460, 1390, 460, 1788, 330);
    ctx.stroke();
  } else if (d.pattern === "Gold trim") {
    ctx.strokeStyle = "#ffd56a";
    ctx.lineWidth = 34;
    ctx.strokeRect(110, 110, width - 220, height - 220);
  } else if (d.pattern === "Neon grid") {
    ctx.strokeStyle = d.accent;
    ctx.lineWidth = 8;
    ctx.globalAlpha = 0.42;
    for (let x = 0; x < width; x += 170) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 170) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawTextureText(ctx, text, x, y, size, color, options = {}) {
  const clean = String(text || "").toUpperCase().slice(0, options.max || 18);
  if (!clean) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(options.rotate || 0);
  ctx.font = `${options.weight || 900} ${size}px ${options.font || "Arial Black, Arial, sans-serif"}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(255,255,255,.22)";
  ctx.shadowBlur = options.gloss ? 14 : 3;
  ctx.strokeStyle = options.stroke || "rgba(0,0,0,.34)";
  ctx.lineWidth = Math.max(4, size * (options.strokeWidth || 0.075));
  ctx.fillStyle = color;
  ctx.strokeText(clean, 0, 0);
  ctx.fillText(clean, 0, 0);
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#fff";
  ctx.fillText(clean, -size * 0.018, -size * 0.08);
  ctx.restore();
}

function drawTextureBadge(ctx, x, y, radius) {
  const d = kitState.design;
  const label = d.initials.slice(0, 3).toUpperCase();
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(0,0,0,.42)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = d.accent;
  ctx.strokeStyle = "rgba(255,255,255,.72)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (d.badge === "Diamond") {
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius, 0);
    ctx.lineTo(0, radius);
    ctx.lineTo(-radius, 0);
  } else if (d.badge === "Circle" || d.badge === "Glow Badge") {
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
  } else {
    ctx.moveTo(-radius * 0.85, -radius * 0.82);
    ctx.lineTo(radius * 0.85, -radius * 0.82);
    ctx.lineTo(radius * 0.7, radius * 0.28);
    ctx.quadraticCurveTo(0, radius * 1.05, -radius * 0.7, radius * 0.28);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * (0.36 + i * 0.12), 0, Math.PI * 2);
    ctx.stroke();
  }
  drawTextureText(ctx, label, 0, radius * 0.04, radius * 0.5, "#111316", { stroke: "rgba(255,255,255,.18)", strokeWidth: 0.02, max: 3 });
  ctx.restore();
}

function updateKitTexture() {
  if (!kitThree.textureCtx || !kitThree.texture) return;
  const ctx = kitThree.textureCtx;
  const d = kitState.design;
  const width = kitThree.textureCanvas.width;
  const height = kitThree.textureCanvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = d.primary;
  ctx.fillRect(0, 0, width, height);
  drawTexturePattern(ctx, width, height);

  const sleeveColor = d.sleeves === "Kontrastfärg" ? d.secondary : d.sleeves === "Fade sleeves" ? shadeColor(d.primary, 1.12) : d.primary;
  ctx.fillStyle = sleeveColor;
  ctx.fillRect(0, 0, 320, height);
  ctx.fillRect(width - 320, 0, 320, height);
  if (d.sleeves === "Stripe sleeves") {
    ctx.fillStyle = d.accent;
    ctx.fillRect(90, 0, 42, height);
    ctx.fillRect(width - 132, 0, 42, height);
  }

  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  for (let y = 0; y < height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y + Math.sin(y * 0.012) * 8);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 4200; i += 1) {
    const x = (i * 47) % width;
    const y = (i * 83) % height;
    ctx.fillRect(x, y, 2, 1);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(0,0,0,.36)";
  ctx.lineWidth = 8;
  ctx.setLineDash([24, 18]);
  ctx.beginPath();
  ctx.moveTo(320, 120);
  ctx.bezierCurveTo(540, 280, 540, 1760, 370, 1970);
  ctx.moveTo(width - 320, 120);
  ctx.bezierCurveTo(width - 540, 280, width - 540, 1760, width - 370, 1970);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = d.accent;
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(690, 190);
  ctx.quadraticCurveTo(1024, 330, 1358, 190);
  ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,.42)";
  ctx.lineWidth = 10;
  ctx.stroke();

  drawTextureBadge(ctx, 760, 620, 82);
  drawTextureText(ctx, d.brand.slice(0, 1), 1278, 620, 96, d.accent, { strokeWidth: 0.05, gloss: true, max: 1 });
  drawTextureText(ctx, d.sponsor, 1024, 885, d.sponsor.length > 13 ? 82 : 104, d.secondary, { gloss: true, max: 18 });
  drawTextureText(ctx, d.player, 1024, 1320, 108, d.secondary, { max: 14, strokeWidth: 0.055 });
  drawTextureText(ctx, d.number, 1024, 1570, 300, d.secondary, { max: 2, strokeWidth: 0.04 });

  const shadow = ctx.createRadialGradient(1024, 760, 160, 1024, 940, 980);
  shadow.addColorStop(0, "rgba(255,255,255,.18)");
  shadow.addColorStop(0.46, "rgba(255,255,255,.03)");
  shadow.addColorStop(1, "rgba(0,0,0,.24)");
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, width, height);

  kitThree.texture.needsUpdate = true;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const value = parseInt(clean.length === 3 ? clean.split("").map((x) => x + x).join("") : clean, 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function mixColor(a, b, amount) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(ca.r + (cb.r - ca.r) * amount)}, ${Math.round(ca.g + (cb.g - ca.g) * amount)}, ${Math.round(ca.b + (cb.b - ca.b) * amount)})`;
}

function shadeColor(color, shade) {
  const c = color.startsWith("#") ? hexToRgb(color) : null;
  if (!c) return color;
  const lift = shade > 1 ? 255 : 0;
  const amount = Math.abs(shade - 1);
  return `rgb(${Math.round(c.r + (lift - c.r) * amount)}, ${Math.round(c.g + (lift - c.g) * amount)}, ${Math.round(c.b + (lift - c.b) * amount)})`;
}

function nudgeColor(color, amount) {
  if (!color.startsWith("#")) return color;
  return mixColor(color, amount > 0 ? "#ffffff" : "#000000", Math.min(0.16, Math.abs(amount)));
}

function rotate3D(point) {
  const ry = (kitRotation.y * Math.PI) / 180;
  const rx = (kitRotation.x * Math.PI) / 180;
  const cosy = Math.cos(ry);
  const siny = Math.sin(ry);
  const cosx = Math.cos(rx);
  const sinx = Math.sin(rx);
  const x = point.x * cosy + point.z * siny;
  const z1 = -point.x * siny + point.z * cosy;
  const y = point.y * cosx - z1 * sinx;
  const z = point.y * sinx + z1 * cosx;
  return { x, y, z };
}

function project3D(point, width, height) {
  const rotated = rotate3D(point);
  const focal = 5.4;
  const scale = Math.min(width, height) * 0.22;
  const perspective = focal / (focal - rotated.z);
  return {
    x: width / 2 + rotated.x * scale * perspective,
    y: height / 2 + rotated.y * scale * perspective + 12,
    z: rotated.z,
    perspective
  };
}

function torsoWidth(v) {
  const template = kitState.design.template;
  const shoulder = template.includes("Streetwear") ? 1.62 : template.includes("Retro") ? 1.5 : template.includes("Elite") ? 1.28 : 1.38;
  const waist = template.includes("Streetwear") ? 1.22 : template.includes("Retro") ? 1.14 : template.includes("Elite") ? 0.86 : 0.98;
  const hem = template.includes("Streetwear") ? 1.34 : template.includes("Retro") ? 1.24 : template.includes("Elite") ? 0.94 : 1.08;
  if (v < 0.18) return shoulder - (shoulder - 1.18) * (v / 0.18);
  if (v < 0.72) return 1.18 - (1.18 - waist) * ((v - 0.18) / 0.54);
  return waist + (hem - waist) * ((v - 0.72) / 0.28);
}

function torsoPoint(u, v, side = 1) {
  const width = torsoWidth(v);
  const y = -1.72 + v * 3.38;
  const curve = 0.28 * (1 - Math.abs(u) ** 1.8);
  const rib = Math.sin(v * Math.PI * 6 + u * 2) * 0.012;
  return { x: u * width, y, z: side * (0.28 + curve + rib) };
}

function kitSurfaceColor(u, v) {
  const d = kitState.design;
  const p = d.pattern;
  if (p === "Vertikala ränder") return Math.floor((u + 1) * 5) % 2 ? d.secondary : d.primary;
  if (p === "Horisontella ränder") return Math.floor(v * 9) % 2 ? d.secondary : d.primary;
  if (p === "Diagonal stripe") return Math.abs(u - (v - 0.5) * 1.4) < 0.22 ? d.secondary : d.primary;
  if (p === "Fade gradient") return mixColor(d.primary, d.secondary, v);
  if (p === "Halva-halva") return u > 0 ? d.secondary : d.primary;
  if (p === "Retrostil") return Math.floor(v * 8 + Math.abs(u) * 2) % 3 === 0 ? d.secondary : d.primary;
  if (p === "Camo") return Math.sin(u * 11 + v * 17) + Math.cos(u * 20 - v * 9) > 0.75 ? d.accent : Math.sin(u * 15 - v * 12) > 0.2 ? d.secondary : d.primary;
  if (p === "Minimal clean") return Math.abs(v - 0.22) < 0.018 ? d.accent : d.primary;
  if (p === "Gold trim") return Math.abs(v - 0.03) < 0.025 || Math.abs(v - 0.97) < 0.025 ? "#ffd56a" : d.primary;
  if (p === "Neon grid") return Math.abs((u * 4) % 1) < 0.045 || Math.abs((v * 7) % 1) < 0.035 ? d.accent : d.primary;
  return d.primary;
}

function addQuad(polys, points, color, normal, alpha = 1) {
  const rotatedNormal = rotate3D(normal);
  const light = Math.max(0.24, Math.min(1.28, 0.66 + rotatedNormal.z * 0.42 - rotatedNormal.x * 0.14));
  const depth = points.reduce((sum, p) => sum + rotate3D(p).z, 0) / points.length;
  polys.push({ points, color: shadeColor(color, light), depth, alpha });
}

function buildTorsoMesh(polys) {
  const cols = 28;
  const rows = 34;
  for (const side of [1, -1]) {
    for (let y = 0; y < rows; y += 1) {
      const v0 = y / rows;
      const v1 = (y + 1) / rows;
      for (let x = 0; x < cols; x += 1) {
        const u0 = -1 + (x / cols) * 2;
        const u1 = -1 + ((x + 1) / cols) * 2;
        const centerU = (u0 + u1) / 2;
        const centerV = (v0 + v1) / 2;
        const sidePanel = Math.abs(centerU) > 0.78;
        const base = sidePanel ? mixColor(kitState.design.secondary, kitState.design.primary, 0.35) : kitSurfaceColor(centerU, centerV);
        const weave = 0.5 + Math.sin(centerU * 38) * 0.03 + Math.cos(centerV * 74) * 0.025;
        const color = nudgeColor(base, weave - 0.5);
        addQuad(polys, [torsoPoint(u0, v0, side), torsoPoint(u1, v0, side), torsoPoint(u1, v1, side), torsoPoint(u0, v1, side)], color, { x: centerU * 0.38, y: 0, z: side });
      }
    }
  }

  for (const edge of [-1, 1]) {
    for (let y = 0; y < rows; y += 1) {
      const v0 = y / rows;
      const v1 = (y + 1) / rows;
      addQuad(polys, [torsoPoint(edge, v0, 1), torsoPoint(edge, v0, -1), torsoPoint(edge, v1, -1), torsoPoint(edge, v1, 1)], kitState.design.secondary, { x: edge, y: 0, z: 0 }, 0.98);
    }
  }
}

function sleevePoint(side, a, t) {
  const shoulder = { x: side * 1.22, y: -1.38, z: 0 };
  const end = { x: side * 2.05, y: -0.86, z: 0 };
  const cx = shoulder.x + (end.x - shoulder.x) * t;
  const cy = shoulder.y + (end.y - shoulder.y) * t;
  const radiusY = 0.35 - t * 0.08;
  const radiusZ = 0.32 - t * 0.05;
  return {
    x: cx + Math.cos(a) * 0.08 * side,
    y: cy + Math.sin(a) * radiusY,
    z: Math.cos(a) * radiusZ
  };
}

function buildSleeveMesh(polys) {
  const segments = 12;
  const rings = 5;
  for (const side of [-1, 1]) {
    for (let r = 0; r < rings; r += 1) {
      const t0 = r / rings;
      const t1 = (r + 1) / rings;
      for (let s = 0; s < segments; s += 1) {
        const a0 = (s / segments) * Math.PI * 2;
        const a1 = ((s + 1) / segments) * Math.PI * 2;
        const cuff = r === rings - 1;
        const color = cuff ? kitState.design.accent : kitState.design.sleeves === "Kontrastfärg" ? kitState.design.secondary : kitSurfaceColor(side * 0.82, 0.2 + t0 * 0.2);
        addQuad(polys, [sleevePoint(side, a0, t0), sleevePoint(side, a1, t0), sleevePoint(side, a1, t1), sleevePoint(side, a0, t1)], color, { x: side * 0.45, y: Math.sin((a0 + a1) / 2), z: Math.cos((a0 + a1) / 2) });
      }
    }
  }
}

function buildShortsMesh(polys) {
  if (!kitState.player) return;
  const y0 = 1.55;
  const y1 = 2.25;
  const w0 = 0.86;
  const w1 = 0.62;
  for (const side of [1, -1]) {
    addQuad(polys, [{ x: -w0, y: y0, z: side * 0.18 }, { x: w0, y: y0, z: side * 0.18 }, { x: w1, y: y1, z: side * 0.15 }, { x: -w1, y: y1, z: side * 0.15 }], kitState.design.shorts, { x: 0, y: 0, z: side });
  }
}

function drawPolygon(ctx, projected, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  projected.forEach((p, index) => {
    if (index === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.035)";
  ctx.lineWidth = 0.45;
  ctx.stroke();
  ctx.restore();
}

function surfaceVisibility(side) {
  const normal = rotate3D({ x: 0, y: 0, z: side });
  return Math.max(0, normal.z);
}

function clipTorsoSurface(ctx, side, width, height) {
  const top = [];
  const right = [];
  const bottom = [];
  const left = [];
  for (let i = 0; i <= 28; i += 1) top.push(project3D(torsoPoint(-1 + (i / 28) * 2, 0, side), width, height));
  for (let i = 0; i <= 28; i += 1) right.push(project3D(torsoPoint(1, i / 28, side), width, height));
  for (let i = 28; i >= 0; i -= 1) bottom.push(project3D(torsoPoint(-1 + (i / 28) * 2, 1, side), width, height));
  for (let i = 28; i >= 0; i -= 1) left.push(project3D(torsoPoint(-1, i / 28, side), width, height));
  const points = [...top, ...right, ...bottom, ...left];
  ctx.beginPath();
  points.forEach((p, index) => {
    if (index === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.clip();
}

function surfaceTransform(ctx, side, u, v, size, draw) {
  const p = project3D(torsoPoint(u, v, side), ctx.canvas.clientWidth, ctx.canvas.clientHeight);
  const px = project3D(torsoPoint(Math.min(0.98, u + 0.06), v, side), ctx.canvas.clientWidth, ctx.canvas.clientHeight);
  const py = project3D(torsoPoint(u, Math.min(0.98, v + 0.06), side), ctx.canvas.clientWidth, ctx.canvas.clientHeight);
  const ax = { x: px.x - p.x, y: px.y - p.y };
  const ay = { x: py.x - p.x, y: py.y - p.y };
  const angle = Math.atan2(ax.y, ax.x);
  const xScale = Math.hypot(ax.x, ax.y) / 9.2;
  const yScale = Math.hypot(ay.x, ay.y) / 9.2;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  ctx.scale(Math.max(0.22, xScale), Math.max(0.22, yScale));
  draw(size * p.perspective);
  ctx.restore();
}

function drawHeatPressText(ctx, text, side, uStart, uEnd, v, size, color, weight = 900) {
  const visible = surfaceVisibility(side);
  if (visible <= 0.02) return;
  const chars = [...text];
  const count = Math.max(chars.length - 1, 1);
  ctx.save();
  ctx.globalAlpha = Math.min(1, visible * 1.18);
  clipTorsoSurface(ctx, side, ctx.canvas.clientWidth, ctx.canvas.clientHeight);
  chars.forEach((char, index) => {
    const u = uStart + ((uEnd - uStart) * index) / count;
    const wave = Math.sin(index * 0.75 + v * 8) * 0.004;
    surfaceTransform(ctx, side, u, v + wave, size, (fontSize) => {
      ctx.font = `${weight} ${fontSize}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(255,255,255,.18)";
      ctx.shadowBlur = 3;
      ctx.strokeStyle = "rgba(0,0,0,.28)";
      ctx.lineWidth = Math.max(1.4, fontSize * 0.08);
      ctx.fillStyle = color;
      ctx.strokeText(char, 0, 0);
      ctx.fillText(char, 0, 0);
      ctx.globalAlpha *= 0.82;
      ctx.fillStyle = "rgba(255,255,255,.38)";
      ctx.fillText(char, -fontSize * 0.02, -fontSize * 0.06);
      ctx.globalAlpha /= 0.82;
    });
  });
  ctx.restore();
}

function drawPatch(ctx, side, u, v, radius, shape, label) {
  const visible = surfaceVisibility(side);
  if (visible <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, visible * 1.2);
  clipTorsoSurface(ctx, side, ctx.canvas.clientWidth, ctx.canvas.clientHeight);
  surfaceTransform(ctx, side, u, v, radius, (s) => {
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = kitState.design.accent;
    ctx.strokeStyle = "rgba(255,255,255,.72)";
    ctx.lineWidth = Math.max(2, s * 0.14);
    ctx.beginPath();
    if (shape === "diamond") {
      ctx.moveTo(0, -s);
      ctx.lineTo(s, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s, 0);
      ctx.closePath();
    } else if (shape === "shield") {
      ctx.moveTo(-s * 0.85, -s * 0.75);
      ctx.lineTo(s * 0.85, -s * 0.75);
      ctx.lineTo(s * 0.7, s * 0.35);
      ctx.quadraticCurveTo(0, s * 1.05, -s * 0.7, s * 0.35);
      ctx.closePath();
    } else {
      ctx.arc(0, 0, s, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#111316";
    ctx.font = `900 ${s * 0.72}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, s * 0.05);
    ctx.strokeStyle = "rgba(0,0,0,.18)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, s * (0.35 + i * 0.08), 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawKitPrint(ctx, width, height) {
  const d = kitState.design;
  const frontVisible = surfaceVisibility(1);
  const backVisible = surfaceVisibility(-1);
  if (frontVisible > 0.04) {
    const sponsor = d.sponsor.toUpperCase().slice(0, 18);
    const sponsorWidth = Math.min(0.82, 0.08 * sponsor.length);
    drawHeatPressText(ctx, sponsor, 1, -sponsorWidth, sponsorWidth, 0.49, sponsor.length > 12 ? 34 : 42, d.secondary, 900);
    const badgeShape = d.badge === "Diamond" ? "diamond" : d.badge === "Circle" || d.badge === "Glow Badge" ? "circle" : "shield";
    drawPatch(ctx, 1, -0.42, 0.29, 22, badgeShape, d.initials.slice(0, 3));
    drawHeatPressText(ctx, d.brand.slice(0, 1), 1, 0.42, 0.42, 0.29, 30, d.accent, 1000);
  }
  if (backVisible > 0.04) {
    drawHeatPressText(ctx, d.player.toUpperCase().slice(0, 14), -1, -0.52, 0.52, 0.28, 34, d.secondary, 900);
    drawHeatPressText(ctx, String(d.number).slice(0, 2), -1, -0.18, 0.18, 0.53, 130, d.secondary, 1000);
  }
}

function drawKit3D() {
  if (kitThree.enabled) return;
  const canvas = kitEls.canvas;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = window.devicePixelRatio || 1;
  const width = Math.round(rect.width * dpr);
  const height = Math.round(rect.height * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const polys = [];
  buildSleeveMesh(polys);
  buildTorsoMesh(polys);
  buildShortsMesh(polys);
  polys.sort((a, b) => a.depth - b.depth);
  polys.forEach((poly) => drawPolygon(ctx, poly.points.map((p) => project3D(p, rect.width, rect.height)), poly.color, poly.alpha));
  drawFabricDetails(ctx, rect.width, rect.height);
  drawKitPrint(ctx, rect.width, rect.height);
}

function drawFabricDetails(ctx, width, height) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = "rgba(255,255,255,.65)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i += 1) {
    const v = 0.12 + i * 0.045;
    const a = project3D(torsoPoint(-0.7, v, 1), width, height);
    const b = project3D(torsoPoint(0.7, v + Math.sin(i) * 0.01, 1), width, height);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(width / 2, (a.y + b.y) / 2 - 8, b.x, b.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.35;
  ctx.setLineDash([5, 5]);
  for (const u of [-0.78, 0.78]) {
    const a = project3D(torsoPoint(u, 0.18, 1), width, height);
    const b = project3D(torsoPoint(u * 0.92, 0.96, 1), width, height);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();
}

function setupPatterns() {
  const available = [...kitPatterns, ...premiumPatterns.filter((pattern) => kitState.unlocked.includes(pattern))];
  kitEls.pattern.innerHTML = available.map((pattern) => `<option>${pattern}</option>`).join("");
  if (!available.includes(kitState.design.pattern)) kitState.design.pattern = "Enfärgad";
  kitEls.pattern.value = kitState.design.pattern;
}

function setupBadgeOptions() {
  const badges = ["Shield", "Circle", "Diamond", "Initials"];
  if (kitState.unlocked.includes("Glow Badge")) badges.push("Glow Badge");
  kitInputs.badge.innerHTML = badges.map((badge) => `<option>${badge}</option>`).join("");
  if (!badges.includes(kitState.design.badge)) kitState.design.badge = "Shield";
}

function syncInputs() {
  kitInputs.club.value = kitState.design.club;
  kitInputs.type.value = kitState.design.type;
  kitInputs.template.value = kitState.design.template;
  kitInputs.primary.value = kitState.design.primary;
  kitInputs.secondary.value = kitState.design.secondary;
  kitInputs.accent.value = kitState.design.accent;
  kitInputs.shorts.value = kitState.design.shorts;
  kitInputs.socks.value = kitState.design.socks;
  kitInputs.collar.value = kitState.design.collar;
  kitInputs.sleeves.value = kitState.design.sleeves;
  kitInputs.brand.value = kitState.design.brand;
  kitInputs.sponsor.value = kitState.design.sponsor;
  kitInputs.sponsorStyle.value = kitState.design.sponsorStyle;
  kitInputs.badge.value = kitState.design.badge;
  kitInputs.initials.value = kitState.design.initials;
  kitInputs.player.value = kitState.design.player;
  kitInputs.number.value = kitState.design.number;
  kitInputs.font.value = kitState.design.font;
}

function getPatternDefs() {
  const d = kitState.design;
  return `
    <defs>
      <clipPath id="jerseyClip"><path d="${jerseyPath()}"/></clipPath>
      <linearGradient id="shirtFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.primary}"/><stop offset=".48" stop-color="${d.primary}"/><stop offset="1" stop-color="${d.secondary}"/></linearGradient>
      <linearGradient id="polySheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".32" stop-color="#fff" stop-opacity=".03"/><stop offset=".64" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>
      <radialGradient id="bodyDepth" cx="50%" cy="22%" r="74%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".46" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
      <filter id="fabricNoise"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .18"/></feComponentTransfer></filter>
      <filter id="softInset"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".28"/><feDropShadow dx="0" dy="-4" stdDeviation="5" flood-color="#fff" flood-opacity=".12"/></filter>
      <pattern id="mesh" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".28"/><circle cx="9" cy="9" r="1" fill="#000" opacity=".18"/></pattern>
      <pattern id="vertical" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="24" height="48" fill="${d.primary}"/><rect x="24" width="24" height="48" fill="${d.secondary}"/><path d="M24 0v48" stroke="#fff" stroke-opacity=".08" stroke-width="4"/></pattern>
      <pattern id="horizontal" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="${d.primary}"/><rect y="24" width="48" height="24" fill="${d.secondary}"/><path d="M0 24h48" stroke="#fff" stroke-opacity=".08" stroke-width="4"/></pattern>
      <pattern id="retro" width="72" height="72" patternUnits="userSpaceOnUse"><rect width="72" height="72" fill="${d.primary}"/><path d="M0 54h72M0 20h72" stroke="${d.secondary}" stroke-width="12"/><path d="M18 0v72M54 0v72" stroke="${d.accent}" stroke-width="5"/><path d="M0 0h72v72H0z" fill="url(#mesh)" opacity=".42"/></pattern>
      <pattern id="camo" width="110" height="84" patternUnits="userSpaceOnUse"><rect width="110" height="84" fill="${d.primary}"/><path d="M4 18c24-22 42 2 34 22s-44 14-34-22ZM66 8c36 2 48 32 18 44s-58-18-18-44ZM28 64c20-25 54-8 42 16s-56 18-42-16Z" fill="${d.secondary}" opacity=".68"/><path d="M42 26c28-20 62-4 48 18s-56 22-48-18ZM2 66c18-24 36-12 34 8s-42 22-34-8Z" fill="${d.accent}" opacity=".42"/></pattern>
    </defs>
  `;
}

function jerseyPath() {
  const template = kitState.design.template;
  if (template.includes("Streetwear")) return "M142 82 C173 61 211 54 250 56 C289 54 327 61 358 82 L431 120 C446 128 459 142 465 158 L494 239 L444 270 L394 204 L394 500 C334 518 166 518 106 500 L106 204 L56 270 L6 239 L35 158 C41 142 54 128 69 120 Z";
  if (template.includes("Retro")) return "M129 80 C164 56 205 50 250 54 C295 50 336 56 371 80 L438 118 C454 127 465 141 471 160 L496 236 L444 272 L386 210 L386 500 C318 512 182 512 114 500 L114 210 L56 272 L4 236 L29 160 C35 141 46 127 62 118 Z";
  if (template.includes("Classic")) return "M136 78 C169 56 211 51 250 55 C289 51 331 56 364 78 L426 116 C442 126 454 142 459 160 L486 241 L439 269 L383 206 L377 502 C315 516 185 516 123 502 L117 206 L61 269 L14 241 L41 160 C46 142 58 126 74 116 Z";
  if (template.includes("Elite")) return "M150 76 C180 58 216 54 250 58 C284 54 320 58 350 76 L411 113 C429 124 440 141 445 161 L468 238 L425 262 L372 202 L358 502 C302 520 198 520 142 502 L128 202 L75 262 L32 238 L55 161 C60 141 71 124 89 113 Z";
  return "M142 78 C173 57 212 53 250 57 C288 53 327 57 358 78 L421 116 C438 126 450 143 455 162 L482 240 L435 268 L381 205 L372 502 C312 517 188 517 128 502 L119 205 L65 268 L18 240 L45 162 C50 143 62 126 79 116 Z";
}

function patternFill() {
  const p = kitState.design.pattern;
  if (p === "Vertikala ränder") return "url(#vertical)";
  if (p === "Horisontella ränder") return "url(#horizontal)";
  if (p === "Fade gradient") return "url(#shirtFade)";
  if (p === "Retrostil") return "url(#retro)";
  if (p === "Camo") return "url(#camo)";
  if (p === "Minimal clean") return kitState.design.primary;
  if (p === "Gold trim") return kitState.design.primary;
  if (p === "Neon grid") return kitState.design.primary;
  return kitState.design.primary;
}

function extraPattern() {
  const d = kitState.design;
  if (d.pattern === "Diagonal stripe") return `<path d="M82 505 350 78h76L158 505Z" fill="${d.secondary}" opacity=".9" clip-path="url(#jerseyClip)"/>`;
  if (d.pattern === "Halva-halva") return `<path d="M250 54h250v466H250Z" fill="${d.secondary}" clip-path="url(#jerseyClip)"/>`;
  if (d.pattern === "Minimal clean") return `<path d="M128 142 C190 164 310 164 372 142" stroke="${d.accent}" stroke-width="11" fill="none" opacity=".88" clip-path="url(#jerseyClip)"/>`;
  if (d.pattern === "Gold trim") return `<g clip-path="url(#jerseyClip)"><path d="M93 112 C162 150 338 150 407 112M118 488 C185 506 315 506 382 488" stroke="#ffd56a" stroke-width="12" fill="none"/><path d="M110 208 C148 300 143 422 130 500M390 208 C352 300 357 422 370 500" stroke="#ffd56a" stroke-width="7" fill="none" opacity=".7"/></g>`;
  if (d.pattern === "Neon grid") return `<g opacity=".7" clip-path="url(#jerseyClip)"><path d="M112 150h276M105 210h290M100 270h300M105 330h290M112 390h276" stroke="${d.accent}" stroke-width="4"/><path d="M154 76 C144 180 144 390 132 510M212 58 C206 190 206 388 198 520M288 58 C294 190 294 388 302 520M346 76 C356 180 356 390 368 510" stroke="${d.secondary}" stroke-width="4"/></g>`;
  return "";
}

function constructionPanels() {
  const d = kitState.design;
  const panel = d.sleeves === "Kontrastfärg" ? d.secondary : d.accent;
  return `
    <g clip-path="url(#jerseyClip)">
      <path d="M78 118 C116 84 166 72 219 82 C193 111 166 132 124 145 C108 137 91 128 78 118Z" fill="${panel}" opacity=".88"/>
      <path d="M422 118 C384 84 334 72 281 82 C307 111 334 132 376 145 C392 137 409 128 422 118Z" fill="${panel}" opacity=".88"/>
      <path d="M108 190 C132 276 131 405 113 501 C135 510 155 514 176 516 C158 400 158 285 182 180Z" fill="${d.secondary}" opacity=".42"/>
      <path d="M392 190 C368 276 369 405 387 501 C365 510 345 514 324 516 C342 400 342 285 318 180Z" fill="${d.secondary}" opacity=".42"/>
      <path d="M152 86 C200 118 300 118 348 86 L334 132 C291 154 209 154 166 132Z" fill="rgba(0,0,0,.2)"/>
      <path d="M150 88 C200 113 300 113 350 88" stroke="${d.accent}" stroke-width="6" fill="none" opacity=".78"/>
      <path d="M93 142 C131 160 151 188 161 224M407 142 C369 160 349 188 339 224" stroke="rgba(255,255,255,.28)" stroke-width="4" fill="none"/>
      <path d="M116 497 C188 520 312 520 384 497" stroke="rgba(0,0,0,.45)" stroke-width="3" stroke-dasharray="5 5" fill="none"/>
      <path d="M45 240 C73 258 96 258 119 244M381 244 C404 258 427 258 455 240" stroke="rgba(0,0,0,.45)" stroke-width="3" stroke-dasharray="4 5" fill="none"/>
    </g>
  `;
}

function collarPath() {
  const d = kitState.design;
  if (d.collar === "V-hals") return `<path d="M202 82 250 145 298 82" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="24" stroke-linejoin="round"/><path d="M205 84 250 138 295 84" fill="none" stroke="${d.accent}" stroke-width="13" stroke-linejoin="round"/>`;
  if (d.collar === "Polo-krage") return `<path d="M188 80h124l-30 48h-64Z" fill="${d.secondary}" stroke="rgba(0,0,0,.25)" stroke-width="9"/><path d="M200 86h100" stroke="${d.accent}" stroke-width="7"/>`;
  if (d.collar === "Modern sportkrage") return `<path d="M194 84q56 34 112 0" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="24" stroke-linecap="round"/><path d="M199 86q51 29 102 0" fill="none" stroke="${d.accent}" stroke-width="13" stroke-linecap="round"/>`;
  return `<path d="M194 84q56 48 112 0" fill="none" stroke="rgba(0,0,0,.24)" stroke-width="21" stroke-linecap="round"/><path d="M199 88q51 39 102 0" fill="none" stroke="${d.accent}" stroke-width="10" stroke-linecap="round"/>`;
}

function badgeSvg() {
  const d = kitState.design;
  const text = d.badge === "Initials" ? d.initials : d.initials.slice(0, 2);
  const glow = d.badge === "Glow Badge" ? `filter="drop-shadow(0 0 10px ${d.accent})"` : "";
  if (d.badge === "Circle" || d.badge === "Glow Badge") return `<circle cx="177" cy="178" r="24" fill="${d.accent}" stroke="rgba(255,255,255,.65)" stroke-width="4" ${glow}/><text x="177" y="186" text-anchor="middle" font-size="17" font-weight="900" fill="#111316">${text}</text>`;
  if (d.badge === "Diamond") return `<path d="M177 150 205 178 177 206 149 178Z" fill="${d.accent}" stroke="rgba(255,255,255,.65)" stroke-width="4"/><text x="177" y="185" text-anchor="middle" font-size="16" font-weight="900" fill="#111316">${text}</text>`;
  return `<path d="M153 151h48v36c0 22-24 34-24 34s-24-12-24-34Z" fill="${d.accent}" stroke="rgba(255,255,255,.65)" stroke-width="4" ${glow}/><text x="177" y="184" text-anchor="middle" font-size="16" font-weight="900" fill="#111316">${text}</text>`;
}

function renderKit() {
  const d = kitState.design;
  const front = kitState.front;
  const sleeveFill = d.sleeves === "Kontrastfärg" ? d.secondary : d.sleeves === "Fade sleeves" ? "url(#shirtFade)" : patternFill();
  const stripeSleeves = d.sleeves === "Stripe sleeves" ? `<path d="M34 177 C66 188 96 181 122 160M378 160 C404 181 434 188 466 177" stroke="${d.accent}" stroke-width="12" fill="none" clip-path="url(#jerseyClip)"/>` : "";
  const brandMark = d.brand.slice(0, 1);
  const templateClass = d.template.includes("Retro") ? "retro-kit" : d.template.includes("Streetwear") ? "oversized-kit" : d.template.includes("Elite") ? "elite-kit" : d.template.includes("Classic") ? "classic-kit" : "";
  kitEls.clubTitle.textContent = d.club;
  kitEls.stage.classList.toggle("player-mode", kitState.player);
  kitEls.shorts.style.background = d.shorts;
  kitEls.socks.style.background = d.socks;
  kitEls.svg.style.setProperty("--kit-primary", d.primary);
  kitEls.svg.style.setProperty("--kit-secondary", d.secondary);
  kitEls.svg.style.setProperty("--kit-accent", d.accent);
  kitEls.svg.innerHTML = `
    <svg class="kit-svg ${templateClass}" viewBox="0 0 500 560" xmlns="http://www.w3.org/2000/svg">
      ${getPatternDefs()}
      <path d="${jerseyPath()}" fill="${sleeveFill}" filter="url(#softInset)"/>
      <path d="${jerseyPath()}" fill="${patternFill()}" clip-path="url(#jerseyClip)"/>
      ${extraPattern()}
      ${constructionPanels()}
      <path d="${jerseyPath()}" fill="url(#mesh)" clip-path="url(#jerseyClip)" opacity=".34"/>
      <path d="${jerseyPath()}" filter="url(#fabricNoise)" clip-path="url(#jerseyClip)"/>
      <path d="${jerseyPath()}" fill="url(#polySheen)" clip-path="url(#jerseyClip)" opacity=".62"/>
      <path d="${jerseyPath()}" fill="url(#bodyDepth)" clip-path="url(#jerseyClip)" opacity=".86"/>
      <path d="M125 206 C153 314 145 416 129 505M375 206 C347 314 355 416 371 505" stroke="rgba(255,255,255,.25)" stroke-width="5" fill="none" clip-path="url(#jerseyClip)"/>
      <path d="M142 82 C176 113 324 113 358 82" stroke="rgba(255,255,255,.38)" stroke-width="6" fill="none"/>
      <path d="M105 491 C174 512 326 512 395 491" stroke="${d.accent}" stroke-width="10" fill="none" clip-path="url(#jerseyClip)"/>
      <path d="M42 244 C66 258 89 259 115 247M385 247 C411 259 434 258 458 244" stroke="${d.accent}" stroke-width="10" fill="none" clip-path="url(#jerseyClip)"/>
      <path d="M74 126 C110 150 128 176 143 214M426 126 C390 150 372 176 357 214" stroke="rgba(0,0,0,.22)" stroke-width="5" fill="none" clip-path="url(#jerseyClip)"/>
      <path d="M158 236 C186 226 314 226 342 236M154 286 C190 276 310 276 346 286" stroke="rgba(255,255,255,.14)" stroke-width="3" fill="none" clip-path="url(#jerseyClip)"/>
      <path d="M122 250 C142 254 150 292 140 330M378 250 C358 254 350 292 360 330" stroke="rgba(0,0,0,.18)" stroke-width="4" fill="none" clip-path="url(#jerseyClip)"/>
      ${stripeSleeves}
      <path d="${jerseyPath()}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="5" stroke-linejoin="round"/>
      <path d="${jerseyPath()}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="2" stroke-linejoin="round"/>
      ${collarPath()}
      ${front ? `
        ${badgeSvg()}
        <text x="323" y="185" text-anchor="middle" font-size="24" font-weight="900" fill="${d.accent}" stroke="rgba(0,0,0,.2)" stroke-width="1">${brandMark}</text>
        <text x="250" y="292" text-anchor="middle" font-size="${d.sponsor.length > 12 ? 25 : 32}" font-weight="900" fill="${d.secondary}" stroke="rgba(0,0,0,.28)" stroke-width="2" paint-order="stroke" class="sponsor-${d.sponsorStyle.toLowerCase()}">${d.sponsor}</text>
      ` : `
        <text x="250" y="183" text-anchor="middle" font-size="32" font-weight="900" fill="${d.secondary}" stroke="rgba(0,0,0,.32)" stroke-width="2" paint-order="stroke">${d.player}</text>
        <text x="250" y="348" text-anchor="middle" font-size="142" font-weight="1000" fill="${d.secondary}" stroke="rgba(0,0,0,.28)" stroke-width="4" paint-order="stroke">${d.number}</text>
      `}
      <path d="M122 98 C166 129 334 129 378 98" fill="#fff" opacity=".08"/>
    </svg>`;
  kitEls.svg.classList.remove("kit-changed");
  requestAnimationFrame(() => kitEls.svg.classList.add("kit-changed"));
  updateKitTexture();
}

function updateKitStats() {
  kitEls.fans.textContent = formatNumber(kitState.fans);
  kitEls.coins.textContent = formatNumber(kitState.coins);
  kitEls.created.textContent = formatNumber(kitState.created);
}

function renderUnlocks() {
  const possible = [
    { name: "Guldkanter", key: "Gold trim", unlocked: kitState.unlocked.includes("Gold trim") },
    { name: "Glow badge", key: "Glow Badge", unlocked: kitState.unlocked.includes("Glow Badge") },
    { name: "Neon grid", key: "Neon grid", unlocked: kitState.unlocked.includes("Neon grid") },
    { name: "Premium färger", key: "premium", unlocked: kitState.unlocked.includes("premium") }
  ];
  kitEls.unlocks.innerHTML = possible.map((item) => `<div class="unlock ${item.unlocked ? "unlocked" : ""}">${item.unlocked ? "✓" : "🔒"} ${item.name}</div>`).join("");
}

function renderSavedKits() {
  if (!kitState.saved.length) {
    kitEls.saved.innerHTML = `<p class="empty-note">Inga sparade kits än.</p>`;
    return;
  }
  kitEls.saved.innerHTML = kitState.saved.slice().reverse().map((kit, index) => `
    <button class="saved-kit" data-save="${kitState.saved.length - 1 - index}">
      <span style="background:${kit.primary}"></span>
      <strong>${kit.club}</strong>
      <small>${kit.pattern} · ${kit.score || "?"}/10</small>
    </button>
  `).join("");
}

function renderMarketplace() {
  kitEls.market.innerHTML = communityKits.map((kit, index) => `
    <div class="market-kit">
      <span style="background:linear-gradient(135deg, ${kit.colors[0]}, ${kit.colors[1]})"></span>
      <div><strong>${kit.name}</strong><small>Trending · ${formatNumber(kit.likes + (kitState.likes[index] || 0))} likes</small></div>
      <button data-like="${index}">Like</button>
    </div>
  `).join("");
}

function setMode(mode) {
  kitState.mode = mode;
  const labels = {
    free: "Free Design Mode",
    career: "Career Mode",
    daily: "Daily Challenge",
    community: "Community Mode",
    random: "Random Mode",
    collection: "Collection Room"
  };
  kitEls.modeLabel.textContent = labels[mode];
  if (mode === "daily") {
    kitEls.challenge.textContent = dailyChallenges[new Date().getDate() % dailyChallenges.length];
  } else if (mode === "career") {
    kitEls.challenge.textContent = "Bygg ditt sportmärke och tjäna coins.";
  } else if (mode === "community") {
    kitEls.challenge.textContent = "Rösta på lokala fake-kits och leta trender.";
  } else if (mode === "collection") {
    kitEls.challenge.textContent = "Se sparade kits och best of all time.";
  } else if (mode === "random") {
    kitEls.challenge.textContent = "Spelet skapar en random grunddesign.";
    randomizeKit();
  } else {
    kitEls.challenge.textContent = "Skapa vilken tröja du vill.";
  }
}

function rateKit() {
  const d = kitState.design;
  const uniqueColors = new Set([d.primary, d.secondary, d.accent]).size;
  const colorHarmony = uniqueColors >= 3 ? 8 : 6;
  const creativity = ["Camo", "Retrostil", "Diagonal stripe", "Neon grid"].includes(d.pattern) ? 9 : 7;
  const realism = d.sponsor.length <= 16 && d.club.length <= 18 ? 8 : 6;
  const hype = d.badge === "Glow Badge" || d.pattern === "Gold trim" ? 9 : 7;
  const total = Math.min(10, Math.round(((colorHarmony + creativity + realism + hype) / 4) + Math.random() * 1.2));
  kitEls.rating.innerHTML = `
    <p>Color Harmony <strong>${colorHarmony}/10</strong></p>
    <p>Creativity <strong>${creativity}/10</strong></p>
    <p>Realism <strong>${realism}/10</strong></p>
    <p>Hype <strong>${hype}/10</strong></p>
    <p class="total-score">Total Score <strong>${total}/10</strong></p>
  `;
  kitEls.reaction.textContent = total >= 9 ? "Instant classic" : fanLines[Math.floor(Math.random() * fanLines.length)];
  if (total === 10) {
    confettiBurst();
    showToast("10/10 kit! Trophy room material.");
    playSound("win");
  } else {
    playSound("success");
  }
  return total;
}

function confettiBurst() {
  for (let i = 0; i < 26; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${40 + Math.random() * 20}%`;
    piece.style.background = [kitState.design.primary, kitState.design.secondary, kitState.design.accent][i % 3];
    piece.style.animationDelay = `${Math.random() * 120}ms`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1300);
  }
}

function randomizeKit() {
  const colors = ["#d71920", "#0057b8", "#111316", "#ffffff", "#52d273", "#ffc857", "#7b2cff", "#ff6f91"];
  kitState.design.primary = colors[Math.floor(Math.random() * colors.length)];
  kitState.design.secondary = colors[Math.floor(Math.random() * colors.length)];
  kitState.design.accent = colors[Math.floor(Math.random() * colors.length)];
  kitState.design.pattern = [...kitPatterns, ...premiumPatterns.filter((p) => kitState.unlocked.includes(p))][Math.floor(Math.random() * kitPatterns.length)];
  kitState.design.brand = ["Nova", "Striker", "Elite", "Vortex", "Pulse"][Math.floor(Math.random() * 5)];
  kitState.design.badge = ["Shield", "Circle", "Diamond", "Initials", "Glow Badge"][Math.floor(Math.random() * 5)];
  syncInputs();
  setupPatterns();
  renderKit();
}

function maybeUnlock() {
  const unlocks = [
    { at: 3, key: "Gold trim", text: "Guldkanter upplåsta!" },
    { at: 5, key: "Glow Badge", text: "Glow badge upplåst!" },
    { at: 8, key: "Neon grid", text: "Neon grid upplåst!" },
    { at: 10, key: "premium", text: "Premium färger upplåsta!" }
  ];
  unlocks.forEach((unlock) => {
    if (kitState.created >= unlock.at && !kitState.unlocked.includes(unlock.key)) {
      kitState.unlocked.push(unlock.key);
      showToast(unlock.text);
      setupPatterns();
      setupBadgeOptions();
    }
  });
}

function saveCurrentKit() {
  const score = rateKit();
  kitState.created += 1;
  kitState.fans += score * 37;
  kitState.coins += score * 12;
  kitState.saved.push({ ...kitState.design, score, createdAt: Date.now() });
  maybeUnlock();
  updateKitStats();
  renderSavedKits();
  renderUnlocks();
  saveKitState();
  showToast("Kit sparat i Collection Room.");
}

function downloadKit() {
  if (kitThree.renderer && kitThree.loaded) {
    const link = document.createElement("a");
    link.href = kitThree.renderer.domElement.toDataURL("image/png");
    link.download = `${kitState.design.club.replace(/\s+/g, "-").toLowerCase()}-kit.png`;
    link.click();
    return;
  }
  const svg = kitEls.svg.querySelector("svg").outerHTML;
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${kitState.design.club.replace(/\s+/g, "-").toLowerCase()}-kit.svg`;
  link.click();
  URL.revokeObjectURL(url);
}

Object.entries(kitInputs).forEach(([key, input]) => {
  input.addEventListener("input", () => {
    kitState.design[key] = input.value;
    renderKit();
    saveKitState();
  });
});

kitEls.pattern.addEventListener("change", () => {
  kitState.design.pattern = kitEls.pattern.value;
  renderKit();
  saveKitState();
});

kitEls.modeMenu.addEventListener("click", (event) => {
  const button = event.target.closest(".mode-card");
  if (!button) return;
  setMode(button.dataset.mode);
  kitEls.app.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("kit-view-button").addEventListener("click", () => {
  kitState.front = !kitState.front;
  document.getElementById("kit-view-button").textContent = kitState.front ? "Visa baksida" : "Visa framsida";
  setKitAngle(kitState.front ? 0 : 180, 2);
  renderKit();
});
document.getElementById("kit-player-button").addEventListener("click", () => {
  kitState.player = !kitState.player;
  renderKit();
});
document.getElementById("kit-rate-button").addEventListener("click", rateKit);
document.getElementById("kit-save-button").addEventListener("click", saveCurrentKit);
document.getElementById("kit-download-button").addEventListener("click", downloadKit);
document.getElementById("kit-random-button").addEventListener("click", randomizeKit);

kitEls.stage.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  kitRotation.dragging = true;
  kitRotation.auto = false;
  kitEls.autoSpinButton.classList.remove("active");
  kitRotation.lastX = event.clientX;
  kitRotation.lastY = event.clientY;
  kitEls.stage.setPointerCapture(event.pointerId);
});

kitEls.stage.addEventListener("pointermove", (event) => {
  if (!kitRotation.dragging) return;
  const dx = event.clientX - kitRotation.lastX;
  const dy = event.clientY - kitRotation.lastY;
  kitRotation.targetY += dx * 0.55;
  kitRotation.targetX = Math.max(-16, Math.min(16, kitRotation.targetX - dy * 0.18));
  kitRotation.velocityY = dx * 0.32;
  kitRotation.lastX = event.clientX;
  kitRotation.lastY = event.clientY;
  syncKitSideFromRotation();
});

function stopKitDrag(event) {
  if (!kitRotation.dragging) return;
  kitRotation.dragging = false;
  try {
    kitEls.stage.releasePointerCapture(event.pointerId);
  } catch {}
}

kitEls.stage.addEventListener("pointerup", stopKitDrag);
kitEls.stage.addEventListener("pointercancel", stopKitDrag);
kitEls.stage.addEventListener("pointerleave", stopKitDrag);

kitEls.rotationControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-angle]");
  if (!button) return;
  kitRotation.auto = false;
  kitEls.autoSpinButton.classList.remove("active");
  const angles = {
    front: [0, 2],
    back: [180, 2],
    left: [-45, 4],
    right: [45, 4],
    iso: [35, -10]
  };
  setKitAngle(...angles[button.dataset.angle]);
});

kitEls.autoSpinButton.addEventListener("click", () => {
  kitRotation.auto = !kitRotation.auto;
  kitThree.autoSpin = kitRotation.auto;
  kitEls.autoSpinButton.classList.toggle("active", kitRotation.auto);
  kitEls.autoSpinButton.textContent = kitRotation.auto ? "Stoppa Spin" : "Auto Spin";
});

kitEls.saved.addEventListener("click", (event) => {
  const button = event.target.closest(".saved-kit");
  if (!button) return;
  const saved = kitState.saved[Number(button.dataset.save)];
  kitState.design = { ...kitState.design, ...saved };
  syncInputs();
  setupPatterns();
  renderKit();
});

kitEls.market.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const index = button.dataset.like;
  kitState.likes[index] = (kitState.likes[index] || 0) + 1;
  renderMarketplace();
  saveKitState();
});

loadKitState();
setupPatterns();
setupBadgeOptions();
syncInputs();
setMode(kitState.mode);
updateKitStats();
renderUnlocks();
renderSavedKits();
renderMarketplace();
renderAdminUi();
renderKit();
initThreeKitPreview();
startKitRotationLoop();

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  handleScreenActivity(currentScreenName);
});
