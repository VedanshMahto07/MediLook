// Specialized Medical Speech & Phonetic Normalizer
// Corrects common speech-to-text misrecognitions of pharmaceutical active ingredients, 
// clinical symptom descriptions, and medical abbreviations.

const PHONETIC_CORRECTIONS = [
  // Paracetamol & Common Analgesics
  { pattern: /\b(pair\s+of\s+set\s*a\s*mole?|para\s*ceta\s*mole?|parasita\s*mole?|parasite\s*mole?|paracitamol|paracetmol)\b/gi, replacement: "Paracetamol" },
  { pattern: /\b(dolo\s*six\s*fifty|dolo\s*6\s*5\s*0)\b/gi, replacement: "Dolo 650" },
  { pattern: /\b(crocin|crocine)\b/gi, replacement: "Crocin" },
  { pattern: /\b(eye\s*view\s*pro\s*fen|eye\s*bu\s*pro\s*fen|ibuprofin|ibrufen|ibuprophen)\b/gi, replacement: "Ibuprofen" },
  { pattern: /\b(aspirin|aspiren|acetyl\s*salicylic)\b/gi, replacement: "Aspirin" },
  { pattern: /\b(combiflam|combi\s*flam)\b/gi, replacement: "Combiflam" },

  // Antibiotics & Antivirals
  { pattern: /\b(amoxi\s*cillin|amoxacillin|amoxycillin|amoxil)\b/gi, replacement: "Amoxicillin" },
  { pattern: /\b(azithro\s*mycin|azithromicin|azithro\s*my\s*seen|azithral)\b/gi, replacement: "Azithromycin" },
  { pattern: /\b(cipro\s*floxacin|ciprofloxacin|cipro)\b/gi, replacement: "Ciprofloxacin" },
  { pattern: /\b(augmentin|aug\s*mentin)\b/gi, replacement: "Augmentin" },
  { pattern: /\b(doxy\s*cycline|doxycycline)\b/gi, replacement: "Doxycycline" },

  // Antihistamines & Allergy
  { pattern: /\b(set\s*ri\s*zin|cetrizin|cetirizine|seterizine|cetzine|zyrtec)\b/gi, replacement: "Cetirizine" },
  { pattern: /\b(levo\s*cetirizine|levocetirizine|levocet)\b/gi, replacement: "Levocetirizine" },
  { pattern: /\b(fexo\s*fenadine|allegra|fexofenadine)\b/gi, replacement: "Fexofenadine" },
  { pattern: /\b(montair\s*lc|montelukast)\b/gi, replacement: "Montelukast" },

  // Gastrointestinal & Acid Reflux
  { pattern: /\b(ome\s*prazole|omeprazole|prilosec)\b/gi, replacement: "Omeprazole" },
  { pattern: /\b(panto\s*prazole|pantoprazole|pan\s*40|pan\s*d)\b/gi, replacement: "Pantoprazole" },
  { pattern: /\b(rabe\s*prazole|rabeprazole)\b/gi, replacement: "Rabeprazole" },
  { pattern: /\b(anta\s*cid|ant\s*acid)\b/gi, replacement: "Antacid" },
  { pattern: /\b(loose\s*motion|loose\s*motions|watery\s*stools?)\b/gi, replacement: "Diarrhea (loose motions)" },
  { pattern: /\b(pet\s*dard|stomach\s*ache|tummy\s*ache)\b/gi, replacement: "Stomach pain" },
  { pattern: /\b(heart\s*burn|heart\s*burning|acid\s*reflux|gas\s*problem|acidity)\b/gi, replacement: "Acid reflux and heartburn" },

  // Chronic & Cardiovascular / Metabolic
  { pattern: /\b(met\s*for\s*min|metformin|glycomet)\b/gi, replacement: "Metformin" },
  { pattern: /\b(atorva\s*statin|atorvastatin|lipitor)\b/gi, replacement: "Atorvastatin" },
  { pattern: /\b(amlo\s*dipine|amlodipine|norvasc)\b/gi, replacement: "Amlodipine" },
  { pattern: /\b(telmi\s*sartan|telmisartan)\b/gi, replacement: "Telmisartan" },
  { pattern: /\b(losartan|lo\s*sartan)\b/gi, replacement: "Losartan" },
  { pattern: /\b(levo\s*thyroxine|thyronorm|thyroxine)\b/gi, replacement: "Levothyroxine" },
  { pattern: /\b(high\s*bp|blood\s*pressure|hypertension)\b/gi, replacement: "High blood pressure" },
  { pattern: /\b(blood\s*sugar|high\s*sugar|diabetes|type\s*two\s*diabetes|type\s*2\s*diabetes)\b/gi, replacement: "Type 2 Diabetes" },

  // Common Physical Symptoms & Complaints
  { pattern: /\b(head\s*ache)\b/gi, replacement: "Headache" },
  { pattern: /\b(migrane|migrain)\b/gi, replacement: "Migraine" },
  { pattern: /\b(sor\s*throat|sore\s*throught|khansi)\b/gi, replacement: "Sore throat and cough" },
  { pattern: /\b(bukhar|feever)\b/gi, replacement: "Fever" },
  { pattern: /\b(body\s*ache|body\s*pain|badan\s*dard)\b/gi, replacement: "Body aches" },
  { pattern: /\b(breathlessness|short\s*of\s*breath|saans\s*phulna)\b/gi, replacement: "Shortness of breath" },
  { pattern: /\b(chest\s*tightness|chhati\s*me\s*dard)\b/gi, replacement: "Chest pain and tightness" },
  { pattern: /\b(chakkar|dizzyness|vertigo)\b/gi, replacement: "Dizziness and vertigo" }
];

export function cleanMedicalSpeech(rawTranscript) {
  if (!rawTranscript || typeof rawTranscript !== "string") return "";

  let cleaned = rawTranscript.trim();

  // Apply phonetic medical corrections
  for (const { pattern, replacement } of PHONETIC_CORRECTIONS) {
    cleaned = cleaned.replace(pattern, replacement);
  }

  // Capitalize first character
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  return cleaned;
}

