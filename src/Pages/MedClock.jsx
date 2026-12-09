import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  Clock,
  Calendar,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Pill,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Info,
  Printer,
  Copy,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  ShieldAlert,
  ArrowRight,
  HelpCircle,
  FileDown,
  FolderHeart,
  Utensils,
  Droplets,
  Ban,
  Plane,
  Flame,
  Share2,
  Circle
} from "lucide-react";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import PersonalGuardrailBanner from "../Components/PersonalGuardrailBanner";
import { cleanMarkdown } from "../Utils/textFormatter";
import { useAuth } from "../Context/AuthContext";
import { model } from "../Config/Gemini";

// Clinical Chronotherapy Knowledge Base: Optimal biological timing rules for major drug classes
const CHRONO_RULES = [
  {
    classes: ["statin", "atorvastatin", "rosuvastatin", "simvastatin", "pravastatin"],
    optimalSlot: "bedtime",
    reason: "Hepatic cholesterol synthesis (HMG-CoA reductase enzyme peak) occurs predominantly between midnight and 3:00 AM.",
    mealRelation: "With or without food at bedtime"
  },
  {
    classes: ["ppi", "pantoprazole", "omeprazole", "rabeprazole", "esomeprazole", "lansoprazole"],
    optimalSlot: "dawn",
    reason: "Inhibits active parietal cell proton pumps; must be present in bloodstream when first meal stimulates acid secretion.",
    mealRelation: "Strictly 30 to 60 minutes before morning breakfast"
  },
  {
    classes: ["levothyroxine", "thyroxine", "eltroxin", "synthroid"],
    optimalSlot: "dawn",
    reason: "Requires high gastric acidity for intestinal absorption; blocked by dietary calcium, iron, and coffee.",
    mealRelation: "Take immediately upon waking with plain water; fast for 45 minutes"
  },
  {
    classes: ["diuretic", "furosemide", "torsemide", "hydrochlorothiazide", "chlorthalidone"],
    optimalSlot: "morning",
    reason: "Promotes urinary fluid clearance during daytime hours to prevent nocturnal awakenings and sleep disruption.",
    mealRelation: "Take in the morning with breakfast"
  },
  {
    classes: ["arb", "ace", "telmisartan", "losartan", "ramipril", "lisinopril", "amlodipine"],
    optimalSlot: "morning",
    reason: "Counters the early-morning circadian surge in arterial blood pressure (surging between 6 AM and 10 AM).",
    mealRelation: "Take once daily in morning with water"
  },
  {
    classes: ["metformin"],
    optimalSlot: "dinner",
    reason: "Minimizes gastrointestinal distress (nausea/cramping) and reduces overnight hepatic gluconeogenesis.",
    mealRelation: "Take with or immediately after major meals (Breakfast & Dinner)"
  },
  {
    classes: ["nsaid", "ibuprofen", "naproxen", "diclofenac"],
    optimalSlot: "midday",
    reason: "Protects gastric mucosal lining from prostaglandin inhibition ulcers.",
    mealRelation: "Always take after food with a full glass of water"
  },
  {
    classes: ["antihistamine", "cetirizine", "levocetirizine", "hydroxyzine"],
    optimalSlot: "bedtime",
    reason: "Mild sedative histamine-1 blockade aids natural sleep while suppressing nocturnal allergic pruritus and cough.",
    mealRelation: "Take at night before sleeping"
  }
];

// 5 Standard Chronotherapy Time Slots
const TIME_SLOTS = [
  {
    id: "dawn",
    name: "Dawn / Fasting",
    time: "07:00 AM",
    description: "Empty stomach (30–60 mins before breakfast)",
    icon: Sunrise,
    bg: "bg-amber-50/70 border-amber-200/80 text-amber-900",
    badge: "bg-amber-100 text-amber-800",
    iconColor: "text-amber-600"
  },
  {
    id: "morning",
    name: "Morning Post-Meal",
    time: "08:30 AM",
    description: "After breakfast with water",
    icon: Sun,
    bg: "bg-emerald-50/70 border-emerald-200/80 text-emerald-900",
    badge: "bg-emerald-100 text-emerald-800",
    iconColor: "text-emerald-600"
  },
  {
    id: "midday",
    name: "Midday / Lunch",
    time: "01:30 PM",
    description: "With or after lunch",
    icon: Sun,
    bg: "bg-blue-50/70 border-blue-200/80 text-blue-900",
    badge: "bg-blue-100 text-blue-800",
    iconColor: "text-blue-600"
  },
  {
    id: "dinner",
    name: "Evening / Dinner",
    time: "07:30 PM",
    description: "With or after evening meal",
    icon: Sunset,
    bg: "bg-purple-50/70 border-purple-200/80 text-purple-900",
    badge: "bg-purple-100 text-purple-800",
    iconColor: "text-purple-600"
  },
  {
    id: "bedtime",
    name: "Bedtime / Night",
    time: "10:30 PM",
    description: "Before sleep with water",
    icon: Moon,
    bg: "bg-indigo-50/70 border-indigo-200/80 text-indigo-900",
    badge: "bg-indigo-100 text-indigo-800",
    iconColor: "text-indigo-600"
  }
];

