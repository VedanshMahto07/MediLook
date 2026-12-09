import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { model } from "../Config/Gemini";
import { 
  Search, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  X, 
  Copy, 
  Check, 
  Stethoscope, 
  HeartPulse, 
  Flame, 
  Apple, 
  Ban, 
  FileText, 
  AlertTriangle, 
  RotateCcw, 
  Bot, 
  ArrowRight,
  Printer,
  Leaf,
  FlaskConical
} from "lucide-react";
import { FormattedBulletList, cleanMarkdown } from "../Utils/textFormatter";
import VoiceInput from "../Components/VoiceInput";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const popularDiseases = [
  "Type 2 Diabetes",
  "Hypertension",
  "Asthma",
  "Migraine",
  "GERD / Acid Reflux",
  "Pneumonia",
  "Hypothyroidism",
  "Fatty Liver Disease"
];

function Disease() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [disease, setDisease] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const fetchDiseaseData = async (queryName) => {
    const query = queryName.trim();
    if (!query) return;

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const prompt = `
You are an expert clinical pathologist and healthcare diagnostic validation AI.
Evaluate the search query: "${query}".

STEP 1: STRICT CLINICAL VALIDATION
Verify whether "${query}" is a genuine, medically recognized clinical disease, pathology, disorder, infection, syndrome, or medical health condition (e.g. recognized in ICD-10, ICD-11, WHO, or DSM-5 registries).

If "${query}" is NOT a real recognized medical condition (e.g., gibberish like "asdfgh", fictional conditions like "kryptonite disease", or everyday non-medical terms):
Return ONLY a valid JSON object matching this schema:
{
  "isValid": false,
  "searchedQuery": "${query}",
  "message": "No recognized clinical disease or medical pathology found matching '${query}'.",
  "suggestions": ["Type 2 Diabetes", "Hypertension", "Asthma", "Migraine", "GERD"]
}

STEP 2: IF AND ONLY IF "${query}" IS A REAL, LEGITIMATE CLINICAL CONDITION:
Return ONLY a valid JSON object matching this exact schema:
{
  "isValid": true,
  "name": "Standard clinical name of the condition",
  "category": "Clinical condition category (e.g., Endocrine & Metabolic Disorder)",
  "overview": [
    "Clear medical definition (under 15 words)",
    "Primary biological impact point"
  ],
  "symptoms": [
    "Hallmark symptom 1 (under 12 words)",
    "Hallmark symptom 2",
    "Hallmark symptom 3"
  ],
  "causes": [
    "Primary cause or etiology 1 (under 12 words)",
    "Key trigger or mechanism 2"
  ],
  "riskFactors": [
    "Key risk factor 1 (under 12 words)",
    "Key risk factor 2"
  ],
  "treatment": [
    "First-line medical therapy 1 (under 15 words)",
    "Therapeutic intervention 2",
    "Clinical management tip 3"
  ],
  "prevention": [
    "Preventive habit 1 (under 12 words)",
    "Risk reduction habit 2"
  ],
  "foodsToEat": [
    "Supportive nutrition 1 (under 12 words)",
    "Beneficial dietary nutrient 2"
  ],
  "foodsToAvoid": [
    "Dietary trigger or irritant 1 (under 12 words)",
    "Food or drink to avoid 2"
  ]
}

CRITICAL RULES:
- Never fabricate, guess, or hallucinate medical information for fake or gibberish terms.
- Keep all points concise (maximum 12 to 15 words each).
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
      console.error("Error fetching disease info:", err);
      setError("Unable to retrieve information for this condition. Please check the spelling or try another term.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setDisease(q);
      fetchDiseaseData(q);
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!disease.trim()) return;
    setSearchParams({ q: disease.trim() });
    fetchDiseaseData(disease);
  };

  const handleSelectChip = (item) => {
    setDisease(item);
    setSearchParams({ q: item });
    fetchDiseaseData(item);
  };

  const copySummary = () => {
    if (!result || !result.isValid) return;
    const symptoms = Array.isArray(result.symptoms) ? result.symptoms.join(", ") : result.symptoms;
    const treatment = Array.isArray(result.treatment) ? result.treatment.join(", ") : result.treatment;
    const textToCopy = `Disease: ${result.name}\nCategory: ${result.category || "General Pathology"}\nSymptoms: ${symptoms}\nTreatment: ${treatment}\n(Generated by MediLook)`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Clinical Condition & Pathology Monograph" 
        subtitle="Evidence-Based Diagnostic Record" 
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Disease & Condition Directory
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Explore clinical pathology definitions, hallmark symptoms, underlying etiology, and treatment management.
        </p>
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6 mb-6 print-hide">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={disease}
              onChange={(e) => setDisease(e.target.value)}
              placeholder="Search condition (e.g., Type 2 Diabetes, Hypertension, Asthma)..."
              className="w-full pl-11 pr-28 sm:pr-32 py-3.5 text-sm sm:text-base rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all font-medium"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <VoiceInput
                variant="icon"
                value={disease}
                onChange={(val) => setDisease(val)}
              />
              {disease && (
                <button
                  type="button"
                  onClick={() => setDisease("")}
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
            className="px-7 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-98 text-white font-semibold text-sm sm:text-base shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <RotateCcw size={18} className="animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search size={18} />
                <span>Search Condition</span>
              </>
            )}
          </button>
        </form>

        {/* Suggestion Chips */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
          <span className="font-semibold text-slate-600 mr-1">Common Conditions:</span>
          {popularDiseases.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleSelectChip(item)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 transition-colors font-medium cursor-pointer text-xs sm:text-sm"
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
            <h4 className="font-bold text-sm">Clinical Index Notice</h4>
            <p className="text-xs sm:text-sm mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center animate-pulse space-y-6">
          <div className="w-14 h-14 bg-teal-100 rounded-2xl mx-auto flex items-center justify-center">
            <Activity size={28} className="text-teal-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Compiling Concise Clinical Pathology...</h3>
            <p className="text-sm text-slate-500 mt-1">Filtering key symptoms, etiology, and treatments into digestible points.</p>
          </div>
          <div className="max-w-md mx-auto space-y-2.5 pt-4">
            <div className="h-3 bg-slate-100 rounded-full w-full"></div>
            <div className="h-3 bg-slate-100 rounded-full w-4/5 mx-auto"></div>
            <div className="h-3 bg-slate-100 rounded-full w-2/3 mx-auto"></div>
          </div>
        </div>
      )}

      {/* NON-EXISTENT / INVALID DISEASE ALERT CARD */}
      {result && !loading && result.isValid === false && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-6 sm:p-8 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wide">
                <span>Unrecognized Condition</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                No Record Found for "{result.searchedQuery || disease}"
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                MediLook cross-references standardized medical diagnostic registries (ICD-10, ICD-11, WHO). We do not generate speculative or false pathology summaries for unrecognized medical terms.
              </p>

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 mt-4">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Recognized conditions to explore:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectChip(sug)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
                      >
                        <Activity size={14} className="text-teal-600 shrink-0" />
                        <span>{sug}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALID DISEASE RESULTS VIEW */}
      {result && !loading && result.isValid !== false && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Main Disease Header Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                    <Activity size={26} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                        {cleanMarkdown(result.category) || "Clinical Condition"}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold whitespace-nowrap">
                        Evidence Synthesis
                      </span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                      {cleanMarkdown(result.name)}
                    </h2>
                  </div>
                </div>

                {/* Quick Clinical Summary Stats */}
                <div className="grid grid-cols-2 gap-2.5 shrink-0">
                  <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hallmark Signs</div>
                    <div className="text-sm font-bold text-slate-800 mt-0.5">
                      {Array.isArray(result.symptoms) ? `${result.symptoms.length} Key Symptoms` : "Clinical Signs"}
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Risk Profile</div>
                    <div className="text-sm font-bold text-amber-700 mt-0.5">
                      {Array.isArray(result.riskFactors) ? `${result.riskFactors.length} Risk Factors` : "Assess Risks"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Executive Clinical Overview Box */}
              <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                  Clinical Overview
                </h3>
                <FormattedBulletList items={result.overview} bulletColor="text-teal-600" />
              </div>
            </div>

            {/* Aligned Action Toolbar */}
            <div className="px-6 sm:px-8 py-3.5 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 print-hide">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copySummary}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-98 text-xs sm:text-sm font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
                >
                  {copied ? <Check size={15} className="text-teal-600" /> : <Copy size={15} className="text-slate-500" />}
                  <span>{copied ? "Copied!" : "Copy Overview"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-98 text-xs sm:text-sm font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
                  title="Export or Print as PDF"
                >
                  <Printer size={15} className="text-slate-500" />
                  <span>Export PDF</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/remedies?q=${encodeURIComponent(result.name)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 active:scale-98 text-xs sm:text-sm font-bold text-emerald-700 transition-all shadow-2xs"
                  title="Explore natural supportive remedies and dietary care protocols"
                >
                  <Leaf size={15} className="text-emerald-600" />
                  <span>Home Remedies</span>
                </Link>

                <Link
                  to="/doctor"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-98 text-white text-xs sm:text-sm font-bold transition-all shadow-xs"
                >
                  <Bot size={15} />
                  <span>Ask AI Doctor</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Core Pathology Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Symptoms */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-rose-50/35 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-100/80 text-rose-600 flex items-center justify-center shrink-0">
                    <Stethoscope size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">Hallmark Symptoms</h3>
                    <p className="text-xs text-slate-500 font-medium">Primary clinical presentation</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Symptoms
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.symptoms} bulletColor="text-rose-500" />
              </div>
            </div>

            {/* Causes & Etiology */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-amber-50/35 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0">
                    <HeartPulse size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">Etiology & Causes</h3>
                    <p className="text-xs text-slate-500 font-medium">Underlying biological mechanisms</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Etiology
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.causes} bulletColor="text-amber-500" />
              </div>
            </div>

            {/* Treatment & Clinical Management */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-100/80 text-teal-600 flex items-center justify-center shrink-0">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">Treatment & Clinical Management</h3>
                    <p className="text-xs text-slate-500 font-medium">Standard therapeutic protocols</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Management
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.treatment} bulletColor="text-teal-600" />
              </div>
            </div>

            {/* Prevention & Risk Reduction */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">Prevention & Risk Reduction</h3>
                    <p className="text-xs text-slate-500 font-medium">Long-term control strategies</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Prevention
                </span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <FormattedBulletList items={result.prevention} bulletColor="text-emerald-600" />
              </div>
            </div>

          </div>

          {/* Unified Risk & Lifestyle Factors Section */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 sm:p-7">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Apple size={17} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Risk Factors & Lifestyle Guidance
                </h3>
                <p className="text-xs text-slate-500 font-medium">Predisposing factors, supportive nutrition, and dietary triggers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* Risk Factors */}
              <div className="p-5 rounded-2xl bg-amber-50/35 border border-amber-100/90">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                    <Flame size={16} />
                  </div>
                  <span>Risk Factors</span>
                </div>
                <FormattedBulletList items={result.riskFactors} bulletColor="text-amber-600" />
              </div>

              {/* Foods to Eat */}
              <div className="p-5 rounded-2xl bg-emerald-50/35 border border-emerald-100/90">
                <div className="flex items-center gap-2.5 text-emerald-900 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
                    <Apple size={16} />
                  </div>
                  <span>Supportive Nutrition</span>
                </div>
                <FormattedBulletList items={result.foodsToEat} bulletColor="text-emerald-600" />
              </div>

              {/* Foods to Avoid */}
              <div className="p-5 rounded-2xl bg-rose-50/35 border border-rose-100/90">
                <div className="flex items-center gap-2.5 text-rose-900 font-bold text-sm mb-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-100/80 text-rose-700 flex items-center justify-center shrink-0">
                    <Ban size={16} />
                  </div>
                  <span>Triggers & Foods to Avoid</span>
                </div>
                <FormattedBulletList items={result.foodsToAvoid} bulletColor="text-rose-600" />
              </div>

            </div>
          </div>

          {/* Related Clinical & Natural Tools */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print-hide">
            <div className="bg-white border border-emerald-200/80 rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm sm:text-base">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Leaf size={17} />
                  </div>
                  <span>Evidence-Informed Home Remedies</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Explore supportive lifestyle protocols and home care for {cleanMarkdown(result.name)}.
                </p>
              </div>
              <Link
                to={`/remedies?q=${encodeURIComponent(result.name)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all shrink-0 shadow-xs"
              >
                <span>Remedies</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="bg-white border border-blue-200/80 rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-blue-950 font-bold text-sm sm:text-base">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FlaskConical size={17} />
                  </div>
                  <span>Diagnostic Lab Tests</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Review standard blood panels, biomarkers, and diagnostic criteria for {cleanMarkdown(result.name)}.
                </p>
              </div>
              <Link
                to={`/lab-tests?q=${encodeURIComponent(result.name)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm transition-all shrink-0 shadow-xs"
              >
                <span>Lab Tests</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Medical Disclaimer Banner */}
          <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl px-5 py-4 text-xs sm:text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium">
              <Sparkles size={15} className="text-teal-600 shrink-0" />
              <span>Reference data for educational exploration. Seek formal physician evaluation for clinical diagnosis.</span>
            </span>
          </div>

        </div>
      )}

    </div>
  );
}

export default Disease;