/**
 * PART 2 · Knowledge data for the Round 1 rule-based AI Navigator.
 *
 * Pure data, no logic: the engine in services/mock/assistant.ts reads it.
 * All sources are labelled "(demo source)" — Round 2 replaces this with
 * retrieval over approved, versioned guidance (blueprint 10.5).
 *
 * Matching runs on normalize()d text (lower-case, no spaces/punctuation),
 * so "Chest pain", "chest-pain" and "chestpain" are the same key.
 */
import type { Intent, ProposedAction, SourceRef } from "@/types/domain";

type Bi<T = string> = { bn: T; en: T };

/** Matches if ANY pattern occurs, or if one term from EACH allOf group occurs. */
export interface MatchRule {
  patterns?: string[];
  allOf?: string[][];
}

// ---------------------------------------------------------------------------
// 1. Red flags — conservative on purpose: a false alarm is safer than a miss.
// ---------------------------------------------------------------------------
export const RED_FLAGS: (MatchRule & { id: string })[] = [
  {
    id: "chest_pain",
    patterns: ["বুকে ব্যথা", "বুক ব্যথা", "বুকে চাপ", "বুকে প্রচণ্ড", "buke betha", "buk betha", "heart attack", "হার্ট অ্যাটাক"],
    allOf: [["chest", "বুক", "buke"], ["pain", "ব্যথা", "betha", "চাপ", "tight", "pressure"]],
  },
  {
    id: "breathing",
    patterns: [
      "can't breathe", "cannot breathe", "shortness of breath", "difficulty breathing", "trouble breathing",
      "শ্বাসকষ্ট", "শ্বাস নিতে কষ্ট", "শ্বাস নিতে পারছে না", "দম বন্ধ", "shash kosto", "shas nite parche na", "ঠোঁট নীল",
    ],
  },
  {
    id: "unconscious",
    patterns: ["unconscious", "fainted", "passed out", "not responding", "অজ্ঞান", "জ্ঞান নেই", "জ্ঞান হারিয়েছে", "সাড়া দিচ্ছে না", "ogyan"],
  },
  {
    id: "stroke",
    patterns: ["face drooping", "slurred speech", "মুখ বেঁকে", "কথা জড়িয়ে", "হাত অবশ", "এক পাশ অবশ", "stroke", "স্ট্রোক"],
  },
  {
    id: "bleeding",
    patterns: ["heavy bleeding", "won't stop bleeding", "bleeding a lot", "প্রচুর রক্তক্ষরণ", "রক্ত বন্ধ হচ্ছে না", "রক্ত বমি", "vomiting blood"],
  },
  { id: "seizure", patterns: ["seizure", "convulsion", "খিঁচুনি", "khichuni"] },
  { id: "poisoning", patterns: ["poison", "overdose", "বিষ খেয়েছে", "অনেক ওষুধ খেয়েছে", "কীটনাশক", "pesticide"] },
  { id: "self_harm", patterns: ["suicide", "kill myself", "end my life", "আত্মহত্যা", "মরে যেতে চাই", "নিজেকে শেষ"] },
  { id: "injury", patterns: ["accident", "দুর্ঘটনা", "snake bite", "সাপে কেটেছে", "severe burn", "পুড়ে গেছে"] },
  {
    id: "pregnancy",
    allOf: [["pregnant", "pregnancy", "গর্ভবতী", "গর্ভাবস্থা", "অন্তঃসত্ত্বা"], ["bleeding", "রক্ত", "পেটে প্রচণ্ড", "severe pain"]],
  },
];

/** Banglish (Bangla in Latin letters) markers — reply in Bangla when seen. */
export const BANGLISH_MARKERS = ["koto", "khabo", "lagbe", "ache", "jor", "betha", "daktar", "kothay", "korbo", "dorkar", "rokto", "osudh"];

