const CLASSES = [
  "7-A", "7-B",
  "8-A", "8-B",
  "9-A", "9-B",
  "10-A", "10-B",
  "11-A", "11-B",
  "Ustoz"
];

const QUESTIONS = [
  {
    q: "OIV qo‘l berib ko‘rishish yoki quchoqlashish orqali yuqadimi?",
    a: [
      "Ha, oddiy muloqot orqali yuqadi",
      "Yo‘q, kundalik muloqot orqali yuqmaydi",
      "Faqat bir xonada o‘tirganda yuqadi",
      "Faqat birga o‘ynaganda yuqadi"
    ],
    c: 1,
    e: "OIV qo‘l berib ko‘rishish, quchoqlashish, yonma-yon o‘tirish yoki birga o‘qish orqali yuqmaydi."
  },
  {
    q: "OIV va OITS bir xil tushunchami?",
    a: [
      "Ha, ikkalasi aynan bir xil",
      "OIV — virus, OITS esa infeksiyaning eng rivojlangan bosqichi",
      "OITS — virusning nomi",
      "Ularning bir-biriga aloqasi yo‘q"
    ],
    c: 1,
    e: "OIV — inson immunitet tanqisligi virusi. OITS esa davolanmagan holatda rivojlanishi mumkin bo‘lgan eng oxirgi bosqichdir."
  },
  {
    q: "OIV chivin yoki boshqa hasharot chaqishi orqali yuqadimi?",
    a: [
      "Ha, chivin chaqsa yuqadi",
      "Faqat yoz oylarida yuqadi",
      "Yo‘q, hasharot chaqishi orqali yuqmaydi",
      "Faqat bir necha marta chaqsa yuqadi"
    ],
    c: 2,
    e: "OIV chivin, pashsha yoki boshqa hasharotlar orqali yuqmaydi."
  },
  {
    q: "Bir idishdan ovqat yeyish yoki bir stakandan suv ichish OIV yuqtiradimi?",
    a: [
      "Ha, albatta",
      "Yo‘q, umumiy idish-tovoq va oziq-ovqat orqali yuqmaydi",
      "Faqat maktab oshxonasida yuqadi",
      "Faqat birga suv ichganda yuqadi"
    ],
    c: 1,
    e: "OIV umumiy idish-tovoq, oziq-ovqat, suv yoki oshxona orqali yuqmaydi."
  },
  {
    q: "OIV bilan yashayotgan inson davolanish orqali uzoq va faol hayot kechirishi mumkinmi?",
    a: [
      "Ha, zamonaviy antiretrovirus davolash yordamida",
      "Yo‘q, bu mumkin emas",
      "Faqat uyda qolsa",
      "Davolanish foyda bermaydi"
    ],
    c: 0,
    e: "Antiretrovirus terapiya (ART) virusni nazorat qiladi va insonga uzoq hamda faol hayot kechirish imkonini beradi."
  },
  {
    q: "Insonning tashqi ko‘rinishiga qarab unda OIV bor-yo‘qligini bilish mumkinmi?",
    a: [
      "Ha, yuzidan bilish mumkin",
      "Faqat ozg‘inligiga qarab bilsa bo‘ladi",
      "Yo‘q, buni tashqi ko‘rinishdan aniqlab bo‘lmaydi",
      "Faqat kiyimiga qarab aniqlanadi"
    ],
    c: 2,
    e: "OIVni tashqi ko‘rinishga qarab aniqlab bo‘lmaydi. Buni faqat maxsus tibbiy test orqali bilish mumkin."
  },
  {
    q: "Tibbiy muolajalarda nima uchun steril asboblardan foydalanish muhim?",
    a: [
      "Bu faqat qulaylik uchun",
      "Infeksiyalar, jumladan OIV yuqishining oldini olish uchun",
      "Asboblar chiroyli ko‘rinishi uchun",
      "Buning sog‘liq uchun ahamiyati yo‘q"
    ],
    c: 1,
    e: "Steril va bir martalik asboblar qon orqali yuqadigan infeksiyalardan himoya qiladi."
  },
  {
    q: "Agar tasodifan boshqa insonning qoni bilan kontaktda bo‘lib qolsangiz, nima qilish to‘g‘ri?",
    a: [
      "Hech kimga aytmaslik",
      "Qonga qo‘l bilan tegib ko‘rish",
      "Darhol ishonchli katta odamga va tibbiyot xodimiga xabar berish",
      "Vaziyatni e’tiborsiz qoldirish"
    ],
    c: 2,
    e: "Qonga bevosita tegmaslik va darhol katta odam yoki tibbiyot xodimiga murojaat qilish kerak."
  },
  {
    q: "OIV haqida ishonchli ma’lumotni qayerdan olish kerak?",
    a: [
      "Tasodifiy mish-mishlardan",
      "Tekshirilmagan xabarlardan",
      "Shifokorlar va ishonchli sog‘liqni saqlash manbalaridan",
      "Do‘stlarning taxminlaridan"
    ],
    c: 2,
    e: "Sog‘liq haqidagi ma’lumotni tibbiyot mutaxassislari va rasmiy sog‘liqni saqlash tashkilotlaridan olish zarur."
  },
  {
    q: "OIV bilan yashayotgan sinfdoshimiz yoki tanishimizga qanday munosabatda bo‘lishimiz kerak?",
    a: [
      "Undan uzoq yurish",
      "Uni guruhdan chetlatish",
      "Hurmat bilan munosabatda bo‘lish, sir saqlash va kamsitmaslik",
      "U haqidagi ma’lumotni boshqalarga tarqatish"
    ],
    c: 2,
    e: "Har bir inson hurmat va teng munosabatga loyiq. Shaxsiy tibbiy ma’lumotlarni tarqatish mumkin emas."
  },
  {
    q: "OIV virusi inson organizmida asosan qaysi hujayralarga hujum qiladi?",
    a: [
      "Suyak to‘qimasi hujayralariga",
      "Immunitet tizimidagi T-limfotsit (CD4) hujayralariga",
      "Faqat teri hujayralariga",
      "Soch va tirnoq hujayralariga"
    ],
    c: 1,
    e: "OIV aynan immunitet tizimining himoya hujayralari — CD4 T-limfotsitlarni zararlaydi va himoyani zaiflashtiradi."
  },
  {
    q: "Immunitet tizimini kundalik hayotda mustahkamlash uchun nima eng foydali?",
    a: [
      "To‘g‘ri ovqatlanish, yetarli uyqu, sport va zararli odatlardan voz kechish",
      "Faqat shirinlik iste’mol qilish",
      "Kechasi umuman uxlamaslik",
      "Shifokor maslahatisiz antibiotik ichish"
    ],
    c: 0,
    e: "Sog‘lom turmush tarzi — muvozanatli ovqatlanish, jismoniy faollik va yaxshi uyqu immunitetni kuchaytiradi."
  },
  {
    q: "OIV infeksiyasini erta aniqlash nima uchun muhim?",
    a: [
      "Buning hech qanday foydasi yo‘q",
      "O‘z vaqtida davolanishni boshlab, immunitetni saqlab qolish uchun",
      "Faqat maktabdan ruxsat olish uchun",
      "Virus o‘z-o‘zidan yo‘qolishi uchun"
    ],
    c: 1,
    e: "Erta tashxis qo‘yilsa, antiretrovirus terapiya darhol boshlanadi va immunitet tizimi zararlanishining oldi olinadi."
  },
  {
    q: "1-dekabr sanasi butun dunyoda qanday kun sifatida nishonlanadi?",
    a: [
      "Xalqaro ekologiya kuni",
      "Xalqaro OITSga qarshi kurash kuni",
      "Xalqaro sport kuni",
      "Xalqaro kitob kuni"
    ],
    c: 1,
    e: "1988-yildan beri har yili 1-dekabr — Xalqaro OITSga qarshi kurash kuni sifatida nishonlanadi."
  },
  {
    q: "Xalqaro OITSga qarshi kurash kunining ramzi bo‘lgan Qizil lenta nimani anglatadi?",
    a: [
      "Qo‘rquv va chetlatishni",
      "OIV bilan yashayotgan insonlarga birdamlik, mehr-oqibat va qo‘llab-quvvatlashni",
      "Faqat tibbiyot xodimlarining formasini",
      "Bayram bezagini"
    ],
    c: 1,
    e: "Qizil lenta — OIV bilan yashayotgan insonlarga nisbatan bag‘rikenglik, birdamlik va qo‘llab-quvvatlash ramzidir."
  }
];

