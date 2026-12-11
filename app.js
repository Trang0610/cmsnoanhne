// ==================== CẤU HÌNH CÁ NHÂN HÓA ====================
const CONFIG = {
  recipientName: "Ngô Thị Kim Oanh",
  shortName: "Oanh",
  age: 21, // 12/12/2005 -> 21 tuổi
  passcode: "121205", // Mật khẩu ngày sinh 12/12/2005
  youtubeVideoId: "oyU9gkSBw_k", // Nhạc Happy Birthday DJ Remix từ YouTube
  cardMessage:
    "Chúc mừng sinh nhật 21 tuổi của Ngô Thị Kim Oanh (12/12/2005)! 21 tuổi rồi nhưng mà vẫn bé hơn t kkk, nhớ khám phá cho hết nhé. Chúc Oanh tuổi mới luôn xinh đẹp, bớt lo bớt nghĩ, tiền vào như nước và lúc nào cũng vui vẻ. Mãi là anh em chí cốt của t!",
  photos: Array.from({ length: 16 }, (_, idx) => ({
    src: `assets/photos/${idx + 1}.jpg`,
    date: idx === 0 ? "12.12.2026" : `${String((idx % 28) + 1).padStart(2, "0")}.12.2026`,
    caption: [
      "Đỉnh đấy 💖",
      "Happy Birthday 🎂",
      "Cạ cứng",
      "Lạnh lùng vl",
      "Đi chơi thêm đi",
      "Tuổi 21 thật rực rỡ nhé",
      "Bớt overthinking",
      "Mãi là anh em ✨"
    ][idx % 8]
  }))
};

// ==================== KHỞI TẠO TRẠNG THÁI ====================
const state = {
  inputCode: [],
  visitedIslands: new Set(),
  candlesLeft: CONFIG.age,
  cakeSliced: false,
  musicPlaying: false,
  audioCtx: null,
  musicTimer: null
};

document.getElementById("ageBadge").textContent = CONFIG.age;

// ==================== CHUYỂN MÀN HÌNH ====================
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");

  const topBar = document.getElementById("topBar");
  const backBtn = document.getElementById("backToHubBtn");
  const skyClouds = document.getElementById("skyClouds");

  if (screenId === "screen-lock" || screenId === "screen-gift") {
    topBar.classList.add("hidden");
  } else {
    topBar.classList.remove("hidden");
  }

  backBtn.classList.toggle("hidden", screenId === "screen-hub");
  skyClouds.classList.toggle("hidden", screenId === "screen-galaxy");

  if (screenId === "screen-galaxy" && window.galaxyInstance) {
    window.galaxyInstance.start();
  }
}

// ==================== NHẠC NỀN YOUTUBE (CÓ HỘP NHẠC DỰ PHÒNG KHI OFFLINE) ====================
let ytPlayer = null;
let ytReady = false;
let pendingPlay = false;

window.onYouTubeIframeAPIReady = function () {
  if (!document.getElementById("ytPlayer")) return;
  ytPlayer = new YT.Player("ytPlayer", {
    height: "220",
    width: "220",
    videoId: CONFIG.youtubeVideoId,
    playerVars: {
      autoplay: 0,
      controls: 0,
      loop: 1,
      playlist: CONFIG.youtubeVideoId,
      playsinline: 1
    },
    events: {
      onReady: () => {
        ytReady = true;
        ytPlayer.setVolume(90);
        if (pendingPlay && state.musicPlaying) {
          ytPlayer.unMute();
          ytPlayer.playVideo();
        }
      },
      onError: () => {
        playMusicBoxLoop();
      }
    }
  });
};

(function loadYouTubeAPI() {
  if (!document.getElementById("ytPlayer")) return;
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
})();

function playMusicBoxLoop() {
  if (state.musicTimer) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!state.audioCtx) state.audioCtx = new AudioContext();

  const notes = [
    261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
    261.63, 261.63, 293.66, 261.63, 392.00, 349.23,
    261.63, 261.63, 523.25, 440.00, 349.23, 329.63, 293.66,
    466.16, 466.16, 440.00, 349.23, 392.00, 349.23
  ];
  let step = 0;

  state.musicTimer = setInterval(() => {
    if (!state.musicPlaying) return;
    const freq = notes[step % notes.length];
    step++;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audioCtx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + 0.46);
  }, 480);
}

