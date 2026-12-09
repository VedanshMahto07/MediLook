import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { model } from "../Config/Gemini";
import { 
  Leaf, 
  Search, 
  AlertCircle, 
  AlertTriangle,
  Apple, 
  Ban, 
  Activity, 
  Stethoscope, 
  Copy, 
  Check, 
  Sparkles, 
  X,
  Printer,
  Clock,
  Bot,
  ArrowRight
} from "lucide-react";
import { FormattedBulletList, cleanMarkdown } from "../Utils/textFormatter";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import VoiceInput from "../Components/VoiceInput";

const popularRemedies = [
  "Common Cold & Sore Throat",
  "Acid Reflux / Heartburn",
  "Tension Headache",
  "Insomnia & Sleep Disturbance",
  "Indigestion & Bloating",
  "Mild Joint Stiffness"
];

export default function Remedies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [condition, setCondition] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const fetchRemedies = async (queryText) => {
    const input = queryText.trim();
    if (!input) return;

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const prompt = `
You are an expert clinical naturopath, integrative medicine physician, and healthcare validation AI.
Evaluate the search query: "${input}".

STEP 1: STRICT VALIDATION
Verify whether "${input}" is a genuine, recognized health condition, biological symptom, or mild ailment (e.g. common cold, migraine, sore throat, acid reflux, insomnia, indigestion, muscle soreness, tension headache).

If "${input}" is NOT a real recognized ailment, symptom, or medical condition (e.g., gibberish like "asdfgh", fictional conditions, or everyday non-medical terms):
Return ONLY a valid JSON object matching this schema:
{
  "isValid": false,
  "searchedQuery": "${input}",
  "message": "No recognized clinical condition, symptom, or ailment found matching '${input}'.",
  "suggestions": ["Common Cold & Sore Throat", "Acid Reflux / Heartburn", "Tension Headache", "Insomnia", "Indigestion"]
}

STEP 2: IF AND ONLY IF "${input}" IS A REAL, LEGITIMATE AILMENT OR CONDITION:
Return ONLY a valid JSON object matching this exact schema:
{
  "isValid": true,
  "condition": "${input}",
  "overview": "Brief clinical definition and overview (under 25 words) of the ailment.",
  "recoveryTimeline": "3–7 Days",
  "naturalRemedies": [
    "Practical natural remedy 1 with clear instructions (under 15 words)",
    "Practical natural remedy 2 with clear instructions",
    "Practical natural remedy 3 with clear instructions",
    "Practical natural remedy 4 with clear instructions"
  ],
  "foodsToEat": [
    "Healing food, broth, or herbal beverage 1 with benefit (under 12 words)",
    "Beneficial nutrient or whole food 2",
    "Beneficial food or hydration source 3"
  ],
  "foodsToAvoid": [
    "Inflammatory trigger or irritant 1 to avoid with reason (under 12 words)",
    "Dietary irritant or beverage to avoid 2",
    "Aggravating food or habit to avoid 3"
  ],
  "lifestyleTips": [
    "Supportive rest, posture, or ergonomic habit 1 (under 15 words)",
    "Physical recovery or sleep optimization measure 2"
  ],
  "whenToSeeDoctor": [
    "Red-flag symptom 1 with duration threshold (under 15 words)",
    "Red-flag symptom 2 requiring immediate medical escalation",
    "Red-flag symptom 3"
  ]
}

CRITICAL RULES:
- Never fabricate, guess, or hallucinate medical information for fake or gibberish terms.
- Keep all bullet points concise (maximum 12 to 15 words each), actionable, and easily skimmed.
- Do NOT use markdown bolding like ** or asterisks * inside any values.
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
      setError(null);
    } catch (err) {
      console.error("Error fetching natural remedies:", err);
      setError("Unable to retrieve natural care protocols for this condition. Please check the spelling or try another query.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setCondition(q);
      fetchRemedies(q);
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const query = condition.trim();
    if (!query) return;
    if (searchParams.get("q") === query) {
      fetchRemedies(query);
    } else {
      setSearchParams({ q: query });
    }
  };

  const handleChipClick = (item) => {
    setCondition(item);
    if (searchParams.get("q") === item) {
      fetchRemedies(item);
    } else {
      setSearchParams({ q: item });
    }
  };

  const copySummary = () => {
    if (!result) return;
    const remedies = Array.isArray(result.naturalRemedies)
      ? result.naturalRemedies.map(r => typeof r === "object" ? `${r.title ? `${r.title}: ` : ""}${r.action || ""}` : r).join("\n• ")
      : "";

    const textToCopy = `
MEDILOOK - NATURAL REMEDIES & HOME CARE
Condition: ${result.condition}
Overview: ${result.overview}
Expected Timeline: ${result.recoveryTimeline || "3-7 Days"}

Botanical & Home Therapies:
• ${remedies}

Healing Foods & Hydration:
${result.foodsToEat?.map(f => `• ${typeof f === "object" ? f.name || f.benefit : f}`).join("\n") || "Supportive whole foods"}

Triggers to Avoid:
${result.foodsToAvoid?.map(a => `• ${typeof a === "object" ? `${a.name} (${a.reason})` : a}`).join("\n") || "Processed foods & irritants"}

Medical Warning Thresholds:
${result.whenToSeeDoctor?.map(w => `! ${w}`).join("\n") || "Consult physician if symptoms worsen"}

Generated by MediLook (Complementary home care; consult a physician for persistent symptoms).
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to ensure clean string list for FormattedBulletList
  const toCleanArray = (items) => {
    if (!Array.isArray(items)) return [];
    return items.map((it) => {
      if (typeof it === "object" && it !== null) {
        const title = it.title ? `${it.title}: ` : it.name ? `${it.name}: ` : it.habit ? `${it.habit}: ` : "";
        const desc = it.action || it.benefit || it.instruction || it.reason || "";
        return `${title}${desc}`.trim();
      }
      return String(it);
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Natural Remedies & Supportive Home Care" 
        subtitle="Holistic & Evidence-Informed Reference" 
      />

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Natural Remedies & Home Care
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Discover scientifically supported home therapies, healing nutrition, restorative lifestyle measures, and clinical safety thresholds.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6 mb-6 print-hide">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="Search condition (e.g., Common Cold, Sore Throat, Acid Reflux, Migraine)..."
              className="w-full pl-11 pr-24 sm:pr-28 py-3.5 text-sm sm:text-base rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-medium"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <VoiceInput
                variant="icon"
                value={condition}
                onChange={(val) => setCondition(val)}
              />
              {condition && (
                <button
                  type="button"
                  onClick={() => setCondition("")}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  title="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !condition.trim()}
            className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 disabled:opacity-60 text-white font-semibold text-sm sm:text-base rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Leaf size={18} />
                <span>Find Remedies</span>
              </>
            )}
          </button>
        </form>

        {/* Suggestion Chips */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
          <span className="font-semibold text-slate-600 mr-1">Popular Ailments:</span>
          {popularRemedies.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleChipClick(item)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200/80 transition-colors font-semibold cursor-pointer text-xs sm:text-sm shadow-2xs"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Error state (Displayed ONLY if there is no valid result and not loading) */}
      {error && !result && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-red-700 flex items-start gap-3 mb-6">
          <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-500" />
          <div>
            <h4 className="font-bold text-sm">Notice</h4>
            <p className="text-xs sm:text-sm mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center animate-pulse space-y-6">
          <div className="w-16 h-16 bg-emerald-100 rounded-3xl mx-auto flex items-center justify-center">
            <Leaf size={32} className="text-emerald-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-800">Compiling Natural Remedies & Home Care...</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Synthesizing botanical therapies, healing foods, and clinical safety thresholds.
            </p>
          </div>
          <div className="max-w-md mx-auto space-y-2.5 pt-4">
            <div className="h-3.5 bg-slate-100 rounded-full w-full"></div>
            <div className="h-3.5 bg-slate-100 rounded-full w-4/5 mx-auto"></div>
            <div className="h-3.5 bg-slate-100 rounded-full w-2/3 mx-auto"></div>
          </div>
        </div>
      )}

      {/* NON-EXISTENT / INVALID CONDITION ALERT CARD */}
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
                No Record Found for "{result.searchedQuery || condition}"
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                MediLook strictly validates searches against genuine biological ailments and medical symptoms. We do not generate speculative natural remedies for unrecognized or non-existent conditions.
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
                        onClick={() => handleChipClick(sug)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALID REMEDIES RESULTS VIEW */}
      {result && !loading && result.isValid !== false && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Main Condition Header Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                {result.recoveryTimeline && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Clock size={13} className="text-emerald-600" />
                      <span>Recovery: {cleanMarkdown(result.recoveryTimeline)}</span>
                    </span>
                  </div>
                )}

                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  {cleanMarkdown(result.condition)}
                </h2>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={copySummary}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 text-xs sm:text-sm font-semibold text-slate-700 transition-all cursor-pointer"
                >
                  {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                  <span>{copied ? "Copied!" : "Copy Remedies"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer shadow-xs"
                  title="Export or Print as PDF"
                >
                  <Printer size={16} />
                  <span>Export PDF</span>
                </button>

                <Link
                  to={`/doctor?q=${encodeURIComponent(result.condition)}`}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-all shadow-2xs"
                >
                  <Bot size={16} />
                  <span>Ask AI Doctor</span>
                </Link>
              </div>
            </div>

            {/* Overview */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">
                Clinical Overview
              </h3>
              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                {cleanMarkdown(result.overview)}
              </p>
            </div>
          </div>

          {/* Core Remedies Grid (4 Clean White Cards Matching Disease.jsx) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Botanical & Home Therapies */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-emerald-300 transition-all">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Leaf size={20} />
                </div>
                <span>Botanical & Home Therapies</span>
              </div>
              <FormattedBulletList items={toCleanArray(result.naturalRemedies)} bulletColor="text-emerald-500" />
            </div>

            {/* Healing Foods & Hydration */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-teal-300 transition-all">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Apple size={20} />
                </div>
                <span>Healing Foods & Hydration</span>
              </div>
              <FormattedBulletList items={toCleanArray(result.foodsToEat)} bulletColor="text-teal-500" />
            </div>

            {/* Triggers & Irritants to Avoid */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-rose-300 transition-all">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Ban size={20} />
                </div>
                <span>Triggers & Irritants to Avoid</span>
              </div>
              <FormattedBulletList items={toCleanArray(result.foodsToAvoid)} bulletColor="text-rose-500" />
            </div>

            {/* Lifestyle & Rest Recommendations */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-indigo-300 transition-all">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Activity size={20} />
                </div>
                <span>Lifestyle & Rest Recommendations</span>
              </div>
              <FormattedBulletList items={toCleanArray(result.lifestyleTips)} bulletColor="text-indigo-500" />
            </div>

          </div>

          {/* When Home Remedies are Insufficient: Medical Threshold */}
          <div className="bg-white rounded-3xl border border-amber-200/90 p-6 sm:p-7 shadow-xs hover:border-amber-300 transition-all">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Stethoscope size={20} />
                </div>
                <span>When Home Remedies are Insufficient: Medical Threshold</span>
              </div>

              <Link
                to={`/doctor?q=${encodeURIComponent(result.condition)}`}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-all shadow-2xs"
              >
                <span>Ask AI Doctor</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <FormattedBulletList items={toCleanArray(result.whenToSeeDoctor)} bulletColor="text-amber-500" />
          </div>

          {/* Disclaimer Strip */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-xs sm:text-sm text-emerald-900 flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <Sparkles size={16} className="text-emerald-600 shrink-0" />
              <span>Reference data for educational exploration. Natural remedies complement medical care and should not replace prescribed medications.</span>
            </span>
          </div>

        </div>
      )}

    </div>
  );
}