const $ = (id) => document.getElementById(id);

let state = {
  firstName: "",
  lastName: "",
  classroom: "",
  idx: 0,
  score: 0,
  chosen: null,
  litSegments: Array(QUESTIONS.length).fill(false),
  results: Array(QUESTIONS.length).fill(null)
};

function getShieldTier(score) {
  if (score === 15) return { level: 4, label: "Oltin immunitet", status: "Mutlaq himoya" };
  if (score >= 10) return { level: 3, label: "Mustahkam qalqon", status: "Kuchli himoya" };
  if (score >= 5) return { level: 2, label: "Faol himoya", status: "O‘rta himoya" };
  if (score >= 1) return { level: 1, label: "Boshlang‘ich nur", status: "Uyg‘onmoqda" };
  return { level: 0, label: "Boshlang‘ich", status: "Zaif himoya" };
}

function renderTicks() {
  const box = $("ticks");
  if (!box) return;
  box.innerHTML = "";
  for (let i = 0; i < QUESTIONS.length; i++) {
    const tick = document.createElement("i");
    const r = state.results[i];
    if (r === true) tick.className = "ok";
    else if (r === false) tick.className = "bad";
    else if (i === state.idx) tick.className = "now";
    box.appendChild(tick);
  }
}

function updateShieldUI() {
  const total = QUESTIONS.length;
  const litCount = state.litSegments.filter(Boolean).length;
  const pct = Math.round((litCount / total) * 100);
  const tier = getShieldTier(litCount);

  $("shieldTierLabel").textContent = tier.label;
  $("shieldCount").textContent = `${litCount} / ${total}`;
  $("shieldPercent").textContent = `${pct}%`;
  $("liveImmunity").textContent = `Immunitet: ${pct}%`;
  const meterFill = $("shieldMeterFill");
  if (meterFill) meterFill.style.width = `${pct}%`;
  const defText = $("shieldDefenseText");
  if (defText) defText.textContent = tier.status;
  const stageStatus = $("shieldStageStatus");
  if (stageStatus) stageStatus.textContent = `${litCount} / ${total} · ${tier.status}`;
  const stage = $("shieldStage");
  if (stage) stage.setAttribute("data-tier", String(tier.level));

  if (window.Shield3D) {
    window.Shield3D.update(state.litSegments, litCount);
  }
}