function startBackgroundMusic() {
  if (state.musicPlaying) return;
  state.musicPlaying = true;
  document.getElementById("musicStatusIcon").textContent = "🎶";

  if (ytReady && ytPlayer && typeof ytPlayer.playVideo === "function") {
    ytPlayer.unMute();
    ytPlayer.playVideo();
  } else if (document.getElementById("ytPlayer")) {
    pendingPlay = true;
  } else {
    playMusicBoxLoop();
  }
}

document.getElementById("musicToggleBtn").addEventListener("click", () => {
  if (state.musicPlaying) {
    state.musicPlaying = false;
    pendingPlay = false;
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") {
      ytPlayer.pauseVideo();
    }
    document.getElementById("musicStatusIcon").textContent = "🔇";
  } else {
    startBackgroundMusic();
  }
});

// ==================== MÀN 1: BÀN PHÍM MẬT MÃ ====================
const dots = document.querySelectorAll("#passcodeDots .dot");
const icons = ["🥕", "🐰", "🍓", "🎂", "💖", "✨"];

function renderDots() {
  dots.forEach((dot, i) => {
    if (i < state.inputCode.length) {
      dot.classList.add("filled");
      dot.textContent = icons[i % icons.length];
    } else {
      dot.classList.remove("filled");
      dot.textContent = "";
    }
  });
}

function handleDigit(digit) {
  startBackgroundMusic();
  if (state.inputCode.length >= 6) return;
  state.inputCode.push(digit);
  renderDots();

  if (state.inputCode.length === 6) {
    if (state.inputCode.join("") === CONFIG.passcode) {
      document.getElementById("lockIcon").textContent = "🔓";
      setTimeout(() => showScreen("screen-gift"), 350);
    } else {
      const card = document.querySelector(".lock-card");
      card.classList.add("shake");
      setTimeout(() => {
        card.classList.remove("shake");
        state.inputCode = [];
        renderDots();
      }, 420);
    }
  }
}

document.querySelectorAll(".key-btn[data-key]").forEach((btn) => {
  btn.addEventListener("click", () => handleDigit(btn.dataset.key));
});

document.getElementById("delBtn").addEventListener("click", () => {
  state.inputCode.pop();
  renderDots();
});

// Bấm vào nút Thỏ ngố góc trái bàn phím để điền nhanh mật khẩu 121205
document.getElementById("hintBtn").addEventListener("click", () => {
  startBackgroundMusic();
  state.inputCode = CONFIG.passcode.split("");
  renderDots();
  document.getElementById("lockIcon").textContent = "🔓";
  setTimeout(() => showScreen("screen-gift"), 350);
});

// ==================== MÀN 2: MỞ HỘP QUÀ & GÕ CHỮ ====================
let giftOpened = false;
document.getElementById("giftBoxBtn").addEventListener("click", () => {
  if (giftOpened) return;
  giftOpened = true;

  const box = document.getElementById("giftBoxBtn");
  box.classList.add("opened");
  document.getElementById("giftHeading").textContent = `Ú òa! Chúc mừng sinh nhật ${CONFIG.age} tuổi 🎉`;
  document.getElementById("giftSub").textContent = "Thần chú linh nghiệm rồi, đọc thiệp đi nè";

  const card = document.getElementById("greetingCard");
  card.classList.remove("hidden");

  const target = document.getElementById("typewriterText");
  let idx = 0;
  const timer = setInterval(() => {
    target.textContent += CONFIG.cardMessage[idx] || "";
    idx++;
    if (idx >= CONFIG.cardMessage.length) clearInterval(timer);
  }, 32);
});

document.getElementById("enterIslandBtn").addEventListener("click", () => {
  showScreen("screen-hub");
});

