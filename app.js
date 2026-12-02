document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const currentHour = new Date().getHours();
  const isNight = currentHour >= 18 || currentHour < 6;

  const SPLASH_HOLD_MS = 4500;
  const SPLASH_FADE_MS = 2000;

  function loadDiaries() {
    try {
      const data = JSON.parse(localStorage.getItem("readingDiaries"));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function saveDiaries(list) {
    try {
      localStorage.setItem("readingDiaries", JSON.stringify(list));
      return true;
    } catch (e) {
      console.error("保存に失敗しました", e);
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getText(el) {
    if (!el) return "";
    return el.innerText.replace(/\u00a0/g, " ").trim();
  }

  body.classList.add(isNight ? "night-mode" : "day-mode");
  body.classList.remove(isNight ? "day-mode" : "night-mode");

  const splashScreen = document.getElementById("splash-screen");
  let splashClosing = false;

  function hideSplash() {
    if (!splashScreen || splashClosing) return;
    splashClosing = true;
    splashScreen.classList.add("fade-out");
    setTimeout(() => splashScreen.remove(), SPLASH_FADE_MS + 100);
  }

  if (splashScreen) {
    setTimeout(hideSplash, SPLASH_HOLD_MS);
    splashScreen.addEventListener("click", hideSplash);
  }

  const writeMenu = document.getElementById("write-menu");
  const shelfMenu = document.getElementById("shelf-menu");
  const gardenMenu = document.getElementById("garden-menu");

  const inputModal = document.getElementById("input-modal");
  const bookshelfModal = document.getElementById("bookshelf-modal");
  const gardenModal = document.getElementById("garden-modal");

  const saveBtn = document.getElementById("save-btn");
  const closeBtn = document.getElementById("close-btn");
  const closeShelfBtn = document.getElementById("close-shelf-btn");
  const closeGardenBtn = document.getElementById("close-garden-btn");

  const bookTitleInput = document.getElementById("book-title");
  const bookQuoteInput = document.getElementById("book-quote");
  const bookThoughtsInput = document.getElementById("book-thoughts");
  const diaryListContainer = document.getElementById("diary-list-container");
  const gardenContainer = document.getElementById("garden-container");

  const gardenModalTitle = gardenModal ? gardenModal.querySelector("h2") : null;
  const gardenMenuText = document.getElementById("garden-menu-text");

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    [inputModal, bookshelfModal, gardenModal].forEach((m) => {
      if (m && m.classList.contains("open")) closeModal(m);
    });
  });

  [bookTitleInput, bookQuoteInput, bookThoughtsInput].forEach((el) => {
    if (!el) return;

    el.addEventListener("paste", (e) => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData(
        "text/plain"
      );
      document.execCommand("insertText", false, text);
    });

    el.addEventListener("input", () => {
      if (!el.textContent.trim()) el.innerHTML = "";
    });
  });

  if (bookTitleInput) {
    bookTitleInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") e.preventDefault();
    });
  }

  function getGardenLabel(bookCount) {
    return bookCount >= 1 && bookCount <= 2 ? "私の言の葉" : "私のブーケ";
  }

  function updateMenuText() {
    if (!gardenMenuText) return;
    gardenMenuText.textContent = getGardenLabel(loadDiaries().length);
  }

  function displaySavedQuote() {
    const dayElement = document.querySelector(".day-element");
    const nightElement = document.querySelector(".night-element");
    const diaryList = loadDiaries();

    const dayLabel = `<span class="quote-label">―― 記憶のひとかけら ――</span>`;
    const nightLabel = `<span class="quote-label">―― 静寂にうかぶ言葉 ――</span>`;

    if (diaryList.length > 0) {
      const selectedDiary =
        diaryList[Math.floor(Math.random() * diaryList.length)];

      const textToShow = escapeHtml(
        selectedDiary.quote || selectedDiary.thoughts || ""
      );
      const titleHtml = selectedDiary.title
        ? `<span class="quote-title">『${escapeHtml(
            selectedDiary.title
          )}』</span>`
        : "";

      const buildFullHtml = `
        <div class="quote-container">
          ${isNight ? nightLabel : dayLabel}
          <div class="quote-text">${textToShow}</div>
          ${titleHtml}
        </div>
      `;

      if (dayElement) dayElement.innerHTML = buildFullHtml;
      if (nightElement) nightElement.innerHTML = buildFullHtml;
    } else {
      const defaultHtml = (txt) =>
        `<div class="quote-container"><div class="quote-text">${txt}</div></div>`;
      if (dayElement)
        dayElement.innerHTML = defaultHtml("木漏れ日の下、<br>ページを捲る。");
      if (nightElement)
        nightElement.innerHTML = defaultHtml("静寂の中、<br>言葉が染みる。");
    }

    updateMenuText();
  }

  displaySavedQuote();

  function renderBookshelf() {
    if (!diaryListContainer) return;
    const diaryList = loadDiaries();
    diaryListContainer.innerHTML = "";

    if (diaryList.length === 0) {
      diaryListContainer.innerHTML =
        '<p style="text-align:center; font-size:16px; opacity:0.5; margin-top:60px; letter-spacing:0.05em;">まだ本棚に本がありません。</p>';
      return;
    }

    diaryList.forEach((diary) => {
      const card = document.createElement("div");
      card.className = "diary-card";

      const quoteHtml = diary.quote
        ? `<div class="card-quote">${escapeHtml(diary.quote)}</div>`
        : "";
      const thoughtsHtml = diary.thoughts
        ? `<div class="card-thoughts">${escapeHtml(diary.thoughts)}</div>`
        : "";

      card.innerHTML = `
        <div class="card-header-area">
          <div class="card-date">${escapeHtml(diary.date)}</div>
          <div class="card-actions">
            <span class="delete-hint">もう一度押すと消えます</span>
            <button type="button" class="delete-diary-btn" data-id="${escapeHtml(
              diary.id
            )}" aria-label="この記録を消す">
              <span class="delete-circle"></span>
            </button>
          </div>
        </div>
        <div class="card-title">『${escapeHtml(diary.title || "無題")}』</div>
        ${quoteHtml}
        ${thoughtsHtml}
      `;
      diaryListContainer.appendChild(card);
    });

    diaryListContainer.querySelectorAll(".delete-diary-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const targetBtn = e.currentTarget;
        const targetId = Number(targetBtn.getAttribute("data-id"));
        const targetCard = targetBtn.closest(".diary-card");
        if (!targetCard) return;

        if (!targetCard.classList.contains("armed")) {
          targetCard.classList.add("armed");
          setTimeout(() => targetCard.classList.remove("armed"), 3000);
          return;
        }

        targetCard.classList.add("fade-out-ink");

        setTimeout(() => {
          const currentList = loadDiaries().filter(
            (item) => item.id !== targetId
          );
          saveDiaries(currentList);

          renderBookshelf();
          displaySavedQuote();
          if (gardenModal && gardenModal.classList.contains("open"))
            renderGarden();
        }, 600);
      });
    });
  }

  const SEASON_IMAGES = {
    haru: { flower: "haru_flower.png", bouquet: "haru.png" },
    natu: { flower: "natu_flower.png", bouquet: "natu.png" },
    aki: { flower: "aki_flower.png", bouquet: "aki.png" },
    huyu: { flower: "huyu_flower.png", bouquet: "huyu.png" },
  };

  function getSeason(month) {
    if (month >= 3 && month <= 5) return "haru";
    if (month >= 6 && month <= 8) return "natu";
    if (month >= 9 && month <= 11) return "aki";
    return "huyu";
  }

  function getDiarySeason(diary) {
    if (diary && SEASON_IMAGES[diary.season]) return diary.season;
    const d = new Date(Number(diary && diary.id));
    const month = isNaN(d.getTime())
      ? new Date().getMonth() + 1
      : d.getMonth() + 1;
    return getSeason(month);
  }

  const SINGLE_FLOWER_RATIO = 0.5;
  const FLOWER_GAP = 10;
  const MIN_FLOWER_W = 80;
  const MAX_FLOWER_W = 240;

  function renderGarden() {
    if (!gardenContainer) return;

    gardenContainer.innerHTML = "";

    const diaries = loadDiaries().slice().reverse();
    const bookCount = diaries.length;

    if (gardenModalTitle) {
      gardenModalTitle.textContent = getGardenLabel(bookCount);
    }

    if (bookCount === 0) {
      gardenContainer.innerHTML =
        '<p style="font-size:16px; opacity:0.5; letter-spacing:0.05em; padding:0 10px;">本を記録すると、ここに花が集まります。</p>';
      return;
    }

    const items = [];
    const bouquetCount = Math.floor(bookCount / 3);

    for (let i = 0; i < bouquetCount; i++) {
      const completing = diaries[i * 3 + 2];
      items.push({
        isBouquet: true,
        src: SEASON_IMAGES[getDiarySeason(completing)].bouquet,
        alt: "花束",
      });
    }

    for (let i = bouquetCount * 3; i < bookCount; i++) {
      items.push({
        isBouquet: false,
        src: SEASON_IMAGES[getDiarySeason(diaries[i])].flower,
        alt: "花",
      });
    }

    const flowerWeight = bouquetCount > 0 ? SINGLE_FLOWER_RATIO : 1;
    const totalWeight = items.reduce(
      (sum, it) => sum + (it.isBouquet ? 1 : flowerWeight),
      0
    );

    const availableWidth = (gardenContainer.clientWidth || 356) - 16;
    const rawBaseWidth =
      (availableWidth - FLOWER_GAP * (items.length - 1)) / totalWeight;
    const baseWidth = Math.max(
      MIN_FLOWER_W,
      Math.min(MAX_FLOWER_W, Math.floor(rawBaseWidth))
    );

    const wrapper = document.createElement("div");
    wrapper.className = "garden-flowers";

    items.forEach((item, index) => {
      const img = document.createElement("img");
      img.className = "garden-flower";
      img.src = item.src;
      img.alt = item.alt;
      const width = item.isBouquet
        ? baseWidth
        : Math.round(baseWidth * flowerWeight);
      img.style.setProperty("--w", width + "px");
      img.style.animationDelay = 0.2 + index * 0.15 + "s";
      wrapper.appendChild(img);
    });

    gardenContainer.appendChild(wrapper);
  }

  if (writeMenu)
    writeMenu.addEventListener("click", () => openModal(inputModal));

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const title = getText(bookTitleInput);
      const quote = getText(bookQuoteInput);
      const thoughts = getText(bookThoughtsInput);

      if (!title && !quote && !thoughts) {
        closeModal(inputModal);
        return;
      }

      const newDiary = {
        id: Date.now(),
        title: title,
        quote: quote,
        thoughts: thoughts,
        date: new Date().toLocaleDateString("ja-JP"),
        season: getSeason(new Date().getMonth() + 1),
      };

      const diaryList = loadDiaries();
      diaryList.unshift(newDiary);

      if (!saveDiaries(diaryList)) {
        alert(
          "保存できませんでした。ブラウザの保存容量や設定をご確認ください。"
        );
        return;
      }

      if (bookTitleInput) bookTitleInput.innerHTML = "";
      if (bookQuoteInput) bookQuoteInput.innerHTML = "";
      if (bookThoughtsInput) bookThoughtsInput.innerHTML = "";
      displaySavedQuote();
      closeModal(inputModal);
    });
  }

  if (closeBtn)
    closeBtn.addEventListener("click", () => closeModal(inputModal));

  if (shelfMenu) {
    shelfMenu.addEventListener("click", () => {
      renderBookshelf();
      openModal(bookshelfModal);
    });
  }
  if (closeShelfBtn)
    closeShelfBtn.addEventListener("click", () => closeModal(bookshelfModal));

  if (gardenMenu) {
    gardenMenu.addEventListener("click", () => {
      renderGarden();
      openModal(gardenModal);
    });
  }
  if (closeGardenBtn)
    closeGardenBtn.addEventListener("click", () => closeModal(gardenModal));
});
