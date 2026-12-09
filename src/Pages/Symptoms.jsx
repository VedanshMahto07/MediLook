import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { model } from "../Config/Gemini";
import { 
  Stethoscope, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Sparkles, 
  HeartPulse, 
  UserCheck, 
  AlertCircle, 
  Copy, 
  Check, 
  X,
  MapPin,
  FileText,
  Printer,
  FileDown,
  ArrowRight,
  Leaf
} from "lucide-react";
import { FormattedBulletList, cleanMarkdown } from "../Utils/textFormatter";
import BodyMap from "../Components/BodyMap";
import VoiceInput from "../Components/VoiceInput";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const sampleSymptomSets = [
  "Fever, body chills, and dry cough",
  "Unilateral throbbing headache with nausea and light sensitivity",
  "Sore throat, difficulty swallowing, and mild fever",
  "Upper stomach burning sensation after meals",
  "Sudden lower back stiffness and muscle spasms"
];

function Symptoms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [symptoms, setSymptoms] = useState("");
  const [activeTab, setActiveTab] = useState("bodymap"); // "bodymap" or "text"
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const resultsRef = useRef(null);

  const analyzeSymptoms = async (textToAnalyze) => {
    const input = textToAnalyze.trim();
    if (!input) return;

    // Strict client-side check for noise, ultra-short gibberish, or punctuation only
    if (input.length < 3 || /^[^a-zA-Z0-9]+$/.test(input)) {
      setError("Please describe a meaningful symptom, biological sensation, or health complaint (at least 3 characters).");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const prompt = `
You are an expert clinical medical triage and diagnostic reasoning AI.
Evaluate the following reported patient symptoms:
"${input}"

STEP 1: STRICT CLINICAL VALIDATION
Verify whether "${input}" describes genuine, recognizable human medical symptoms, bodily complaints, physiological sensations, or clinical signs (e.g., fever, chest tightness, nausea, migraine, joint swelling, tingling).

If "${input}" is NOT a recognized medical symptom, sensation, or health complaint (e.g., gibberish like "asdfgh", non-biological words like "chair table car", single letters, or nonsensical text):
Return ONLY a valid JSON object matching this schema:
{
  "isValid": false,
  "searchedQuery": "${input}",
  "message": "No recognized clinical symptoms or medical signs found matching '${input}'.",
  "suggestions": ["Fever and dry cough", "Throbbing migraine with light sensitivity", "Chest tightness and palpitations", "Upper stomach burning after meals", "Lower back stiffness"]
}

STEP 2: IF AND ONLY IF "${input}" DESCRIBES REAL CLINICAL SYMPTOMS:
Act as a clinical medical triage assistant. Return ONLY a valid JSON object matching this exact schema:
{
  "isValid": true,
  "severity": "Mild | Moderate | High | Emergency",
  "severityExplanation": "Concise 1-sentence reasoning (under 15 words) for the rating.",
  "possibleConditions": [
    "Possible Condition 1 (under 8 words)",
    "Possible Condition 2",
    "Possible Condition 3"
  ],
  "recommendations": [
    "Clinical step or recommendation 1 (under 12 words)",
    "Clinical step 2",
    "Clinical step 3"
  ],
  "whenToSeeDoctor": [
    "Red flag symptom 1 requiring immediate care (under 12 words)",
    "Red flag symptom 2",
    "Red flag sign 3"
  ],
  "selfCareTips": [
    "Supportive self-care tip 1 (under 12 words)",
    "Supportive self-care tip 2",
    "Supportive self-care tip 3"
  ]
}

CRITICAL RULES:
- Never fabricate fake medical conditions for nonsense or gibberish inputs.
- Keep all points bite-sized, clear, and easy for patients to skim in seconds.
- Maximum 3 to 4 points per array. Maximum 12 to 15 words per point.
- Do NOT use markdown bolding like ** or asterisks * inside any values.
- Do NOT write long paragraphs or essays.
- If symptoms indicate stroke (FAST signs), heart attack (crushing retrosternal chest pain), or severe breathing failure, classify severity as "Emergency".
- Output clean, valid JSON only.
`;

      const response = await model.generateContent(prompt);
      const text = response.response.text();

      const cleaned = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const data = JSON.parse(cleaned);

      // Strict fail-safe guard against invalid/corrupt objects
      if (
        data.isValid === false || 
        !data.possibleConditions || 
        !Array.isArray(data.possibleConditions) || 
        data.possibleConditions.length === 0
      ) {
        if (data.isValid !== false) {
          data.isValid = false;
          data.searchedQuery = input;
          data.message = `No recognized clinical symptoms or medical signs found matching '${input}'.`;
          data.suggestions = [
            "Fever and dry cough",
            "Throbbing migraine with light sensitivity",
            "Chest tightness and palpitations",
            "Upper stomach burning after meals",
            "Lower back stiffness"
          ];
        }
      }

      setResult(data);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      console.error("Error analyzing symptoms:", err);
      setError("Unable to complete the symptom analysis. Please refine your description and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setSymptoms(q);
      analyzeSymptoms(q);
    }
  }, [searchParams]);

  const handleCheck = (e) => {
    if (e) e.preventDefault();
    if (!symptoms.trim()) return;
    setSearchParams({ q: symptoms.trim() });
    analyzeSymptoms(symptoms);
  };

  const handleChipClick = (sample) => {
    setSymptoms(sample);
    setSearchParams({ q: sample });
    analyzeSymptoms(sample);
  };

  const handleBodyMapSelect = (selectedList) => {
    if (!selectedList || selectedList.length === 0) return;
    const combined = selectedList.join(", ");
    setSymptoms(combined);
    setSearchParams({ q: combined });
    analyzeSymptoms(combined);
  };

  const copySummary = () => {
    if (!result) return;
    const conditions = Array.isArray(result.possibleConditions) ? result.possibleConditions.join(", ") : result.possibleConditions;
    const textToCopy = `MEDILOOK - CLINICAL SYMPTOM TRIAGE REPORT
---------------------------------------------
Patient Symptoms: ${symptoms}
Severity Rating: ${result.severity}
Reasoning: ${result.severityExplanation}

Potential Differential Conditions:
${result.possibleConditions?.map((c, i) => `${i + 1}. ${c}`).join("\n")}

Clinical Recommendations:
${result.recommendations?.map((r, i) => `• ${r}`).join("\n")}

Red Flag Symptoms (When to Seek In-Person Care):
${result.whenToSeeDoctor?.map((w, i) => `! ${w}`).join("\n")}
---------------------------------------------
Disclaimer: For informational triage purposes only. Always consult a physician.`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSeverityBadge = (severity = "") => {
    const val = cleanMarkdown(severity).toLowerCase();
    if (val.includes("emergency") || val.includes("high") || val.includes("critical")) {
      return {
        bg: "bg-red-50 text-red-800 border-red-200",
        indicator: "bg-red-500 animate-ping",
        title: "High Severity / Urgent Evaluation Required"
      };
    }
    if (val.includes("moderate") || val.includes("medium")) {
      return {
        bg: "bg-amber-50 text-amber-800 border-amber-200",
        indicator: "bg-amber-500",
        title: "Moderate Severity / Physician Follow-up Advised"
      };
    }
    return {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      indicator: "bg-emerald-500",
      title: "Mild Severity / Supportive Care & Observation"
    };
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header (Visible only when printing or exporting to PDF) */}
      <MedicalReportHeader 
        title="AI Symptom Checker & Clinical Triage Report" 
        subtitle="Patient Symptom Assessment Document" 
      />

      {/* Header (Hidden on Print) */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          AI Symptom Checker
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Pinpoint what you are feeling using our interactive anatomical body selector, voice dictation, or describe symptoms in your own words.
        </p>

        {/* Input Mode Selector Tabs */}
        <div className="mt-6 inline-flex p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("bodymap")}
            className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "bodymap"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MapPin size={16} />
            <span>Interactive Body Map</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("text")}
            className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "text"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText size={16} />
            <span>Describe in Words</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE BODY MAP (Hidden on Print) */}
      {activeTab === "bodymap" && (
        <div className="print-hide">
          <BodyMap onSelectSymptoms={handleBodyMapSelect} />
        </div>
      )}

      {/* TAB 2: TEXT ENTRY FORM (Hidden on Print) */}
      {activeTab === "text" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6 mb-6 print-hide">
          <form onSubmit={handleCheck}>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs sm:text-sm font-bold text-slate-700 uppercase tracking-wider">
                Describe your symptoms in detail
              </label>

              {/* Voice Input Button Toolbar */}
              <VoiceInput
                variant="button"
                buttonText="Voice Dictate"
                value={symptoms}
                onChange={(val) => setSymptoms(val)}
              />
            </div>

            <div className="relative">
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g., I've had a moderate fever (101°F) for two days accompanied by a dry cough, bodily aches, and slight fatigue... (or click the microphone to speak)"
                rows={4}
                className="w-full p-4 pr-24 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all text-sm sm:text-base resize-none font-medium"
              />

              <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
                <VoiceInput
                  variant="icon"
                  value={symptoms}
                  onChange={(val) => setSymptoms(val)}
                />

                {symptoms && (
                  <button
                    type="button"
                    onClick={() => setSymptoms("")}
                    className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    title="Clear text"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5">
                <ShieldAlert size={16} className="text-amber-500 shrink-0" />
                <span>For life-threatening emergencies, immediately dial 911 or visit the nearest ER.</span>
              </div>

              <button
                type="submit"
                disabled={loading || !symptoms.trim()}
                className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-98 disabled:opacity-60 text-white font-semibold text-sm sm:text-base rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Triaging Symptoms...</span>
                  </>
                ) : (
                  <>
                    <HeartPulse size={18} />
                    <span>Analyze Symptoms</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Suggestion Chips */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
            <span className="font-semibold text-slate-600 mr-1">Common Symptom Clusters:</span>
            {sampleSymptomSets.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChipClick(sample)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition-colors font-medium text-left cursor-pointer text-xs sm:text-sm"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Anchor for auto-scrolling to results */}
      <div ref={resultsRef} />

      {/* Error Notice */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-red-700 flex items-start gap-3 mb-6 print-hide">
          <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-500" />
          <div>
            <h4 className="font-bold text-sm">Assessment Error</h4>
            <p className="text-xs sm:text-sm mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center animate-pulse space-y-6 print-hide">
          <div className="w-14 h-14 bg-blue-100 rounded-2xl mx-auto flex items-center justify-center">
            <Stethoscope size={28} className="text-blue-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Compiling Concise Clinical Triage...</h3>
            <p className="text-sm text-slate-500 mt-1">Filtering key differential diagnoses, physiological indicators, and red-flag thresholds.</p>
          </div>
          <div className="max-w-md mx-auto space-y-2.5 pt-4">
            <div className="h-3 bg-slate-100 rounded-full w-full"></div>
            <div className="h-3 bg-slate-100 rounded-full w-4/5 mx-auto"></div>
            <div className="h-3 bg-slate-100 rounded-full w-2/3 mx-auto"></div>
          </div>
        </div>
      )}

      {/* NON-EXISTENT / INVALID SYMPTOMS ALERT CARD */}
      {result && !loading && result.isValid === false && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-6 sm:p-8 animate-in fade-in duration-300 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wide">
                <span>Unrecognized Symptoms</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                No Clinical Record Found for "{result.searchedQuery || symptoms}"
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                MediLook strictly validates searches against real physiological sensations and clinical pathology. We do not generate speculative medical assessments for gibberish or non-medical complaints.
              </p>

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 mt-4">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Did you mean to evaluate common symptoms such as:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleChipClick(sug)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
                      >
                        <Stethoscope size={14} className="text-blue-600 shrink-0" />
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

      {/* VALID CLINICAL RESULTS VIEW */}
      {result && !loading && result.isValid !== false && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Patient Symptoms Summary in Print */}
          <div className="print-only bg-slate-50 p-4 rounded-xl border border-slate-200 mb-4">
            <div className="text-xs font-bold uppercase text-slate-500">Reported Symptoms</div>
            <div className="text-base font-semibold text-slate-900 mt-0.5">{symptoms}</div>
          </div>

          {/* Severity & Triage Banner */}
          {(() => {
            const badge = getSeverityBadge(result.severity);
            return (
              <div className={`p-6 sm:p-7 rounded-3xl border ${badge.bg} shadow-xs`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="relative flex h-3.5 w-3.5 mt-1 shrink-0 print-hide">
                      <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${badge.indicator}`}></span>
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-current"></span>
                    </span>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider block">
                        Assessed Clinical Urgency
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
                        {cleanMarkdown(result.severity) || "Evaluated"} Severity
                      </h2>
                      {result.severityExplanation && (
                        <p className="text-sm sm:text-base mt-1.5 opacity-90 leading-relaxed font-medium">
                          {cleanMarkdown(result.severityExplanation)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions: Copy & Export PDF Buttons */}
                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 print-hide">
                    <button
                      type="button"
                      onClick={copySummary}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/70 hover:bg-white text-xs sm:text-sm font-semibold text-slate-800 border border-current/20 transition-all cursor-pointer shadow-2xs"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer shadow-sm"
                      title="Export or Print as PDF"
                    >
                      <Printer size={16} />
                      <span>Export / Print PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Differential Conditions */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Sparkles size={18} className="text-blue-600 print-hide" />
              <span>Potential Differential Conditions</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-5">
              Based on the reported constellation of symptoms, consider discussing the following conditions with your physician:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {result.possibleConditions?.map((cond, idx) => (
                <Link
                  key={idx}
                  to={`/disease?q=${encodeURIComponent(cond)}`}
                  className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 hover:border-blue-300 hover:bg-blue-50/90 transition-all flex items-center justify-between gap-3 group"
                  title={`Research clinical pathology for ${cond}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                      {idx + 1}
                    </div>
                    <span className="font-semibold text-sm sm:text-base text-slate-900 group-hover:text-blue-700 transition-colors">
                      {cleanMarkdown(cond)}
                    </span>
                  </div>
                  <ArrowRight size={14} className="text-blue-400 group-hover:text-blue-700 transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Action Grid: Recommendations & Red Flags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Clinical Recommendations */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center print-hide">
                    <CheckCircle2 size={18} />
                  </div>
                  <span>Recommended Clinical Steps</span>
                </div>
                <FormattedBulletList items={result.recommendations} bulletColor="text-emerald-600" />
              </div>
            </div>

            {/* When to Seek Urgent Doctor Care */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                  <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center print-hide">
                    <AlertTriangle size={18} />
                  </div>
                  <span>Red Flags: When to Seek In-Person Care</span>
                </div>
                <FormattedBulletList items={result.whenToSeeDoctor} bulletColor="text-red-500" />
              </div>

              {/* Emergency First Aid & CPR Link */}
              <div className="mt-4 pt-3 border-t border-red-100 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-red-700">Acute chest pain or trauma?</span>
                <Link
                  to="/first-aid"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shrink-0 shadow-xs"
                >
                  <HeartPulse size={14} />
                  <span>First Aid Protocols</span>
                </Link>
              </div>
            </div>

          </div>

          {/* Supportive Self-Care Measures */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
              <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center print-hide">
                <UserCheck size={18} />
              </div>
              <span>Supportive Self-Care & Recovery Support</span>
            </div>
            <FormattedBulletList items={result.selfCareTips} bulletColor="text-teal-600" />

            {/* Natural Remedies Navigation Link */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs sm:text-sm text-slate-600 font-medium">Looking for non-pharmacological herbal care, hydration, and natural home remedies?</span>
              <Link
                to={`/remedies?q=${encodeURIComponent(symptoms)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs sm:text-sm transition-colors shrink-0"
              >
                <Leaf size={15} className="text-emerald-600" />
                <span>Explore Home Remedies</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* Safety Disclaimer */}
          <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 text-xs sm:text-sm text-blue-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Sparkles size={16} className="text-blue-600 print-hide" />
              <span>Diagnostic probability tool only. Always prioritize formal physical examination by a healthcare provider.</span>
            </span>
          </div>

        </div>
      )}

    </div>
  );
}

export default Symptoms;