// ==================== MÀN 3: BẢN ĐỒ 8 HÒN ĐẢO ====================
const MINI_ISLANDS = {
  garden: {
    icon: "🌷",
    title: "Vườn hoa",
    body: "Chúc m thật nhiều điều tốt đẹp, đừng quá tạo áp lực cho mình bởi vì m đã luôn cố gắng rùi"
  },
  mirror: {
    icon: "🪞",
    title: "Gương thần",
    body: "Gương kia ngự ở trên tường, thế gian ai đẹp bằng giường như Oanh? Trong mắt t thì TAO là đẹp nhất kkkk!"
  },
  claw: {
    icon: "🧸",
    title: "Máy gắp thú",
    body: "Chúc mừng m đã gắp trúng một đứa bạn tuyệt vời như t. Đùa chứ. Chúc mừng 2 anh em mình tìm được nhau hâhah !"
  },
  playground: {
    icon: "🎡",
    title: "Sân chơi",
    body: "Tuổi mới t nghĩ là m nên ăn mừng bằng việc bao t đi ăn đi chơi haizzzz"
  },
  postoffice: {
    icon: "📮",
    title: "Bưu điện",
    body: "Bưu điện gửi thư đến Oanh là: 365 ngày bình an, deadline ne né, ví tiền lúc nào cũng rủng rỉnh!"
  },
  observatory: {
    icon: "🔭",
    title: "Đài thiên văn",
    body: "Ngước lên bầu trời có một vì tinh tú mang tên Jack còn vì tinh tú khác đấy là m :))( t đang khen)"
  }
};

function markIslandVisited(id) {
  state.visitedIslands.add(id);
  document.querySelector(`.island-node[data-island="${id}"]`)?.classList.add("visited");
  document.getElementById("unlockCounter").textContent = `Mở khóa: ${state.visitedIslands.size}/8`;
}

document.querySelectorAll(".island-node").forEach((node) => {
  node.addEventListener("click", () => {
    const id = node.dataset.island;
    markIslandVisited(id);

    if (id === "bakery") {
      showScreen("screen-bakery");
    } else if (id === "galaxy") {
      showScreen("screen-galaxy");
    } else if (MINI_ISLANDS[id]) {
      const info = MINI_ISLANDS[id];
      document.getElementById("miniIslandIcon").textContent = info.icon;
      document.getElementById("miniIslandTitle").textContent = info.title;
      document.getElementById("miniIslandBody").textContent = info.body;
      document.getElementById("miniIslandModal").classList.remove("hidden");
    }
  });
});

document.getElementById("closeMiniModalBtn").addEventListener("click", () => {
  document.getElementById("miniIslandModal").classList.add("hidden");
});
document.getElementById("miniIslandActionBtn").addEventListener("click", () => {
  document.getElementById("miniIslandModal").classList.add("hidden");
});

document.getElementById("backToHubBtn").addEventListener("click", () => {
  document.getElementById("nightWishLayer").classList.add("hidden");
  showScreen("screen-hub");
});

// ==================== MÀN 4: LÒ BÁNH (21 NGỌN NẾN & CẮT BÁNH) ====================
const candlesRow = document.getElementById("candlesRow");
function buildCandles() {
  candlesRow.innerHTML = "";
  state.candlesLeft = CONFIG.age;
  for (let i = 0; i < CONFIG.age; i++) {
    const c = document.createElement("div");
    c.className = "candle";
    c.innerHTML = '<span class="flame"></span>';
    candlesRow.appendChild(c);
  }
  document.getElementById("candleCounterText").textContent = `Còn ${state.candlesLeft} ngọn nến`;
}
buildCandles();

function blowOneCandle() {
  const litCandles = candlesRow.querySelectorAll(".candle:not(.out)");
  if (litCandles.length === 0) return;

  const count = Math.min(2, litCandles.length);
  for (let i = 0; i < count; i++) {
    litCandles[i].classList.add("out");
  }
  state.candlesLeft = candlesRow.querySelectorAll(".candle:not(.out)").length;
  document.getElementById("candleCounterText").textContent = `Còn ${state.candlesLeft} ngọn nến`;

  if (state.candlesLeft === 0) {
    if (ytReady && ytPlayer && typeof ytPlayer.setVolume === "function") {
      ytPlayer.setVolume(90);
    }
    setTimeout(() => {
      document.getElementById("nightWishLayer").classList.remove("hidden");
    }, 550);
  }
}

let holdTimer = null;
const holdBtn = document.getElementById("holdBlowBtn");
holdBtn.addEventListener("pointerdown", () => {
  blowOneCandle();
  holdTimer = setInterval(blowOneCandle, 130);
});
window.addEventListener("pointerup", () => clearInterval(holdTimer));

