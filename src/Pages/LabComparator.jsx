import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FlaskConical,
  TrendingUp,
  TrendingDown,
  Minus,
  Upload,
  Sparkles,
  RotateCcw,
  Printer,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ClipboardList,
  FolderHeart,
  FileText
} from "lucide-react";
import { model } from "../Config/Gemini";
import { useAuth } from "../Context/AuthContext";
import { cleanMarkdown } from "../Utils/textFormatter";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const SAMPLE_BEFORE = `Date: Jan 10, 2026
HbA1c: 7.6 % (High)
Fasting Blood Glucose: 148 mg/dL (High)
Vitamin D (25-OH): 14 ng/mL (Deficient)
LDL Cholesterol: 142 mg/dL (Borderline High)
TSH: 3.1 mIU/L (Normal)`;

const SAMPLE_AFTER = `Date: Apr 12, 2026
HbA1c: 6.5 % (Borderline / Improved)
Fasting Blood Glucose: 112 mg/dL (Improved)
Vitamin D (25-OH): 29 ng/mL (Insufficient / Improving)
LDL Cholesterol: 118 mg/dL (Near Optimal)
TSH: 4.8 mIU/L (Slightly Elevated)`;

function fileToInlinePart(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result || "").split(",")[1];
      resolve({ inlineData: { data: base64, mimeType: file.type } });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatSavedScanAsText(scan) {
  if (!scan) return "";
  const lines = [
    `Title: ${scan.title || scan.documentType || "Lab Report"}`,
    scan.documentDate ? `Date: ${scan.documentDate}` : "",
    scan.diagnosis ? `Diagnosis/Impression: ${scan.diagnosis}` : "",
  ];
  if (Array.isArray(scan.labBiomarkers) && scan.labBiomarkers.length > 0) {
    lines.push("Biomarkers:");
    scan.labBiomarkers.forEach((b) => {
      lines.push(`- ${b.testName}: ${b.measuredValue} (${b.status || "recorded"})`);
    });
  }
  if (scan.clinicalAdvice) {
    lines.push(`Notes: ${scan.clinicalAdvice}`);
  }
  return lines.filter(Boolean).join("\n");
}

