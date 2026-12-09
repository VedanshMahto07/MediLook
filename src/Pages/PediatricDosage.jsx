import { useState, useId } from "react";
import { Link, useLocation } from "react-router-dom";
import { model } from "../Config/Gemini";
import {
  Baby,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Info,
  Clock,
  Droplet,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  Stethoscope,
  Syringe,
  ArrowRight,
  Printer
} from "lucide-react";
import { FormattedBulletList, cleanMarkdown } from "../Utils/textFormatter";
import VoiceInput from "../Components/VoiceInput";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import { useAuth } from "../Context/AuthContext";

// Standard pediatric medication presets
const PEDIATRIC_PRESETS = [
  {
    id: "paracetamol",
    name: "Paracetamol / Acetaminophen",
    class: "Antipyretic & Analgesic (Fever & Pain)",
    minAgeMonths: 2,
    dosePerKgMin: 10,
    dosePerKgMax: 15,
    dosePerKgDefault: 12.5,
    maxDailyPerKg: 60,
    maxDailyAbsoluteMg: 4000,
    intervalHours: "4 to 6 hours",
    maxDosesPerDay: 4,
    concentrations: [
      { label: "120 mg / 5 mL (24 mg/mL) - Standard Children's Syrup", mg: 120, ml: 5 },
      { label: "160 mg / 5 mL (32 mg/mL) - US Pediatric Liquid", mg: 160, ml: 5 },
      { label: "250 mg / 5 mL (50 mg/mL) - Six-Plus / Double Strength", mg: 250, ml: 5 },
      { label: "100 mg / 1 mL (100 mg/mL) - Infant Concentrated Drops", mg: 100, ml: 1 }
    ],
    safetyNotes: [
      "Wait at least 4 to 6 hours between doses. Do not exceed 4 doses in 24 hours.",
      "Check ingredients of any other cold or cough syrups to prevent accidental double-dosing of paracetamol/acetaminophen.",
      "Never use kitchen teaspoons; measure strictly with an oral medication syringe."
    ]
  },
  {
    id: "ibuprofen",
    name: "Ibuprofen (Children's Advil / Motrin)",
    class: "NSAID (Fever, Teething, Inflammation)",
    minAgeMonths: 6,
    dosePerKgMin: 5,
    dosePerKgMax: 10,
    dosePerKgDefault: 10,
    maxDailyPerKg: 40,
    maxDailyAbsoluteMg: 1200,
    intervalHours: "6 to 8 hours",
    maxDosesPerDay: 3,
    concentrations: [
      { label: "100 mg / 5 mL (20 mg/mL) - Standard Children's Suspension", mg: 100, ml: 5 },
      { label: "50 mg / 1.25 mL (40 mg/mL) - Infant Drops with Dropper", mg: 50, ml: 1.25 },
      { label: "200 mg / 5 mL (40 mg/mL) - Junior Strength", mg: 200, ml: 5 }
    ],
    safetyNotes: [
      "Strictly for infants aged 6 months and older (minimum weight 5 kg).",
      "Always administer with milk or food to protect the stomach lining.",
      "Do NOT administer if the child is dehydrated, actively vomiting, or has kidney dysfunction."
    ]
  },
  {
    id: "amoxicillin",
    name: "Amoxicillin Pediatric Suspension",
    class: "Antibiotic (Ear, Throat, Respiratory Infection)",
    minAgeMonths: 3,
    dosePerKgMin: 20,
    dosePerKgMax: 40,
    dosePerKgDefault: 25,
    maxDailyPerKg: 90,
    maxDailyAbsoluteMg: 3000,
    intervalHours: "8 to 12 hours",
    maxDosesPerDay: 3,
    concentrations: [
      { label: "125 mg / 5 mL (25 mg/mL) - Standard Suspension", mg: 125, ml: 5 },
      { label: "250 mg / 5 mL (50 mg/mL) - Stronger Pediatric Suspension", mg: 250, ml: 5 },
      { label: "400 mg / 5 mL (80 mg/mL) - High Concentration (q12h)", mg: 400, ml: 5 }
    ],
    safetyNotes: [
      "Must be formally prescribed by a physician for a diagnosed bacterial infection.",
      "Complete the entire course prescribed even if symptoms resolve earlier.",
      "Reconstituted liquid suspension should be shaken vigorously before each dose and stored in a refrigerator."
    ]
  },
  {
    id: "cetirizine",
    name: "Cetirizine Syrup (Allergy / Hives)",
    class: "Non-Drowsy Antihistamine",
    minAgeMonths: 6,
    dosePerKgMin: 0.25,
    dosePerKgMax: 0.5,
    dosePerKgDefault: 0.25,
    maxDailyPerKg: 0.5,
    maxDailyAbsoluteMg: 10,
    intervalHours: "12 to 24 hours",
    maxDosesPerDay: 1,
    concentrations: [
      { label: "5 mg / 5 mL (1 mg/mL) - Pediatric Oral Solution", mg: 5, ml: 5 }
    ],
    safetyNotes: [
      "Children aged 6 months to 2 years typically receive 2.5 mg once daily.",
      "Children aged 2 to 5 years take 2.5 mg to 5 mg once daily.",
      "Children aged 6+ years take 5 mg to 10 mg once daily."
    ]
  }
];