// Presets for immediate exploration
const PRESET_REGIMENS = [
  {
    label: "Cardiovascular & Metabolic Regimen",
    badge: "Hypertension + Diabetes",
    meds: [
      { name: "Pantoprazole 40 mg", dose: "1 Tab", slot: "dawn", food: "Empty stomach (30 mins before breakfast)", reason: "Suppresses gastric proton pumps before breakfast meal stimulation." },
      { name: "Telmisartan 40 mg", dose: "1 Tab", slot: "morning", food: "After breakfast", reason: "Blunts the morning circadian surge in blood pressure." },
      { name: "Metformin 500 mg", dose: "1 Tab", slot: "dinner", food: "With evening dinner", reason: "Minimizes GI side-effects and curbs overnight hepatic glucose release." },
      { name: "Atorvastatin 20 mg", dose: "1 Tab", slot: "bedtime", food: "At bedtime", reason: "Inhibits nocturnal peak in liver cholesterol biosynthesis." }
    ]
  },
  {
    label: "Thyroid & Joint Care Protocol",
    badge: "Endocrine & Mobility",
    meds: [
      { name: "Levothyroxine 50 mcg", dose: "1 Tab", slot: "dawn", food: "First thing upon waking with water", reason: "Requires empty stomach; calcium or caffeine blocks intestinal absorption." },
      { name: "Calcium + Vitamin D3", dose: "1 Tab", slot: "midday", food: "With lunch", reason: "Spaced 4 hours apart from thyroid hormone to prevent chemical binding." },
      { name: "Diclofenac 50 mg", dose: "1 Tab", slot: "dinner", food: "After dinner with food", reason: "Controls morning joint stiffness while protecting stomach lining." }
    ]
  },
  {
    label: "Acute Infection & Allergy Care",
    badge: "Antibiotic Protocol",
    meds: [
      { name: "Amoxicillin-Clavulanate 625 mg", dose: "1 Tab", slot: "morning", food: "Start of breakfast", reason: "Enhances amoxicillin absorption and minimizes clavulanic acid nausea." },
      { name: "Amoxicillin-Clavulanate 625 mg", dose: "1 Tab", slot: "dinner", food: "Start of dinner (12 hrs apart)", reason: "Maintains steady plasma antibiotic concentrations above MIC threshold." },
      { name: "Levocetirizine 5 mg", dose: "1 Tab", slot: "bedtime", food: "At bedtime", reason: "Suppresses nocturnal histamine allergy symptoms and prevents daytime drowsiness." }
    ]
  }
];

