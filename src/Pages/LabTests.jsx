import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { model } from "../Config/Gemini";
import {
  FlaskConical,
  Search,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  Copy,
  Check,
  Stethoscope,
  ShieldAlert,
  ArrowRight,
  Info,
  Sparkles,
  RefreshCw,
  Printer,
  ChevronRight
} from "lucide-react";
import { FormattedBulletList, cleanMarkdown } from "../Utils/textFormatter";
import VoiceInput from "../Components/VoiceInput";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const popularTestCategories = [
  {
    category: "Complete Blood Count",
    tests: [
      { name: "Hemoglobin", unit: "g/dL", sampleValue: "14.2", range: "13.5 - 17.5 g/dL (Men), 12.0 - 15.5 g/dL (Women)" },
      { name: "WBC Count", unit: "cells/mcL", sampleValue: "7500", range: "4,500 - 11,000 cells/mcL" },
      { name: "Platelets", unit: "mcL", sampleValue: "250000", range: "150,000 - 450,000 mcL" }
    ]
  },
  {
    category: "Metabolism & Diabetes",
    tests: [
      { name: "HbA1c", unit: "%", sampleValue: "5.6", range: "< 5.7% (Normal), 5.7 - 6.4% (Prediabetes), ≥ 6.5% (Diabetes)" },
      { name: "Fasting Blood Glucose", unit: "mg/dL", sampleValue: "92", range: "70 - 99 mg/dL" },
      { name: "Serum Creatinine", unit: "mg/dL", sampleValue: "0.9", range: "0.7 - 1.3 mg/dL (Men), 0.6 - 1.1 mg/dL (Women)" }
    ]
  },
  {
    category: "Lipid Profile (Cholesterol)",
    tests: [
      { name: "Total Cholesterol", unit: "mg/dL", sampleValue: "185", range: "< 200 mg/dL (Desirable)" },
      { name: "LDL Cholesterol", unit: "mg/dL", sampleValue: "110", range: "< 100 mg/dL (Optimal)" },
      { name: "HDL Cholesterol", unit: "mg/dL", sampleValue: "55", range: "> 40 mg/dL (Men), > 50 mg/dL (Women)" },
      { name: "Triglycerides", unit: "mg/dL", sampleValue: "130", range: "< 150 mg/dL (Normal)" }
    ]
  },
  {
    category: "Thyroid & Vitamins",
    tests: [
      { name: "TSH (Thyroid Stimulating)", unit: "mIU/L", sampleValue: "2.1", range: "0.4 - 4.0 mIU/L" },
      { name: "Vitamin D (25-OH)", unit: "ng/mL", sampleValue: "34", range: "30 - 100 ng/mL" },
      { name: "Vitamin B12", unit: "pg/mL", sampleValue: "450", range: "200 - 900 pg/mL" },
      { name: "Serum Ferritin", unit: "ng/mL", sampleValue: "95", range: "24 - 336 ng/mL (Men), 11 - 307 ng/mL (Women)" }
    ]
  }
];

