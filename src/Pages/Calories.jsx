import { useState, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import { 
  Flame, 
  Activity, 
  AlertCircle, 
  RefreshCw, 
  CheckCircle2, 
  Info, 
  PieChart, 
  BarChart3, 
  Target, 
  Utensils, 
  Zap,
  Printer,
  Sparkles,
  Sliders,
  Scale,
  Clock,
  Droplets,
  Apple,
  Fish,
  Wheat,
  Check,
  TrendingDown,
  TrendingUp,
  Calendar,
  ShieldAlert
} from "lucide-react";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import VoiceInput from "../Components/VoiceInput";
import { useAuth } from "../Context/AuthContext";

// Diet macro presets with clinical & athletic profiles
const MACRO_PRESETS = {
  balanced: {
    id: "balanced",
    name: "Balanced Zone",
    subtitle: "Recommended for general metabolic vitality & sustained energy",
    pRatio: 30,
    cRatio: 40,
    fRatio: 30,
    icon: "⚖️"
  },
  highProtein: {
    id: "highProtein",
    name: "High Protein / Hypertrophy",
    subtitle: "Ideal for resistance training, muscle preservation & high satiety",
    pRatio: 40,
    cRatio: 35,
    fRatio: 25,
    icon: "🥩"
  },
  lowCarb: {
    id: "lowCarb",
    name: "Low Carb / Ketogenic Lean",
    subtitle: "Blunts insulin spikes and maximizes lipid oxidation",
    pRatio: 35,
    cRatio: 15,
    fRatio: 50,
    icon: "🥑"
  },
  endurance: {
    id: "endurance",
    name: "Endurance Athlete",
    subtitle: "High glycogen availability for runners, cyclists & high-volume cardio",
    pRatio: 20,
    cRatio: 60,
    fRatio: 20,
    icon: "🏃"
  },
  plantBased: {
    id: "plantBased",
    name: "Plant-Focused & High Fiber",
    subtitle: "Complex carbohydrates, legumes & heart-healthy plant lipids",
    pRatio: 25,
    cRatio: 55,
    fRatio: 20,
    icon: "🌱"
  },
  custom: {
    id: "custom",
    name: "Custom Ratios",
    subtitle: "Fine-tune your exact macronutrient percentages manually",
    pRatio: 30,
    cRatio: 40,
    fRatio: 30,
    icon: "⚙️"
  }
};

// Meal timing structures
const MEAL_PATTERNS = {
  "3meals": {
    name: "3 Classical Meals",
    desc: "Breakfast, Lunch, and Dinner without midday snacking",
    slots: [
      { name: "Breakfast", share: 0.30, icon: "🌅", note: "High protein & complex carbs to activate morning metabolic rate" },
      { name: "Lunch", share: 0.40, icon: "☀️", note: "Primary energy window; balanced fuel for afternoon productivity" },
      { name: "Dinner", share: 0.30, icon: "🌙", note: "Lean protein & fibrous vegetables; lighter carbs for restful sleep" }
    ]
  },
  "4meals": {
    name: "4 Fitness / Athlete Meals",
    desc: "Includes pre/post workout nutrition slot for continuous protein synthesis",
    slots: [
      { name: "Breakfast", share: 0.25, icon: "🌅", note: "30g+ protein to break nocturnal muscle catabolism" },
      { name: "Lunch", share: 0.35, icon: "☀️", note: "Substantial fueling plate" },
      { name: "Pre/Post-Workout Snack", share: 0.15, icon: "⚡", note: "Fast-absorbing protein & glycemic carbs for glycogen replenishment" },
      { name: "Dinner", share: 0.25, icon: "🌙", note: "Slow-digesting protein (casein/cottage cheese/lentils) & healthy fats" }
    ]
  },
  "fasting": {
    name: "Intermittent Fasting (16:8 Window)",
    desc: "Two nutrient-dense meals eaten within an 8-hour feeding window",
    slots: [
      { name: "Meal 1 (Fast-Break)", share: 0.50, icon: "🍳", note: "Gentle on insulin; moderate carb, high-protein anchor" },
      { name: "Meal 2 (Feast & Recovery)", share: 0.50, icon: "🍲", note: "Complete caloric replenishment before commencing nocturnal fast" }
    ]
  }
};

// Whole food suggestions per macro
const FOOD_GUIDANCE = {
  protein: {
    title: "High-Quality Protein Sources",
    badge: "Building blocks & satiety",
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
    foods: [
      { name: "Skinless Chicken Breast", yield: "31g protein per 100g", tag: "Lean" },
      { name: "Whole Eggs & Egg Whites", yield: "6g protein per large egg", tag: "High Bioavailability" },
      { name: "Lentils, Dal & Chickpeas", yield: "18g protein per cooked cup", tag: "Plant-Based & Fiber" },
      { name: "Paneer / Cottage Cheese", yield: "18g protein per 100g", tag: "Slow-Release Casein" },
      { name: "Wild Salmon / Tuna", yield: "25g protein per 100g", tag: "Omega-3 Rich" },
      { name: "Tofu & Edamame", yield: "17g protein per 100g", tag: "Isoflavones & Complete" },
      { name: "Greek Yogurt (Plain)", yield: "17g protein per 170g", tag: "Probiotic" }
    ]
  },
  carbs: {
    title: "Complex & Fibrous Carbohydrates",
    badge: "Glycogen & sustained brain energy",
    color: "text-amber-700 bg-amber-50 border-amber-200",
    foods: [
      { name: "Rolled / Steel-Cut Oats", yield: "27g carbs, 4g beta-glucan fiber", tag: "Low GI" },
      { name: "Sweet Potatoes & Yams", yield: "24g carbs per medium potato", tag: "Potassium & Carotenoids" },
      { name: "Brown Basmati / Red Rice", yield: "45g complex carbs per cooked cup", tag: "Mineral-Dense" },
      { name: "Quinoa & Millets (Bajra/Jowar)", yield: "39g carbs per cup", tag: "Gluten-Free Grain" },
      { name: "Berries (Blueberries/Strawberries)", yield: "14g carbs, high anthocyanins", tag: "Antioxidant" },
      { name: "Cruciferous & Leafy Greens", yield: "Low net carbs, exceptional micronutrients", tag: "Prebiotic" }
    ]
  },
  fats: {
    title: "Essential & Healthy Fats",
    badge: "Hormone synthesis & cell membranes",
    color: "text-indigo-700 bg-indigo-50 border-indigo-200",
    foods: [
      { name: "Extra Virgin Olive Oil", yield: "14g oleic monounsaturated fat/tbsp", tag: "Polyphenols" },
      { name: "Raw Walnuts & Almonds", yield: "14g healthy fats per 28g handful", tag: "Brain Fuel" },
      { name: "Hass Avocado", yield: "21g heart-healthy fats per fruit", tag: "Fiber & Potassium" },
      { name: "Chia & Ground Flaxseeds", yield: "9g fats, rich in plant ALA Omega-3", tag: "Heart Protective" },
      { name: "Desi Ghee (Moderate)", yield: "14g fat/tbsp, butyric acid for gut", tag: "Traditional Fat" },
      { name: "Dark Chocolate (>70% Cacao)", yield: "12g fat per serving, flavonoids", tag: "Vasodilator" }
    ]
  }
};

export default function Calories() {
  const { saveHealthMetric } = useAuth();
  const savedLog = useLocation().state?.savedLog;
  const savedInputs = savedLog?.inputs;

  // Input states - pre-filled if opened from Medical Vault history
  const [unitSystem, setUnitSystem] = useState("metric"); // "metric" | "imperial"
  const [age, setAge] = useState(() => (savedInputs?.age ? String(savedInputs.age) : ""));
  const [gender, setGender] = useState(() => savedInputs?.gender || "male");
  const [heightCm, setHeightCm] = useState(() => (savedInputs?.heightCm ? String(savedInputs.heightCm) : ""));
  const [weightKg, setWeightKg] = useState(() => (savedInputs?.weightKg ? String(savedInputs.weightKg) : ""));
  
  // Imperial helpers
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [weightLbs, setWeightLbs] = useState("");

  const [activity, setActivity] = useState(() => (savedInputs?.activity ? String(savedInputs.activity) : "1.375"));
  const [isCalculated, setIsCalculated] = useState(() => Boolean(savedInputs?.age && savedInputs?.heightCm && savedInputs?.weightKg));
  const [error, setError] = useState(null);
  const resultsRef = useRef(null);

  // Visualizer interactive states
  const [goal, setGoal] = useState(() => savedInputs?.goal || "maintenance"); // "mildLoss" | "fatLoss" | "extremeLoss" | "maintenance" | "leanBulk" | "hypertrophy"
  const [activePreset, setActivePreset] = useState(() => savedInputs?.activePreset || "balanced");
  
  // Custom macro ratios (normalized to 100)
  const [customP, setCustomP] = useState(30);
  const [customC, setCustomC] = useState(40);
  const [customF, setCustomF] = useState(30);

  // Real-time custom calorie slider override (null means driven by goal)
  const [customTargetCal, setCustomTargetCal] = useState(null);

  // Interactive hover states for SVG donut chart
  const [hoveredMacro, setHoveredMacro] = useState(null); // "protein" | "carbs" | "fats" | null
  const [activeMealPattern, setActiveMealPattern] = useState("3meals");
  const [activeFoodTab, setActiveFoodTab] = useState("protein");

  // Voice dictation state
  const [voiceQuery, setVoiceQuery] = useState("");

  // Convert inputs to metric values
  const currentHeightCm = useMemo(() => {
    if (unitSystem === "metric") {
      return parseFloat(heightCm) || 0;
    }
    const ft = parseFloat(heightFt) || 0;
    const inch = parseFloat(heightIn) || 0;
    return Math.round((ft * 12 + inch) * 2.54);
  }, [unitSystem, heightCm, heightFt, heightIn]);

  const currentWeightKg = useMemo(() => {
    if (unitSystem === "metric") {
      return parseFloat(weightKg) || 0;
    }
    const lbs = parseFloat(weightLbs) || 0;
    return Math.round(lbs * 0.453592 * 10) / 10;
  }, [unitSystem, weightKg, weightLbs]);

  // Metabolic computation (Mifflin-St Jeor)
  const calculation = useMemo(() => {
    const a = parseInt(age, 10);
    const h = currentHeightCm;
    const w = currentWeightKg;

    if (!a || !h || !w || a < 1 || a > 120 || h < 50 || h > 280 || w < 2 || w > 450) {
      return null;
    }

    let bmr;
    if (gender === "male") {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    const maintenance = Math.round(bmr * parseFloat(activity));
    const extremeLoss = Math.max(Math.round(maintenance - 750), 1200);
    const fatLoss = Math.max(Math.round(maintenance - 500), 1200);
    const mildLoss = Math.max(Math.round(maintenance - 250), 1200);
    const leanBulk = Math.round(maintenance + 300);
    const hypertrophy = Math.round(maintenance + 500);

    return {
      bmr: Math.round(bmr),
      maintenance,
      extremeLoss,
      fatLoss,
      mildLoss,
      leanBulk,
      hypertrophy,
      weightKg: w,
      heightCm: h,
      age: a
    };
  }, [age, currentHeightCm, currentWeightKg, gender, activity]);

  // Handle Voice Input parsing (e.g. "Male, 28 years old, 175 cm, 72 kg")
  const handleVoiceInput = (transcript) => {
    setVoiceQuery(transcript);
    const lower = transcript.toLowerCase();

    // Gender
    if (lower.includes("female") || lower.includes("woman")) {
      setGender("female");
    } else if (lower.includes("male") || lower.includes("man")) {
      setGender("male");
    }

    // Age
    const ageMatch = lower.match(/(\d+)\s*(?:years?|yrs?|age)/);
    if (ageMatch) setAge(ageMatch[1]);

    // Height
    const cmMatch = lower.match(/(\d{2,3})\s*(?:cm|centimeters?)/);
    if (cmMatch) {
      setUnitSystem("metric");
      setHeightCm(cmMatch[1]);
    }

    // Weight
    const kgMatch = lower.match(/(\d{2,3})\s*(?:kg|kilos?|kilograms?)/);
    if (kgMatch) {
      setUnitSystem("metric");
      setWeightKg(kgMatch[1]);
    }
  };

  // Determine current active target calories
  const targetCalories = useMemo(() => {
    if (!calculation) return 2000;
    if (customTargetCal !== null) return customTargetCal;

    switch (goal) {
      case "extremeLoss": return calculation.extremeLoss;
      case "fatLoss": return calculation.fatLoss;
      case "mildLoss": return calculation.mildLoss;
      case "leanBulk": return calculation.leanBulk;
      case "hypertrophy": return calculation.hypertrophy;
      case "maintenance":
      default:
        return calculation.maintenance;
    }
  }, [calculation, goal, customTargetCal]);

  // Current macro percentages
  const activeRatios = useMemo(() => {
    if (activePreset === "custom") {
      const sum = customP + customC + customF || 100;
      return {
        p: Math.round((customP / sum) * 100),
        c: Math.round((customC / sum) * 100),
        f: 100 - Math.round((customP / sum) * 100) - Math.round((customC / sum) * 100)
      };
    }
    const preset = MACRO_PRESETS[activePreset] || MACRO_PRESETS.balanced;
    return {
      p: preset.pRatio,
      c: preset.cRatio,
      f: preset.fRatio
    };
  }, [activePreset, customP, customC, customF]);

  // Macro Grams and Caloric Contribution
  const macroBreakdown = useMemo(() => {
    const pCal = Math.round(targetCalories * (activeRatios.p / 100));
    const cCal = Math.round(targetCalories * (activeRatios.c / 100));
    const fCal = Math.round(targetCalories * (activeRatios.f / 100));

    const pGrams = Math.round(pCal / 4);
    const cGrams = Math.round(cCal / 4);
    const fGrams = Math.round(fCal / 9);

    // Protein per kg body mass
    const proteinPerKg = calculation ? (pGrams / calculation.weightKg).toFixed(1) : "1.8";

    // Daily recommended minimum fiber: 14g per 1000 kcal
    const fiberTarget = Math.round((targetCalories / 1000) * 14);

    // Minimum water requirement (ml) = 35ml per kg + activity compensation
    const waterLiters = calculation ? ((calculation.weightKg * 35 + parseFloat(activity) * 350) / 1000).toFixed(1) : "2.8";

    return {
      targetCalories,
      pRatio: activeRatios.p,
      cRatio: activeRatios.c,
      fRatio: activeRatios.f,
      pCal,
      cCal,
      fCal,
      pGrams,
      cGrams,
      fGrams,
      proteinPerKg,
      fiberTarget,
      waterLiters
    };
  }, [targetCalories, activeRatios, calculation, activity]);

  // Weight trajectory simulation over 4, 8, 12 weeks
  const trajectory = useMemo(() => {
    if (!calculation) return null;
    const deficitDaily = calculation.maintenance - targetCalories;
    // 7700 kcal ~= 1 kg of body fat tissue
    const weeklyDeltaKg = (deficitDaily * 7) / 7700;

    return {
      deficitDaily,
      isDeficit: deficitDaily > 0,
      isSurplus: deficitDaily < 0,
      isNeutral: Math.abs(deficitDaily) < 15,
      weeklyDeltaKg: Math.abs(weeklyDeltaKg).toFixed(2),
      week4: Math.abs(weeklyDeltaKg * 4).toFixed(1),
      week8: Math.abs(weeklyDeltaKg * 8).toFixed(1),
      week12: Math.abs(weeklyDeltaKg * 12).toFixed(1)
    };
  }, [calculation, targetCalories]);

  // Donut SVG arc calculations
  const donutMetrics = useMemo(() => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius; // ~364.42

    const pLen = (macroBreakdown.pRatio / 100) * circumference;
    const cLen = (macroBreakdown.cRatio / 100) * circumference;
    const fLen = (macroBreakdown.fRatio / 100) * circumference;

    const pOff = 0;
    const cOff = pLen;
    const fOff = pLen + cLen;

    return {
      radius,
      circumference,
      pLen,
      cLen,
      fLen,
      pOff,
      cOff,
      fOff
    };
  }, [macroBreakdown]);

  const handlePrint = () => {
    window.print();
  };

  const handleCalculate = (e) => {
    if (e) e.preventDefault();
    const a = parseInt(age, 10);
    const h = currentHeightCm;
    const w = currentWeightKg;

    if (!a || isNaN(a) || a < 1 || a > 120) {
      setError("Please enter a valid age (1-120 years).");
      return;
    }

    if (!h || isNaN(h) || h < 50 || h > 280) {
      setError(unitSystem === "metric" 
        ? "Please enter a valid height (50-280 cm)." 
        : "Please enter a valid height in feet and inches.");
      return;
    }

    if (!w || isNaN(w) || w < 2 || w > 450) {
      setError(unitSystem === "metric" 
        ? "Please enter a valid weight (2-450 kg)." 
        : "Please enter a valid weight in pounds.");
      return;
    }

    setError(null);
    setIsCalculated(true);

    if (calculation) {
      saveHealthMetric({
        toolType: "Calories & Macros",
        summaryValue: `${calculation.maintenance.toLocaleString()} kcal/day`,
        status: `BMR: ${calculation.bmr} kcal`,
        inputs: {
          age: a,
          gender,
          heightCm: Math.round(h),
          weightKg: Math.round(w * 10) / 10,
          activity,
          goal,
          activePreset,
        },
        metrics: { bmr: calculation.bmr, maintenance: calculation.maintenance },
      });
    }

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const resetForm = () => {
    setAge("");
    setHeightCm("");
    setWeightKg("");
    setHeightFt("");
    setHeightIn("");
    setWeightLbs("");
    setGender("male");
    setActivity("1.375");
    setGoal("maintenance");
    setActivePreset("balanced");
    setCustomTargetCal(null);
    setIsCalculated(false);
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Personalized Nutrition, Calorie & Macronutrient Blueprint" 
        subtitle="Confidential Metabolic & Dietary Plan" 
      />

      {/* Main Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 print-hide">
        <div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Interactive Macro & Calorie Visualizer
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-2xl">
            Simulate your metabolic energy balance (BMR & TDEE), dynamically balance protein, carbohydrate, and fat distributions, and chart your weekly body composition trajectory.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Export or Print this nutrition blueprint"
          >
            <Printer size={15} />
            <span>Export Plan (PDF)</span>
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            title="Reset to default baseline"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* SECTION 1: BIOMETRIC METABOLIC INPUTS (Print-Hide) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7 mb-8 print-hide">
        
        <form onSubmit={handleCalculate}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <Scale size={19} className="text-orange-600" />
                <span>Biometric & Metabolic Baseline</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your physiological measurements to compute your Mifflin-St Jeor metabolic baseline.
              </p>
            </div>

            {/* Unit System Switcher */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl text-xs font-bold self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setUnitSystem("metric")}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  unitSystem === "metric" ? "bg-white text-orange-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Metric (kg / cm)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem("imperial")}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  unitSystem === "imperial" ? "bg-white text-orange-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Imperial (lbs / ft)
              </button>
            </div>
          </div>

          {/* Form Inputs Grid */}
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Biological Sex */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Biological Sex
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`py-3 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                    gender === "male"
                      ? "bg-orange-600 text-white border-orange-600 shadow-2xs"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`py-3 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                    gender === "female"
                      ? "bg-orange-600 text-white border-orange-600 shadow-2xs"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Age Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Age
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => {
                    setAge(e.target.value);
                    if (isCalculated) setIsCalculated(false);
                  }}
                  placeholder="e.g. 28"
                  className="w-full px-4 pr-12 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  yrs
                </span>
              </div>
            </div>

            {/* Height Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Height
              </label>
              {unitSystem === "metric" ? (
                <div className="relative">
                  <input
                    type="number"
                    min="50"
                    max="280"
                    value={heightCm}
                    onChange={(e) => {
                      setHeightCm(e.target.value);
                      if (isCalculated) setIsCalculated(false);
                    }}
                    placeholder="e.g. 175"
                    className="w-full px-4 pr-12 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    cm
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      min="2"
                      max="8"
                      value={heightFt}
                      onChange={(e) => {
                        setHeightFt(e.target.value);
                        if (isCalculated) setIsCalculated(false);
                      }}
                      placeholder="5"
                      className="w-full px-3 pr-8 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:bg-white focus:outline-none text-sm"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      ft
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="11"
                      value={heightIn}
                      onChange={(e) => {
                        setHeightIn(e.target.value);
                        if (isCalculated) setIsCalculated(false);
                      }}
                      placeholder="9"
                      className="w-full px-3 pr-8 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:bg-white focus:outline-none text-sm"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      in
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Weight Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Current Weight
              </label>
              {unitSystem === "metric" ? (
                <div className="relative">
                  <input
                    type="number"
                    min="2"
                    max="450"
                    step="0.5"
                    value={weightKg}
                    onChange={(e) => {
                      setWeightKg(e.target.value);
                      if (isCalculated) setIsCalculated(false);
                    }}
                    placeholder="e.g. 72"
                    className="w-full px-4 pr-12 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    kg
                  </span>
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="number"
                    min="10"
                    max="900"
                    value={weightLbs}
                    onChange={(e) => {
                      setWeightLbs(e.target.value);
                      if (isCalculated) setIsCalculated(false);
                    }}
                    placeholder="e.g. 158"
                    className="w-full px-4 pr-12 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:bg-white focus:outline-none text-sm"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    lbs
                  </span>
                </div>
              )}
            </div>

          </div>

          {/* Activity Level Selector */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Physical Activity Multiplier</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {[
                { val: "1.2", label: "Sedentary", desc: "Desk job, minimal movement" },
                { val: "1.375", label: "Light Activity", desc: "1-3 workout sessions/wk" },
                { val: "1.55", label: "Moderate Activity", desc: "3-5 sessions/wk, active" },
                { val: "1.725", label: "Heavy Training", desc: "6-7 hard training days" },
                { val: "1.9", label: "Athlete / Elite", desc: "2x daily rigorous training" }
              ].map((act) => (
                <button
                  key={act.val}
                  type="button"
                  onClick={() => {
                    setActivity(act.val);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    activity === act.val
                      ? "bg-orange-50 border-orange-500 ring-2 ring-orange-500/20"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="font-bold text-xs text-slate-900">{act.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">{act.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Validation Error Banner */}
          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Row: Calculate & Reset */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="submit"
              className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 active:scale-98 text-white font-bold text-sm sm:text-base shadow-sm shadow-orange-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Flame size={19} />
              <span>Calculate Calorie Needs & Launch Visualizer</span>
            </button>

            {isCalculated && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full sm:w-auto px-5 py-4 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                title="Clear and reset form"
              >
                <RefreshCw size={16} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </form>

      </div>

      {/* SECTION 2: METABOLIC BASELINE OVERVIEW & VISUALIZER */}
      {isCalculated && calculation ? (
        <div ref={resultsRef} className="space-y-8 animate-in fade-in duration-300">
          
          {/* Key Energy Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* TDEE Card */}
            <div className="bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 text-white rounded-3xl p-6 sm:p-7 shadow-md relative overflow-hidden">
              <div className="relative z-10">
                <span className="text-[11px] font-extrabold uppercase tracking-wider bg-white/20 backdrop-blur-md px-3 py-1 rounded-full inline-block">
                  Daily Maintenance Energy (TDEE)
                </span>
                <div className="text-4xl sm:text-5xl font-black tracking-tight mt-3">
                  {calculation.maintenance} <span className="text-xl font-normal text-emerald-100">kcal/day</span>
                </div>
                <p className="text-xs sm:text-sm text-emerald-50/90 mt-2 max-w-md">
                  The caloric equilibrium required to maintain your current biological body weight ({calculation.weightKg} kg) given your physical activity multiplier.
                </p>
              </div>
              <Flame size={120} className="absolute -bottom-8 -right-8 text-white/10 pointer-events-none" />
            </div>

            {/* BMR Card */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs relative">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 inline-block">
                Basal Metabolic Rate (BMR)
              </span>
              <div className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mt-3">
                {calculation.bmr} <span className="text-xl font-normal text-slate-400">kcal/day</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-md">
                Calories burned completely at physical rest to power vital autonomic organs (heart, brain, lungs, and liver cellular maintenance).
              </p>
            </div>

          </div>

          {/* SECTION 3: CALORIC TARGET WINDOWS & INTERACTIVE SLIDER */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Target size={19} className="text-orange-600" />
                  <span>Caloric Windows by Health Goal</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select a physiological goal preset or use the interactive slider below to dial an exact caloric target.
                </p>
              </div>

              {customTargetCal !== null && (
                <button
                  type="button"
                  onClick={() => setCustomTargetCal(null)}
                  className="text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
                >
                  Reset to Goal Presets
                </button>
              )}
            </div>

            {/* Goal Preset Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { id: "extremeLoss", label: "Aggressive Cut", kcal: calculation.extremeLoss, diff: "-750", bg: "hover:border-rose-300", activeBg: "bg-rose-50 border-rose-500 ring-2 ring-rose-500/20 text-rose-900" },
                { id: "fatLoss", label: "Standard Fat Loss", kcal: calculation.fatLoss, diff: "-500", bg: "hover:border-emerald-300", activeBg: "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-900" },
                { id: "mildLoss", label: "Mild Deficit", kcal: calculation.mildLoss, diff: "-250", bg: "hover:border-amber-300", activeBg: "bg-amber-50 border-amber-500 ring-2 ring-amber-500/20 text-amber-900" },
                { id: "maintenance", label: "Maintenance", kcal: calculation.maintenance, diff: "0", bg: "hover:border-teal-300", activeBg: "bg-teal-50 border-teal-500 ring-2 ring-teal-500/20 text-teal-900" },
                { id: "leanBulk", label: "Lean Surplus", kcal: calculation.leanBulk, diff: "+300", bg: "hover:border-blue-300", activeBg: "bg-blue-50 border-blue-500 ring-2 ring-blue-500/20 text-blue-900" },
                { id: "hypertrophy", label: "Hypertrophy Surplus", kcal: calculation.hypertrophy, diff: "+500", bg: "hover:border-indigo-300", activeBg: "bg-indigo-50 border-indigo-500 ring-2 ring-indigo-500/20 text-indigo-900" }
              ].map((g) => {
                const isSelected = customTargetCal === null && goal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGoal(g.id);
                      setCustomTargetCal(null);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected ? g.activeBg : `bg-slate-50 border-slate-200 ${g.bg}`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider truncate">
                        {g.label}
                      </span>
                      {isSelected && <Check size={13} className="shrink-0" />}
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 my-1">
                      {g.kcal}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {g.diff} kcal/day
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Calorie Target Slider */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders size={14} className="text-orange-600" />
                  <span>Real-Time Calorie Dial Slider</span>
                </span>
                <span className="text-xs font-extrabold text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1 rounded-xl">
                  {targetCalories} kcal / day ({targetCalories >= calculation.maintenance ? `+${targetCalories - calculation.maintenance}` : `${targetCalories - calculation.maintenance}`} kcal from TDEE)
                </span>
              </div>

              <input
                type="range"
                min={Math.max(calculation.bmr - 200, 1200)}
                max={calculation.maintenance + 800}
                step="25"
                value={targetCalories}
                onChange={(e) => setCustomTargetCal(parseInt(e.target.value, 10))}
                className="w-full h-2.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
              />

              <div className="flex justify-between text-[11px] font-bold text-slate-400 mt-1">
                <span>Floor: {Math.max(calculation.bmr - 200, 1200)} kcal</span>
                <span>BMR: {calculation.bmr} kcal</span>
                <span>TDEE: {calculation.maintenance} kcal</span>
                <span>Ceiling: {calculation.maintenance + 800} kcal</span>
              </div>
            </div>

          </div>

          {/* SECTION 4: INTERACTIVE MULTI-SEGMENT DONUT CHART & MACRO BREAKDOWN */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
            
            {/* Macro Controls Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <PieChart size={20} className="text-emerald-600" />
                  <span>Target Macronutrient Distribution Chart</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Calibrated for <strong>{targetCalories} kcal/day</strong>. Hover over segments or switch diet models below.
                </p>
              </div>

              {/* Diet Strategy Presets */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold">
                {Object.values(MACRO_PRESETS).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActivePreset(preset.id)}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                      activePreset === preset.id
                        ? "bg-white text-emerald-800 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span>{preset.icon}</span>
                    <span>{preset.name.split("/")[0].trim()}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Ratio Sliders (Shown only when 'Custom Ratios' is active) */}
            {activePreset === "custom" && (
              <div className="my-5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Adjust Custom Macro Ratios (Auto-Normalized to 100%)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-emerald-700 flex justify-between mb-1">
                      <span>Protein</span>
                      <span>{macroBreakdown.pRatio}%</span>
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="60"
                      value={customP}
                      onChange={(e) => setCustomP(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-amber-700 flex justify-between mb-1">
                      <span>Carbohydrates</span>
                      <span>{macroBreakdown.cRatio}%</span>
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="75"
                      value={customC}
                      onChange={(e) => setCustomC(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-indigo-700 flex justify-between mb-1">
                      <span>Healthy Fats</span>
                      <span>{macroBreakdown.fRatio}%</span>
                    </label>
                    <input
                      type="range"
                      min="15"
                      max="70"
                      value={customF}
                      onChange={(e) => setCustomF(parseInt(e.target.value, 10))}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Visualizer Grid: SVG Donut + Macro Metric Cards */}
            <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Interactive Vector SVG Donut */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <div className="relative w-56 h-56 sm:w-64 sm:h-64">
                  
                  <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90 select-none">
                    {/* Background Ring */}
                    <circle
                      cx="75"
                      cy="75"
                      r={donutMetrics.radius}
                      fill="none"
                      stroke="#f1f5f9"
                      strokeWidth="16"
                    />

                    {/* Protein Segment */}
                    <circle
                      cx="75"
                      cy="75"
                      r={donutMetrics.radius}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth={hoveredMacro === "protein" ? "20" : "16"}
                      strokeDasharray={`${donutMetrics.pLen} ${donutMetrics.circumference - donutMetrics.pLen}`}
                      strokeDashoffset={-donutMetrics.pOff}
                      className="transition-all duration-300 ease-out cursor-pointer"
                      onMouseEnter={() => setHoveredMacro("protein")}
                      onMouseLeave={() => setHoveredMacro(null)}
                    />

                    {/* Carbs Segment */}
                    <circle
                      cx="75"
                      cy="75"
                      r={donutMetrics.radius}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth={hoveredMacro === "carbs" ? "20" : "16"}
                      strokeDasharray={`${donutMetrics.cLen} ${donutMetrics.circumference - donutMetrics.cLen}`}
                      strokeDashoffset={-donutMetrics.cOff}
                      className="transition-all duration-300 ease-out cursor-pointer"
                      onMouseEnter={() => setHoveredMacro("carbs")}
                      onMouseLeave={() => setHoveredMacro(null)}
                    />

                    {/* Fats Segment */}
                    <circle
                      cx="75"
                      cy="75"
                      r={donutMetrics.radius}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth={hoveredMacro === "fats" ? "20" : "16"}
                      strokeDasharray={`${donutMetrics.fLen} ${donutMetrics.circumference - donutMetrics.fLen}`}
                      strokeDashoffset={-donutMetrics.fOff}
                      className="transition-all duration-300 ease-out cursor-pointer"
                      onMouseEnter={() => setHoveredMacro("fats")}
                      onMouseLeave={() => setHoveredMacro(null)}
                    />
                  </svg>

                  {/* Center Dynamic Readout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-3 pointer-events-none">
                    {hoveredMacro === "protein" ? (
                      <div className="animate-in fade-in duration-150">
                        <span className="text-2xl sm:text-3xl font-black text-emerald-700">
                          {macroBreakdown.pGrams}g
                        </span>
                        <span className="block text-xs font-bold text-slate-800">Protein</span>
                        <span className="block text-[10px] font-semibold text-slate-400">
                          {macroBreakdown.pCal} kcal • {macroBreakdown.pRatio}%
                        </span>
                      </div>
                    ) : hoveredMacro === "carbs" ? (
                      <div className="animate-in fade-in duration-150">
                        <span className="text-2xl sm:text-3xl font-black text-amber-700">
                          {macroBreakdown.cGrams}g
                        </span>
                        <span className="block text-xs font-bold text-slate-800">Carbohydrates</span>
                        <span className="block text-[10px] font-semibold text-slate-400">
                          {macroBreakdown.cCal} kcal • {macroBreakdown.cRatio}%
                        </span>
                      </div>
                    ) : hoveredMacro === "fats" ? (
                      <div className="animate-in fade-in duration-150">
                        <span className="text-2xl sm:text-3xl font-black text-indigo-700">
                          {macroBreakdown.fGrams}g
                        </span>
                        <span className="block text-xs font-bold text-slate-800">Healthy Fats</span>
                        <span className="block text-[10px] font-semibold text-slate-400">
                          {macroBreakdown.fCal} kcal • {macroBreakdown.fRatio}%
                        </span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                          {macroBreakdown.targetCalories}
                        </span>
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          kcal / day
                        </span>
                        <span className="block text-[10px] font-medium text-emerald-600 mt-0.5">
                          Hover to inspect
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Donut Legend */}
                <div className="flex items-center gap-3 mt-4 text-xs font-bold">
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredMacro("protein")}
                    onMouseLeave={() => setHoveredMacro(null)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Protein ({macroBreakdown.pRatio}%)</span>
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredMacro("carbs")}
                    onMouseLeave={() => setHoveredMacro(null)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>Carbs ({macroBreakdown.cRatio}%)</span>
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredMacro("fats")}
                    onMouseLeave={() => setHoveredMacro(null)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    <span>Fats ({macroBreakdown.fRatio}%)</span>
                  </button>
                </div>
              </div>

              {/* Macro Metric Cards */}
              <div className="lg:col-span-7 space-y-3.5">
                
                {/* Protein Card */}
                <div 
                  onMouseEnter={() => setHoveredMacro("protein")}
                  onMouseLeave={() => setHoveredMacro(null)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    hoveredMacro === "protein"
                      ? "bg-emerald-100/70 border-emerald-400 ring-2 ring-emerald-400/30 shadow-xs"
                      : "bg-emerald-50/60 border-emerald-200/90 hover:bg-emerald-100/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg">
                        🥩
                      </div>
                      <div>
                        <h4 className="font-bold text-sm sm:text-base text-slate-900">Protein</h4>
                        <p className="text-xs text-slate-500">
                          {macroBreakdown.pCal} kcal • Muscle synthesis, tissue repair & metabolic thermogenesis
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-800">{macroBreakdown.pGrams}g</span>
                      <span className="block text-[11px] font-bold text-emerald-700">
                        {macroBreakdown.proteinPerKg}g per kg body mass
                      </span>
                    </div>
                  </div>
                </div>

                {/* Carbohydrates Card */}
                <div 
                  onMouseEnter={() => setHoveredMacro("carbs")}
                  onMouseLeave={() => setHoveredMacro(null)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    hoveredMacro === "carbs"
                      ? "bg-amber-100/70 border-amber-400 ring-2 ring-amber-400/30 shadow-xs"
                      : "bg-amber-50/60 border-amber-200/90 hover:bg-amber-100/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-lg">
                        🌾
                      </div>
                      <div>
                        <h4 className="font-bold text-sm sm:text-base text-slate-900">Complex Carbohydrates</h4>
                        <p className="text-xs text-slate-500">
                          {macroBreakdown.cCal} kcal • Glycogen storage, central nervous system fuel & physical stamina
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-2xl sm:text-3xl font-black text-amber-800">{macroBreakdown.cGrams}g</span>
                      <span className="block text-[11px] font-bold text-amber-700">
                        {macroBreakdown.cRatio}% of daily intake
                      </span>
                    </div>
                  </div>
                </div>

                {/* Healthy Fats Card */}
                <div 
                  onMouseEnter={() => setHoveredMacro("fats")}
                  onMouseLeave={() => setHoveredMacro(null)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    hoveredMacro === "fats"
                      ? "bg-indigo-100/70 border-indigo-400 ring-2 ring-indigo-400/30 shadow-xs"
                      : "bg-indigo-50/60 border-indigo-200/90 hover:bg-indigo-100/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold text-lg">
                        🥑
                      </div>
                      <div>
                        <h4 className="font-bold text-sm sm:text-base text-slate-900">Essential Healthy Fats</h4>
                        <p className="text-xs text-slate-500">
                          {macroBreakdown.fCal} kcal • Steroid hormone synthesis (testosterone/estrogen) & vitamin absorption
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-2xl sm:text-3xl font-black text-indigo-800">{macroBreakdown.fGrams}g</span>
                      <span className="block text-[11px] font-bold text-indigo-700">
                        {macroBreakdown.fRatio}% of daily intake
                      </span>
                    </div>
                  </div>
                </div>

                {/* Additional Clinical Indicators (Fiber & Hydration) */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                    <Apple size={18} className="text-emerald-600 shrink-0" />
                    <div>
                      <span className="block text-[11px] font-bold text-slate-500 uppercase">Target Daily Fiber</span>
                      <span className="text-sm font-extrabold text-slate-900">{macroBreakdown.fiberTarget}g / day</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                    <Droplets size={18} className="text-cyan-600 shrink-0" />
                    <div>
                      <span className="block text-[11px] font-bold text-slate-500 uppercase">Hydration Baseline</span>
                      <span className="text-sm font-extrabold text-slate-900">{macroBreakdown.waterLiters} Liters / day</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* SECTION 5: MEAL-BY-MEAL ALLOCATION VISUALIZER */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Utensils size={19} className="text-orange-600" />
                  <span>Meal-by-Meal Caloric & Macro Allocation</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Distribute your total daily fuel across optimal clinical meal patterns.
                </p>
              </div>

              {/* Meal Structure Switcher */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold">
                {Object.entries(MEAL_PATTERNS).map(([key, pattern]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveMealPattern(key)}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      activeMealPattern === key
                        ? "bg-white text-orange-700 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {pattern.name.split("(")[0].trim()}
                  </button>
                ))}
              </div>
            </div>

            {/* Meal Slots Grid */}
            <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {MEAL_PATTERNS[activeMealPattern].slots.map((slot, idx) => {
                const slotCal = Math.round(targetCalories * slot.share);
                const slotP = Math.round(macroBreakdown.pGrams * slot.share);
                const slotC = Math.round(macroBreakdown.cGrams * slot.share);
                const slotF = Math.round(macroBreakdown.fGrams * slot.share);

                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-orange-50/20 border border-slate-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{slot.icon}</span>
                          <h4 className="font-extrabold text-sm text-slate-900">{slot.name}</h4>
                        </div>
                        <span className="text-xs font-black text-orange-700 bg-orange-100/80 px-2.5 py-0.5 rounded-lg">
                          {slotCal} kcal
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-snug mb-4">
                        {slot.note}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/80 text-center">
                      <div className="p-2 rounded-xl bg-white border border-emerald-200">
                        <span className="block text-[10px] font-bold text-emerald-700 uppercase">Protein</span>
                        <span className="text-sm font-black text-emerald-900">{slotP}g</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-amber-200">
                        <span className="block text-[10px] font-bold text-amber-700 uppercase">Carbs</span>
                        <span className="text-sm font-black text-amber-900">{slotC}g</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-indigo-200">
                        <span className="block text-[10px] font-bold text-indigo-700 uppercase">Fats</span>
                        <span className="text-sm font-black text-indigo-900">{slotF}g</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* SECTION 6: WEIGHT TRAJECTORY TIMELINE SIMULATOR */}
          {trajectory && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
              
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    {trajectory.isDeficit ? (
                      <TrendingDown size={20} className="text-emerald-600" />
                    ) : trajectory.isSurplus ? (
                      <TrendingUp size={20} className="text-blue-600" />
                    ) : (
                      <Activity size={20} className="text-teal-600" />
                    )}
                    <span>Projected Weight Trajectory Timeline</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Scientific projection of adipose fat loss or lean mass accrual based on 7,700 kcal / kg metabolic delta.
                  </p>
                </div>

                <span className={`text-xs font-extrabold px-3 py-1 rounded-xl border ${
                  trajectory.isDeficit 
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                    : trajectory.isSurplus 
                    ? "bg-blue-50 text-blue-800 border-blue-200"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}>
                  {trajectory.isDeficit ? `Deficit: -${trajectory.deficitDaily} kcal/day` : trajectory.isSurplus ? `Surplus: +${Math.abs(trajectory.deficitDaily)} kcal/day` : "Equilibrium"}
                </span>
              </div>

              {/* Trajectory Milestone Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mt-5">
                
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Week 4 Milestone
                  </div>
                  <div className={`text-2xl sm:text-3xl font-black my-1.5 ${
                    trajectory.isDeficit ? "text-emerald-700" : trajectory.isSurplus ? "text-blue-700" : "text-slate-700"
                  }`}>
                    {trajectory.isDeficit ? `-${trajectory.week4}` : trajectory.isSurplus ? `+${trajectory.week4}` : "0.0"} kg
                  </div>
                  <p className="text-xs text-slate-500">
                    {trajectory.isDeficit ? "Initial glycogen & systemic adipose reduction" : "Initial cellular glycogen saturation"}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Week 8 Milestone
                  </div>
                  <div className={`text-2xl sm:text-3xl font-black my-1.5 ${
                    trajectory.isDeficit ? "text-emerald-700" : trajectory.isSurplus ? "text-blue-700" : "text-slate-700"
                  }`}>
                    {trajectory.isDeficit ? `-${trajectory.week8}` : trajectory.isSurplus ? `+${trajectory.week8}` : "0.0"} kg
                  </div>
                  <p className="text-xs text-slate-500">
                    Noticeable reduction in subcutaneous adipose skinfold thickness
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Week 12 Quarter Milestone
                  </div>
                  <div className={`text-2xl sm:text-3xl font-black my-1.5 ${
                    trajectory.isDeficit ? "text-emerald-700" : trajectory.isSurplus ? "text-blue-700" : "text-slate-700"
                  }`}>
                    {trajectory.isDeficit ? `-${trajectory.week12}` : trajectory.isSurplus ? `+${trajectory.week12}` : "0.0"} kg
                  </div>
                  <p className="text-xs text-slate-500">
                    Statistically significant visceral adipose and metabolic transformation
                  </p>
                </div>

              </div>

              {/* Deficit Guardrail Alert */}
              {trajectory.deficitDaily > 750 && (
                <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                  <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Clinical Notice:</strong> A daily caloric deficit greater than 750 kcal/day is aggressive and may accelerate lean muscle catabolism and metabolic adaptation. Ensure protein intake is maintained at &gt;2.0g/kg and avoid sustaining this deficit for more than 8-12 weeks.
                  </div>
                </div>
              )}

            </div>
          )}

          {/* SECTION 7: WHOLE FOOD GUIDANCE TABS */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Apple size={19} className="text-emerald-600" />
                  <span>Clinical Food Sources & Macro Optimization</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose whole, minimally-processed nutrient-dense options to satisfy your calculated macronutrient targets.
                </p>
              </div>

              {/* Food Category Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold">
                {[
                  { id: "protein", label: "Protein Sources", icon: "🥩" },
                  { id: "carbs", label: "Carb Sources", icon: "🌾" },
                  { id: "fats", label: "Healthy Fats", icon: "🥑" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFoodTab(tab.id)}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                      activeFoodTab === tab.id
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Food Grid */}
            <div className="pt-6">
              <div className="mb-3">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${FOOD_GUIDANCE[activeFoodTab].color}`}>
                  {FOOD_GUIDANCE[activeFoodTab].badge}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {FOOD_GUIDANCE[activeFoodTab].foods.map((food, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-sm text-slate-900">{food.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                          {food.tag}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        {food.yield}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Educational Disclaimer */}
          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-5 sm:p-6 text-xs text-slate-600 flex items-start gap-3">
            <Info size={18} className="text-slate-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-slate-800">Clinical Nutrition Guidance:</strong>
              <p>
                Calculations are derived from the clinically validated Mifflin-St Jeor formula. Real-world metabolic rate is influenced by thyroid status, hormonal profile, lean muscle mass, and non-exercise activity thermogenesis (NEAT). Consult an accredited sports dietitian or physician before undertaking extreme caloric restrictions.
              </p>
            </div>
          </div>

        </div>
      ) : (
        /* Empty State before calculation */
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-12 text-center max-w-2xl mx-auto my-8 print-hide">
          <div className="w-16 h-16 rounded-3xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center mx-auto mb-4">
            <Flame size={32} />
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Enter Your Biometric Measurements Above
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            Fill in your biological sex, age, height, weight, and activity level, then click <strong>"Calculate Calorie Needs & Launch Visualizer"</strong> to generate your personalized Mifflin-St Jeor metabolic baseline, interactive macro distribution donut chart, meal-by-meal allocations, and 12-week body composition trajectory.
          </p>
          
          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-bold text-slate-400 mr-1">Quick Sample:</span>
            <button
              type="button"
              onClick={() => {
                setGender("male");
                setAge("28");
                setHeightCm("175");
                setWeightKg("72");
                setActivity("1.375");
                setError(null);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-orange-50 hover:text-orange-700 border border-slate-200 text-xs font-bold text-slate-600 transition-colors cursor-pointer"
            >
              💡 Fill Sample: Male, 28y, 175cm, 72kg
            </button>
            <button
              type="button"
              onClick={() => {
                setGender("female");
                setAge("26");
                setHeightCm("163");
                setWeightKg("58");
                setActivity("1.375");
                setError(null);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-orange-50 hover:text-orange-700 border border-slate-200 text-xs font-bold text-slate-600 transition-colors cursor-pointer"
            >
              💡 Fill Sample: Female, 26y, 163cm, 58kg
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
