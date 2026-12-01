const STORAGE_KEY = "advent_kawaii_mp_2026";

let state = {
  openedDays: [],
  collection: {},
  unlockAllDemo: false
};

let currentFilter = "all";
let activeDayOpening = null;
let currentDrawnCards = [];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) state = { ...state, ...saved };
  } catch (e) {
    console.warn("Erreur de lecture sauvegarde", e);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function isDayUnlocked(day) {
  if (state.unlockAllDemo) return true;
  const now = new Date();
  if (now.getMonth() === 11) {
    return now.getDate() >= day;
  }
  return true;
}

function createCardElement(card, options = {}) {
  const { startFaceDown = false, isNew = false, ownedCount = 0 } = options;
  const rarityInfo = RARITY_CONFIG[card.rarity];

  const cardEl = document.createElement("div");
  cardEl.className = `tcg-card rarity-${card.rarity} ${startFaceDown ? "" : "flipped"}`;

  cardEl.innerHTML = `
    <div class="tcg-card-inner">
      <div class="tcg-face tcg-back">
        <div class="tcg-back-circle">🎁</div>
        <span>CLIQUER</span>
      </div>
      <div class="tcg-face tcg-front">
        <div class="holo-glare"></div>
        <div class="tcg-header">
          <span class="tcg-num">#${String(card.id).padStart(2, "0")}</span>
          <span class="tcg-rarity-tag">${rarityInfo.stars} ${rarityInfo.label}</span>
        </div>
        <div class="tcg-art-box">
          <img src="${card.image}" alt="${card.name}" loading="lazy" />
          ${isNew ? `<span class="new-badge">NOUVEAU !</span>` : ""}
          ${ownedCount > 1 ? `<span class="count-badge">x${ownedCount}</span>` : ""}
        </div>
        <div class="tcg-footer">
          <div class="tcg-name">${card.name}</div>
          <div class="tcg-mini-desc">${card.desc}</div>
        </div>
      </div>
    </div>
  `;

  return cardEl;
}

function renderCalendar() {
  const grid = document.getElementById("calendar-grid");
  grid.innerHTML = "";

  const icons = ["🎄", "🎅", "❄️", "🎁", "🧸", "⭐", "🦌", "🍪", "💖", "🔔", "🕯️", "🧣"];

  for (let day = 1; day <= 24; day++) {
    const opened = state.openedDays.includes(day);
    const unlocked = isDayUnlocked(day);

    const box = document.createElement("div");
    box.className = `day-box ${opened ? "opened" : unlocked ? "available" : "locked"}`;

    let statusText = "🔒 Verrouillé";
    if (opened) statusText = "✅ Ouvert";
    else if (unlocked) statusText = "✨ Ouvrir !";

    box.innerHTML = `
      <div class="day-number">${day} Déc</div>
      <div class="day-icon">${opened ? "💖" : unlocked ? icons[(day - 1) % icons.length] : "🔒"}</div>
      <div class="day-status">${statusText}</div>
    `;

    if (unlocked && !opened) {
      box.addEventListener("click", () => openBoosterModal(day));
    } else if (opened) {
      box.addEventListener("click", () => {
        alert(`Tu as déjà ouvert le booster du ${day} décembre ! Retrouve tes cartes dans l'onglet "Mon Album" 📖`);
      });
    }

    grid.appendChild(box);
  }
}

function renderAlbum() {
  const grid = document.getElementById("album-grid");
  grid.innerHTML = "";

  const filtered = CARDS_DATA.filter((c) => currentFilter === "all" || c.rarity === currentFilter);

  filtered.forEach((card) => {
    const count = state.collection[card.id] || 0;

    if (count > 0) {
      const el = createCardElement(card, { startFaceDown: false, ownedCount: count });
      el.addEventListener("click", () => openInspectModal(card, count));
      grid.appendChild(el);
    } else {
      const emptyEl = document.createElement("div");
      emptyEl.className = "tcg-card unowned flipped";
      emptyEl.innerHTML = `
        <div class="tcg-card-inner">
          <div class="tcg-face tcg-front">
            <div style="font-size:2rem;margin-bottom:6px;">❓</div>
            <strong>Carte #${String(card.id).padStart(2, "0")}</strong>
            <small>${RARITY_CONFIG[card.rarity].label}</small>
          </div>
        </div>
      `;
      grid.appendChild(emptyEl);
    }
  });
}

function updateStats() {
  const uniqueCount = Object.keys(state.collection).length;
  const totalCount = Object.values(state.collection).reduce((acc, n) => acc + n, 0);

  document.getElementById("stat-days").textContent = `${state.openedDays.length} / 24`;
  document.getElementById("stat-unique").textContent = `${uniqueCount} / ${CARDS_DATA.length}`;
  document.getElementById("stat-total").textContent = totalCount;
  document.getElementById("nav-album-count").textContent = uniqueCount;
}

function openBoosterModal(day) {
  activeDayOpening = day;
  currentDrawnCards = generateBoosterPack(day);

  const modal = document.getElementById("booster-modal");
  const packWrapper = document.getElementById("pack-wrapper");
  const pack = document.getElementById("booster-pack");
  const revealArea = document.getElementById("cards-reveal-area");
  const collectBtn = document.getElementById("collect-btn");

  document.getElementById("booster-title").textContent = `🎁 Booster du ${day} Décembre`;
  document.getElementById("pack-day-badge").textContent = `Jour ${day}`;
  document.getElementById("booster-hint").textContent = "Clique sur le paquet pour le déchirer !";

  pack.classList.remove("tearing");
  packWrapper.style.display = "flex";
  revealArea.classList.add("hidden");
  collectBtn.classList.add("hidden");

  modal.classList.remove("hidden");
}

function tearPackAndShowCards() {
  const pack = document.getElementById("booster-pack");
  const packWrapper = document.getElementById("pack-wrapper");
  const revealArea = document.getElementById("cards-reveal-area");
  const row = document.getElementById("revealed-cards-row");

  pack.classList.add("tearing");

  setTimeout(() => {
    packWrapper.style.display = "none";
    revealArea.classList.remove("hidden");
    document.getElementById("booster-hint").textContent = "Clique sur chaque carte pour découvrir ta surprise !";

    row.innerHTML = "";
    let flippedCount = 0;

    currentDrawnCards.forEach((card) => {
      const alreadyOwned = (state.collection[card.id] || 0) > 0;
      const cardEl = createCardElement(card, {
        startFaceDown: true,
        isNew: !alreadyOwned
      });

      cardEl.addEventListener("click", () => {
        if (!cardEl.classList.contains("flipped")) {
          cardEl.classList.add("flipped");
          flippedCount++;
          if (flippedCount >= currentDrawnCards.length) {
            document.getElementById("collect-btn").classList.remove("hidden");
          }
        }
      });

      row.appendChild(cardEl);
    });
  }, 520);
}

function collectDrawnCards() {
  if (activeDayOpening && !state.openedDays.includes(activeDayOpening)) {
    state.openedDays.push(activeDayOpening);
  }

  currentDrawnCards.forEach((card) => {
    state.collection[card.id] = (state.collection[card.id] || 0) + 1;
  });

  saveState();
  updateStats();
  renderCalendar();
  renderAlbum();

  document.getElementById("booster-modal").classList.add("hidden");
}

function openInspectModal(card, count) {
  const modal = document.getElementById("inspect-modal");
  const slot = document.getElementById("inspect-card-slot");
  slot.innerHTML = "";
  slot.appendChild(createCardElement(card, { startFaceDown: false, ownedCount: count }));

  document.getElementById("inspect-rarity-badge").textContent =
    `${RARITY_CONFIG[card.rarity].stars} ${RARITY_CONFIG[card.rarity].label}`;
  document.getElementById("inspect-title").textContent = `#${String(card.id).padStart(2, "0")} — ${card.name}`;
  document.getElementById("inspect-desc").textContent = card.desc;
  document.getElementById("inspect-owned").textContent = `Dans ton album : x${count}`;

  modal.classList.remove("hidden");
}

function spawnSnowAndHearts() {
  const container = document.getElementById("snow-container");
  const symbols = ["❄️", "✨", "🩷", "❅"];
  for (let i = 0; i < 24; i++) {
    const el = document.createElement("div");
    el.className = "flake";
    el.textContent = symbols[i % symbols.length];
    el.style.left = `${Math.random() * 100}vw`;
    el.style.animationDuration = `${7 + Math.random() * 8}s`;
    el.style.animationDelay = `${Math.random() * 6}s`;
    el.style.fontSize = `${12 + Math.random() * 10}px`;
    container.appendChild(el);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  spawnSnowAndHearts();
  updateStats();
  renderCalendar();
  renderAlbum();

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderAlbum();
    });
  });

  document.getElementById("booster-pack").addEventListener("click", tearPackAndShowCards);

  document.getElementById("reveal-all-btn").addEventListener("click", () => {
    document.querySelectorAll("#revealed-cards-row .tcg-card").forEach((c) => c.classList.add("flipped"));
    document.getElementById("collect-btn").classList.remove("hidden");
  });

  document.getElementById("collect-btn").addEventListener("click", collectDrawnCards);

  document.getElementById("inspect-close-btn").addEventListener("click", () => {
    document.getElementById("inspect-modal").classList.add("hidden");
  });
  document.getElementById("inspect-close-bg").addEventListener("click", () => {
    document.getElementById("inspect-modal").classList.add("hidden");
  });

  document.getElementById("secret-dev-trigger").addEventListener("dblclick", () => {
    document.getElementById("dev-toolbar").classList.toggle("hidden");
  });

  document.getElementById("toggle-unlock-all").addEventListener("click", () => {
    state.unlockAllDemo = !state.unlockAllDemo;
    saveState();
    renderCalendar();
  });

  document.getElementById("reset-progress").addEventListener("click", () => {
    if (confirm("Réinitialiser tous les boosters ouverts et l'album ?")) {
      state = { openedDays: [], collection: {}, unlockAllDemo: state.unlockAllDemo };
      saveState();
      updateStats();
      renderCalendar();
      renderAlbum();
    }
  });
});