function computePediatricData(preset, concIdx, weightKg) {
  const conc = preset.concentrations[concIdx] || preset.concentrations[0];
  const concentrationRatio = conc.mg / conc.ml;
  const targetMg = Math.round(weightKg * preset.dosePerKgDefault * 10) / 10;
  const minMg = Math.round(weightKg * preset.dosePerKgMin * 10) / 10;
  const maxMg = Math.round(weightKg * preset.dosePerKgMax * 10) / 10;

  const targetMl = Math.round((targetMg / concentrationRatio) * 10) / 10;
  const minMl = Math.round((minMg / concentrationRatio) * 10) / 10;
  const maxMl = Math.round((maxMg / concentrationRatio) * 10) / 10;

  const maxDailyMg = Math.min(Math.round(weightKg * preset.maxDailyPerKg), preset.maxDailyAbsoluteMg);
  const maxDailyMl = Math.round((maxDailyMg / concentrationRatio) * 10) / 10;

  return {
    medName: preset.name,
    medClass: preset.class,
    weightKg: Math.round(weightKg * 10) / 10,
    weightLbs: Math.round(weightKg * 2.20462 * 10) / 10,
    targetMg,
    targetMl,
    minMl,
    maxMl,
    concentrationString: conc.label,
    intervalHours: preset.intervalHours,
    maxDosesPerDay: preset.maxDosesPerDay,
    maxDailyMg,
    maxDailyMl,
    safetyNotes: preset.safetyNotes,
  };
}