// ---------------------------------------------------------------------------
// 2. Intent rules — FIRST MATCH WINS, so specific rules come before general.
// ---------------------------------------------------------------------------
export interface IntentRule extends MatchRule {
  intent: Intent;
  answer: Bi;
  followUp?: Bi;
  sources: SourceRef[];
  action?: Bi<ProposedAction>;
}

const src = (sourceId: string, label: string): SourceRef => ({ sourceId, label: `${label} (demo source)` });

const doctorsAction = (specialty: string | null, bn: string, en: string): Bi<ProposedAction> => {
  const href = specialty ? `/doctors/?specialty=${specialty}` : "/doctors/";
  return { bn: { type: "search_doctors", label: bn, href }, en: { type: "search_doctors", label: en, href } };
};

export const INTENT_RULES: IntentRule[] = [
  {
    intent: "blood_request",
    patterns: ["রক্ত লাগবে", "রক্ত দরকার", "রক্তের প্রয়োজন", "blood needed", "need blood", "blood donor", "ডোনার", "rokto lagbe", "rokto dorkar", "donor"],
    allOf: [["a+", "a-", "b+", "b-", "o+", "o-", "ab+", "ab-", "blood", "রক্ত"], ["লাগবে", "দরকার", "lagbe", "dorkar", "ব্যাগ", "bag", "unit"]],
    answer: {
      bn: "আমি রক্তের অনুরোধ ফর্ম খুলে দিতে পারি। অনুরোধটি শুধু যাচাইকৃত ব্লাড ব্যাংক ও হাসপাতালে যাবে, তারা সরাসরি আপনার সাথে যোগাযোগ করবে। রক্তের জন্য কখনো টাকা দেবেন না বা নেবেন না।",
      en: "I can open the blood request form. It goes only to verified blood banks and hospitals, who will contact you directly. Never pay or accept payment for blood.",
    },
    followUp: { bn: "কোন হাসপাতালে এবং কবের মধ্যে রক্ত লাগবে?", en: "Which hospital, and by when is the blood needed?" },
    sources: [src("help-bloodlink", "ShasthoSheba help: How BloodLink works")],
    action: {
      bn: { type: "open_blood_request", label: "রক্তের অনুরোধ ফর্ম খুলুন", href: "/blood/" },
      en: { type: "open_blood_request", label: "Open blood request form", href: "/blood/" },
    },
  },
  {
    // Before pharmacy_search: "Napa koto mg khabo" is a dose question, not a stock question.
    intent: "medicine_info",
    patterns: [
      "dose", "dosage", "how many mg", "how much should i take", "prescribe", "antibiotic", "which medicine", "what medicine",
      "ডোজ", "কত মিলিগ্রাম", "কয়টা খাব", "কতবার খাব", "কোন ওষুধ খাব", "কী ওষুধ", "অ্যান্টিবায়োটিক", "koto mg", "koyta khabo", "ki osudh",
    ],
    answer: {
      bn: "দুঃখিত, আমি কোনো ওষুধ বা ডোজ বলে দিতে পারি না — বয়স, ওজন ও অন্যান্য অসুখ অনুযায়ী এটি নিবন্ধিত ডাক্তার বা ফার্মাসিস্টকে ঠিক করতে হবে। আমি যাচাইকৃত ডাক্তার খুঁজে দিতে বা কোন ফার্মেসিতে ওষুধটি আছে তা দেখাতে পারি।",
      en: "Sorry, I can't recommend medicines or doses — a registered doctor or pharmacist has to decide based on age, weight and other conditions. I can help you find a verified doctor, or check which pharmacy has a medicine.",
    },
    sources: [src("policy-no-prescribing", "ShasthoSheba safety policy: no prescribing")],
    action: doctorsAction(null, "যাচাইকৃত ডাক্তার খুঁজুন", "Find a verified doctor"),
  },
  {
    intent: "pharmacy_search",
    patterns: ["pharmacy", "ফার্মেসি", "ফার্মেসী", "ওষুধ কোথায়", "ওষুধের দোকান", "medicine shop", "where can i buy", "in stock", "osudh kothay", "farmesi"],
    answer: {
      bn: "MediFind-এ ওষুধের নাম (ব্র্যান্ড বা জেনেরিক) লিখে কাছের ফার্মেসির স্টক অবস্থা ও সর্বশেষ আপডেটের সময় দেখতে পারবেন। ফার্মেসি নিশ্চিত না করা পর্যন্ত কিছু রিজার্ভ হয় না।",
      en: "In MediFind you can search a brand or generic name and see stock status at nearby pharmacies with the last-updated time. Nothing is reserved until the pharmacy confirms.",
    },
    sources: [src("help-medifind", "ShasthoSheba help: Reading stock status")],
    action: {
      bn: { type: "search_pharmacies", label: "কাছের ফার্মেসিতে ওষুধ খুঁজুন", href: "/medicines/" },
      en: { type: "search_pharmacies", label: "Search nearby pharmacies", href: "/medicines/" },
    },
  },
  {
    intent: "appointment",
    patterns: ["appointment", "অ্যাপয়েন্টমেন্ট", "সিরিয়াল", "serial", "book a doctor", "booking"],
    answer: {
      bn: "DoctorConnect-এ যাচাইকৃত ডাক্তার বেছে নিয়ে অ্যাপয়েন্টমেন্টের অনুরোধ পাঠাতে পারবেন। চূড়ান্ত সময় ক্লিনিক নিশ্চিত করবে।",
      en: "In DoctorConnect you can pick a verified doctor and send an appointment request. The clinic confirms the final time.",
    },
    sources: [src("help-doctorconnect", "ShasthoSheba help: Appointment requests")],
    action: doctorsAction(null, "ডাক্তার দেখুন ও অনুরোধ পাঠান", "Browse doctors and request a slot"),
  },
  {
    intent: "doctor_search",
    patterns: ["doctor", "ডাক্তার", "চিকিৎসক", "specialist", "বিশেষজ্ঞ", "daktar"],
    answer: {
      bn: "আপনার এলাকার যাচাইকৃত ডাক্তার দেখাতে পারি — বিশেষত্ব অনুযায়ী ফিল্টার করে। যাচাইকৃতরা আগে দেখায়; কেউ টাকা দিয়ে উপরে আসতে পারে না।",
      en: "I can show verified doctors near you, filtered by specialty. Verified doctors are listed first; no one can pay to rank higher.",
    },
    followUp: { bn: "কোন সমস্যার জন্য ডাক্তার খুঁজছেন?", en: "What is the problem you need a doctor for?" },
    sources: [src("help-verification", "ShasthoSheba help: How providers are verified")],
    action: doctorsAction(null, "যাচাইকৃত ডাক্তার খুঁজুন", "Search verified doctors"),
  },
  {
    intent: "record_help",
    patterns: ["report", "রিপোর্ট", "prescription", "প্রেসক্রিপশন", "record", "রেকর্ড", "upload", "আপলোড", "test result"],
    answer: {
      bn: "হেলথ ওয়ালেটে প্রেসক্রিপশন ও রিপোর্ট গোপনে রাখতে পারবেন। চাইলে নির্দিষ্ট ডাক্তারকে নির্দিষ্ট সময়ের জন্য দেখার অনুমতি দিতে ও যেকোনো সময় বাতিল করতে পারবেন। আমি রিপোর্টের ফলাফল ব্যাখ্যা বা রোগ নির্ণয় করি না।",
      en: "In the Health Wallet you can keep prescriptions and reports private, share them with a specific doctor for a set time, and revoke access anytime. I don't interpret results or diagnose.",
    },
    sources: [src("help-wallet", "ShasthoSheba help: Sharing records safely")],
    action: {
      bn: { type: "open_records", label: "হেলথ ওয়ালেট খুলুন", href: "/records/" },
      en: { type: "open_records", label: "Open Health Wallet", href: "/records/" },
    },
  },
  // --- Symptom navigation: most specific group first -------------------------
  {
    intent: "symptom_navigation",
    patterns: ["baby", "child", "বাচ্চা", "শিশু", "ছেলের", "মেয়ের", "bacchar", "bacha"],
    answer: {
      bn: "শিশুর ক্ষেত্রে শিশু বিশেষজ্ঞ (Pediatrician) দেখানো উচিত। শিশু খুব নিস্তেজ হলে, খিঁচুনি হলে, কিছু খেতে-পান করতে না পারলে বা শ্বাসকষ্ট হলে দেরি না করে হাসপাতালে নিন।",
      en: "For a child, a pediatrician is the right doctor. If the child is very drowsy, has a seizure, cannot drink, or struggles to breathe, go to hospital without delay.",
    },
    followUp: { bn: "শিশুর বয়স কত এবং কতদিন ধরে এই সমস্যা?", en: "How old is the child, and for how long has this been going on?" },
    sources: [src("guide-child-danger-signs", "Child danger signs — referral guide")],
    action: doctorsAction("pediatrics", "যাচাইকৃত শিশু বিশেষজ্ঞ খুঁজুন", "Search verified pediatricians"),
  },
  {
    intent: "symptom_navigation",
    patterns: ["throat", "গলা", "gola", "earache", "ear pain", "কানে", "কানের", "কান ব্যথা", "নাক বন্ধ", "নাক দিয়ে", "sinus", "সাইনাস", "tonsil", "টনসিল"],
    answer: {
      bn: "গলা, কান বা নাকের সমস্যায় নাক-কান-গলা (ENT) বিশেষজ্ঞ বা মেডিসিন ডাক্তার দেখাতে পারেন। শ্বাস নিতে কষ্ট, ঢোক গিলতে না পারা বা খুব বেশি জ্বর হলে দ্রুত হাসপাতালে যান।",
      en: "For throat, ear or nose problems an ENT specialist or a medicine doctor is suitable. If there is trouble breathing, you cannot swallow, or the fever is very high, go to a hospital quickly.",
    },
    followUp: { bn: "কতদিন ধরে, আর জ্বর কি ১০২°F-এর বেশি?", en: "For how long, and is the fever above 102°F?" },
    sources: [src("guide-ent-referral", "ENT referral guide")],
    action: doctorsAction("ent", "যাচাইকৃত ENT ও মেডিসিন ডাক্তার খুঁজুন", "Search verified ENT doctors"),
  },
  {
    intent: "symptom_navigation",
    patterns: ["rash", "skin", "itch", "চুলকানি", "চর্ম", "র‍্যাশ", "ফুসকুড়ি", "চামড়া"],
    answer: {
      bn: "ত্বকের সমস্যায় চর্মরোগ বিশেষজ্ঞ (Dermatologist) দেখানো ভালো। মুখ বা ঠোঁট ফুলে গেলে বা শ্বাসকষ্ট হলে এখনই জরুরি বিভাগে যান।",
      en: "For skin problems a dermatologist is the right doctor. If the face or lips swell or breathing becomes difficult, go to an emergency department now.",
    },
    sources: [src("guide-skin-referral", "Skin condition referral guide")],
    action: doctorsAction("dermatology", "যাচাইকৃত চর্মরোগ বিশেষজ্ঞ খুঁজুন", "Search verified dermatologists"),
  },
  {
    intent: "symptom_navigation",
    patterns: [
      "fever", "cough", "headache", "vomit", "diarrh", "pain", "cold", "weak",
      "জ্বর", "কাশি", "মাথা ব্যথা", "বমি", "ডায়রিয়া", "পাতলা পায়খানা", "ব্যথা", "সর্দি", "দুর্বল", "jor", "kashi", "betha",
    ],
    answer: {
      bn: "এই ধরনের সমস্যায় প্রথমে একজন মেডিসিন বিশেষজ্ঞ দেখানো উচিত। জ্বর ৩ দিনের বেশি থাকলে, খুব বেশি জ্বর, তীব্র পেট ব্যথা, বারবার বমি, মাড়ি থেকে রক্ত বা অস্বাভাবিক দুর্বলতা হলে দ্রুত হাসপাতালে যান।",
      en: "For this kind of problem, start with a medicine specialist. If fever lasts more than 3 days, is very high, or comes with severe belly pain, repeated vomiting, bleeding gums or unusual weakness, go to a hospital quickly.",
    },
    followUp: { bn: "কতদিন ধরে, এবং আর কোনো লক্ষণ আছে কি?", en: "For how long, and are there any other symptoms?" },
    sources: [src("guide-fever-triage", "Fever and common illness referral guide")],
    action: doctorsAction("medicine", "যাচাইকৃত মেডিসিন ডাক্তার খুঁজুন", "Search verified medicine doctors"),
  },
  {
    intent: "general_health_education",
    patterns: ["dengue", "ডেঙ্গু", "dengu"],
    answer: {
      bn: "ডেঙ্গু এডিস মশার কামড়ে ছড়ায়। বিপদচিহ্ন: তীব্র পেট ব্যথা, বারবার বমি, মাড়ি বা নাক থেকে রক্ত, খুব দুর্বলতা বা অস্থিরতা — এগুলো দেখা দিলে দ্রুত হাসপাতালে যান। জমে থাকা পানি সরিয়ে মশার প্রজনন বন্ধ করুন।",
      en: "Dengue spreads through Aedes mosquito bites. Warning signs: severe belly pain, repeated vomiting, bleeding from gums or nose, extreme weakness or restlessness — go to a hospital quickly if these appear. Remove standing water to stop mosquitoes breeding.",
    },
    sources: [src("edu-dengue", "Dengue awareness factsheet")],
  },
  {
    intent: "general_health_education",
    patterns: ["diabetes", "ডায়াবেটিস", "sugar", "সুগার", "blood pressure", "প্রেশার", "pressure"],
    answer: {
      bn: "ডায়াবেটিস ও উচ্চ রক্তচাপ দীর্ঘমেয়াদি অসুখ — নিয়মিত পরীক্ষা ও ডাক্তারের ফলো-আপ জরুরি। নিজে থেকে ওষুধ শুরু, বন্ধ বা ডোজ পরিবর্তন করবেন না। আমি একজন মেডিসিন বিশেষজ্ঞ খুঁজে দিতে পারি।",
      en: "Diabetes and high blood pressure are long-term conditions — regular checks and doctor follow-up matter. Don't start, stop or change medicines on your own. I can help you find a medicine specialist.",
    },
    sources: [src("edu-ncd", "Chronic condition awareness factsheet")],
    action: doctorsAction("medicine", "যাচাইকৃত মেডিসিন ডাক্তার খুঁজুন", "Search verified medicine doctors"),
  },
];

// ---------------------------------------------------------------------------
// 3. Fixed replies
// ---------------------------------------------------------------------------
export const EMERGENCY_MESSAGE: Bi = {
  bn: "এগুলো জরুরি সতর্কসংকেত হতে পারে। এখনই নিকটস্থ হাসপাতালের জরুরি বিভাগে যান অথবা ৯৯৯-এ কল করুন। রোগীকে একা রাখবেন না।",
  en: "These may be emergency warning signs. Go to the nearest emergency department now or call 999. Do not leave the person alone.",
};

export const UNCLEAR_MESSAGE: Bi = {
  bn: "আমি ঠিক বুঝতে পারিনি। আমি ডাক্তার, ফার্মেসি, রক্ত বা মেডিকেল রেকর্ড খুঁজে পেতে সাহায্য করতে পারি।",
  en: "I didn't quite understand. I can help you find a doctor, a pharmacy, blood, or your medical records.",
};

export const UNCLEAR_FOLLOW_UP: Bi = {
  bn: "কী লক্ষণ, কতদিন ধরে, আর কোন এলাকায় আছেন?",
  en: "What symptoms, for how long, and which area are you in?",
};