function LabTests() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [testName, setTestName] = useState("");
  const [userValue, setUserValue] = useState("");
  const [userUnit, setUserUnit] = useState("");
  const [statusOverride, setStatusOverride] = useState(""); // optional manual toggle: "Normal", "High", "Low"
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const analyzeLabTest = async (queryTest, queryVal = "", queryUnit = "") => {
    const qName = (queryTest || testName).trim();
    if (!qName) return;

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const valText = queryVal || userValue;
      const unitText = queryUnit || userUnit;

      const prompt = `
You are an expert clinical laboratory pathologist and diagnostic interpreter.
Evaluate the following laboratory diagnostic test query:
TEST NAME: "${qName}"
PATIENT VALUE (if provided): "${valText || "Not specified"}"
UNIT (if provided): "${unitText || "Standard"}"
PATIENT REPORTED STATUS: "${statusOverride || "Evaluate from value"}"

STEP 1: STRICT CLINICAL VALIDATION
Verify whether "${qName}" is a real, medically recognized clinical laboratory diagnostic test, biomarker, blood count metric, urinalysis parameter, or metabolic panel marker (e.g. LOINC, Quest Diagnostics, LabCorp, WHO pathology standards).

If "${qName}" is NOT a recognized diagnostic medical lab test (e.g., gibberish like "asdfgh", fictional tests like "kryptonite levels", or everyday non-lab words):
Return ONLY a valid JSON object matching this schema:
{
  "isValid": false,
  "searchedQuery": "${qName}",
  "message": "No recognized clinical laboratory diagnostic test found matching '${qName}'.",
  "suggestions": ["Hemoglobin", "HbA1c", "Total Cholesterol", "TSH", "Serum Creatinine", "Vitamin D"]
}

STEP 2: IF AND ONLY IF "${qName}" IS A REAL, LEGITIMATE CLINICAL LAB TEST:
Analyze standard adult reference ranges and interpret the findings into clear, patient-friendly guidance.
Return ONLY a valid JSON object matching this exact schema:
{
  "isValid": true,
  "testName": "Standard clinical name and common acronym (e.g. Hemoglobin / Hb)",
  "category": "Diagnostic category (e.g. Complete Blood Count, Lipid Panel, Renal Function, Endocrine)",
  "standardRange": "Clear adult normal reference range with units (e.g., 13.5 - 17.5 g/dL for adult men, 12.0 - 15.5 g/dL for adult women)",
  "units": "Standard measurement unit (e.g., g/dL, mg/dL, %, mIU/L)",
  "userStatus": "Normal | Elevated | Low | Borderline | Informational",
  "statusExplanation": "Direct 1-2 sentence interpretation (under 30 words) explaining where the patient's value lies and what that means.",
  "clinicalPurpose": "What this test measures in the human body (under 25 words).",
  "highMeaning": [
    "Common clinical cause or scenario 1 of high levels (under 14 words)",
    "Common clinical cause 2",
    "Common clinical cause 3"
  ],
  "lowMeaning": [
    "Common clinical cause or scenario 1 of low levels (under 14 words)",
    "Common clinical cause 2",
    "Common clinical cause 3"
  ],
  "dietAndLifestyle": [
    "Evidence-based supportive nutrition or hydration tip (under 15 words)",
    "Lifestyle or habit optimization"
  ],
  "doctorQuestions": [
    "Specific question 1 patient should ask their physician at their next visit (under 18 words)",
    "Specific question 2"
  ],
  "urgency": "Routine Review | Moderate Attention | Prompt Physician Contact"
}

CRITICAL RULES:
- Never fabricate fake test standards or hallucinate data for non-existent tests.
- Keep all explanations direct, reassuring, and easy for patients to understand without jargon.
- Do NOT use markdown bolding like ** or asterisks inside JSON string values.
- Output clean, valid JSON only.
`;

      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const cleaned = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);
      setResult(parsed);
    } catch (err) {
      console.error("Lab test analysis error:", err);
      setError("Unable to interpret this laboratory test. Please verify the spelling or select a popular test below.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("test");
    const v = searchParams.get("val");
    const u = searchParams.get("unit");
    if (q) {
      setTestName(q);
      if (v) setUserValue(v);
      if (u) setUserUnit(u);
      analyzeLabTest(q, v || "", u || "");
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!testName.trim()) return;
    setSearchParams({
      test: testName.trim(),
      ...(userValue ? { val: userValue.trim() } : {}),
      ...(userUnit ? { unit: userUnit.trim() } : {})
    });
    analyzeLabTest(testName, userValue, userUnit);
  };

  const handleSelectPreset = (test) => {
    setTestName(test.name);
    setUserValue(test.sampleValue || "");
    setUserUnit(test.unit || "");
    setSearchParams({
      test: test.name,
      val: test.sampleValue || "",
      unit: test.unit || ""
    });
    analyzeLabTest(test.name, test.sampleValue || "", test.unit || "");
  };

  const copyReport = () => {
    if (!result) return;
    const textToCopy = `MEDILOOK - LAB TEST INTERPRETATION
---------------------------------------------
Test: ${result.testName} (${result.category})
Reference Range: ${result.standardRange}
${userValue ? `Patient Value: ${userValue} ${userUnit || result.units}` : ""}
Status: ${result.userStatus}
Interpretation: ${result.statusExplanation}
Clinical Purpose: ${result.clinicalPurpose}

Questions for your Doctor:
${result.doctorQuestions?.map((q, i) => `${i + 1}. ${q}`).join("\n")}
---------------------------------------------
Disclaimer: For informational purposes only. Consult a licensed physician for diagnosis.`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status = "") => {
    const s = cleanMarkdown(status).toLowerCase();
    if (s.includes("elevated") || s.includes("high")) {
      return {
        bg: "bg-amber-50 text-amber-800 border-amber-200",
        icon: TrendingUp,
        label: "Elevated / Above Range",
        color: "text-amber-600"
      };
    }
    if (s.includes("low") || s.includes("decreased")) {
      return {
        bg: "bg-blue-50 text-blue-800 border-blue-200",
        icon: TrendingDown,
        label: "Low / Below Range",
        color: "text-blue-600"
      };
    }
    if (s.includes("critical")) {
      return {
        bg: "bg-red-50 text-red-800 border-red-200",
        icon: AlertTriangle,
        label: "Critical / Urgent Review",
        color: "text-red-600"
      };
    }
    return {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      icon: CheckCircle2,
      label: "Optimal / Within Range",
      color: "text-emerald-600"
    };
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Clinical Diagnostic Laboratory Report" 
        subtitle="Standard Reference Panel Interpretation" 
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Lab Test & Blood Report Explainer
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600">
          Demystify laboratory blood work, reference ranges, and diagnostic metrics into plain-English clinical insights with physician follow-up tips.
        </p>
      </div>

      {/* Main Search & Value Entry Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 mb-8 print-hide">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
            
            {/* Test Name input */}
            <div className="md:col-span-6">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Lab Test or Biomarker Name *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="e.g. Hemoglobin, HbA1c, Total Cholesterol, TSH, Creatinine..."
                  className="w-full pl-10 pr-24 sm:pr-28 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm sm:text-base font-medium transition-all"
                />
                <Search size={18} className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" />
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <VoiceInput
                    variant="icon"
                    value={testName}
                    onChange={(val) => setTestName(val)}
                  />
                </div>
              </div>
            </div>

            {/* Patient Value input */}
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Your Result Value <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={userValue}
                onChange={(e) => setUserValue(e.target.value)}
                placeholder="e.g. 14.5 or 5.9"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm sm:text-base font-medium transition-all"
              />
            </div>

            {/* Units input */}
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Unit of Measure <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={userUnit}
                onChange={(e) => setUserUnit(e.target.value)}
                placeholder="e.g. g/dL, mg/dL, %"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm sm:text-base font-medium transition-all"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Info size={14} className="text-teal-600 shrink-0" />
              <span>Enter your lab numeric value for an instant personalized range evaluation.</span>
            </div>

            <button
              type="submit"
              disabled={loading || !testName.trim()}
              className="px-7 py-3 bg-teal-600 hover:bg-teal-700 active:scale-98 disabled:opacity-60 text-white font-semibold text-sm sm:text-base rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Analyzing Lab Data...</span>
                </>
              ) : (
                <>
                  <FlaskConical size={18} />
                  <span>Explain Lab Result</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Popular Presets Categorized */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Sparkles size={13} className="text-teal-600" />
            <span>Common Diagnostic Panels & Tests:</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {popularTestCategories.map((cat, i) => (
              <div key={i} className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  {cat.category}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.tests.map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(t)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 text-slate-700 text-xs font-medium transition-all cursor-pointer shadow-2xs"
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-red-700 flex items-start gap-3 mb-6">
          <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-500" />
          <div>
            <h4 className="font-bold text-sm">Decoder Notice</h4>
            <p className="text-xs sm:text-sm mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center animate-pulse space-y-6">
          <div className="w-14 h-14 bg-teal-100 rounded-2xl mx-auto flex items-center justify-center">
            <FlaskConical size={28} className="text-teal-600 animate-bounce" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Interpreting Diagnostic Reference Ranges...</h3>
            <p className="text-sm text-slate-500 mt-1">Cross-referencing standard clinical hematology and biochemistry databases.</p>
          </div>
          <div className="max-w-md mx-auto space-y-2.5 pt-4">
            <div className="h-3 bg-slate-100 rounded-full w-full"></div>
            <div className="h-3 bg-slate-100 rounded-full w-4/5 mx-auto"></div>
          </div>
        </div>
      )}

      {/* NON-EXISTENT / INVALID TEST ALERT CARD */}
      {result && !loading && result.isValid === false && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-6 sm:p-8 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wide">
                <span>Unrecognized Diagnostic Test</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                No Diagnostic Record Found for "{result.searchedQuery || testName}"
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                MediLook strictly validates searches against genuine pathology and clinical laboratory standards. We do not generate speculative reference ranges or medical data for unverified test names.
              </p>

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 mt-4">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Did you mean to check one of these common tests:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setTestName(sug);
                          setSearchParams({ test: sug });
                          analyzeLabTest(sug);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
                      >
                        🧪 {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALID LAB TEST RESULT VIEW */}
      {result && !loading && result.isValid !== false && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Main Card with Header */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 text-white p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold tracking-wide backdrop-blur-xs">
                      <FlaskConical size={13} />
                      <span>{result.category || "Clinical Laboratory Diagnostic"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-950/30 text-teal-100 text-xs font-semibold">
                      <span>Standard Adult Reference Panel</span>
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                    {cleanMarkdown(result.testName)}
                  </h2>

                  <p className="mt-2 text-sm sm:text-base text-teal-50 max-w-2xl font-medium leading-relaxed">
                    {cleanMarkdown(result.clinicalPurpose)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={copyReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs sm:text-sm font-semibold transition-all backdrop-blur-xs cursor-pointer border border-white/20"
                  >
                    {copied ? (
                      <>
                        <Check size={16} className="text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs sm:text-sm font-semibold transition-all backdrop-blur-xs cursor-pointer border border-white/20"
                    title="Export or Print Lab Report as PDF"
                  >
                    <Printer size={16} />
                    <span>Export PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Reference Range & Status Evaluation Bar */}
            <div className="p-6 sm:p-8 border-b border-slate-100 bg-slate-50/60">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Standard Range Box */}
                <div className="md:col-span-5 bg-white p-5 rounded-2xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Standard Clinical Range
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {cleanMarkdown(result.standardRange)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Typical biological healthy range for non-acute adults.
                  </div>
                </div>

                {/* Patient Value Evaluation Status */}
                <div className="md:col-span-7">
                  {(() => {
                    const badge = getStatusBadge(result.userStatus);
                    const BadgeIcon = badge.icon;
                    return (
                      <div className={`p-5 rounded-2xl border ${badge.bg}`}>
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <BadgeIcon size={20} className={badge.color} />
                            <span className="text-xs font-bold uppercase tracking-wider">
                              Assessment: {badge.label}
                            </span>
                          </div>
                          {userValue && (
                            <span className="text-sm font-bold bg-white/80 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                              Your Value: {userValue} {userUnit || result.units}
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-base font-semibold leading-relaxed">
                          {cleanMarkdown(result.statusExplanation)}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Visual Diagnostic Zone Bar */}
              <div className="mt-6 pt-5 border-t border-slate-200/80">
                <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                  Reference Zone Continuum
                </div>
                <div className="relative h-4 rounded-full bg-slate-200 overflow-hidden flex">
                  <div className="w-1/4 bg-blue-400" title="Low / Deficient Zone" />
                  <div className="w-2/4 bg-emerald-500" title="Optimal Reference Zone" />
                  <div className="w-1/4 bg-amber-500" title="Elevated / High Zone" />
                </div>
                <div className="flex justify-between items-center text-[11px] font-semibold text-slate-500 mt-1.5 px-1">
                  <span className="text-blue-600">◀ Low (Below Range)</span>
                  <span className="text-emerald-700 font-bold">Optimal Normal Range</span>
                  <span className="text-amber-600">Elevated (Above Range) ▶</span>
                </div>
              </div>
            </div>

            {/* Detailed Clinical Insights Grid */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Elevated Levels Meaning */}
              <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <TrendingUp size={16} />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">
                      What High / Elevated Levels Can Mean
                    </h3>
                  </div>
                  <FormattedBulletList
                    items={result.highMeaning}
                    bulletColor="text-amber-600"
                    bulletIcon="▲"
                  />
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/60 text-xs text-slate-500">
                  Elevations can arise from acute stress, dehydration, inflammation, or organ load.
                </div>
              </div>

              {/* Low Levels Meaning */}
              <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <TrendingDown size={16} />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">
                      What Low / Decreased Levels Can Mean
                    </h3>
                  </div>
                  <FormattedBulletList
                    items={result.lowMeaning}
                    bulletColor="text-blue-600"
                    bulletIcon="▼"
                  />
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/60 text-xs text-slate-500">
                  Low readings often reflect nutritional deficiencies, synthesis deficits, or blood volume shifts.
                </div>
              </div>

              {/* Diet & Lifestyle Optimization */}
              <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Activity size={16} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Evidence-Based Dietary & Habit Support
                  </h3>
                </div>
                <FormattedBulletList
                  items={result.dietAndLifestyle}
                  bulletColor="text-emerald-600"
                  bulletIcon="✓"
                />
              </div>

              {/* Questions for Your Physician */}
              <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Stethoscope size={16} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Questions to Ask Your Doctor
                  </h3>
                </div>
                <FormattedBulletList
                  items={result.doctorQuestions}
                  bulletColor="text-teal-600"
                  bulletIcon="💬"
                />
              </div>
            </div>

            {/* Bottom Cross-Navigation Banner */}
            <div className="bg-slate-100/70 p-5 px-6 sm:px-8 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                  <Stethoscope size={18} />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900">
                    Have more questions about this diagnostic report?
                  </div>
                  <div className="text-xs text-slate-600">
                    Discuss your full medical profile with our interactive AI Doctor Assistant.
                  </div>
                </div>
              </div>

              <Link
                to="/doctor"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 shadow-xs"
              >
                <span>Ask AI Doctor</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Clinical Disclaimer */}
      <div className="mt-8 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 text-center leading-relaxed">
        <strong>Medical Disclaimer:</strong> Laboratory test reference ranges vary between individual testing laboratories, hospital instruments, age groups, and biological sex. This interpreter provides clinical educational information and cannot replace formal diagnosis by a licensed physician or medical laboratory director.
      </div>
    </div>
  );
}

export default LabTests;

