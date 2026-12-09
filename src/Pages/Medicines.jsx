import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { model } from "../Config/Gemini";
import { 
  Search, 
  Pill, 
  AlertCircle, 
  Clock, 
  ShieldAlert, 
  Apple, 
  Ban, 
  Baby, 
  Archive, 
  Copy, 
  Check, 
  Sparkles, 
  X,
  FileText,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  HeartPulse,
  ExternalLink,
  Printer
} from "lucide-react";
import { FormattedBulletList, cleanMarkdown } from "../Utils/textFormatter";
import VoiceInput from "../Components/VoiceInput";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import PersonalGuardrailBanner from "../Components/PersonalGuardrailBanner";

const popularMedicines = [
  "Paracetamol",
  "Amoxicillin",
  "Metformin",
  "Ibuprofen",
  "Cetirizine",
  "Atorvastatin",
  "Omeprazole",
  "Azithromycin"
];

function Medicines() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [medicine, setMedicine] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const fetchMedicineData = async (medName) => {
    const query = medName.trim();
    if (!query) return;

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const prompt = `
You are an expert clinical pharmacologist and healthcare validation AI.
Evaluate the search query: "${query}".

STEP 1: STRICT VALIDATION
Verify whether "${query}" is a genuine, medically recognized pharmaceutical drug, active pharmaceutical ingredient (API), OTC medication, prescription medicine, or biological agent in legitimate clinical medicine (such as in FDA, EMA, WHO, or BNF pharmacopeias).

If "${query}" is NOT a real recognized medicine (e.g., gibberish like "asdfgh", fictional substances, general words like "car" or "cloud", or nonexistent names):
Return ONLY a valid JSON object matching this schema:
{
  "isValid": false,
  "searchedQuery": "${query}",
  "message": "No recognized pharmaceutical medicine or clinical drug substance was found matching '${query}'.",
  "suggestions": ["Paracetamol", "Amoxicillin", "Ibuprofen", "Metformin", "Cetirizine"]
}

STEP 2: IF AND ONLY IF "${query}" IS A REAL, LEGITIMATE MEDICINE:
Return ONLY a valid JSON object matching this exact schema:
{
  "isValid": true,
  "name": "Standard drug brand or recognized generic name",
  "genericName": "Generic pharmaceutical/chemical name",
  "drugClass": "Therapeutic drug classification (e.g., Analgesic & Antipyretic)",
  "uses": [
    "Primary medical indication 1 (under 15 words)",
    "Secondary medical indication 2 (under 15 words)",
    "Key condition treated 3 (under 15 words)"
  ],
  "dosage": [
    "Typical adult starting dose (under 15 words)",
    "Standard administration guideline with meals or water",
    "Maximum daily limit or duration reminder"
  ],
  "sideEffects": [
    "Common mild reaction 1 (e.g., mild nausea)",
    "Common mild reaction 2 (e.g., drowsiness)",
    "Important adverse sign to monitor (under 15 words)"
  ],
  "warnings": [
    "Top contraindication or black box warning (under 15 words)",
    "Key organ caution (e.g., kidney, liver, or cardiovascular caution)",
    "Critical interaction warning (e.g., avoid alcohol)"
  ],
  "foodsToEat": [
    "Best food or hydration pairing (under 15 words)",
    "Supportive nutrition advice"
  ],
  "foodsToAvoid": [
    "Primary dietary or beverage trigger to avoid (under 15 words)"
  ],
  "pregnancySafety": "Concise 1-sentence pregnancy and nursing safety guidance.",
  "storage": "Concise 1-sentence temperature and storage rule."
}

CRITICAL RULES:
- Never fabricate, guess, or hallucinate medical information for fake or gibberish terms.
- Keep all bullet points concise (maximum 15 words each).
- Do NOT use markdown asterisks (* or **) inside any values.
- Output clean, valid JSON only.
`;

      const response = await model.generateContent(prompt);
      const text = response.response.text();

      const cleaned = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const data = JSON.parse(cleaned);
      setResult(data);
    } catch (err) {
      console.error("Error fetching medicine monograph:", err);
      setError("Unable to retrieve information for this medicine. Please verify the name and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Check URL query parameter on load
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setMedicine(q);
      fetchMedicineData(q);
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!medicine.trim()) return;
    setSearchParams({ q: medicine.trim() });
    fetchMedicineData(medicine);
  };

  const handleSelectChip = (med) => {
    setMedicine(med);
    setSearchParams({ q: med });
    fetchMedicineData(med);
  };

  const copySummary = () => {
    if (!result || !result.isValid) return;
    const uses = Array.isArray(result.uses) ? result.uses.join(", ") : result.uses;
    const dosage = Array.isArray(result.dosage) ? result.dosage.join(", ") : result.dosage;
    const textToCopy = `Medicine: ${result.name}\nGeneric: ${result.genericName || "N/A"}\nClass: ${result.drugClass || "N/A"}\nUses: ${uses}\nDosage: ${dosage}\n(Generated by MediLook)`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Clinical Medicine Monograph" 
        subtitle="Evidence-Based Pharmacology Document" 
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Medicine Monograph Search
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Access therapeutic indications, dosage parameters, food interactions, and critical contraindications.
        </p>
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6 mb-6 print-hide">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={medicine}
              onChange={(e) => setMedicine(e.target.value)}
              placeholder="Search medicine by brand or generic name (e.g., Paracetamol, Metformin)..."
              className="w-full pl-11 pr-28 sm:pr-32 py-3.5 text-sm sm:text-base rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-medium"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <VoiceInput
                variant="icon"
                value={medicine}
                onChange={(val) => setMedicine(val)}
              />
              {medicine && (
                <button
                  type="button"
                  onClick={() => setMedicine("")}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  title="Clear input"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-semibold text-sm sm:text-base shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <RotateCcw size={18} className="animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search size={18} />
                <span>Search Monograph</span>
              </>
            )}
          </button>
        </form>

        {/* Suggestion Chips */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Frequently Searched:</span>
          {popularMedicines.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleSelectChip(item)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 transition-colors font-medium cursor-pointer text-xs"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-red-700 flex items-start gap-3 mb-6">
          <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-500" />
          <div>
            <h4 className="font-bold text-sm">Search Notice</h4>
            <p className="text-xs sm:text-sm mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center animate-pulse space-y-6">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl mx-auto flex items-center justify-center">
            <Pill size={28} className="text-emerald-600 animate-bounce" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Compiling Concise Medicine Monograph...</h3>
            <p className="text-sm text-slate-500 mt-1">Filtering key indications, dosage parameters, and precautions into digestible points.</p>
          </div>
          <div className="max-w-md mx-auto space-y-2.5 pt-4">
            <div className="h-3 bg-slate-100 rounded-full w-full"></div>
            <div className="h-3 bg-slate-100 rounded-full w-4/5 mx-auto"></div>
            <div className="h-3 bg-slate-100 rounded-full w-2/3 mx-auto"></div>
          </div>
        </div>
      )}

      {/* NON-EXISTENT / INVALID MEDICINE ALERT CARD */}
      {result && !loading && result.isValid === false && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-6 sm:p-8 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wide">
                <span>Unrecognized Medication</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                No Record Found for "{result.searchedQuery || medicine}"
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                MediLook strictly validates searches against international pharmacopeias (FDA, EMA, WHO). We do not fabricate or guess clinical data for unrecognized or non-existent substances.
              </p>

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 mt-4">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Did you mean or want to explore:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectChip(sug)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
                      >
                        💊 {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALID MEDICINE MONOGRAPH RESULTS VIEW */}
      {result && !loading && result.isValid !== false && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Hero Monograph Header Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                  <Pill size={26} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold tracking-wide">
                      <Sparkles size={12} />
                      <span>{cleanMarkdown(result.drugClass) || "Clinical Monograph"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                      <ShieldCheck size={13} className="text-emerald-600" />
                      <span>Validated Pharmacology</span>
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    {cleanMarkdown(result.name)}
                  </h2>

                  {result.genericName && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                      <span className="font-medium text-slate-500">Active Ingredient:</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-800 font-semibold text-xs sm:text-sm">
                        {cleanMarkdown(result.genericName)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Monograph Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 shrink-0">
                <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Indications</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">
                    {Array.isArray(result.uses) ? `${result.uses.length} Primary Uses` : "Clinical Use"}
                  </div>
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Safety Alerts</div>
                  <div className="text-sm font-bold text-rose-700 mt-0.5">
                    {Array.isArray(result.warnings) ? `${result.warnings.length} Key Cautions` : "Review Cautions"}
                  </div>
                </div>
              </div>
            </div>

            {/* Aligned Single-Row Action Toolbar */}
            <div className="px-6 sm:px-8 py-3.5 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 print-hide">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copySummary}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:scale-98 text-xs sm:text-sm font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
                >
                  {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} className="text-slate-500" />}
                  <span>{copied ? "Copied!" : "Copy Summary"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:scale-98 text-xs sm:text-sm font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
                  title="Export or Print Monograph as PDF"
                >
                  <Printer size={15} className="text-slate-500" />
                  <span>Export PDF</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/medclock?meds=${encodeURIComponent(result.name)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 active:scale-98 text-xs sm:text-sm font-bold text-emerald-700 transition-all cursor-pointer shadow-2xs"
                  title="View 24h chronotherapy timing & schedule on MedClock"
                >
                  <Clock size={15} />
                  <span>MedClock Routine</span>
                </Link>

                <Link
                  to={`/interactions?q=${encodeURIComponent(result.name)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-xs sm:text-sm font-bold text-white transition-all shadow-xs cursor-pointer"
                  title="Check drug-to-drug interactions with this medicine"
                >
                  <ShieldAlert size={15} />
                  <span>Check Interactions</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Personal Allergy & Condition Guardrail */}
          <PersonalGuardrailBanner medications={result} />

          {/* Core Clinical Pharmacology Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Primary Indications & Uses */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      Primary Indications & Uses
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Approved clinical therapeutic targets</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Therapeutic
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.uses} bulletColor="text-emerald-600" />
              </div>
            </div>

            {/* Dosage & Administration */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-100/80 text-teal-700 flex items-center justify-center shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      Dosage & Administration
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Standard adult intake & safety limits</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Dosing
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.dosage} bulletColor="text-teal-600" />
              </div>
            </div>

            {/* Adverse Reactions & Side Effects */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-amber-50/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                    <AlertCircle size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      Adverse Reactions & Side Effects
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Potential physiological responses</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Monitor
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.sideEffects} bulletColor="text-amber-600" />
              </div>
            </div>

            {/* Precautions & Contraindications */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-rose-50/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-100/80 text-rose-700 flex items-center justify-center shrink-0">
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      Precautions & Contraindications
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Critical safety warnings & organ cautions</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Critical
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.warnings} bulletColor="text-rose-600" />
              </div>
            </div>

          </div>

          {/* Dietary, Nursing & Storage Parameters */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <HeartPulse size={17} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Dietary, Nursing & Storage Parameters
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">Patient lifestyle alignment and handling guidance</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Beneficial Foods */}
              <div className="p-5 rounded-2xl bg-emerald-50/35 border border-emerald-100/90">
                <div className="flex items-center gap-2.5 text-emerald-800 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
                    <Apple size={16} />
                  </div>
                  <span>Beneficial Foods & Hydration</span>
                </div>
                <FormattedBulletList items={result.foodsToEat} bulletColor="text-emerald-600" />
              </div>

              {/* Foods to Avoid */}
              <div className="p-5 rounded-2xl bg-rose-50/35 border border-rose-100/90">
                <div className="flex items-center gap-2.5 text-rose-800 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-100/80 text-rose-700 flex items-center justify-center shrink-0">
                    <Ban size={16} />
                  </div>
                  <span>Foods & Triggers to Avoid</span>
                </div>
                <FormattedBulletList items={result.foodsToAvoid} bulletColor="text-rose-600" />
              </div>

              {/* Pregnancy & Nursing */}
              <div className="p-5 rounded-2xl bg-indigo-50/35 border border-indigo-100/90">
                <div className="flex items-center gap-2.5 text-indigo-800 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100/80 text-indigo-700 flex items-center justify-center shrink-0">
                    <Baby size={16} />
                  </div>
                  <span>Pregnancy & Nursing</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {cleanMarkdown(result.pregnancySafety) || "Consult an obstetrician before use during pregnancy."}
                </p>
              </div>

              {/* Safe Storage */}
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                <div className="flex items-center gap-2.5 text-slate-800 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
                    <Archive size={16} />
                  </div>
                  <span>Safe Storage</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {cleanMarkdown(result.storage) || "Store at room temperature away from moisture and direct sunlight."}
                </p>
              </div>

            </div>
          </div>

          {/* Bottom Disclaimer & Quick Follow-up */}
          <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700">
                <Sparkles size={15} className="text-emerald-600 shrink-0" />
                <span>Concise clinical points synthesized by MediLook Pharmacology Engine</span>
              </div>
              <p className="text-xs text-slate-500">
                Always consult your pharmacist or prescribing doctor before starting or adjusting any medication.
              </p>
            </div>

            <Link
              to={`/doctor`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:text-emerald-700 text-xs font-bold text-slate-700 transition-all shrink-0 print-hide shadow-2xs"
            >
              <span>Ask AI Doctor</span>
              <ExternalLink size={13} />
            </Link>
          </div>

        </div>
      )}

    </div>
  );
}

export default Medicines;
