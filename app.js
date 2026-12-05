"use strict";

const form = document.querySelector("#chat-form");
const input = document.querySelector("#chat-input");
const messages = document.querySelector("#chat-messages");
const suggestions = document.querySelectorAll(".suggestion-chip");
const libraryLinks = document.querySelectorAll("[data-library-prompt]");

const emergencyTerms = [
  "can't breathe", "cannot breathe", "not breathing", "stopped breathing",
  "heart attack", "chest pain", "stroke", "unconscious", "won't wake",
  "not waking", "severe bleeding", "bleeding heavily", "life threatening",
  "life-threatening", "overdose", "anaphylaxis", "severe allergic reaction",
  "having a seizure", "call an ambulance", "medical emergency"
];

const aliases = {
  cut: ["cut", "cuts", "scrape", "scrapes", "wound", "wounds", "bleeding", "bandage"],
  burn: ["burn", "burns", "scald", "scalded", "hot water", "sunburn"],
  nosebleed: ["nosebleed", "nose bleed", "nose is bleeding"],
  sprain: ["sprain", "sprained", "swollen ankle", "twisted ankle", "twisted wrist"],
  choking: ["choking", "choke", "food stuck", "can't swallow"],
  fainting: ["faint", "fainted", "passed out", "pass out", "unconscious"],
  poison: ["poison", "poisoning", "swallowed", "toxic", "overdose"],
  emergency: ["emergency", "ambulance", "urgent help", "serious injury"]
};

const localReplies = {
  greeting: "Hi! Tell me what's happened, and I'll share some general first-aid steps. If someone may be in immediate danger, call your local emergency number now.",
  goodbye: "Take care. If you're worried about someone's health, contact a medical professional.",
  unknown: "I couldn't confidently match that to a first-aid topic. Could you describe the injury or symptom in a few more words? If this may be an emergency, call your local emergency number now."
};

let intentData = null;
let conversationBusy = false;

function addMessage(text, sender, options = {}) {
  const row = document.createElement("div");
  row.className = `message-row ${sender === "user" ? "user-row" : "bot-row"}`;

  if (sender === "bot") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "✳";
    row.append(avatar);
  }

  const content = document.createElement("div");
  const bubble = document.createElement("div");
  bubble.className = `message-bubble ${sender === "user" ? "user-bubble" : "bot-bubble"}`;

  if (options.typing) {
    bubble.setAttribute("aria-label", "Carely is preparing a reply");
    bubble.innerHTML = '<div class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></div>';
  } else {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    bubble.append(paragraph);
    if (sender === "bot") {
      const note = document.createElement("p");
      note.className = "message-disclaimer";
      note.textContent = "General first-aid information only—not a medical diagnosis. Seek professional help if you're unsure.";
      bubble.append(note);
    }
  }

  content.append(bubble);
  if (!options.typing) {
    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date()).toUpperCase();
    content.append(time);
  }
  row.append(content);
  messages.append(row);
  messages.scrollTop = messages.scrollHeight;
  return row;
}

function normalize(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
}

function findIntent(message) {
  const normalized = normalize(message);
  if (normalized === "emergency" || emergencyTerms.some((term) => normalized.includes(term))) {
    return intentData?.intents.find((intent) => intent.tag === "emergency");
  }

  const words = normalized.split(" ").filter((word) => word.length > 2);
  let bestIntent = null;
  let bestScore = 0;
  for (const intent of intentData?.intents ?? []) {
    if (["unknown", "emergency"].includes(intent.tag)) continue;
    const patterns = [...(intent.patterns ?? []), ...(aliases[intent.tag] ?? [])];
    for (const pattern of patterns) {
      const normalizedPattern = normalize(pattern);
      if (normalizedPattern && normalized.includes(normalizedPattern)) {
        return intent;
      }
      const patternWords = normalizedPattern.split(" ").filter((word) => word.length > 2);
      if (!patternWords.length) continue;
      const overlap = patternWords.filter((word) => words.includes(word)).length;
      const score = overlap / patternWords.length;
      if (score > bestScore) {
        bestScore = score;
        bestIntent = intent;
      }
    }
  }
  return bestScore >= 0.5 ? bestIntent : null;
}

function getReply(message) {
  const normalized = normalize(message);
  if (/^(hi|hello|hey|good morning|good evening)\b/.test(normalized)) return localReplies.greeting;
  if (/^(bye|goodbye|see you)\b/.test(normalized)) return localReplies.goodbye;
  const intent = findIntent(normalized);
  if (!intent) return localReplies.unknown;
  const response = intent.responses?.[0];
  return typeof response === "string" && response.trim() ? response : localReplies.unknown;
}

async function loadIntents() {
  const response = await fetch("./intents.json");
  if (!response.ok) throw new Error(`Could not load first-aid topics (${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data.intents) || !data.intents.length) {
    throw new Error("The first-aid topics file is empty or invalid.");
  }
  intentData = data;
}

async function submitMessage(text) {
  const cleanText = text.trim();
  if (!cleanText || conversationBusy) return;
  addMessage(cleanText, "user");
  input.value = "";
  conversationBusy = true;
  const typing = addMessage("", "bot", { typing: true });

  await new Promise((resolve) => window.setTimeout(resolve, 450));
  typing.remove();
  addMessage(getReply(cleanText), "bot");
  conversationBusy = false;
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitMessage(input.value);
});

suggestions.forEach((button) => {
  button.addEventListener("click", () => submitMessage(button.dataset.prompt ?? ""));
});

libraryLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const prompt = link.dataset.libraryPrompt ?? "";
    input.value = prompt;
    submitMessage(prompt);
    input.focus();
  });
});

loadIntents().catch((error) => {
  console.error(error);
  addMessage("First-aid topics couldn't be loaded. Please refresh the page to try again. If anyone is in danger, call your local emergency number now.", "bot");
});