function initClassSelector() {
  const grid = $("classGrid");
  CLASSES.forEach((cls) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = cls === "Ustoz" ? "class-btn ustoz-btn" : "class-btn";
    btn.textContent = cls === "Ustoz" ? "Ustoz (O‘qituvchi)" : cls;
    btn.onclick = () => {
      state.classroom = cls;
      [...grid.children].forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      $("formError").classList.add("hidden");
    };
    grid.appendChild(btn);
  });
}

function showError(msg) {
  const box = $("formError");
  box.textContent = msg;
  box.classList.remove("hidden");
}

function renderQuestion() {
  state.chosen = null;
  const total = QUESTIONS.length;
  const item = QUESTIONS[state.idx];

  $("qCounter").textContent = `${String(state.idx + 1).padStart(2, "0")} / ${total} · SAVOL`;
  $("progressBar").style.width = `${(state.idx / total) * 100}%`;
  $("questionText").textContent = item.q;
  $("feedbackBox").className = "feedback-box hidden";
  $("feedbackBox").innerHTML = "";
  $("nextBtn").disabled = true;
  $("nextBtn").textContent = state.idx === total - 1 ? "Natijani ko‘rish →" : "Keyingi savol →";

  const list = $("optionsList");
  list.innerHTML = "";
  item.a.forEach((text, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.style.animationDelay = `${i * 35}ms`;

    const key = document.createElement("span");
    key.className = "option-key";
    key.textContent = String.fromCharCode(65 + i);

    const span = document.createElement("span");
    span.textContent = text;

    btn.append(key, span);
    btn.onclick = () => selectAnswer(i);
    list.appendChild(btn);
  });
  renderTicks();
}

function selectAnswer(choiceIdx) {
  if (state.chosen !== null) return;
  state.chosen = choiceIdx;

  const item = QUESTIONS[state.idx];
  const isCorrect = choiceIdx === item.c;
  if (isCorrect) {
    state.score++;
  }
  state.litSegments[state.idx] = isCorrect;
  state.results[state.idx] = isCorrect;
  updateShieldUI();
  renderTicks();

  if (window.Shield3D) {
    if (isCorrect) window.Shield3D.pulse();
    else window.Shield3D.hit();
  }

  const buttons = [...$("optionsList").children];
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === item.c) btn.classList.add("correct");
    else if (idx === choiceIdx && !isCorrect) btn.classList.add("wrong");
  });

  const fb = $("feedbackBox");
  fb.className = `feedback-box ${isCorrect ? "ok" : "bad"}`;
  const title = isCorrect
    ? "To‘g‘ri! Immunitet qalqoningiz yana bir pog‘onaga kuchaydi."
    : `Noto‘g‘ri. Virus qalqonga zarba berdi. To‘g‘ri javob: ${String.fromCharCode(65 + item.c)}.`;
  fb.innerHTML = "";
  const strong = document.createElement("strong");
  strong.textContent = title;
  fb.append(strong, document.createTextNode(" " + item.e));

  $("nextBtn").disabled = false;
}

