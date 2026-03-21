/* =========================================================
   SMART CHATBOT ENGINE – ADVANCED & LEARNING
   File: chatbot-engine.ts
   ========================================================= */

/* =========================
   TYPES
   ========================= */

type EnquiryDraft = {
  name?: string;
  email?: string;
  location?: string;
  message?: string;
};

type BotMode = "normal" | "enquiry";

type Intent = {
  id: string;
  keywords: string[];
  response: string;
  followUps?: string[];
};

type ConversationState = {
  lastIntent?: string;
  lastTopic?: string;
  stage: "greeting" | "discovery" | "detail" | "action";
  turns: number;

  mode?: BotMode;
  enquiryStep?: "name" | "email" | "location" | "message" | "confirm";
  enquiryDraft?: EnquiryDraft;

  // 🔒 SUPPORT FLOW ADDITION
  softOfferCount?: number;
};

type LearnedMemory = {
  keywordScores: Record<string, number>;
  intentHints: Record<string, string>;
  unknownQueries: string[];
};

/* =========================
     STORAGE KEYS
     ========================= */

const STATE_KEY = "__chatbot_state__";
const MEMORY_KEY = "__chatbot_learning__";

/* =========================
     LOAD / SAVE
     ========================= */

function loadState(): ConversationState {
  try {
    return (
      JSON.parse(sessionStorage.getItem(STATE_KEY) || "") || {
        stage: "greeting",
        turns: 0,
        softOfferCount: 0,
      }
    );
  } catch {
    return { stage: "greeting", turns: 0, softOfferCount: 0 };
  }
}

function saveState(state: ConversationState) {
  sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function loadMemory(): LearnedMemory {
  try {
    return (
      JSON.parse(localStorage.getItem(MEMORY_KEY) || "") || {
        keywordScores: {},
        intentHints: {},
        unknownQueries: [],
      }
    );
  } catch {
    return { keywordScores: {}, intentHints: {}, unknownQueries: [] };
  }
}

function saveMemory(memory: LearnedMemory) {
  localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
}

/* =========================
     UTILS
     ========================= */

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .trim();
}

function tokenize(text: string) {
  return text.split(/\s+/).filter((w) => w.length > 2);
}

/* =========================
     INTENTS (UNCHANGED)
     ========================= */

const INTENTS: Intent[] = [
  {
    id: "project_enquiry",
    keywords: [
      "project enquiry",
      "project inquiry",
      "contact you",
      "submit enquiry",
      "new project",
      "quotation",
      "estimate",
    ],
    response: "Sure. I’ll help you submit a project enquiry.",
  },

  {
    id: "greeting",
    keywords: ["hi", "hello", "hey", "good morning", "good evening"],
    response: "Hello 👋 How can I assist you today?",
  },

  {
    id: "identity",
    keywords: [
      "about",
      "company",
      "suprabha",
      "identity",
      "who are you",
      "what is this",
    ],
    response:
      "Suprabha Electricals is a Bangalore-based electrical contracting firm specializing in government, PSU, and institutional projects.\n\nWe execute HT & LT works, substations, transformers, cabling, and large-scale electrical infrastructure projects across Karnataka.\n\nWith over 25 years of experience, we focus on quality, compliance, and timely delivery for technically demanding government works.",
  },

  {
    id: "services",
    keywords: ["services", "work", "offer"],
    response:
      "We handle government-grade electrical contracting including HT & LT works, panels, transformers, DG sets, cabling, earthing, and AMC.",
  },

  {
    id: "government",
    keywords: ["government", "psu", "tender", "public"],
    response:
      "We specialize in government, PSU, and institutional electrical projects across Karnataka.",
  },

  {
    id: "license",
    keywords: ["license", "licensed", "approval", "grade"],
    response:
      "We are a Government Licensed Class-1 Electrical Contractor with Super Grade authorization.",
  },

  {
    id: "experience",
    keywords: ["experience", "years", "how long"],
    response:
      "Suprabha Electricals has over 25 years of experience delivering compliant electrical infrastructure.",
  },

  {
    id: "contact",
    keywords: ["contact", "reach", "phone", "email"],
    response:
      "You can reach us through the Contact section on this website for enquiries or consultations.",
  },

  {
    id: "location",
    keywords: ["location", "where", "bangalore", "karnataka"],
    response:
      "We operate across Karnataka and handle projects throughout the state.",
  },
];

/* =========================
     LEARNING ENGINE (UNCHANGED)
     ========================= */

function learnFromConversation(
  memory: LearnedMemory,
  input: string,
  intentId?: string
) {
  const words = tokenize(input);

  words.forEach((word) => {
    memory.keywordScores[word] = (memory.keywordScores[word] || 0) + 1;
    if (intentId) {
      memory.intentHints[word] = intentId;
    }
  });

  saveMemory(memory);
}

/* =========================
     MAIN CHAT FUNCTION
     ========================= */

export function getSmartReply(query: string): string {
  const input = normalize(query);
  const state = loadState();
  const memory = loadMemory();

  state.turns += 1;

  /* ================= ENQUIRY MODE (UNCHANGED) ================= */

  if (state.mode === "enquiry") {
    state.enquiryDraft ||= {};

    switch (state.enquiryStep) {
      case "name":
        state.enquiryDraft.name = query;
        state.enquiryStep = "email";
        saveState(state);
        return "__ENQUIRY_EMAIL__";

      case "email":
        state.enquiryDraft.email = query;
        state.enquiryStep = "location";
        saveState(state);
        return "__ENQUIRY_LOCATION__";

      case "location":
        if (query.toLowerCase() !== "skip") {
          state.enquiryDraft.location = query;
        }
        state.enquiryStep = "message";
        saveState(state);
        return "__ENQUIRY_MESSAGE__";

      case "message":
        state.enquiryDraft.message = query;
        state.enquiryStep = "confirm";
        saveState(state);
        return `Please confirm:\n\nName: ${state.enquiryDraft.name}\nEmail: ${
          state.enquiryDraft.email
        }\nLocation: ${
          state.enquiryDraft.location || "Not provided"
        }\n\nType "send" to submit or "cancel".`;
    }
  }

  /* ================= INTENT MATCHING (UNCHANGED) ================= */

  let bestIntent: Intent | null = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    let score = 0;

    intent.keywords.forEach((k) => {
      if (input.includes(k)) score += 3;
    });

    tokenize(input).forEach((word) => {
      if (memory.intentHints[word] === intent.id) {
        score += memory.keywordScores[word] || 1;
      }
    });

    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  /* ================= NO MATCH – SUPPORT STYLE ================= */

  if (!bestIntent) {
    state.softOfferCount = (state.softOfferCount || 0) + 1;
    saveState(state);

    if (state.softOfferCount >= 2) {
      return "If you’d like, I can help you submit a query and have our team get back to you.";
    }

    return "I can help with services, licenses, experience, or project enquiries. What would you like to know?";
  }

  learnFromConversation(memory, input, bestIntent.id);

  /* ================= SAFE ENQUIRY ENTRY ================= */

  if (bestIntent.id === "project_enquiry") {
    saveState({
      ...state,
      mode: "enquiry",
      enquiryStep: "name",
      enquiryDraft: {},
    });
    return "__ENQUIRY_NAME__";
  }

  saveState({
    ...state,
    lastIntent: bestIntent.id,
    lastTopic: bestIntent.id,
  });

  return bestIntent.response;
}