function PediatricDosage() {
  const { saveHealthMetric } = useAuth();
  const savedInputs = useLocation().state?.savedLog?.inputs;
  const initialPreset = PEDIATRIC_PRESETS.find((p) => p.id === savedInputs?.selectedMedId) || PEDIATRIC_PRESETS[0];
  const initialComputed = savedInputs?.weightKg
    ? computePediatricData(initialPreset, savedInputs?.selectedConcentrationIdx || 0, Number(savedInputs.weightKg))
    : null;

  const [selectedMedId, setSelectedMedId] = useState(() => savedInputs?.selectedMedId || "paracetamol");
  const [weightUnit, setWeightUnit] = useState("kg"); // "kg" or "lbs"
  const [weight, setWeight] = useState(() => (savedInputs?.weightKg ? String(savedInputs.weightKg) : ""));
  const [ageMonths, setAgeMonths] = useState(() =>
    savedInputs?.ageMonths && savedInputs.ageMonths !== "N/A" ? String(savedInputs.ageMonths) : ""
  );
  const [selectedConcentrationIdx, setSelectedConcentrationIdx] = useState(
    () => savedInputs?.selectedConcentrationIdx || 0
  );
  
  // Custom medication state
  const [isCustom, setIsCustom] = useState(false);
  const [customMedName, setCustomMedName] = useState("");
  const [customStrengthMg, setCustomStrengthMg] = useState("");
  const [customVolumeMl, setCustomVolumeMl] = useState("");
  const [customAiResult, setCustomAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [calculation, setCalculation] = useState(() => initialComputed);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const currentPreset = PEDIATRIC_PRESETS.find((p) => p.id === selectedMedId) || PEDIATRIC_PRESETS[0];

  const handleCalculate = (e) => {
    if (e) e.preventDefault();
    setError(null);
    setCalculation(null);

    const wNum = parseFloat(weight);
    if (!wNum || wNum <= 0) {
      setError("Please enter a valid weight for the child.");
      return;
    }

    // Convert weight to kg for clinical formulas
    const weightKg = weightUnit === "lbs" ? wNum * 0.453592 : wNum;

    if (weightKg < 2 || weightKg > 80) {
      setError("Child weight should reasonably fall between 2 kg (4.4 lbs) and 80 kg (176 lbs).");
      return;
    }

    const ageNum = parseFloat(ageMonths);
    if (ageNum && ageNum < currentPreset.minAgeMonths && !isCustom) {
      setError(
        `Caution: ${currentPreset.name} is generally not recommended for infants under ${currentPreset.minAgeMonths} months without direct physician orders.`
      );
    }

    if (isCustom) {
      // Trigger AI Pediatric dosing evaluation
      runCustomAiDosing(weightKg);
      return;
    }

    // Standard preset calculation
    const conc = currentPreset.concentrations[selectedConcentrationIdx] || currentPreset.concentrations[0];
    const concentrationRatio = conc.mg / conc.ml; // mg per mL

    // Dose in mg
    const targetMg = Math.round(weightKg * currentPreset.dosePerKgDefault * 10) / 10;
    const minMg = Math.round(weightKg * currentPreset.dosePerKgMin * 10) / 10;
    const maxMg = Math.round(weightKg * currentPreset.dosePerKgMax * 10) / 10;

    // Dose in mL
    const targetMl = Math.round((targetMg / concentrationRatio) * 10) / 10;
    const minMl = Math.round((minMg / concentrationRatio) * 10) / 10;
    const maxMl = Math.round((maxMg / concentrationRatio) * 10) / 10;

    // Max 24h limits
    const maxDailyMg = Math.min(
      Math.round(weightKg * currentPreset.maxDailyPerKg),
      currentPreset.maxDailyAbsoluteMg
    );
    const maxDailyMl = Math.round((maxDailyMg / concentrationRatio) * 10) / 10;

    setCalculation({
      medName: currentPreset.name,
      medClass: currentPreset.class,
      weightKg: Math.round(weightKg * 10) / 10,
      weightLbs: Math.round(weightKg * 2.20462 * 10) / 10,
      targetMg,
      targetMl,
      minMl,
      maxMl,
      concentrationString: conc.label,
      intervalHours: currentPreset.intervalHours,
      maxDosesPerDay: currentPreset.maxDosesPerDay,
      maxDailyMg,
      maxDailyMl,
      safetyNotes: currentPreset.safetyNotes
    });

    saveHealthMetric({
      toolType: "Pediatric Dosage",
      summaryValue: `${targetMg} mg (${targetMl} mL)`,
      status: currentPreset.name,
      inputs: {
        weightKg: Math.round(weightKg * 10) / 10,
        ageMonths: ageMonths || "N/A",
        selectedMedId,
        selectedConcentrationIdx,
      },
      metrics: { targetMg, targetMl, maxDailyMg, maxDailyMl },
    });
  };

  const runCustomAiDosing = async (weightKg) => {
    if (!customMedName.trim()) {
      setError("Please specify the custom pediatric medicine name.");
      return;
    }

    try {
      setAiLoading(true);
      setError(null);
      setCustomAiResult(null);

      const prompt = `
You are an expert board-certified pediatric clinical pharmacologist.
Calculate the weight-based pediatric dosing for:
MEDICATION: "${customMedName}"
CHILD WEIGHT: ${weightKg.toFixed(1)} kg (${(weightKg * 2.20462).toFixed(1)} lbs)
AGE: ${ageMonths ? `${ageMonths} months` : "Child"}
BOTTLE STRENGTH (if provided): ${customStrengthMg ? `${customStrengthMg} mg per ${customVolumeMl || 5} mL` : "Standard commercial suspension"}

STEP 1: STRICT PEDIATRIC VALIDATION
Verify whether "${customMedName}" is a real pharmaceutical drug with pediatric indications.
If "${customMedName}" is an adult-only contraindication (e.g. Aspirin in viral illness), toxic substance, or fake name:
Return ONLY valid JSON:
{
  "isValid": false,
  "message": "Clinical safety alert: This medication is either not recognized or strictly contraindicated for pediatric administration.",
  "warning": "Critical safety warning explanation"
}

STEP 2: IF LEGITIMATE PEDIATRIC MEDICATION:
Calculate exact recommended single dose in mg and mL, frequency, and 24-hr maximum ceiling.
Return ONLY valid JSON matching this schema:
{
  "isValid": true,
  "medName": "${customMedName}",
  "weightKg": ${weightKg.toFixed(1)},
  "targetDoseMg": "Calculated single dose in mg (e.g. 150 mg)",
  "targetVolumeMl": "Calculated liquid volume in mL (e.g. 5.0 mL)",
  "dosingInterval": "Dosing interval (e.g. Every 6 hours as needed)",
  "maxDailyMg": "24-hour maximum limit in mg",
  "maxDailyMl": "24-hour maximum volume in mL",
  "instructions": [
    "Precise administration tip (under 15 words)",
    "Food or hydration pairing guideline",
    "Measuring device instruction"
  ],
  "redFlags": [
    "Immediate reason to contact pediatric emergency room (under 15 words)"
  ]
}

CRITICAL RULES:
- Never fabricate pediatric dosages. If dangerous to children, set isValid to false.
- Do NOT use markdown bolding like ** inside string values.
- Output clean, valid JSON only.
`;

      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      if (parsed.isValid === false) {
        setError(parsed.message || parsed.warning || "Medication is not suitable for pediatric dosing.");
      } else {
        setCustomAiResult(parsed);
        saveHealthMetric({
          toolType: "Pediatric Dosage",
          summaryValue: `${parsed.targetDoseMg} (${parsed.targetVolumeMl})`,
          status: parsed.medName || customMedName,
          inputs: { weightKg: Math.round(weightKg * 10) / 10, ageMonths: ageMonths || "N/A" },
          metrics: { maxDailyMg: parsed.maxDailyMg, maxDailyMl: parsed.maxDailyMl },
        });
      }
    } catch (err) {
      console.error("AI Pediatric dosing error:", err);
      setError("Unable to compute pediatric dosing. Please verify inputs or consult a pharmacist.");
    } finally {
      setAiLoading(false);
    }
  };

  const copyDoseSummary = () => {
    if (!calculation && !customAiResult) return;
    let text = "";
    if (calculation) {
      text = `MEDILOOK - PEDIATRIC DOSAGE SUMMARY
--------------------------------------------
Medication: ${calculation.medName}
Child Weight: ${calculation.weightKg} kg (${calculation.weightLbs} lbs)
Recommended Single Dose: ${calculation.targetMl} mL (${calculation.targetMg} mg)
Interval: ${calculation.intervalHours} (Max ${calculation.maxDosesPerDay} doses per 24 hours)
Maximum 24-Hour Limit: ${calculation.maxDailyMl} mL (${calculation.maxDailyMg} mg)
Concentration Used: ${calculation.concentrationString}

Important Safety Guidance:
- Always use a calibrated oral measuring syringe (never a kitchen spoon).
- Keep out of reach of children.
--------------------------------------------
Disclaimer: For informational and reference use only. Confirm all pediatric dosages with your pediatrician.`;
    } else if (customAiResult) {
      text = `MEDILOOK - PEDIATRIC DOSAGE SUMMARY
--------------------------------------------
Medication: ${customAiResult.medName}
Child Weight: ${customAiResult.weightKg} kg
Recommended Single Dose: ${customAiResult.targetVolumeMl} (${customAiResult.targetDoseMg})
Interval: ${customAiResult.dosingInterval}
Maximum in 24 Hours: ${customAiResult.maxDailyMl} (${customAiResult.maxDailyMg})
--------------------------------------------
Disclaimer: Educational calculator only. Always verify with your pediatrician.`;
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Pediatric Medication Dosing Protocol" 
        subtitle="Weight-Based Liquid Measurement Document" 
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Pediatric Medication Dosage Calculator
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600">
          Compute accurate single doses (in mL and mg) and safe 24-hour maximums calibrated strictly to your child's body weight.
        </p>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-8 print-hide">
        
        {/* Medicine Selector: Presets vs Custom AI */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Medication
            </label>
            <button
              type="button"
              onClick={() => {
                setIsCustom(!isCustom);
                setError(null);
                setCalculation(null);
                setCustomAiResult(null);
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Sparkles size={13} />
              <span>{isCustom ? "Switch to Standard Presets" : "Need another medicine? Use AI Calculator"}</span>
            </button>
          </div>

          {!isCustom ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {PEDIATRIC_PRESETS.map((p) => {
                const isSelected = selectedMedId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedMedId(p.id);
                      setSelectedConcentrationIdx(0);
                      setError(null);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-rose-50/80 border-rose-400 text-rose-950 shadow-xs ring-1 ring-rose-400"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="font-bold text-sm leading-snug">{p.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">{p.class}</div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-200 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Medicine Name & Formulation *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={customMedName}
                    onChange={(e) => setCustomMedName(e.target.value)}
                    placeholder="e.g. Azithromycin suspension, Diphenhydramine syrup..."
                    className="w-full pl-4 pr-24 sm:pr-28 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm font-medium focus:ring-2 focus:ring-rose-400 focus:outline-none"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <VoiceInput
                      variant="icon"
                      value={customMedName}
                      onChange={(val) => setCustomMedName(val)}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Strength in mg <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={customStrengthMg}
                    onChange={(e) => setCustomStrengthMg(e.target.value)}
                    placeholder="e.g. 200"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm font-medium focus:ring-2 focus:ring-rose-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Liquid Volume in mL <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={customVolumeMl}
                    onChange={(e) => setCustomVolumeMl(e.target.value)}
                    placeholder="e.g. 5"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm font-medium focus:ring-2 focus:ring-rose-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Child Weight & Age Inputs */}
        <form onSubmit={handleCalculate} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            
            {/* Weight Input with Unit Switcher */}
            <div className="sm:col-span-7">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Child's Weight *
                </label>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setWeightUnit("kg")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      weightUnit === "kg" ? "bg-white text-rose-700 shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    Kilograms (kg)
                  </button>
                  <button
                    type="button"
                    onClick={() => setWeightUnit("lbs")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      weightUnit === "lbs" ? "bg-white text-rose-700 shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    Pounds (lbs)
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="2"
                  max="120"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder={weightUnit === "kg" ? "e.g. 14.5" : "e.g. 32"}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 text-base font-semibold transition-all"
                />
                <span className="absolute right-4 top-3.5 text-sm font-bold text-slate-400">
                  {weightUnit}
                </span>
              </div>
            </div>

            {/* Child's Age */}
            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 mt-2">
                Age in Months <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="number"
                min="1"
                max="216"
                value={ageMonths}
                onChange={(e) => setAgeMonths(e.target.value)}
                placeholder="e.g. 24 (2 yrs) or 36"
                className="mt-1 w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 text-base font-semibold transition-all"
              />
            </div>
          </div>

          {/* Bottle Concentration Selector (for presets) */}
          {!isCustom && currentPreset.concentrations && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Your Bottle's Concentration (Check the box or label)
              </label>
              <select
                value={selectedConcentrationIdx}
                onChange={(e) => setSelectedConcentrationIdx(parseInt(e.target.value, 10))}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm sm:text-base font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all cursor-pointer"
              >
                {currentPreset.concentrations.map((c, i) => (
                  <option key={i} value={i}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Info size={14} className="text-rose-600 shrink-0" />
              <span>Weight is the primary medical factor for accurate dosing, not age alone.</span>
            </div>

            <button
              type="submit"
              disabled={aiLoading || !weight}
              className="px-8 py-3.5 bg-rose-600 hover:bg-rose-700 active:scale-98 disabled:opacity-60 text-white font-semibold text-sm sm:text-base rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {aiLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Evaluating Pediatric Dosing...</span>
                </>
              ) : (
                <>
                  <Syringe size={18} />
                  <span>Calculate Safe Dose</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-red-700 flex items-start gap-3 mb-6">
          <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-500" />
          <div>
            <h4 className="font-bold text-sm">Dosage Caution</h4>
            <p className="text-xs sm:text-sm mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* RESULTS VIEW: STANDARD CALCULATION */}
      {calculation && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Main Dose Card */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 text-white p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold tracking-wide backdrop-blur-xs">
                      <Baby size={13} />
                      <span>Child Weight: {calculation.weightKg} kg ({calculation.weightLbs} lbs)</span>
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {calculation.medName}
                  </h2>
                  <p className="mt-1 text-sm text-rose-100">
                    Concentration: {calculation.concentrationString}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
                  <button
                    type="button"
                    onClick={copyDoseSummary}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs sm:text-sm font-semibold transition-all backdrop-blur-xs cursor-pointer border border-white/20"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copied ? "Copied" : "Copy Dose Summary"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs sm:text-sm font-semibold transition-all backdrop-blur-xs cursor-pointer border border-white/20"
                    title="Export or Print Dosing Chart as PDF"
                  >
                    <Printer size={16} />
                    <span>Export PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Prominent Dose Numbers & Oral Syringe Visualizer */}
            <div className="p-6 sm:p-8 bg-slate-50/50 border-b border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Single Dose Volume Callout */}
                <div className="md:col-span-6 bg-white p-6 rounded-3xl border border-rose-200/80 shadow-xs">
                  <div className="text-xs font-bold text-rose-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Droplet size={14} />
                    <span>Recommended Single Dose</span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                      {calculation.targetMl}
                    </span>
                    <span className="text-2xl font-bold text-rose-600">mL</span>
                    <span className="text-sm font-semibold text-slate-400 ml-2">
                      ({calculation.targetMg} mg active dose)
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
                    <Clock size={16} className="text-rose-600 shrink-0" />
                    <span>Every {calculation.intervalHours} as needed</span>
                  </div>
                </div>

                {/* 24-Hour Limits Box */}
                <div className="md:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <ShieldAlert size={14} className="text-amber-500" />
                    <span>24-Hour Maximum Safety Ceiling</span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                      {calculation.maxDailyMl}
                    </span>
                    <span className="text-xl font-bold text-slate-600">mL max / day</span>
                    <span className="text-xs font-semibold text-slate-400">
                      ({calculation.maxDailyMg} mg max)
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 font-medium">
                    Maximum <strong>{calculation.maxDosesPerDay} doses</strong> in any rolling 24-hour period.
                  </div>
                </div>
              </div>

              {/* Syringe Volume Visualizer */}
              <div className="mt-6 p-4 rounded-2xl bg-white border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  <span className="flex items-center gap-1.5">
                    <Syringe size={14} className="text-rose-600" />
                    <span>Measuring Syringe Scale (0 to 10 mL)</span>
                  </span>
                  <span className="text-rose-600 font-extrabold">{calculation.targetMl} mL</span>
                </div>
                
                {/* Visual Syringe Barrel */}
                <div className="relative h-6 bg-slate-100 rounded-lg border border-slate-300 overflow-hidden flex items-center">
                  <div
                    className="h-full bg-gradient-to-r from-rose-400 to-rose-600 transition-all duration-500"
                    style={{ width: `${Math.min((calculation.targetMl / 10) * 100, 100)}%` }}
                  />
                  <div className="absolute inset-0 flex justify-between px-2 text-[10px] font-bold text-slate-500 pointer-events-none select-none items-center">
                    <span>0 mL</span>
                    <span>2.5 mL</span>
                    <span>5.0 mL</span>
                    <span>7.5 mL</span>
                    <span>10.0 mL</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 mt-1.5 text-center">
                  Always use the calibrated oral syringe provided with the medicine bottle.
                </div>
              </div>
            </div>

            {/* Safety Guidance Points */}
            <div className="p-6 sm:p-8">
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-600" />
                <span>Administration & Safe Dosing Rules</span>
              </h3>
              <FormattedBulletList
                items={calculation.safetyNotes}
                bulletColor="text-rose-600"
                bulletIcon="✓"
              />
            </div>
          </div>
        </div>
      )}

      {/* RESULTS VIEW: CUSTOM AI EVALUATION */}
      {customAiResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-rose-600 to-pink-600 text-white p-6 sm:p-8">
              <div className="text-xs font-bold tracking-wider uppercase mb-1">
                AI Pediatric Evaluation
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                {customAiResult.medName}
              </h2>
              <div className="text-rose-100 text-sm mt-1">
                Weight: {customAiResult.weightKg} kg • Calibrated Single Dose
              </div>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50 border-b border-slate-100">
              <div className="bg-white p-5 rounded-2xl border border-rose-200">
                <div className="text-xs font-bold text-rose-700 uppercase tracking-wider mb-1">
                  Single Recommended Dose
                </div>
                <div className="text-3xl font-extrabold text-slate-900">
                  {cleanMarkdown(customAiResult.targetVolumeMl)}
                </div>
                <div className="text-xs text-slate-500 mt-1 font-semibold">
                  Active amount: {cleanMarkdown(customAiResult.targetDoseMg)}
                </div>
                <div className="text-xs text-slate-700 mt-3 pt-2 border-t border-slate-100 font-medium">
                  {cleanMarkdown(customAiResult.dosingInterval)}
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  24-Hour Maximum Limit
                </div>
                <div className="text-3xl font-extrabold text-slate-900">
                  {cleanMarkdown(customAiResult.maxDailyMl)}
                </div>
                <div className="text-xs text-slate-500 mt-1 font-semibold">
                  Active limit: {cleanMarkdown(customAiResult.maxDailyMg)}
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-2">
                  Administration Guidelines
                </h4>
                <FormattedBulletList items={customAiResult.instructions} bulletColor="text-rose-600" />
              </div>

              {customAiResult.redFlags && customAiResult.redFlags.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="font-bold text-sm text-red-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle size={15} />
                    <span>Red Flags: When to Seek Pediatric Emergency Care</span>
                  </h4>
                  <FormattedBulletList items={customAiResult.redFlags} bulletColor="text-red-500" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Critical Pediatric Safety Warning Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Aspirin Warning */}
        <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 text-amber-900">
          <div className="flex items-center gap-2 mb-2 font-bold text-sm">
            <AlertTriangle size={18} className="text-amber-600 shrink-0" />
            <span>Never Give Aspirin to Children</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed">
            Never administer Aspirin (acetylsalicylic acid) or bismuth subsalicylate to children or teenagers recovering from viral infections (flu, chickenpox) due to the risk of <strong>Reye's Syndrome</strong>, a rare but life-threatening liver and brain condition.
          </p>
        </div>

        {/* Infant Fever Emergency Warning */}
        <div className="p-5 rounded-3xl bg-rose-50 border border-rose-200 text-rose-900">
          <div className="flex items-center gap-2 mb-2 font-bold text-sm">
            <ShieldAlert size={18} className="text-rose-600 shrink-0" />
            <span>Infants Under 3 Months with Fever</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed">
            Any fever (rectal temperature ≥ 38.0°C / 100.4°F) in an infant under 3 months of age is a <strong>pediatric emergency</strong> requiring immediate evaluation by an ER physician or pediatrician before giving antipyretics.
          </p>
        </div>
      </div>

      {/* Medical Disclaimer */}
      <div className="mt-6 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 text-center leading-relaxed">
        <strong>Medical Disclaimer:</strong> This calculator provides guidance based on standard international pediatric formulary guidelines. Medication strengths and excipients can differ by brand. Always verify the bottle label and consult your child's pediatrician or pharmacist.
      </div>
    </div>
  );
}

export default PediatricDosage;

