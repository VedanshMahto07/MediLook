// Deterministic Personal Allergy & Condition Guardrail Engine
// Cross-checks medications against a user's saved Clinical Profile (allergies & chronic conditions)

const ALLERGY_FAMILIES = [
  {
    triggers: ["penicillin", "amoxicillin", "ampicillin", "beta-lactam", "augmentin"],
    label: "Penicillin / Beta-Lactam Allergy",
    drugs: ["penicillin", "amoxicillin", "ampicillin", "amoxiclav", "augmentin", "piperacillin", "flucloxacillin"],
    message: "Penicillin-class antibiotics can trigger severe allergic or anaphylactic reactions.",
  },
  {
    triggers: ["cephalosporin", "cefixime", "ceftriaxone", "cephalexin"],
    label: "Cephalosporin Allergy",
    drugs: ["cefixime", "ceftriaxone", "cephalexin", "cefuroxime", "cefpodoxime", "cefazolin"],
    message: "Matches your recorded cephalosporin sensitivity.",
  },
  {
    triggers: ["sulfa", "sulfonamide", "sulfamethoxazole", "bactrim", "cotrimoxazole"],
    label: "Sulfonamide (Sulfa) Allergy",
    drugs: ["sulfamethoxazole", "bactrim", "septran", "sulfasalazine", "furosemide", "celecoxib", "sumatriptan"],
    message: "Sulfonamide or sulfonamide-related compound may cause hypersensitivity.",
  },
  {
    triggers: ["nsaid", "aspirin", "ibuprofen", "diclofenac", "naproxen", "painkiller"],
    label: "NSAID / Aspirin Sensitivity",
    drugs: ["aspirin", "ibuprofen", "naproxen", "diclofenac", "ketorolac", "indomethacin", "aceclofenac", "mefenamic"],
    message: "NSAIDs carry cross-reactivity risk with aspirin/NSAID allergies (bronchospasm, hives, angioedema).",
  },
  {
    triggers: ["macrolide", "azithromycin", "erythromycin", "clarithromycin"],
    label: "Macrolide Antibiotic Allergy",
    drugs: ["azithromycin", "erythromycin", "clarithromycin", "roxithromycin"],
    message: "Matches your recorded macrolide antibiotic allergy.",
  },
  {
    triggers: ["fluoroquinolone", "ciprofloxacin", "levofloxacin", "ofloxacin"],
    label: "Fluoroquinolone Allergy",
    drugs: ["ciprofloxacin", "levofloxacin", "ofloxacin", "moxifloxacin", "norfloxacin"],
    message: "Matches your recorded fluoroquinolone sensitivity.",
  },
  {
    triggers: ["statin", "atorvastatin", "rosuvastatin"],
    label: "Statin Intolerance / Allergy",
    drugs: ["atorvastatin", "rosuvastatin", "simvastatin", "pravastatin"],
    message: "Matches your recorded statin sensitivity.",
  },
];

const CONDITION_RULES = [
  {
    conditions: ["asthma", "copd", "bronchospasm"],
    drugs: ["propranolol", "atenolol", "metoprolol", "aspirin", "ibuprofen", "naproxen", "diclofenac"],
    severity: "warning",
    title: "Respiratory / Asthma Precaution",
    message: "Non-selective beta-blockers and NSAIDs can trigger bronchospasm or worsen asthma symptoms.",
  },
  {
    conditions: ["kidney", "renal", "ckd", "nephropathy"],
    drugs: ["ibuprofen", "naproxen", "diclofenac", "ketorolac", "aceclofenac", "metformin", "lithium"],
    severity: "critical",
    title: "Renal / Kidney Function Caution",
    message: "May accumulate or cause nephrotoxicity/lactic acidosis in impaired kidney function.",
  },
  {
    conditions: ["liver", "hepatic", "fatty liver", "cirrhosis", "hepatitis"],
    drugs: ["paracetamol", "acetaminophen", "atorvastatin", "rosuvastatin", "methotrexate", "isoniazid"],
    severity: "warning",
    title: "Hepatic / Liver Caution",
    message: "Metabolized by the liver; monitor liver enzymes and avoid exceeding conservative dosing limits.",
  },
  {
    conditions: ["ulcer", "gerd", "gastritis", "acidity", "peptic", "gi bleed"],
    drugs: ["ibuprofen", "naproxen", "diclofenac", "aspirin", "ketorolac", "prednisolone", "dexamethasone"],
    severity: "critical",
    title: "Gastric / Ulcer Irritation Risk",
    message: "NSAIDs and corticosteroids can irritate the stomach lining and increase GI bleeding risk.",
  },
  {
    conditions: ["hypertension", "high bp", "high blood pressure", "heart failure"],
    drugs: ["ibuprofen", "naproxen", "diclofenac", "pseudoephedrine", "phenylephrine", "prednisolone"],
    severity: "warning",
    title: "Blood Pressure Elevation Caution",
    message: "NSAIDs, decongestants, and steroids can raise blood pressure or reduce antihypertensive efficacy.",
  },
  {
    conditions: ["diabetes", "diabetic", "hyperglycemia", "t2dm", "t1dm"],
    drugs: ["prednisolone", "dexamethasone", "methylprednisolone", "hydrocortisone"],
    severity: "warning",
    title: "Blood Sugar Elevation Caution",
    message: "Corticosteroids can significantly spike blood glucose levels; monitor glucose closely.",
  },
  {
    conditions: ["pregnant", "pregnancy"],
    drugs: ["isotretinoin", "warfarin", "methotrexate", "atorvastatin", "rosuvastatin", "lisinopril", "losartan", "telmisartan", "ibuprofen"],
    severity: "critical",
    title: "Pregnancy Contraindication Alert",
    message: "Potentially teratogenic or unsafe during pregnancy; consult your obstetrician immediately.",
  },
];

