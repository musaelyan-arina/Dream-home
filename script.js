const $ = (id) => document.getElementById(id);
let level = "A1",
  step = 0,
  score = 0,
  done = false,
  selected = null,
  placed = [],
  answers = {},
  tasks = [];
const taskSets = {
  A1: [
    {
      type: "choose",
      title: "Name the room",
      instruction: "Where do you sleep? 🌙",
      hint: "Choose the correct room.",
      options: ["kitchen", "bedroom", "bathroom"],
      answer: "bedroom",
      why: "You sleep in the bedroom.",
    },
    {
      type: "choose",
      title: "Find the furniture",
      instruction: "Which thing can you sit on?",
      hint: "It has a seat and usually four legs.",
      options: ["chair", "lamp", "window"],
      answer: "chair",
      why: "You can sit on a chair.",
    },
    {
      type: "build",
      title: "Design challenge",
      instruction:
        "Add a bed in the room. Then add a table with a radio on it.",
      hint: "Add all five objects. You can drag them or tap an item and then tap the room.",
      roomDesign: true,
      items: [
        ["🛏️", "bed"],
        ["▤", "table"],
        ["🪑", "chair"],
        ["💡", "lamp"],
        ["📻", "radio"],
      ],
      required: ["bed", "table", "radio"],
      why: "Wonderful! Your room is ready!",
    },
    {
      type: "choose",
      title: "What colour is it?",
      instruction: "The sofa is blue. ",
      hint: "Choose the blue colour.",
      options: ["💛", "💙", "🧡"],
      answer: "💙",
      why: "Blue is the colour of the sky on a clear day.",
    },
    {
      type: "choose",
      title: "A place for cooking is ...",
      instruction: "Where can you cook dinner? 🍳",
      hint: "You can find a fridge there.",
      options: ["bathroom", "bedroom", "kitchen"],
      answer: "kitchen",
      why: "We cook in the kitchen.",
    },
    {
      type: "choose",
      title: "There is a bath in the ...",
      instruction: "Where can you have a rest?",
      hint: "You can have a shower there.",
      options: ["bathroom", "living room", "kitchen"],
      answer: "bathroom",
      why: "We have a bath in the kitchen.",
    },
    {
      type: "speak",
      title: "Guess the room",
      instruction: "This room is big and cozy. It is the ... ",
      hint: "You play and watch TV ",
      options: ["bedroom", "kitchen", "living room"],
      answer: "living room",
      why: "Great! You can use this sentence to talk about your home.",
    },
  ],
  A2: [
    {
      type: "choose",
      title: "Where is the lamp?",
      instruction: "The lamp is ___ the table. It is on its top.",
      hint: "Choose the correct preposition.",
      options: ["under", "on", "behind"],
      answer: "on",
      why: "We say “on the table” when something is on its surface.",
    },
    {
      type: "choose",
      title: "Choose the correct sentence",
      instruction: "",
      hint: "Remind of plurals.",
      options: [
        "There is two windows and a big sofa.",
        "There are two windows and a big sofa.",
        "There are a window and a big sofa.",
      ],
      answer: "There are two windows and a big sofa.",
      why: "Use “there are” with plural nouns.",
    },

    {
      type: "choose",
      title: "Find the opposite",
      instruction:
        "The bathroom is opposite the bedroom. What does “opposite” mean?",
      hint: "Think about two things facing each other.",
      options: ["next to", "across from", "inside"],
      answer: "across from",
      why: "“Opposite” means across from something.",
    },
    {
      type: "build",
      title: "Design challenge ",
      instruction:
        "There is a sofa in the centre of the room. There is a  bookcase on the left corner. There is a table in front of the sofa. The laptop is on the table. Plant is on the right corner. There is a radio in the bookcase and a lamp is at the top of the bookshelf.",
      hint: "Add all objects. You can drag them or tap an item and then tap the room.",
      roomDesign: true,
      items: [
        ["🛏️", "bed"],
        ["🛋️", "sofa"],
        ["▤", "table"],
        ["🪑", "chair"],
        ["💡", "lamp"],
        ["📻", "radio"],
        ["🌼", "plant"],
        ["📚", "bookcase"],
        ["💻", "laptop"],
      ],
      required: [
        "sofa",
        "table",
        "lamp",
        "radio",
        "laptop",
        "bookcase",
        "plant",
      ],
      why: "Wonderful! Your room is ready!",
    },

    {
      type: "choose",
      title: "Complete the description",
      instruction: "My room is small, ___ it is very cosy.",
      hint: "Choose a word that shows contrast.",
      options: ["because", "but", "and"],
      answer: "but",
      why: "“But” connects two contrasting ideas.",
    },
    {
      type: "speak",
      title: "Your dream home",
      instruction:
        "Choose the best ending: “My favourite room is the kitchen because ...”",
      hint: "Give a reason.",
      options: ["I like cooking.", "there is a door.", "it is next to."],
      answer: "I like cooking.",
      why: "Excellent! A reason makes your description more interesting.",
    },
  ],
};
function show(id) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
}
function startGame(l) {
  level = l;
  tasks = taskSets[l];
  step = 0;
  score = 0;
  placed = [];
  updateScore();
  $("levelPill").textContent = (l === "A1" ? "🎀 " : "👑 ") + l;
  show("game");
  renderTask();
}
function updateScore() {
  $("scorePill").textContent = "⭐ " + score + " stars";
  $("stars").textContent = "⭐ " + score;
}
function renderTask() {
  done = false;
  selected = null;
  placed = [];
  let t = tasks[step];
  $("stepLabel").textContent = `Challenge ${step + 1} of ${tasks.length}`;
  $("percent").textContent = Math.round((step / tasks.length) * 100) + "%";
  $("bar").style.width = (step / tasks.length) * 100 + "%";
  $("taskType").textContent =
    `${t.type === "build" ? "DESIGN CHALLENGE" : t.type === "speak" ? "SPEAKING PREP" : "WORD CHALLENGE"} ${step + 1}`;
  $("taskTitle").textContent = t.title;
  $("instruction").textContent = t.instruction;
  $("hint").textContent = t.hint;
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("checkBtn").style.display = "inline-block";
  $("nextBtn").style.display = "none";
  let area = $("playArea");
  area.innerHTML = "";
  if (t.type === "choose" || t.type === "speak") {
    let opts = document.createElement("div");
    opts.className = "options";
    t.options.forEach((o) => {
      let b = document.createElement("button");
      b.className = "option";
      b.textContent = o;
      b.onclick = () => {
        answers[step] = o;
        opts
          .querySelectorAll("button")
          .forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected");
        b.style.borderColor = "#472818";
      };
      opts.appendChild(b);
    });
    area.appendChild(opts);
  }
  if (t.type === "build") {
    let room = document.createElement("div");
    room.className = "room" + (t.roomDesign ? " challenge-room" : "");
    room.id = "room";
    room.innerHTML = t.roomDesign
      ? roomIllustrationMarkup()
      : '<div class="window"></div><div class="door"></div><div class="floor-rug"></div>';
    room.ondragover = (e) => e.preventDefault();
    room.ondrop = (e) => {
      e.preventDefault();
      const name = e.dataTransfer.getData("item");
      const rect = room.getBoundingClientRect();
      addItem(name, ((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
    };
    area.appendChild(room);
    let tray = document.createElement("div");
    tray.className = "object-tray";
    t.items.forEach(([emoji, name]) => {
      let el = document.createElement("div");
      el.className = "object";
      el.draggable = true;
      el.innerHTML = `<span class="emoji">${emoji}</span><small>${name}</small>`;
      el.ondragstart = (e) => e.dataTransfer.setData("item", name);
      el.onclick = () => {
        selected = name;
        tray.querySelectorAll(".object").forEach((x) => x.classList.remove("selected"));
        el.classList.add("selected");
        $("feedback").textContent = "Tap inside the room to place the " + name + ".";
      };
      tray.appendChild(el);
    });
    area.appendChild(tray);
    room.onclick = (e) => {
      if (!selected) return;
      const rect = room.getBoundingClientRect();
      addItem(selected, ((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
      selected = null;
      tray.querySelectorAll(".object").forEach((x) => x.classList.remove("selected"));
    };
    let note = document.createElement("div");
    note.className = "hint";
    note.textContent = t.roomDesign
      ? "Drag the furniture into the room. You can also tap an item, then tap where you want to put it."
      : "Tip: you can drag the objects or tap them.";
    area.appendChild(note);
  }
}
function roomIllustrationMarkup() {
  return '<div class="room-ceiling"></div><div class="room-left"></div><div class="room-right"></div><div class="room-back"></div><div class="room-floor"></div><div class="room-window w1"><span></span><span></span></div><div class="room-window w2"><span></span><span></span></div><div class="room-window w3"><span></span><span></span></div>';
}
function addItem(name, x, y) {
  let t = tasks[step];
  if (!t.required.includes(name) || placed.includes(name)) return;
  placed.push(name);
  let el = document.createElement(t.roomDesign ? "button" : "div");
  el.className = t.roomDesign ? "challenge-item" : "furniture";
  el.title = name;
  if (t.roomDesign) {
    el.type = "button";
    el.setAttribute("aria-label", name);
    el.dataset.name = name;
    el.innerHTML = furnitureSVG(name, challengeFurnitureColours[name] || "#d9a18f");
    const widths = { bed: 23, table: 15, chair: 10, lamp: 8, radio: 9 };
    el.style.width = (widths[name] || 12) + "%";
    const defaults = {
      bed: [27, 73], table: [69, 68], chair: [69, 87], lamp: [64, 54], radio: [75, 54]
    };
    const pos = defaults[name] || [50, 65];
    el.style.left = (x == null ? pos[0] : Math.max(4, Math.min(96, x))) + "%";
    el.style.top = (y == null ? pos[1] : Math.max(8, Math.min(94, y))) + "%";
    $("room").appendChild(el);
    dragChallengeItem(el);
  } else {
    el.textContent = t.items.find((item) => item[1] === name)[0];
    const positions = { bed: ["40%", "58%"], lamp: ["73%", "48%"], chair: ["48%", "60%"], sofa: ["42%", "55%"], plant: ["76%", "62%"] };
    const pos = positions[name] || ["50%", "50%"];
    el.style.left = pos[0];
    el.style.top = pos[1];
    $("room").appendChild(el);
  }
  $("feedback").textContent = `Nice! ${name} added. ${placed.length}/${t.required.length} objects placed.`;
}
const challengeFurnitureColours = { bed: "#d98fa7", table: "#c99a72", chair: "#e8bd78", lamp: "#f2cd70", radio: "#91b9d8" };
function dragChallengeItem(el) {
  let active = false;
  let pointerId = null;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  const room = $("room");

  el.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const itemRect = el.getBoundingClientRect();
    // Keep the exact point where the item was grabbed under the pointer.
    // Without this offset, the item's centre jumps to the pointer on first move.
    grabOffsetX = e.clientX - (itemRect.left + itemRect.width / 2);
    grabOffsetY = e.clientY - (itemRect.top + itemRect.height / 2);
    active = true;
    pointerId = e.pointerId;
    el.setPointerCapture(pointerId);
  });

  el.addEventListener("pointermove", (e) => {
    if (!active || e.pointerId !== pointerId) return;
    const r = room.getBoundingClientRect();
    const centerX = e.clientX - grabOffsetX;
    const centerY = e.clientY - grabOffsetY;
    el.style.left = Math.max(3, Math.min(97, ((centerX - r.left) / r.width) * 100)) + "%";
    el.style.top = Math.max(5, Math.min(95, ((centerY - r.top) / r.height) * 100)) + "%";
  });

  const stopDragging = (e) => {
    if (pointerId !== null && e.pointerId !== pointerId) return;
    active = false;
    pointerId = null;
  };
  el.addEventListener("pointerup", stopDragging);
  el.addEventListener("pointercancel", stopDragging);
  el.addEventListener("lostpointercapture", () => { active = false; pointerId = null; });
}
function checkTask() {
  if (done) return;
  let t = tasks[step],
    ok = false;
  if (t.type === "build") {
    ok = t.required.every((x) => placed.includes(x));
  } else {
    ok = answers[step] === t.answer;
  }
  if (!ok) {
    $("feedback").textContent =
      t.type === "build"
        ? "Keep going! Add all the objects from the instruction."
        : "Not quite. Try again! You can listen to the instruction or use the hint.";
    $("feedback").className = "feedback bad";
    return;
  }
  done = true;
  score++;
  updateScore();
  $("feedback").textContent =
    "✨ " + (t.why || "Wonderful work!") + " +1 star!";
  $("feedback").className = "feedback";
  $("checkBtn").style.display = "none";
  $("nextBtn").style.display = "inline-block";
  $("bar").style.width = ((step + 1) / tasks.length) * 100 + "%";
  $("percent").textContent =
    Math.round(((step + 1) / tasks.length) * 100) + "%";
}
function nextTask() {
  if (step < tasks.length - 1) {
    step++;
    renderTask();
  } else {
    finishGame();
  }
}
function finishGame() {
  $("finalText").textContent =
    `You completed all ${tasks.length} challenges at ${level} level. You earned ${score} stars and became a Dream Room Designer!`;
  $("finalReward").textContent = "⭐ " + score + " stars • 🏡 House completed";
  show("finish");
}
function resetTask() {
  delete answers[step];
  renderTask();
}
function speakInstruction() {
  let t = tasks[step];
  if (!("speechSynthesis" in window)) {
    $("feedback").textContent = "Audio is not available in this browser.";
    return;
  }
  speechSynthesis.cancel();
  let u = new SpeechSynthesisUtterance(t.instruction);
  u.lang = "en-US";
  u.rate = 0.88;
  speechSynthesis.speak(u);
}

// Creative room designer: detailed recolourable SVG furniture
let studioSelected = null,
  studioColour = "#eec2cf";
const walls = [
  ["Sky blue", "#a9cedf"],
  ["Cream", "#f7e6cf"],
  ["Mint", "#d8f0e3"],
  ["Lilac", "#e9def7"],
  ["Rose", "#bb5684"],
  ["Green", "#1b4525"],
  ["Sea", "#3c8e96"],
  ["Purple", "#76668b"],
  ["Indigo", "#0f1a57"],
  ["Beige", "#ded2d2"],
];
const floors = [
  ["Wood", "#c58a55"],
  ["Rose", "#dba7aa"],
  ["Light oak", "#e7d9bd"],
  ["Walnut", "#291405"],
  ["Dark", "#232704"],
  ["Sky", "#70b2bb"],
  ["Lavender", "#807289"],
];
const colours = [
  ["Blush", "#f390b1"],
  ["Rose", "#d97898"],
  ["Coral", "#863535"],
  ["Sunny", "#f2cd70"],
  ["Mint", "#608b55"],
  ["Blue", "#8bb9df"],
  ["Lilac", "#bba1df"],
  ["Cream", "#f5e8d5"],
  ["White", "#ffffff"],
  ["Brown", "#634432"],
];
const furnitureNames = {
  table: "Table",
  chair: "Chair",
  bed: "Bed",
  lamp: "Lamp",
  sofa: "Sofa",
  plant: "Plant",
  radio: "Radio",
  painting: "Painting",
  chandelier: "Ceiling chandelier",
  armchair: "Armchair",
  bookcase: "Bookcase",
  laptop: "Laptop",
};
function furnitureSVG(type, c) {
  const stroke = "#765b59",
    dark = "#9b7771",
    light = "#fff5f2";
  const shapes = {
    table: `<ellipse cx="60" cy="91" rx="43" ry="7" fill="#6b514b" opacity=".13"/><path d="M29 55h8v39h-8zM83 55h8v39h-8z" fill="${dark}"/><path d="M17 43Q17 37 24 37h72q7 0 7 6v17H17z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M24 43h72" stroke="${light}" stroke-width="4" stroke-linecap="round"/><path d="M30 61v5m60-5v5" stroke="${stroke}" stroke-width="2"/>`,
    chair: `<ellipse cx="60" cy="94" rx="32" ry="6" fill="#6b514b" opacity=".12"/><path d="M38 48v-22q0-9 9-9h26q9 0 9 9v22" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M33 51h54v23H33z" rx="7" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M39 73l-4 22m48-22 4 22" stroke="${dark}" stroke-width="6" stroke-linecap="round"/><path d="M45 25q15-9 30 0" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round"/>`,
    bed: `<ellipse cx="60" cy="94" rx="48" ry="6" fill="#6b514b" opacity=".12"/><path d="M15 40q0-9 9-9h72q9 0 9 9v48H15z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M19 51h82v34H19z" fill="#fff0f1" stroke="${stroke}" stroke-width="2"/><path d="M24 55h31q8 0 8 8v10H24zM66 55h29q6 0 6 7v11H66z" fill="#fff" stroke="#d6b9bd" stroke-width="2"/><path d="M15 84h90v9H15z" fill="${dark}"/><path d="M24 40h72" stroke="${light}" stroke-width="4" stroke-linecap="round"/>`,
    lamp: `<ellipse cx="60" cy="94" rx="25" ry="5" fill="#6b514b" opacity=".12"/><path d="M56 51h8l8 40H48z" fill="${dark}"/><path d="M29 50l10-31q2-5 7-5h28q5 0 7 5l10 31q-29 15-62 0z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M40 25h40" stroke="${light}" stroke-width="4" stroke-linecap="round"/><path d="M60 53v34" stroke="#fff0b8" stroke-width="3" opacity=".8"/>`,
    sofa: `<ellipse cx="60" cy="94" rx="49" ry="7" fill="#6b514b" opacity=".13"/><path d="M16 54q0-12 12-12h64q12 0 12 12v31H16z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M10 57q0-10 10-10h8v38H10zM92 47h8q10 0 10 10v28H92z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M25 50h30v30H25zM65 50h30v30H65z" fill="#fff0f2" opacity=".8" stroke="${stroke}" stroke-width="2"/><path d="M22 86v8m76-8v8" stroke="${dark}" stroke-width="6" stroke-linecap="round"/><path d="M30 47q12-7 23 0m18 0q12-7 23 0" fill="none" stroke="${light}" stroke-width="3"/>`,
    plant: `<ellipse cx="60" cy="94" rx="32" ry="6" fill="#6b514b" opacity=".12"/><path d="M35 65h50l-6 28H41z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M60 67V27M60 53Q28 48 34 23q25-4 26 30M60 45Q91 42 87 15q-24-3-27 30M58 60Q40 58 43 39q16-2 17 21M62 58Q80 55 78 36q-16-2-16 22" fill="#8dbf91" stroke="#527d61" stroke-width="2.5"/><path d="M45 72h30" stroke="${light}" stroke-width="3" stroke-linecap="round"/>`,
    radio: `<ellipse cx="60" cy="92" rx="42" ry="6" fill="#6b514b" opacity=".12"/><rect x="13" y="28" width="94" height="59" rx="12" fill="${c}" stroke="${stroke}" stroke-width="3"/><rect x="23" y="39" width="49" height="37" rx="6" fill="#f8e9dc" stroke="${stroke}" stroke-width="2"/><path d="M29 45v25m6-25v25m6-25v25m6-25v25m6-25v25m6-25v25" stroke="#bd9b91" stroke-width="2"/><circle cx="87" cy="49" r="9" fill="#fff0d8" stroke="${stroke}" stroke-width="2"/><circle cx="87" cy="72" r="5" fill="#fff0d8" stroke="${stroke}" stroke-width="2"/><path d="M34 23l-5-9m5 9 5-9" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>`,
    painting: `<rect x="13" y="10" width="94" height="88" rx="5" fill="${c}" stroke="${stroke}" stroke-width="4"/><rect x="21" y="18" width="78" height="72" rx="2" fill="#fff4e5" stroke="${light}" stroke-width="2"/><path d="M25 78l22-27 14 15 13-21 21 33z" fill="#91bfa0"/><circle cx="76" cy="36" r="9" fill="#f2cd70"/><path d="M26 82h68" stroke="#d7a98c" stroke-width="3"/>`,
    chandelier: `<path d="M60 5v25" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><path d="M34 31h52M43 31l-13 22m47-22 13 22M60 31v27" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><path d="M18 52q12-8 24 0l-5 24H23zM78 52q12-8 24 0l-5 24H83zM43 57q17-9 34 0l-5 27H48z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M30 59l5 10m53-10-5 10M55 65l5 11 5-11" stroke="#fff0b8" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="51" r="5" fill="#f2cd70"/><circle cx="90" cy="51" r="5" fill="#f2cd70"/><circle cx="60" cy="56" r="6" fill="#f2cd70"/>`,
    armchair: `<ellipse cx="60" cy="96" rx="43" ry="6" fill="#6b514b" opacity=".13"/><path d="M24 43q0-17 16-17h40q16 0 16 17v38H24z" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M15 54q0-10 10-10h8v39H15zM87 44h8q10 0 10 10v29H87z" fill="${c}" stroke="${stroke}" stroke-width="3"/><rect x="30" y="53" width="60" height="30" rx="10" fill="#fff0f2" opacity=".8" stroke="${stroke}" stroke-width="2"/><path d="M30 83l-4 12m68-12 4 12" stroke="${dark}" stroke-width="6" stroke-linecap="round"/><path d="M42 33q18-8 36 0" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round"/>`,
    bookcase: `<ellipse cx="60" cy="97" rx="43" ry="5" fill="#6b514b" opacity=".12"/><rect x="22" y="8" width="76" height="86" rx="4" fill="${c}" stroke="${stroke}" stroke-width="3"/><path d="M27 36h66M27 64h66" stroke="${stroke}" stroke-width="4"/><path d="M31 13v20h9V13zm13 0v20h10V13zm14 0v20h8V13zm13 0v20h12V13zM31 41v20h10V41zm14 0v20h8V41zm13 0v20h12V41zm17 0v20h14V41zM31 69v20h9V69zm13 0v20h13V69zm17 0v20h9V69zm13 0v20h14V69z" fill="#e7b66f" stroke="${stroke}" stroke-width="1.5"/><path d="M27 10h66" stroke="${light}" stroke-width="3"/>`,
    laptop: `<rect x="20" y="14" width="80" height="62" rx="6" fill="${c}" stroke="${stroke}" stroke-width="4"/><rect x="26" y="21" width="68" height="47" rx="3" fill="#3d3a4f" stroke="${stroke}" stroke-width="3"/><circle cx="60" cy="17.5" r="2" fill="${stroke}"/><path d="M32 30h18m6 0h16M32 38h12m6 0h24M32 46h20m6 0h14M32 54h10" stroke="#fff0b8" stroke-width="3" stroke-linecap="round"/><path d="M14 76h92l-8 13q-1 3-4 3H26q-3 0-4-3z" fill="${c}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><path d="M28 81h64" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 3"/><path d="M30 85h60" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 3"/><rect x="50" y="88" width="20" height="3.5" rx="1.75" fill="none" stroke="${stroke}" stroke-width="2.5"/>`,
    succulent: `<ellipse cx="60" cy="115" rx="36" ry="4" fill="${c}" opacity=".12"/><g stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"><path d="M57 72 Q42 43 46 19 Q48 10 59 5 Q75 19 72 43 L65 74Z" fill="#a8cf72"/><path d="M45 73 Q22 57 27 27 Q42 29 54 49 L58 72Z" fill="#a8cf72"/><path d="M73 72 Q80 43 91 29 Q103 28 103 47 Q101 64 81 77Z" fill="#a8cf72"/><path d="M36 78 Q12 70 12 48 Q26 49 47 69Z" fill="#a8cf72"/><path d="M84 78 Q106 65 108 48 Q119 51 111 69 Q102 82 85 84Z" fill="#a8cf72"/><path d="M43 85 Q12 92 8 72 Q7 63 19 64 Q41 67 53 79Z" fill="#b5d77c"/><path d="M77 83 Q96 61 112 64 Q119 67 112 80 Q99 94 77 88Z" fill="#b5d77c"/><path d="M60 87 Q38 72 43 48 Q47 31 60 27 Q77 41 77 60 Q76 80 60 87Z" fill="#acd477"/><path d="M60 85 Q45 67 51 48 Q55 38 60 35 Q68 46 69 61 Q69 76 60 85Z" fill="#b5d77c" stroke="none"/></g><g fill="none" stroke="#f3a0a0" stroke-width="4" stroke-linecap="round"><path d="M49 17 Q54 9 59 7"/><path d="M30 31 Q39 32 45 38"/><path d="M92 32 Q99 30 101 34"/><path d="M14 50 Q20 51 27 56"/><path d="M105 69 Q111 67 114 68"/><path d="M46 52 Q51 39 60 32"/><path d="M74 50 Q77 40 83 38"/></g><g fill="none" stroke="#fff3df" stroke-width="2.2" stroke-linecap="round"><path d="M53 19 Q53 31 54 37"/><path d="M33 34 Q39 39 43 44"/><path d="M91 39 Q96 35 98 35"/><path d="M17 70 Q30 71 38 77"/><path d="M84 79 Q99 68 108 68"/></g><path d="M25 79 Q60 74 95 79 L87 109 Q84 115 60 115 Q36 115 33 109Z" fill="#ed8950" stroke="${stroke}" stroke-width="3"/><path d="M25 79 Q60 74 95 79 L96 93 Q60 99 24 93Z" fill="#f49a61" stroke="${stroke}" stroke-width="3"/><ellipse cx="60" cy="79" rx="35" ry="6" fill="#d58b59" stroke="${stroke}" stroke-width="2.5"/><ellipse cx="60" cy="79" rx="27" ry="3.5" fill="#75401f" stroke="none"/><path d="M30 83 Q29 89 31 92 M35 98 Q38 107 39 108" fill="none" stroke="#ffd0a5" stroke-width="2.5" stroke-linecap="round"/>`,
    rug: `<ellipse cx="60" cy="92" rx="57" ry="13" fill="${c}" opacity=".12"/><ellipse cx="60" cy="80" rx="59" ry="13" fill="#ffffff"/><ellipse cx="60" cy="79" rx="48" ry="9" fill="${c}"/><ellipse cx="60" cy="78" rx="36" ry="6" fill="#ffffff"/>`,
    flower: `<ellipse cx="60" cy="97" rx="35" ry="4" fill="#6b514b" opacity=".12"/><path d="M59 72 Q57 49 60 29" fill="none" stroke="#9eae67" stroke-width="5" stroke-linecap="round"/><path d="M59 65 Q35 48 25 57 Q22 70 58 72Z" fill="#c9d58a" stroke="${stroke}" stroke-width="2"/><path d="M60 57 Q82 36 95 47 Q98 61 61 66Z" fill="#c9d58a" stroke="${stroke}" stroke-width="2"/><g fill="#fffdf4" stroke="${stroke}" stroke-width="2"><ellipse cx="60" cy="12" rx="9" ry="15"/><ellipse cx="43" cy="19" rx="9" ry="14" transform="rotate(-45 43 19)"/><ellipse cx="77" cy="19" rx="9" ry="14" transform="rotate(45 77 19)"/><ellipse cx="39" cy="35" rx="9" ry="14" transform="rotate(-75 39 35)"/><ellipse cx="81" cy="35" rx="9" ry="14" transform="rotate(75 81 35)"/><ellipse cx="60" cy="42" rx="9" ry="14"/></g><circle cx="60" cy="27" r="17" fill="#ffdb75" stroke="${stroke}" stroke-width="2.5"/><g fill="white"><ellipse cx="54" cy="19" rx="4" ry="3"/><ellipse cx="49" cy="27" rx="3" ry="4"/></g><path d="M39 73 Q60 69 81 73 L77 94 Q60 99 43 94Z" fill="#edbd9d" stroke="${stroke}" stroke-width="2.5"/><ellipse cx="60" cy="73" rx="21" ry="5" fill="#b8b77a" stroke="${stroke}" stroke-width="2"/><ellipse cx="60" cy="73" rx="16" ry="2.5" fill="#73804c"/><path d="M43 79 Q60 83 77 79" fill="none" stroke="${light}" stroke-width="2"/>`,
    cat: `<ellipse cx="60" cy="119" rx="43" ry="5" fill="#6b514b" opacity=".12"/><path d="M83 105 Q111 105 108 83 Q105 70 93 77 Q86 83 96 91 Q103 100 86 105" fill="${c}" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/><path d="M33 77 Q27 91 34 113 Q37 119 48 119 L79 119 Q94 117 91 101 Q88 85 79 76Z" fill="${c}" stroke="${stroke}" stroke-width="3.5"/><path d="M37 91 Q48 97 61 94 M78 91 Q72 98 67 100" fill="none" stroke="#d8893e" stroke-width="4" stroke-linecap="round"/><path d="M35 109 Q42 105 46 111 M53 111 Q59 105 64 111 M73 111 Q79 105 84 110" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/><path d="M20 39 Q17 7 28 8 Q43 12 51 24 Q60 21 69 24 Q82 10 94 8 Q104 8 100 40 Q106 53 101 66 Q94 82 60 82 Q26 82 19 65 Q14 51 20 39Z" fill="${c}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/><path d="M24 35 Q22 14 29 14 Q40 17 48 29 L34 44Z M96 35 Q98 14 91 14 Q80 17 72 29 L86 44Z" fill="#ed967f" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/><path d="M45 29 Q49 40 50 44 M60 25 Q61 38 61 43 M74 29 Q71 39 70 44" fill="none" stroke="#d8893e" stroke-width="4" stroke-linecap="round"/><ellipse cx="43" cy="52" rx="9" ry="11" fill="#fffdf4" stroke="${stroke}" stroke-width="2"/><ellipse cx="77" cy="52" rx="9" ry="11" fill="#fffdf4" stroke="${stroke}" stroke-width="2"/><ellipse cx="44" cy="53" rx="5" ry="7" fill="#552c22"/><ellipse cx="76" cy="53" rx="5" ry="7" fill="#552c22"/><circle cx="46" cy="49" r="2.5" fill="white"/><circle cx="78" cy="49" r="2.5" fill="white"/><path d="M36 42 Q42 37 48 40 M72 40 Q79 37 84 42" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="60" cy="65" rx="13" ry="10" fill="#ffe0a3"/><path d="M55 62 Q60 57 65 62 Q60 68 55 62Z" fill="#ed967f" stroke="${stroke}" stroke-width="2"/><path d="M60 67 Q60 73 54 73 Q49 73 48 69 M60 67 Q60 73 66 73 Q71 73 72 69" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/><path d="M29 64 L14 62 M29 69 L13 73 M91 64 L106 62 M91 69 L107 73" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/><path d="M34 82 Q43 85 49 83 M79 82 Q85 85 91 82" fill="none" stroke="#d8893e" stroke-width="3" stroke-linecap="round"/>`,


  };
  return `<svg viewBox="0 0 120 110" role="img" aria-label="${furnitureNames[type] || type}"><g>${shapes[type] || shapes.chair}</g></svg>`;
}
function openStudio() {
  show("studio");
  makePalette("wallSwatches", walls, (c) => {
    let r = $("studioRoom");
    r.dataset.wall = c;
    paintRoom();
  });
  makePalette("floorSwatches", floors, (c) => {
    let r = $("studioRoom");
    r.dataset.floor = c;
    paintRoom();
  });
  makePalette("colourSwatches", colours, (c) => {
    studioColour = c;
    if (studioSelected) {
      studioSelected.dataset.colour = c;
      studioSelected.innerHTML = furnitureSVG(studioSelected.dataset.name, c);
    }
  });
  if (!localStorage.getItem("dreamHouseDesign"))
    $("studioFeedback").textContent =
      "Choose furniture and create your cosy room!";
}
function paintRoom() {
  let r = $("studioRoom");
  let w = r.dataset.wall || "#a9cedf",
    f = r.dataset.floor || "#c58a55";
  r.style.setProperty("--wall", w);
  r.style.setProperty("--floor", f);
  [".room-back", ".room-left", ".room-right", ".room-ceiling"].forEach(
    (sel) => {
      let part = r.querySelector(sel);
      if (part) part.style.backgroundColor = w;
    },
  );
  let floor = r.querySelector(".room-floor");
  if (floor) {
    floor.style.backgroundColor = f;
    floor.style.backgroundImage =
      "repeating-linear-gradient(0deg,transparent 0 17px,#80502f55 18px 20px),repeating-linear-gradient(90deg,transparent 0 9%,#ffffff20 9.5% 18%,transparent 18.5% 27%)";
  }
}
function makePalette(id, items, fn) {
  let root = $(id);
  root.innerHTML = "";
  items.forEach(([name, c], i) => {
    let b = document.createElement("button");
    b.className = "swatch" + (i === 0 ? " active" : "");
    b.style.background = c;
    b.title = name;
    b.setAttribute("aria-label", name);
    b.onclick = () => {
      root
        .querySelectorAll("button")
        .forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      fn(c);
    };
    root.appendChild(b);
  });
}
function chooseStudio(el) {
  if (studioSelected) studioSelected.classList.remove("selected");
  studioSelected = el;
  el.classList.add("selected");
  studioColour = el.dataset.colour || colours[0][1];
  $("sizeSlider").value = el.dataset.size || 100;
  $("sizeValue").textContent = (el.dataset.size || 100) + "%";
}
function dragStudio(el) {
  let active = false,
    offsetX = 0,
    offsetY = 0;
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    active = true;
    chooseStudio(el);
    let box = el.getBoundingClientRect();
    offsetX = e.clientX - (box.left + box.width / 2);
    offsetY = e.clientY - (box.top + box.height / 2);
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (!active) return;
    let r = $("studioRoom").getBoundingClientRect();
    let px = e.clientX - offsetX - r.left,
      py = e.clientY - offsetY - r.top;
    el.style.left = Math.max(2, Math.min(98, (px / r.width) * 100)) + "%";
    el.style.top = Math.max(3, Math.min(97, (py / r.height) * 100)) + "%";
  });
  el.addEventListener("pointerup", () => (active = false));
  el.addEventListener("pointercancel", () => (active = false));
}
function addStudioFurniture(type, x, y, colour, size) {
  let el = document.createElement("button");
  el.type = "button";
  el.className = "furniture studio-item";
  el.dataset.name = type;
  el.dataset.colour = colour || studioColour || colours[0][1];
  el.dataset.size = size || 100;
  const defaults = {
    painting: [50, 34],
    chandelier: [50, 20],
    armchair: [67, 68],
    bookcase: [82, 54],
  };
  const pos = defaults[type] || [
    20 + Math.random() * 60,
    25 + Math.random() * 60,
  ];
  el.style.left = (x ?? pos[0]) + "%";
  el.style.top = (y ?? pos[1]) + "%";
  el.style.width = (12 * el.dataset.size) / 100 + "%";
  el.style.height = "auto";
  el.innerHTML = furnitureSVG(type, el.dataset.colour);
  $("studioRoom").appendChild(el);
  dragStudio(el);
  chooseStudio(el);
  $("studioFeedback").textContent =
    furnitureNames[type] + " added. Drag it into place, then customise it.";
}
function resizeSelected(value) {
  $("sizeValue").textContent = value + "%";
  if (!studioSelected) return;
  studioSelected.dataset.size = value;
  studioSelected.style.width = (12 * value) / 100 + "%";
  studioSelected.style.height = "auto";
}
function removeSelectedFurniture() {
  if (studioSelected) {
    studioSelected.remove();
    studioSelected = null;
    $("studioFeedback").textContent = "Item removed.";
  }
}
function clearStudio() {
  $("studioRoom")
    .querySelectorAll(".studio-item")
    .forEach((e) => e.remove());
  studioSelected = null;
  $("studioFeedback").textContent = "Room cleared. Add new furniture!";
}
function saveDesign() {
  let r = $("studioRoom"),
    data = {
      wall: r.dataset.wall || "#a9cedf",
      floor: r.dataset.floor || "#c58a55",
      items: [...r.querySelectorAll(".studio-item")].map((e) => ({
        name: e.dataset.name,
        x: e.style.left,
        y: e.style.top,
        colour: e.dataset.colour,
        size: Number(e.dataset.size) || 100,
      })),
    };
  try {
    localStorage.setItem("dreamHouseDesign", JSON.stringify(data));
    $("studioFeedback").textContent =
      "✨ Your room, furniture colours and sizes are saved on this device!";
  } catch (e) {
    $("studioFeedback").textContent = "Saving is unavailable in this browser.";
  }
}
function loadDesign() {
  let raw;
  try {
    raw = localStorage.getItem("dreamHouseDesign");
  } catch (e) {}
  if (!raw) {
    $("studioFeedback").textContent =
      "No saved room yet. Create one and save it!";
    return;
  }
  let d;
  try {
    d = JSON.parse(raw);
  } catch (e) {
    $("studioFeedback").textContent = "Could not load the saved design.";
    return;
  }
  clearStudio();
  let r = $("studioRoom");
  r.dataset.wall = d.wall;
  r.dataset.floor = d.floor;
  paintRoom();
  (d.items || []).forEach((it) =>
    addStudioFurniture(
      it.name || "chair",
      parseFloat(it.x),
      parseFloat(it.y),
      it.colour,
      it.size || 100,
    ),
  );
  $("studioFeedback").textContent = "🏡 Your saved room is loaded!";
}
function downloadDesign() {
  const room = $("studioRoom");
  const rect = room.getBoundingClientRect();
  const W = Math.max(1, Math.round(rect.width));
  const H = Math.max(1, Math.round(rect.height));
  const wall = room.dataset.wall || "#a9cedf";
  const floor = room.dataset.floor || "#c58a55";
  const esc = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");

  // Export each item using its real on-screen bounds, so position and proportions
  // match the room preview (including the responsive size limits).
  const furniture = [...room.querySelectorAll(".studio-item")]
    .map((el) => {
      const b = el.getBoundingClientRect();
      const cx = b.left + b.width / 2 - rect.left;
      const cy = b.top + b.height / 2 - rect.top;
      const sx = b.width / 120,
        sy = b.height / 110;
      const inner = furnitureSVG(
        el.dataset.name,
        el.dataset.colour || colours[0][1],
      )
        .replace(/^<svg[^>]*>/, "")
        .replace(/<\/svg>$/, "");
      return `<g transform="translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-60 -55)">${inner}</g>`;
    })
    .join("");

  const windows = [20, 40.5, 61]
    .map((left) => {
      const x = (W * left) / 100,
        y = H * 0.26,
        ww = W * 0.19,
        hh = H * 0.41;
      const border = Math.max(3, W * 0.007),
        pad = Math.max(2, W * 0.005),
        gap = Math.max(2, W * 0.003);
      const ix = x + border + pad,
        iy = y + border + pad;
      const iw = (ww - 2 * (border + pad) - gap) / 2,
        ih = (hh - 2 * (border + pad) - gap) / 2;
      return `<g>
      <rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="#fff" stroke="#7899ad" stroke-width="${border + 2}"/>
      <rect x="${x + border}" y="${y + border}" width="${ww - 2 * border}" height="${hh - 2 * border}" fill="#d8d4d1"/>
      <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#fff" stroke="#e6e3e2" stroke-width="1"/>
      <rect x="${ix + iw + gap}" y="${iy}" width="${iw}" height="${ih}" fill="#fff" stroke="#e6e3e2" stroke-width="1"/>
      <rect x="${ix}" y="${iy + ih + gap}" width="${iw}" height="${ih}" fill="#fff" stroke="#e6e3e2" stroke-width="1"/>
      <rect x="${ix + iw + gap}" y="${iy + ih + gap}" width="${iw}" height="${ih}" fill="#fff" stroke="#e6e3e2" stroke-width="1"/>
      <path d="M ${ix} ${iy + ih} H ${ix + 2 * iw + gap} M ${ix + iw + gap / 2} ${iy} V ${iy + 2 * ih + gap}" stroke="#e4e1df" stroke-width="${Math.max(2, W * 0.003)}"/>
    </g>`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <filter id="ceilingTone"><feComponentTransfer><feFuncR type="linear" slope=".88"/><feFuncG type="linear" slope=".88"/><feFuncB type="linear" slope=".88"/></feComponentTransfer></filter>
      <filter id="sideTone"><feComponentTransfer><feFuncR type="linear" slope="1.06"/><feFuncG type="linear" slope="1.06"/><feFuncB type="linear" slope="1.06"/></feComponentTransfer></filter>
      <pattern id="floorBoards" width="${W * 0.18}" height="20" patternUnits="userSpaceOnUse">
        <rect width="${W * 0.18}" height="20" fill="${floor}"/>
        <path d="M 0 0 V 20 M ${W * 0.09} 0 V 20" stroke="#9c633b" stroke-opacity=".32" stroke-width="2"/>
        <path d="M 0 19 H ${W * 0.18}" stroke="#9c633b" stroke-opacity=".34" stroke-width="2"/>
        <rect width="${W * 0.09}" height="20" fill="#fff" opacity=".055"/>
      </pattern>
      <clipPath id="floorClip"><polygon points="${W * 0.147},${H * 0.73} ${W * 0.853},${H * 0.73} ${W},${H} 0,${H}"/></clipPath>
    </defs>
    <rect width="${W}" height="${H}" fill="${wall}"/>
    <polygon points="0,0 ${W},0 ${W * 0.85},${H * 0.19} ${W * 0.15},${H * 0.19}" fill="${wall}" filter="url(#ceilingTone)"/>
    <polygon points="0,0 ${W * 0.15},${H * 0.15} ${W * 0.15},${H * 0.73} 0,${H}" fill="${wall}" filter="url(#sideTone)"/>
    <polygon points="${W * 0.85},${H * 0.15} ${W},0 ${W},${H} ${W * 0.85},${H * 0.73}" fill="${wall}" filter="url(#sideTone)"/>
    <rect x="${W * 0.147}" y="${H * 0.15}" width="${W * 0.706}" height="${H * 0.58}" fill="${wall}"/>
    <g clip-path="url(#floorClip)"><rect y="${H * 0.73}" width="${W}" height="${H * 0.27}" fill="url(#floorBoards)"/></g>
    ${windows}
    ${furniture}
  </svg>`;

  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "my-dream-house.svg";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke only after the browser has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  $("studioFeedback").textContent =
    "Your room has been exported to match the design preview!";
}