export default function MedClock() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, authFetch, refreshProfile } = useAuth();

  // Medication schedule state
  const [medications, setMedications] = useState(PRESET_REGIMENS[0].meds);
  const [syncStatus, setSyncStatus] = useState("");
  const [hasLoadedFromCloud, setHasLoadedFromCloud] = useState(false);
  
  // New medicine form inputs
  const [newMedName, setNewMedName] = useState("");
  const [newMedDose, setNewMedDose] = useState("");
  const [newMedSlot, setNewMedSlot] = useState("morning");
  const [newMedFood, setNewMedFood] = useState("After food");

  // Missed dose calculator state
  const [missedMedIndex, setMissedMedIndex] = useState(0);
  const [hoursDelayed, setHoursDelayed] = useState(3);

  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "clock" | "mealplan" | "travel"
  const [mealPlan, setMealPlan] = useState(null);
  const [mealPlanLoading, setMealPlanLoading] = useState(false);
  const [mealPlanError, setMealPlanError] = useState(null);

  // Caregiver Adherence Streak state (persisted per day in localStorage)
  const todayKey = new Date().toISOString().slice(0, 10);
  const [adherenceLog, setAdherenceLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("medilook_adherence_v1") || "{}");
    } catch {
      return {};
    }
  });
  const [caregiverCopied, setCaregiverCopied] = useState(false);

  const toggleMedTaken = (med) => {
    const key = `${med.slot}:${med.name}`;
    setAdherenceLog((prev) => {
      const todayList = Array.isArray(prev[todayKey]) ? prev[todayKey] : [];
      const exists = todayList.includes(key);
      const updatedToday = exists
        ? todayList.filter((item) => item !== key)
        : [...todayList, key];
      const next = { ...prev, [todayKey]: updatedToday };
      localStorage.setItem("medilook_adherence_v1", JSON.stringify(next));
      return next;
    });
  };

  const todayTakenList = Array.isArray(adherenceLog[todayKey]) ? adherenceLog[todayKey] : [];
  const takenCount = medications.filter((m) => todayTakenList.includes(`${m.slot}:${m.name}`)).length;

  const adherenceStreak = (() => {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 60; i++) {
      const k = d.toISOString().slice(0, 10);
      const entries = adherenceLog[k];
      if (Array.isArray(entries) && entries.length > 0) {
        streak += 1;
        d.setDate(d.getDate() - 1);
      } else if (i === 0) {
        // If nothing taken yet today, check yesterday
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  })();

  const takenMedsNames = medications
    .filter((m) => todayTakenList.includes(`${m.slot}:${m.name}`))
    .map((m) => m.name);
  const remainingMedsNames = medications
    .filter((m) => !todayTakenList.includes(`${m.slot}:${m.name}`))
    .map((m) => m.name);

  const caregiverStatusText = `MediLook Daily Med Update (${new Date().toLocaleDateString()}): ${takenCount}/${medications.length} doses taken on schedule${takenCount === medications.length && medications.length > 0 ? " ✅" : ""}.\nTaken: ${
    takenMedsNames.join(", ") || "None yet"
  }${remainingMedsNames.length > 0 ? `\nRemaining: ${remainingMedsNames.join(", ")}` : ""}${
    adherenceStreak > 0 ? `\nCurrent Streak: ${adherenceStreak} day${adherenceStreak > 1 ? "s" : ""}` : ""
  }`;

  const copyCaregiverUpdate = () => {
    navigator.clipboard.writeText(caregiverStatusText);
    setCaregiverCopied(true);
    setTimeout(() => setCaregiverCopied(false), 2000);
  };

  // Travel & Time-Zone Shifter state
  const [originTz, setOriginTz] = useState("IST (UTC+5:30) — India");
  const [destTz, setDestTz] = useState("EST (UTC-5:00) — US East");
  const [shiftMode, setShiftMode] = useState("Eastbound / Westbound Flight");
  const [travelPlan, setTravelPlan] = useState(null);
  const [travelLoading, setTravelLoading] = useState(false);
  const [travelError, setTravelError] = useState(null);
  const [travelCopied, setTravelCopied] = useState(false);

  const travelShareText = travelPlan
    ? `MediLook Travel Med Schedule (${originTz} → ${destTz})\n${shiftMode}\n\n${travelPlan.shiftSummary}\n\n${(travelPlan.phases || [])
        .map(
          (p) =>
            `${p.phaseTitle}\n${(p.instructions || []).map((i) => `• ${i}`).join("\n")}`
        )
        .join("\n\n")}${
        travelPlan.criticalWarnings?.length
          ? `\n\nSafety Guardrails:\n${travelPlan.criticalWarnings.map((w) => `⚠️ ${w}`).join("\n")}`
          : ""
      }`
    : "";

  const copyTravelPlan = () => {
    if (!travelShareText) return;
    navigator.clipboard.writeText(travelShareText);
    setTravelCopied(true);
    setTimeout(() => setTravelCopied(false), 2000);
  };

  const generateTravelPlan = async () => {
    if (!medications || medications.length === 0) return;
    try {
      setTravelLoading(true);
      setTravelError(null);

      const medSummary = medications
        .map((m) => `${m.name} (${m.dose || "1 dose"}, usual slot: ${m.slot}, food: ${m.food || "standard"})`)
        .join("; ");

      const prompt = `
You are a clinical travel pharmacologist.
A patient is taking these medications: ${medSummary}.
Shift scenario: ${shiftMode}
Origin Time Zone: ${originTz}
Destination Time Zone: ${destTz}

Create a safe 3-phase "Jet-Lag / Time-Zone Bridge Schedule" so the patient never double-doses or leaves a dangerous gap.
Return ONLY valid JSON matching this exact schema (no markdown, no asterisks):
{
  "shiftSummary": "1-2 sentence explanation of the time difference and safest transition strategy.",
  "phases": [
    {
      "phaseTitle": "1. Departure Day (Origin Time)",
      "instructions": ["Actionable instruction 1", "Actionable instruction 2"]
    },
    {
      "phaseTitle": "2. In-Transit / Transition Window",
      "instructions": ["Actionable instruction 1", "Actionable instruction 2"]
    },
    {
      "phaseTitle": "3. Destination Day 1 (New Local Time)",
      "instructions": ["Actionable instruction 1", "Actionable instruction 2"]
    }
  ],
  "criticalWarnings": [
    "Key safety rule 1 (e.g., never take 2 doses within X hours)",
    "Key safety rule 2 for time-sensitive meds"
  ]
}
`;
      const response = await model.generateContent(prompt);
      const text = response.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
      setTravelPlan(JSON.parse(text));
    } catch (err) {
      console.error("Travel shifter error:", err);
      setTravelError("Unable to calculate bridge schedule right now. Please try again.");
    } finally {
      setTravelLoading(false);
    }
  };

  const generateMealPlan = async () => {
    if (!medications || medications.length === 0) return;
    try {
      setMealPlanLoading(true);
      setMealPlanError(null);

      const medSummary = medications
        .map((m) => `${m.name} (${m.dose || "1 dose"}, slot: ${m.slot}, food: ${m.food || "standard"})`)
        .join("; ");
      const profileContext = user?.clinicalProfile
        ? `Age: ${user.clinicalProfile.age || "Adult"}, Allergies: ${user.clinicalProfile.allergies || "None reported"}, Chronic Conditions: ${user.clinicalProfile.chronicConditions || "None reported"}`
        : "General adult patient";

      const prompt = `
You are a clinical pharmacologist and registered clinical dietitian.
Create a practical, medication-aware daily meal, hydration, and dose timing plan for these active medications:
${medSummary}

Patient Context: ${profileContext}

Return ONLY valid JSON matching this exact schema (no markdown, no asterisks):
{
  "summary": "1-sentence overview of how meals and medications are coordinated today.",
  "windows": [
    {
      "windowTitle": "Early Morning (Fasting)",
      "timeRange": "6:30 AM – 7:30 AM",
      "medicationsToTake": ["Medication name & dose or 'None scheduled'"],
      "recommendedMeal": "What to eat or drink (or fasting water guidance)",
      "hydrationNote": "Specific fluid or beverage timing note",
      "spacingRule": "Exact spacing rule (e.g., wait 45 min before coffee/breakfast)"
    },
    {
      "windowTitle": "Breakfast & Mid-Morning",
      "timeRange": "8:00 AM – 11:00 AM",
      "medicationsToTake": ["..."],
      "recommendedMeal": "...",
      "hydrationNote": "...",
      "spacingRule": "..."
    },
    {
      "windowTitle": "Lunch & Afternoon",
      "timeRange": "1:00 PM – 4:00 PM",
      "medicationsToTake": ["..."],
      "recommendedMeal": "...",
      "hydrationNote": "...",
      "spacingRule": "..."
    },
    {
      "windowTitle": "Dinner & Bedtime",
      "timeRange": "7:30 PM – 10:30 PM",
      "medicationsToTake": ["..."],
      "recommendedMeal": "...",
      "hydrationNote": "...",
      "spacingRule": "..."
    }
  ],
  "foodDrugRules": [
    "Critical food-drug spacing or avoidance rule 1 (under 18 words)",
    "Critical food-drug spacing or avoidance rule 2 (under 18 words)",
    "Critical food-drug spacing or avoidance rule 3 (under 18 words)"
  ]
}
`;
      const response = await model.generateContent(prompt);
      const text = response.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(text);
      setMealPlan(parsed);
    } catch (err) {
      console.error("Meal plan generation error:", err);
      setMealPlanError("Unable to generate your medication-aware meal plan right now. Please try again.");
    } finally {
      setMealPlanLoading(false);
    }
  };

  // Read URL query params (e.g. from PrescriptionScanner or DrugInteractions)
  useEffect(() => {
    const medsParam = searchParams.get("meds") || searchParams.get("q");
    if (medsParam) {
      const items = medsParam.split(/[,+]|\band\b/i).map(m => m.trim()).filter(Boolean);
      if (items.length > 0) {
        const autoAssigned = items.map((medName) => {
          const lower = medName.toLowerCase();
          // Find matching chrono rule
          const matched = CHRONO_RULES.find(rule => 
            rule.classes.some(c => lower.includes(c))
          );

          return {
            name: medName,
            dose: "1 Dose",
            slot: matched ? matched.optimalSlot : "morning",
            food: matched ? matched.mealRelation : "After meals with water",
            reason: matched ? matched.reason : "Standard morning administration with fluid."
          };
        });
        setMedications(autoAssigned);
      }
      setHasLoadedFromCloud(true);
    } else if (isAuthenticated) {
      authFetch("/api/vault/medclock")
        .then((res) => {
          if (res.medications?.length > 0) {
            setMedications(res.medications);
          }
        })
        .catch(() => {})
        .finally(() => setHasLoadedFromCloud(true));
    } else {
      setHasLoadedFromCloud(true);
    }
  }, [searchParams, isAuthenticated, authFetch]);

  const syncMedicationsToCloud = async (medsList) => {
    if (!isAuthenticated) return;
    try {
      setSyncStatus("Syncing...");
      await authFetch("/api/vault/medclock", {
        method: "PUT",
        body: JSON.stringify({ medications: medsList }),
      });
      setSyncStatus("Routine Saved");
      refreshProfile();
      setTimeout(() => setSyncStatus(""), 2500);
    } catch {
      setSyncStatus("Sync offline");
    }
  };

  // Add medication
  const handleAddMed = (e) => {
    e.preventDefault();
    if (!newMedName.trim()) return;

    const lower = newMedName.toLowerCase();
    const matched = CHRONO_RULES.find(rule => 
      rule.classes.some(c => lower.includes(c))
    );

    const newEntry = {
      name: newMedName.trim(),
      dose: newMedDose.trim() || "1 Tablet",
      slot: newMedSlot,
      food: newMedFood,
      reason: matched ? matched.reason : "Administer as prescribed by physician."
    };

    const updated = [...medications, newEntry];
    setMedications(updated);
    if (hasLoadedFromCloud) syncMedicationsToCloud(updated);
    setNewMedName("");
    setNewMedDose("");
  };

  // Remove medication
  const handleRemoveMed = (indexToRemove) => {
    const updated = medications.filter((_, i) => i !== indexToRemove);
    setMedications(updated);
    if (hasLoadedFromCloud) syncMedicationsToCloud(updated);
  };

  // Load Preset
  const handleLoadPreset = (preset) => {
    setMedications(preset.meds);
    if (hasLoadedFromCloud) syncMedicationsToCloud(preset.meds);
  };

  // Generate .ics calendar reminder file
  const downloadCalendarFile = () => {
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//MediLook//MedClock 1.0//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\n";

    const slotHourMap = {
      dawn: "070000",
      morning: "083000",
      midday: "133000",
      dinner: "193000",
      bedtime: "223000"
    };

    medications.forEach((med, i) => {
      const timeStr = slotHourMap[med.slot] || "080000";
      icsContent += `BEGIN:VEVENT\n`;
      icsContent += `UID:medilook-${i}-${Date.now()}@medilook.health\n`;
      icsContent += `SUMMARY:Take ${med.name} (${med.dose})\n`;
      icsContent += `DESCRIPTION:${med.food}. ${med.reason}\n`;
      icsContent += `RRULE:FREQ=DAILY\n`;
      icsContent += `DTSTART;TZID=UTC:20261105T${timeStr}\n`;
      icsContent += `DURATION:PT10M\n`;
      icsContent += `BEGIN:VALARM\nTRIGGER:-PT5M\nACTION:DISPLAY\nDESCRIPTION:Medication Reminder\nEND:VALARM\n`;
      icsContent += `END:VEVENT\n`;
    });

    icsContent += "END:VCALENDAR";

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "medilook_medication_schedule.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy schedule text to clipboard
  const copySchedule = () => {
    let text = "MEDILOOK - 24-HOUR CHRONOTHERAPY MEDICATION SCHEDULE\n=======================================================\n\n";

    TIME_SLOTS.forEach(slot => {
      const slotMeds = medications.filter(m => m.slot === slot.id);
      if (slotMeds.length > 0) {
        text += `[${slot.time}] ${slot.name.toUpperCase()} (${slot.description})\n`;
        slotMeds.forEach(m => {
          text += `  • ${m.name} (${m.dose}) - ${m.food}\n    Optimal Timing: ${m.reason}\n`;
        });
        text += "\n";
      }
    });

    text += "Generated by MediLook MedClock. Consult your doctor or pharmacist before modifying dosage times.";
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Clinical Rule of Half calculation for missed dose simulator
  const activeMissedMed = medications[missedMedIndex] || medications[0];
  const isDelaySevere = hoursDelayed >= 6;
  const isNearNextDose = hoursDelayed >= 8;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="24-Hour Chronotherapy Medication Schedule" 
        subtitle="Circadian Rhythm Optimization & Adherence Protocol" 
      />

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          MedClock: Smart Medication Routine
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Maximize therapeutic absorption, align medicines with your body's circadian clock, eliminate drug clashes, and simulate safe missed-dose recovery.
        </p>

        {/* View Switcher & Action Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="p-1 bg-slate-100 rounded-2xl border border-slate-200 flex items-center">
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                viewMode === "timeline"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Daily Timeline View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("clock")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                viewMode === "clock"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              24-Hour Circular Dial
            </button>

            <button
              type="button"
              onClick={() => {
                setViewMode("mealplan");
                if (!mealPlan && !mealPlanLoading && medications.length > 0) {
                  generateMealPlan();
                }
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                viewMode === "mealplan"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Utensils size={14} />
              <span>Meal &amp; Timing Plan</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("travel")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                viewMode === "travel"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Plane size={14} />
              <span>Travel Shifter</span>
            </button>
          </div>

          <button
            type="button"
            onClick={copySchedule}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
          >
            {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
            <span>{copied ? "Copied!" : "Copy Schedule"}</span>
          </button>

          <button
            type="button"
            onClick={downloadCalendarFile}
            className="px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
            title="Download .ics calendar file for Google Calendar or Apple iCal"
          >
            <FileDown size={16} />
            <span>Sync to Calendar (.ics)</span>
          </button>

          <button
            type="button"
            onClick={() => syncMedicationsToCloud(medications)}
            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
            title="Save this routine to your Personal Medical Vault"
          >
            <FolderHeart size={15} />
            <span>{syncStatus || "Save Routine"}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
          >
            <Printer size={16} />
            <span>Print Fridge Chart</span>
          </button>
        </div>
      </div>

      {/* Preset Regimen Buttons */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 mb-8 print-hide">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Explore Pre-Configured Clinical Regimens:
          </span>
          <Link
            to="/scan"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
          >
            <span>Or scan prescription image to auto-populate</span>
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_REGIMENS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleLoadPreset(preset)}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 border border-slate-200/80 text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2"
            >
              <span>{preset.label}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-slate-200 font-bold">
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Personal Allergy & Condition Guardrail */}
      <div className="mb-6">
        <PersonalGuardrailBanner medications={medications} />
      </div>

      {/* Caregiver Adherence Streak & 1-Tap Daily Status Share */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 print-hide">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Today&apos;s Adherence
              </div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900">
                {takenCount} of {medications.length} doses taken
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-bold">
            <Flame size={14} className="text-amber-600" />
            <span>{adherenceStreak} Day Streak</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyCaregiverUpdate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
          >
            {caregiverCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            <span>{caregiverCopied ? "Status Copied!" : "Copy Caregiver Update"}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(caregiverStatusText)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-2xs"
          >
            <Share2 size={14} />
            <span>Share on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* VIEW MODE 1: DAILY TIMELINE VIEW */}
      {viewMode === "timeline" && (
        <div className="space-y-6 mb-10">
          {TIME_SLOTS.map((slot) => {
            const SlotIcon = slot.icon;
            const slotMeds = medications.filter(m => m.slot === slot.id);

            return (
              <div
                key={slot.id}
                className={`rounded-3xl border p-5 sm:p-7 transition-all ${
                  slotMeds.length > 0
                    ? "bg-white border-slate-200/90 shadow-xs"
                    : "bg-slate-50/50 border-slate-200/60 opacity-80"
                }`}
              >
                {/* Slot Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold ${slot.bg}`}>
                      <SlotIcon size={22} className={slot.iconColor} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                          {slot.name}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${slot.badge}`}>
                          {slot.time}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {slot.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-400 self-start sm:self-auto">
                    {slotMeds.length} {slotMeds.length === 1 ? "Medicine" : "Medicines"} scheduled
                  </span>
                </div>

                {/* Medications List in this slot */}
                <div className="pt-4">
                  {slotMeds.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-2">
                      No medicines scheduled for this time window.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {slotMeds.map((med, mIdx) => {
                        const globalIndex = medications.indexOf(med);
                        const isTaken = todayTakenList.includes(`${med.slot}:${med.name}`);
                        return (
                          <div
                            key={mIdx}
                            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-2.5 ${
                              isTaken
                                ? "bg-emerald-50/40 border-emerald-200"
                                : "bg-slate-50/80 border-slate-200/90 hover:border-emerald-300"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                                  {med.name}
                                </h4>
                                <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                                  {med.food}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleMedTaken(med)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer print-hide ${
                                    isTaken
                                      ? "bg-emerald-600 text-white shadow-2xs"
                                      : "bg-white border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                                  }`}
                                  title={isTaken ? "Marked as taken today" : "Mark as taken today"}
                                >
                                  {isTaken ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                                  <span>{isTaken ? "Taken" : "Take"}</span>
                                </button>
                                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700">
                                  {med.dose}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMed(globalIndex)}
                                  className="text-slate-400 hover:text-rose-600 transition-colors p-1 cursor-pointer print-hide"
                                  title="Remove from schedule"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </div>

                            {/* Chrono Rationale */}
                            <div className="pt-2 border-t border-slate-200/70 text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                              <Sparkles size={13} className="text-amber-500 shrink-0 mt-0.5" />
                              <span>{med.reason}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW MODE 2: 24-HOUR CIRCULAR DIAL VIEW */}
      {viewMode === "clock" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 mb-10 text-center">
          <h3 className="text-lg font-bold text-slate-900 mb-2">
            24-Hour Circadian Medication Dial
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-6">
            Visual map of your daily pharmacological intake mapped across daylight and nocturnal metabolic states.
          </p>

          <div className="relative w-full max-w-[420px] aspect-square mx-auto flex items-center justify-center my-4">
            {/* Outer Circular Dial Ring */}
            <div className="absolute inset-4 rounded-full border-4 border-dashed border-slate-200 pointer-events-none" />
            
            {/* Center Heart / Status Hub */}
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex flex-col items-center justify-center shadow-lg shadow-emerald-500/20 z-10 p-3">
              <Clock size={28} />
              <span className="text-xs font-bold uppercase tracking-wider mt-1">MedClock</span>
              <span className="text-[10px] text-emerald-100 font-medium">{medications.length} Prescriptions</span>
            </div>

            {/* Positioned Time Node Pills around 360 circle */}
            {TIME_SLOTS.map((slot, i) => {
              const angles = [-90, -18, 54, 126, 198]; // angles for 5 slots
              const angle = angles[i] * (Math.PI / 180);
              const radius = 150; // px
              const x = Math.round(Math.cos(angle) * radius);
              const y = Math.round(Math.sin(angle) * radius);
              const slotMeds = medications.filter(m => m.slot === slot.id);

              return (
                <div
                  key={slot.id}
                  style={{
                    transform: `translate(${x}px, ${y}px)`
                  }}
                  className={`absolute w-28 p-2 rounded-2xl border text-xs shadow-sm transition-transform hover:scale-110 cursor-pointer ${
                    slotMeds.length > 0 ? slot.bg : "bg-white border-slate-200 text-slate-400"
                  }`}
                >
                  <div className="font-extrabold text-[11px] truncate">{slot.name.split("/")[0]}</div>
                  <div className="font-bold text-[10px] opacity-80">{slot.time}</div>
                  <div className="text-[9px] font-semibold mt-0.5">
                    {slotMeds.length} {slotMeds.length === 1 ? "pill" : "pills"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-600 mt-6 pt-4 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Dawn (Fasting)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>Morning (BP Peak)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              <span>Midday (Food)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <span>Dinner (Glucose)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
              <span>Bedtime (Lipid Peak)</span>
            </span>
          </div>
        </div>
      )}

      {/* VIEW MODE 3: MEDICATION-AWARE MEAL & TIMING PLANNER */}
      {viewMode === "mealplan" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Utensils size={21} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Medication-Aware Meal &amp; Timing Planner
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Coordinates your {medications.length} active medicines with meal timing, hydration, and absorption spacing rules.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={generateMealPlan}
              disabled={mealPlanLoading || medications.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer disabled:opacity-60 shrink-0 print-hide"
            >
              <RotateCcw size={15} className={mealPlanLoading ? "animate-spin" : ""} />
              <span>{mealPlanLoading ? "Generating Plan..." : mealPlan ? "Regenerate Plan" : "Generate Meal Plan"}</span>
            </button>
          </div>

          {mealPlanError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs sm:text-sm text-rose-800 font-medium">
              {mealPlanError}
            </div>
          )}

          {mealPlanLoading && (
            <div className="py-12 text-center space-y-3 animate-pulse">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <Sparkles size={22} />
              </div>
              <p className="text-sm font-bold text-slate-800">
                Coordinating meals, hydration &amp; drug absorption windows...
              </p>
              <p className="text-xs text-slate-500">
                Checking food-drug interactions and spacing requirements for your routine.
              </p>
            </div>
          )}

          {!mealPlanLoading && mealPlan && (
            <div className="space-y-6">
              {mealPlan.summary && (
                <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 text-sm text-slate-700 font-medium">
                  {cleanMarkdown(mealPlan.summary)}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(mealPlan.windows || []).map((win, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden flex flex-col shadow-2xs"
                  >
                    <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm sm:text-base">
                        {cleanMarkdown(win.windowTitle)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold whitespace-nowrap">
                        {cleanMarkdown(win.timeRange)}
                      </span>
                    </div>

                    <div className="p-5 space-y-3 text-xs sm:text-sm flex-1">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          Medications
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(win.medicationsToTake || []).map((m, mIdx) => (
                            <span
                              key={mIdx}
                              className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200/70 font-semibold text-xs"
                            >
                              {cleanMarkdown(m)}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                          Recommended Meal
                        </div>
                        <p className="text-slate-700 font-medium leading-relaxed">
                          {cleanMarkdown(win.recommendedMeal)}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-2.5">
                          <div className="flex items-center gap-1 text-[11px] font-bold text-blue-800 mb-0.5">
                            <Droplets size={12} />
                            <span>Hydration</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-snug">
                            {cleanMarkdown(win.hydrationNote)}
                          </p>
                        </div>

                        <div className="rounded-xl bg-amber-50/50 border border-amber-100 p-2.5">
                          <div className="flex items-center gap-1 text-[11px] font-bold text-amber-800 mb-0.5">
                            <Clock size={12} />
                            <span>Spacing Rule</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-snug">
                            {cleanMarkdown(win.spacingRule)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {mealPlan.foodDrugRules && mealPlan.foodDrugRules.length > 0 && (
                <div className="rounded-2xl bg-rose-50/40 border border-rose-200/80 p-5">
                  <div className="flex items-center gap-2 text-rose-900 font-bold text-sm mb-2.5">
                    <Ban size={16} className="text-rose-600" />
                    <span>Key Food &amp; Beverage Spacing Rules</span>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                    {mealPlan.foodDrugRules.map((rule, rIdx) => (
                      <li key={rIdx} className="flex items-start gap-2 font-medium">
                        <span className="text-rose-600 font-bold">•</span>
                        <span>{cleanMarkdown(rule)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 4: TRAVEL & TIME-ZONE MEDICATION SHIFTER */}
      {viewMode === "travel" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <Plane size={21} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Travel &amp; Time-Zone Medication Shifter
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Safely bridge your {medications.length} active doses across flights, jet lag, or night-shift schedule flips.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={generateTravelPlan}
              disabled={travelLoading || medications.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer disabled:opacity-60 shrink-0 print-hide"
            >
              <RotateCcw size={15} className={travelLoading ? "animate-spin" : ""} />
              <span>{travelLoading ? "Calculating..." : "Calculate Bridge Schedule"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print-hide">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Origin Time Zone
              </label>
              <select
                value={originTz}
                onChange={(e) => setOriginTz(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800"
              >
                <option>IST (UTC+5:30) — India</option>
                <option>GMT / UTC (UTC+0:00) — UK</option>
                <option>EST (UTC-5:00) — US East</option>
                <option>PST (UTC-8:00) — US West</option>
                <option>CET (UTC+1:00) — Europe</option>
                <option>GST (UTC+4:00) — Dubai</option>
                <option>SGT (UTC+8:00) — Singapore</option>
                <option>JST (UTC+9:00) — Japan</option>
                <option>AEST (UTC+10:00) — Sydney</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Destination Time Zone
              </label>
              <select
                value={destTz}
                onChange={(e) => setDestTz(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800"
              >
                <option>EST (UTC-5:00) — US East</option>
                <option>PST (UTC-8:00) — US West</option>
                <option>GMT / UTC (UTC+0:00) — UK</option>
                <option>CET (UTC+1:00) — Europe</option>
                <option>GST (UTC+4:00) — Dubai</option>
                <option>IST (UTC+5:30) — India</option>
                <option>SGT (UTC+8:00) — Singapore</option>
                <option>JST (UTC+9:00) — Japan</option>
                <option>AEST (UTC+10:00) — Sydney</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Shift Scenario
              </label>
              <select
                value={shiftMode}
                onChange={(e) => setShiftMode(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800"
              >
                <option>Eastbound / Westbound Flight</option>
                <option>Night-Shift Work Rotation</option>
                <option>Gradual 2-Day Transition</option>
              </select>
            </div>
          </div>

          {travelError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs sm:text-sm text-rose-800 font-medium">
              {travelError}
            </div>
          )}

          {travelPlan && !travelLoading && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-blue-50/60 border border-blue-200/80 p-4 text-sm text-slate-800 font-medium">
                {cleanMarkdown(travelPlan.shiftSummary)}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 print-hide">
                <button
                  type="button"
                  onClick={copyTravelPlan}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  {travelCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{travelCopied ? "Travel Plan Copied!" : "Copy Bridge Plan"}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(travelShareText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-2xs"
                >
                  <Share2 size={14} />
                  <span>Send to WhatsApp</span>
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(travelPlan.phases || []).map((phase, idx) => (
                  <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-2.5">
                    <h4 className="font-bold text-slate-900 text-sm">{cleanMarkdown(phase.phaseTitle)}</h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                      {(phase.instructions || []).map((inst, i) => (
                        <li key={i} className="flex items-start gap-2 font-medium">
                          <span className="text-blue-600 font-bold">•</span>
                          <span>{cleanMarkdown(inst)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {travelPlan.criticalWarnings && travelPlan.criticalWarnings.length > 0 && (
                <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                    <AlertTriangle size={15} className="text-amber-600" />
                    <span>Time-Zone Safety Guardrails</span>
                  </div>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-700">
                    {travelPlan.criticalWarnings.map((w, i) => (
                      <li key={i} className="flex items-start gap-2 font-medium">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{cleanMarkdown(w)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SECTION: ADD CUSTOM MEDICATION TO ROUTINE */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-8 print-hide">
        <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
          <Plus size={18} className="text-emerald-600" />
          <span>Add Medication to Routine</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mb-5">
          Enter medication details below. Our chronobiology engine will assign the optimal physiological window.
        </p>

        <form onSubmit={handleAddMed} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
              Medicine Name & Salt
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Telmisartan 40mg, Atorvastatin..."
              value={newMedName}
              onChange={(e) => setNewMedName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
              Dosage Strength
            </label>
            <input
              type="text"
              placeholder="e.g. 1 Tablet, 500mg"
              value={newMedDose}
              onChange={(e) => setNewMedDose(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
              Target Time Slot
            </label>
            <select
              value={newMedSlot}
              onChange={(e) => setNewMedSlot(e.target.value)}
              className="w-full px-3 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer"
            >
              {TIME_SLOTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.time})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus size={16} />
            <span>Schedule Pill</span>
          </button>
        </form>
      </div>

      {/* SECTION: MISSED DOSE RECOVERY SIMULATOR */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-8">
        <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg mb-1">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <HelpCircle size={20} />
          </div>
          <span>Interactive Missed-Dose Decision Simulator</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-6">
          Forgot a dose? Select the medication and the hours elapsed to calculate clinical guidance following the universal pharmacological "Rule of Half".
        </p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Controls Column */}
          <div className="md:col-span-5 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Which medicine was missed?
              </label>
              <select
                value={missedMedIndex}
                onChange={(e) => setMissedMedIndex(Number(e.target.value))}
                className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-semibold cursor-pointer"
              >
                {medications.map((m, idx) => (
                  <option key={idx} value={idx}>
                    {m.name} ({m.slot.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Hours since scheduled time:</span>
                <span className="text-emerald-700 font-extrabold text-sm">{hoursDelayed} Hours Late</span>
              </div>
              <input
                type="range"
                min="1"
                max="14"
                step="1"
                value={hoursDelayed}
                onChange={(e) => setHoursDelayed(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                <span>1 hr late (Safe window)</span>
                <span>6 hrs (Midway threshold)</span>
                <span>12+ hrs (Next dose imminent)</span>
              </div>
            </div>
          </div>

          {/* Clinical Advice Card Column */}
          <div className="md:col-span-7">
            <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
              isNearNextDose
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : isDelaySevere
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wide ${
                  isNearNextDose
                    ? "bg-rose-200 text-rose-900"
                    : isDelaySevere
                    ? "bg-amber-200 text-amber-900"
                    : "bg-emerald-200 text-emerald-900"
                }`}>
                  {isNearNextDose ? "Skip Missed Dose" : isDelaySevere ? "Critical Window" : "Take Immediately"}
                </span>
                <span className="font-bold text-sm">
                  Protocol for {activeMissedMed?.name}
                </span>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed font-medium">
                {isNearNextDose ? (
                  <>
                    <strong>DO NOT TAKE THE MISSED PILL.</strong> You are now close to your next scheduled dose. Taking it now could result in dangerous drug accumulation or toxicity. Skip this dose and resume your regular schedule at the next designated time. <em>Never take a double dose to compensate.</em>
                  </>
                ) : isDelaySevere ? (
                  <>
                    You are approaching the halfway mark to your next dose. If your next dose is more than 6 hours away, take the missed dose now with water. If it is less than 6 hours away, skip it and continue your normal schedule.
                  </>
                ) : (
                  <>
                    <strong>SAFE TO TAKE NOW.</strong> You are within the acceptable therapeutic window. Take your scheduled dose of {activeMissedMed?.name} with water as soon as you remember, then continue your normal schedule as planned.
                  </>
                )}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Safety Disclaimer */}
      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-xs sm:text-sm text-emerald-900 flex items-center justify-between">
        <span className="flex items-center gap-2 font-medium">
          <Sparkles size={16} className="text-emerald-600 shrink-0" />
          <span>
            MedClock chronotherapy protocols are based on clinical pharmacokinetic guidelines. Consult your prescribing physician or pharmacist before altering dose intervals for narrow therapeutic index medications (e.g. Warfarin, Lithium, Digoxin).
          </span>
        </span>
      </div>

    </div>
  );
}