function normalizeTokens(input) {
  if (!input) return [];
  const list = Array.isArray(input) ? input : [input];
  return list
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        return [item.name, item.genericName, item.drugClass, item.dosage].filter(Boolean).join(" ");
      }
      return "";
    })
    .join(" ")
    .toLowerCase();
}

export function evaluatePersonalGuardrail(medicationsInput, clinicalProfile = {}) {
  const medText = normalizeTokens(medicationsInput);
  const allergiesRaw = (clinicalProfile?.allergies || "").trim();
  const conditionsRaw = (clinicalProfile?.chronicConditions || "").trim();

  const hasProfileData = Boolean(allergiesRaw || conditionsRaw);
  if (!medText || !hasProfileData) {
    return { hasProfileData, alerts: [] };
  }

  const allergyLower = allergiesRaw.toLowerCase();
  const conditionLower = conditionsRaw.toLowerCase();
  const alerts = [];
  const seenKeys = new Set();

  // 1. Check allergy family cross-reactivity
  for (const family of ALLERGY_FAMILIES) {
    const userHasTrigger = family.triggers.some((t) => allergyLower.includes(t));
    if (!userHasTrigger) continue;

    const matchedDrug = family.drugs.find((d) => medText.includes(d));
    if (matchedDrug) {
      const key = `allergy-${family.label}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        alerts.push({
          severity: "critical",
          type: "Allergy Conflict",
          title: `${family.label} (${matchedDrug})`,
          message: family.message,
          profileMatch: allergiesRaw,
        });
      }
    }
  }

  // 2. Direct token match on custom allergy words (e.g. "iodine", "paracetamol", "codeine")
  const customAllergyTokens = allergyLower
    .split(/[,;/\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);

  for (const token of customAllergyTokens) {
    if (medText.includes(token)) {
      const key = `direct-${token}`;
      const alreadyCovered = alerts.some((a) => a.title.toLowerCase().includes(token));
      if (!seenKeys.has(key) && !alreadyCovered) {
        seenKeys.add(key);
        alerts.push({
          severity: "critical",
          type: "Direct Allergy Match",
          title: `Matches recorded allergy: "${token}"`,
          message: "This medication name or ingredient directly matches an allergy in your Clinical Profile.",
          profileMatch: allergiesRaw,
        });
      }
    }
  }

  // 3. Check chronic condition contraindications
  for (const rule of CONDITION_RULES) {
    const userHasCondition = rule.conditions.some((c) => conditionLower.includes(c));
    if (!userHasCondition) continue;

    const matchedDrug = rule.drugs.find((d) => medText.includes(d));
    if (matchedDrug) {
      const key = `cond-${rule.title}-${matchedDrug}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        alerts.push({
          severity: rule.severity,
          type: "Condition Precaution",
          title: `${rule.title} (${matchedDrug})`,
          message: rule.message,
          profileMatch: conditionsRaw,
        });
      }
    }
  }

  return { hasProfileData, alerts };
}