export default function LabComparator() {
  const { isAuthenticated, authFetch } = useAuth();

  const [savedScans, setSavedScans] = useState([]);
  const [beforeText, setBeforeText] = useState("");
  const [afterText, setAfterText] = useState("");
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);

  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    authFetch("/api/vault/scans")
      .then((data) => {
        if (Array.isArray(data.scans)) {
          setSavedScans(data.scans);
        }
      })
      .catch(() => {});
  }, [isAuthenticated, authFetch]);

  const handleLoadDemo = () => {
    setBeforeFile(null);
    setAfterFile(null);
    setBeforeText(SAMPLE_BEFORE);
    setAfterText(SAMPLE_AFTER);
    setError(null);
  };

  const handleCompare = async (e) => {
    if (e) e.preventDefault();
    const hasBefore = Boolean(beforeText.trim() || beforeFile);
    const hasAfter = Boolean(afterText.trim() || afterFile);

    if (!hasBefore || !hasAfter) {
      setError("Please provide both a Before (baseline) report and an After (latest) report.");
      return;
    }

    try {
      setComparing(true);
      setError(null);
      setResult(null);

      const promptParts = [
        `You are an expert clinical pathologist and patient educator.
Compare the BEFORE (baseline) lab report against the AFTER (latest) lab report and produce a clear, accurate Plain-English Delta comparison.

Return ONLY valid JSON matching this exact schema (no markdown, no asterisks):
{
  "overallTrend": "Improving",
  "summary": "2-sentence plain-English summary of what improved overall and what still needs attention.",
  "comparisons": [
    {
      "biomarker": "Test name (e.g., HbA1c)",
      "beforeValue": "Value & unit from Before report",
      "afterValue": "Value & unit from After report",
      "direction": "improved",
      "statusAfter": "Normal / Borderline / High / Low",
      "plainEnglishNote": "Short 1-sentence explanation of what changed (under 18 words)."
    }
  ],
  "improvedHighlights": [
    "Key positive improvement 1",
    "Key positive improvement 2"
  ],
  "attentionItems": [
    "Biomarker that worsened or needs follow-up 1"
  ],
  "nextSteps": [
    "Practical follow-up action or doctor question 1",
    "Practical follow-up action or doctor question 2"
  ]
}

Rules:
- "overallTrend" must be one of: "Improving", "Mixed", or "Needs Attention".
- "direction" must be one of: "improved", "worsened", or "stable".
- Only include biomarkers present in the provided reports; never fabricate values.`
      ];

      promptParts.push("\n--- BEFORE REPORT (BASELINE) ---");
      if (beforeText.trim()) promptParts.push(beforeText.trim());
      if (beforeFile) promptParts.push(await fileToInlinePart(beforeFile));

      promptParts.push("\n--- AFTER REPORT (LATEST) ---");
      if (afterText.trim()) promptParts.push(afterText.trim());
      if (afterFile) promptParts.push(await fileToInlinePart(afterFile));

      const response = await model.generateContent(promptParts);
      const raw = response.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(raw);
      setResult(parsed);
    } catch (err) {
      console.error("Lab comparison error:", err);
      setError("Unable to compare these reports right now. Please check the inputs or try clearer text/images.");
    } finally {
      setComparing(false);
    }
  };

  const improvedCount = (result?.comparisons || []).filter((c) => c.direction === "improved").length;
  const worsenedCount = (result?.comparisons || []).filter((c) => c.direction === "worsened").length;
  const stableCount = (result?.comparisons || []).filter((c) => c.direction === "stable").length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <MedicalReportHeader
        title="Before vs After Lab Report Comparison"
        subtitle="Longitudinal Biomarker Delta & Clinical Trend Analysis"
      />

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Before vs After Lab Comparator
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Compare two blood panels or lab reports side by side to see what improved, what worsened, and what to discuss with your doctor.
        </p>
      </div>

      {/* Input Panel */}
      <form
        onSubmit={handleCompare}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-6 space-y-6 print-hide"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Select or Upload Two Reports
            </h2>
            <p className="text-xs text-slate-500">
              Pick saved scans from your Medical Vault, upload report images/PDFs, or paste lab values.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadDemo}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            Load Sample Demo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* BEFORE REPORT */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-200/80 text-slate-800 text-xs font-bold uppercase tracking-wider">
                1. Before (Baseline)
              </span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload size={13} />
                <span>{beforeFile ? beforeFile.name.slice(0, 16) : "Upload File"}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setBeforeFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {savedScans.length > 0 && (
              <select
                defaultValue=""
                onChange={(e) => {
                  const scan = savedScans.find((s) => s._id === e.target.value);
                  if (scan) setBeforeText(formatSavedScanAsText(scan));
                }}
                className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-500"
              >
                <option value="">Load from Medical Vault scans...</option>
                {savedScans.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.title || s.documentType} ({new Date(s.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            )}

            <textarea
              rows={5}
              value={beforeText}
              onChange={(e) => setBeforeText(e.target.value)}
              placeholder="Paste earlier lab results here (e.g., HbA1c: 7.6%, Vitamin D: 14 ng/mL)..."
              className="w-full rounded-xl bg-white border border-slate-200 p-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* AFTER REPORT */}
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                2. After (Latest)
              </span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload size={13} />
                <span>{afterFile ? afterFile.name.slice(0, 16) : "Upload File"}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setAfterFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {savedScans.length > 0 && (
              <select
                defaultValue=""
                onChange={(e) => {
                  const scan = savedScans.find((s) => s._id === e.target.value);
                  if (scan) setAfterText(formatSavedScanAsText(scan));
                }}
                className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-500"
              >
                <option value="">Load from Medical Vault scans...</option>
                {savedScans.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.title || s.documentType} ({new Date(s.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            )}

            <textarea
              rows={5}
              value={afterText}
              onChange={(e) => setAfterText(e.target.value)}
              placeholder="Paste newer lab results here (e.g., HbA1c: 6.5%, Vitamin D: 29 ng/mL)..."
              className="w-full rounded-xl bg-white border border-slate-200 p-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {!isAuthenticated ? (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
            >
              <FolderHeart size={14} />
              <span>Sign in to pick directly from saved Vault lab scans</span>
            </Link>
          ) : (
            <span className="text-xs text-slate-500 font-medium">
              {savedScans.length} saved Vault {savedScans.length === 1 ? "report" : "reports"} available
            </span>
          )}

          <button
            type="submit"
            disabled={comparing}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            {comparing ? (
              <>
                <RotateCcw size={17} className="animate-spin" />
                <span>Analyzing Delta...</span>
              </>
            ) : (
              <>
                <Sparkles size={17} />
                <span>Compare Lab Reports</span>
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800 flex items-center gap-2 mb-6">
          <AlertCircle size={18} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Comparison Results */}
      {result && !comparing && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Executive Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                      result.overallTrend === "Improving"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : result.overallTrend === "Needs Attention"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    {result.overallTrend === "Improving" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    <span>Overall Trend: {cleanMarkdown(result.overallTrend)}</span>
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Biomarker Delta Report
                  </h2>
                </div>

                <div className="grid grid-cols-3 gap-2.5 shrink-0">
                  <div className="px-3 py-2 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
                    <div className="text-lg font-extrabold text-emerald-700">{improvedCount}</div>
                    <div className="text-[11px] font-bold text-emerald-800">Improved</div>
                  </div>
                  <div className="px-3 py-2 rounded-2xl bg-rose-50 border border-rose-100 text-center">
                    <div className="text-lg font-extrabold text-rose-700">{worsenedCount}</div>
                    <div className="text-[11px] font-bold text-rose-800">Watch</div>
                  </div>
                  <div className="px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <div className="text-lg font-extrabold text-slate-700">{stableCount}</div>
                    <div className="text-[11px] font-bold text-slate-600">Stable</div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
                {cleanMarkdown(result.summary)}
              </div>
            </div>

            <div className="px-6 sm:px-8 py-3.5 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 print-hide">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
              >
                <Printer size={15} />
                <span>Print / Export PDF</span>
              </button>

              <Link
                to="/visit-prep"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs"
              >
                <ClipboardList size={15} />
                <span>Prepare 10-Min Doctor Visit</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Biomarker Comparison Cards */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center gap-2">
              <FileText size={18} className="text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                Side-by-Side Biomarker Changes
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {(result.comparisons || []).map((item, idx) => {
                const dir = item.direction;
                return (
                  <div key={idx} className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm sm:text-base">
                          {cleanMarkdown(item.biomarker)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            dir === "improved"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : dir === "worsened"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {dir === "improved" ? (
                            <TrendingUp size={12} />
                          ) : dir === "worsened" ? (
                            <TrendingDown size={12} />
                          ) : (
                            <Minus size={12} />
                          )}
                          <span>{dir}</span>
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {cleanMarkdown(item.plainEnglishNote)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 bg-slate-50 border border-slate-200/80 rounded-2xl px-4 py-2.5">
                      <div>
                        <div className="text-[10px] font-bold uppercase text-slate-400">Before</div>
                        <div className="text-xs sm:text-sm font-bold text-slate-600">
                          {cleanMarkdown(item.beforeValue)}
                        </div>
                      </div>
                      <ArrowRight size={15} className="text-slate-400" />
                      <div>
                        <div className="text-[10px] font-bold uppercase text-slate-400">After</div>
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {cleanMarkdown(item.afterValue)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Highlights & Next Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-emerald-200/80 p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm sm:text-base">
                <CheckCircle2 size={18} className="text-emerald-600" />
                <span>Key Improvements</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {(result.improvedHighlights || []).map((h, i) => (
                  <li key={i} className="flex items-start gap-2 font-medium">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{cleanMarkdown(h)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200/80 p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm sm:text-base">
                <AlertCircle size={18} className="text-amber-600" />
                <span>Items to Follow Up</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {[...(result.attentionItems || []), ...(result.nextSteps || [])].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 font-medium">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{cleanMarkdown(item)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