async function saveResultToServer() {
  const statusEl = $("saveStatus");
  statusEl.textContent = "Natija bazaga yuborilmoqda...";
  const apiUrl =
    window.location.protocol === "file:"
      ? "http://localhost:8000/api/results"
      : "/api/results";
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: state.firstName,
        lastName: state.lastName,
        classroom: state.classroom,
        score: state.score
      })
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      statusEl.textContent = "Natija bazaga saqlandi";
    } else {
      statusEl.textContent = data.error || "Saqlashda xatolik yuz berdi";
    }
  } catch (err) {
    statusEl.textContent = "Server bilan aloqa yo‘q (natija saqlanmadi)";
  }
}

let scoreAnimRaf = null;

function animateScoreCount(el, targetScore) {
  if (!el) return;
  if (scoreAnimRaf !== null) {
    cancelAnimationFrame(scoreAnimRaf);
    scoreAnimRaf = null;
  }
  const target = Math.max(0, Number(targetScore) || 0);
  if (target === 0) {
    el.textContent = "0";
    return;
  }
  const duration = 680;
  const start = performance.now();
  el.textContent = "0";

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) {
      scoreAnimRaf = requestAnimationFrame(tick);
    } else {
      el.textContent = String(target);
      scoreAnimRaf = null;
    }
  }
  scoreAnimRaf = requestAnimationFrame(tick);
}

function advanceQuestion() {
  if (state.chosen === null) return;
  state.idx++;
  if (state.idx < QUESTIONS.length) {
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const total = QUESTIONS.length;
  const pct = Math.round((state.score / total) * 100);
  const tier = getShieldTier(state.score);

  $("quizCard").classList.add("hidden");
  $("resultCard").classList.remove("hidden");
  $("progressBar").style.width = "100%";

  animateScoreCount($("scoreVal"), state.score);
  const certPaper = $("certificatePaper") || document.querySelector(".certificate-paper");
  if (certPaper) {
    certPaper.classList.remove("high-score");
    if (state.score >= 10) {
      void certPaper.offsetWidth;
      certPaper.classList.add("high-score");
    }
  }

  $("certFullName").textContent = `${state.firstName} ${state.lastName}`;
  $("certClass").textContent =
    state.classroom === "Ustoz" ? "Maqom: Ustoz" : `Sinf: ${state.classroom}`;
  $("certScore").textContent = `${state.score} / ${total}`;
  $("certPercent").textContent = `${pct}%`;
  $("certTier").textContent = tier.label;
  $("certDate").textContent = `1-dekabr · ${new Date().toLocaleDateString("uz-UZ")}`;
  const codeEl = $("certCode");
  if (codeEl) {
    const num = String(Math.floor(1000 + Math.random() * 9000));
    codeEl.textContent = `№ BQ-2026-${num}`;
  }

  if (window.Shield3D && typeof window.Shield3D.celebrate === "function") {
    window.Shield3D.celebrate();
  }
  saveResultToServer();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("startForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const firstName = $("firstName").value.trim();
  const lastName = $("lastName").value.trim();

  if (!firstName) {
    showError("Iltimos, ismingizni kiriting.");
    $("firstName").focus();
    return;
  }
  if (!lastName) {
    showError("Iltimos, familiyangizni kiriting.");
    $("lastName").focus();
    return;
  }
  if (!state.classroom) {
    showError("Iltimos, sinfingizni yoki maqomingizni (Ustoz) tanlang.");
    return;
  }

  state.firstName = firstName;
  state.lastName = lastName;
  state.idx = 0;
  state.score = 0;
  state.litSegments = Array(QUESTIONS.length).fill(false);
  state.results = Array(QUESTIONS.length).fill(null);

  $("introCard").classList.add("hidden");
  $("quizCard").classList.remove("hidden");
  updateShieldUI();
  renderQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("nextBtn").addEventListener("click", advanceQuestion);

document.addEventListener("keydown", (e) => {
  const quizCard = $("quizCard");
  if (!quizCard || quizCard.classList.contains("hidden")) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;

  const tag = e.target && e.target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  const key = e.key.toLowerCase();
  const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };

  if (Object.prototype.hasOwnProperty.call(keyMap, key)) {
    if (state.chosen === null) {
      e.preventDefault();
      selectAnswer(keyMap[key]);
    }
    return;
  }

  if ((e.key === "Enter" || e.key === "ArrowRight") && !$("nextBtn").disabled) {
    e.preventDefault();
    advanceQuestion();
  }
});

$("restartBtn").addEventListener("click", () => {
  location.reload();
});

initClassSelector();
updateShieldUI();