document.getElementById("micBlowBtn").addEventListener("click", async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (ytReady && ytPlayer && typeof ytPlayer.setVolume === "function") {
      ytPlayer.setVolume(20);
    }

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    document.getElementById("micBlowBtn").textContent = "🌬️ Đang nghe tiếng thổi...";

    function detectBlow() {
      if (state.candlesLeft === 0) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
      if (avg > 52) blowOneCandle();
      requestAnimationFrame(detectBlow);
    }
    detectBlow();
  } catch {
    alert("Trình duyệt chưa cấp quyền Micro — m nhấn giữ nút 'Nhấn giữ chuột ở đây nhé' để thổi nến nha!");
  }
});

document.getElementById("wishInput").addEventListener("input", () => {
  const star = document.createElement("span");
  star.className = "tiny-star";
  star.style.left = `${Math.random() * 96 + 2}%`;
  star.style.top = `${Math.random() * 85 + 5}%`;
  document.getElementById("starField").appendChild(star);
});

document.getElementById("releaseLanternBtn").addEventListener("click", () => {
  const input = document.getElementById("wishInput");
  const text = input.value.trim() || "Tuổi 21 nhiều tiền, nhiều sức khỏe và luôn vui vẻ";

  const lantern = document.createElement("div");
  lantern.className = "sky-lantern";
  lantern.textContent = `🏮 ${text}`;
  document.getElementById("lanternContainer").appendChild(lantern);

  document.getElementById("wishForm").classList.add("hidden");
  document.getElementById("nightTitle").textContent = "Điều ước bay lên trời rồi kkkk";
  document.getElementById("nightSub").textContent = "";
  document.getElementById("wishDoneBox").classList.remove("hidden");
});

function switchBakeryTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });

  const isCut = tabName === "cut";
  document.getElementById("candleControls").classList.toggle("hidden", isCut);
  document.getElementById("cutControls").classList.toggle("hidden", !isCut);
  document.getElementById("cakeKnife").classList.toggle("hidden", !isCut);
  candlesRow.classList.toggle("hidden", isCut);
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchBakeryTab(btn.dataset.tab));
});

document.getElementById("goToCutBtn").addEventListener("click", () => {
  document.getElementById("nightWishLayer").classList.add("hidden");
  switchBakeryTab("cut");
});

const knife = document.getElementById("cakeKnife");
let draggingKnife = false;
let startY = 0;

knife.addEventListener("pointerdown", (e) => {
  draggingKnife = true;
  startY = e.clientY;
  knife.setPointerCapture(e.pointerId);
});

knife.addEventListener("pointermove", (e) => {
  if (!draggingKnife || state.cakeSliced) return;
  const dy = e.clientY - startY;
  knife.style.transform = `translate(-95px, ${Math.max(0, dy)}px) rotate(-35deg)`;

  if (dy > 95) {
    state.cakeSliced = true;
    draggingKnife = false;
    knife.classList.add("hidden");
    document.getElementById("cakeBody").classList.add("sliced");
    document.getElementById("cakeSecretGift").classList.remove("hidden");
    document.getElementById("cutHintText").textContent = "Cắt thêm 1 chiếc nữa nha 🎉";
    document.getElementById("resetCakeBtn").classList.remove("hidden");
  }
});

knife.addEventListener("pointerup", () => {
  draggingKnife = false;
  if (!state.cakeSliced) knife.style.transform = "";
});

document.getElementById("resetCakeBtn").addEventListener("click", () => {
  state.cakeSliced = false;
  document.getElementById("cakeBody").classList.remove("sliced");
  document.getElementById("cakeSecretGift").classList.add("hidden");
  knife.style.transform = "";
  knife.classList.remove("hidden");
  document.getElementById("cutHintText").textContent = "Kéo con dao từ trên xuống, cắt ngang con bánh";
  document.getElementById("resetCakeBtn").classList.add("hidden");
});

// ==================== KHỞI TẠO THIÊN HÀ KỶ NIỆM ====================
window.galaxyInstance = new window.MemoryGalaxy(
  document.getElementById("galaxyCanvas"),
  CONFIG.photos,
  CONFIG.age
);