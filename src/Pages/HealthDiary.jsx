import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Sparkles,
  RotateCcw,
  Printer,
  HeartPulse,
  Droplets,
  Flame,
  TrendingUp
} from "lucide-react";
import { model } from "../Config/Gemini";
import { cleanMarkdown } from "../Utils/textFormatter";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const DIARY_KEY = "medilook_health_diary_v1";

const TRIGGERS = [
  "Missed Dose",
  "Low Sleep (<6h)",
  "High Stress",
  "Salty / Heavy Meal",
  "Dehydration",
  "Caffeine",
  "Weather / Dust"
];

function classifyEntry(entry) {
  if (entry.type === "bp") {
    const sys = Number(entry.systolic);
    const dia = Number(entry.diastolic);
    if (sys >= 140 || dia >= 90) return { label: "High (Stage 2)", tone: "rose" };
    if (sys >= 130 || dia >= 80) return { label: "Elevated / Stage 1", tone: "amber" };
    if (sys < 90 || dia < 60) return { label: "Low BP", tone: "amber" };
    return { label: "Normal", tone: "emerald" };
  }
  if (entry.type === "sugar") {
    const val = Number(entry.glucose);
    if (val < 70) return { label: "Low (Hypo)", tone: "rose" };
    if (entry.mealState === "Fasting") {
      if (val >= 126) return { label: "High (Fasting)", tone: "rose" };
      if (val >= 100) return { label: "Borderline", tone: "amber" };
      return { label: "Normal", tone: "emerald" };
    }
    if (val >= 200) return { label: "High (Post-Meal)", tone: "rose" };
    if (val >= 140) return { label: "Borderline", tone: "amber" };
    return { label: "Normal", tone: "emerald" };
  }
  const sev = Number(entry.severity || 5);
  if (sev >= 7) return { label: `Severe (${sev}/10)`, tone: "rose" };
  if (sev >= 4) return { label: `Moderate (${sev}/10)`, tone: "amber" };
  return { label: `Mild (${sev}/10)`, tone: "emerald" };
}

export default function HealthDiary() {
  const [entries, setEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(DIARY_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [type, setType] = useState("bp"); // "bp" | "sugar" | "flare"
  const [systolic, setSystolic] = useState("120");
  const [diastolic, setDiastolic] = useState("80");
  const [glucose, setGlucose] = useState("105");
  const [mealState, setMealState] = useState("Fasting");
  const [flareName, setFlareName] = useState("Migraine");
  const [severity, setSeverity] = useState("5");
  const [selectedTriggers, setSelectedTriggers] = useState([]);
  const [note, setNote] = useState("");

  const [aiPattern, setAiPattern] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    localStorage.setItem(DIARY_KEY, JSON.stringify(entries));
  }, [entries]);

  const toggleTrigger = (t) => {
    setSelectedTriggers((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const handleLog = (e) => {
    e.preventDefault();
    const newEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      type,
      systolic: type === "bp" ? systolic : undefined,
      diastolic: type === "bp" ? diastolic : undefined,
      glucose: type === "sugar" ? glucose : undefined,
      mealState: type === "sugar" ? mealState : undefined,
      flareName: type === "flare" ? flareName.trim() || "Symptom Flare" : undefined,
      severity: type === "flare" ? severity : undefined,
      triggers: selectedTriggers,
      note: note.trim(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setSelectedTriggers([]);
    setNote("");
  };

  const handleDelete = (id) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const detectPatterns = async () => {
    if (entries.length === 0) return;
    try {
      setAnalyzing(true);
      setAiPattern(null);
      const formatted = entries
        .slice(0, 20)
        .map((e) => {
          const d = new Date(e.timestamp).toLocaleString();
          const val =
            e.type === "bp"
              ? `BP ${e.systolic}/${e.diastolic} mmHg`
              : e.type === "sugar"
              ? `Sugar ${e.glucose} mg/dL (${e.mealState})`
              : `Flare: ${e.flareName} (${e.severity}/10)`;
          return `${d} | ${val} | Triggers: ${e.triggers?.join(", ") || "None"} | Note: ${e.note || "-"}`;
        })
        .join("\n");

      const prompt = `
You are a clinical health analyst.
Analyze these recent patient diary logs and spot practical trigger patterns (no markdown, no asterisks).
Logs:
${formatted}

Return ONLY valid JSON:
{
  "headline": "1-sentence summary of the clearest pattern or stability",
  "patterns": ["Pattern 1", "Pattern 2"],
  "actionTip": "1 practical next step to discuss with a doctor or adjust daily"
}
`;
      const res = await model.generateContent(prompt);
      const raw = res.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
      setAiPattern(JSON.parse(raw));
    } catch {
      setAiPattern({
        headline: "Unable to analyze patterns right now. Please try again.",
        patterns: [],
        actionTip: "",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const bpEntries = entries.filter((e) => e.type === "bp");
  const avgSys =
    bpEntries.length > 0
      ? Math.round(bpEntries.reduce((acc, e) => acc + Number(e.systolic || 0), 0) / bpEntries.length)
      : null;
  const avgDia =
    bpEntries.length > 0
      ? Math.round(bpEntries.reduce((acc, e) => acc + Number(e.diastolic || 0), 0) / bpEntries.length)
      : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <MedicalReportHeader
        title="BP, Blood Sugar & Flare-Up Trigger Diary"
        subtitle="Longitudinal Vitals & Trigger Correlation Log"
      />

      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          BP, Sugar &amp; Flare-Up Diary
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Log blood pressure, glucose readings, or symptom flare-ups with 1-tap trigger tags to spot hidden patterns before your next checkup.
        </p>
      </div>

      {/* Quick Logger */}
      <form
        onSubmit={handleLog}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-6 space-y-5 print-hide"
      >
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setType("bp")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-all ${
              type === "bp"
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-rose-50"
            }`}
          >
            <HeartPulse size={15} />
            <span>Blood Pressure</span>
          </button>

          <button
            type="button"
            onClick={() => setType("sugar")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-all ${
              type === "sugar"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
            }`}
          >
            <Droplets size={15} />
            <span>Blood Sugar</span>
          </button>

          <button
            type="button"
            onClick={() => setType("flare")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-all ${
              type === "flare"
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50"
            }`}
          >
            <Flame size={15} />
            <span>Flare-Up / Symptom</span>
          </button>
        </div>

        {/* Inputs by Type */}
        {type === "bp" && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Systolic (Top mmHg)
              </label>
              <input
                type="number"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Diastolic (Bottom mmHg)
              </label>
              <input
                type="number"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900"
              />
            </div>
          </div>
        )}

        {type === "sugar" && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Glucose (mg/dL)
              </label>
              <input
                type="number"
                value={glucose}
                onChange={(e) => setGlucose(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Timing
              </label>
              <select
                value={mealState}
                onChange={(e) => setMealState(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900"
              >
                <option>Fasting</option>
                <option>Post-Meal (2h)</option>
                <option>Random</option>
              </select>
            </div>
          </div>
        )}

        {type === "flare" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Condition / Symptom
              </label>
              <input
                type="text"
                value={flareName}
                onChange={(e) => setFlareName(e.target.value)}
                placeholder="e.g., Migraine, Asthma Wheeze, Acidity"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Severity (1–10): {severity}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full accent-amber-600 mt-2"
              />
            </div>
          </div>
        )}

        {/* Trigger Tags */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Possible Triggers Today (Optional)
          </label>
          <div className="flex flex-wrap gap-2">
            {TRIGGERS.map((t) => {
              const active = selectedTriggers.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTrigger(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                    active
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional quick note..."
            className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer shadow-xs"
          >
            <Plus size={16} />
            <span>Log Entry</span>
          </button>
        </div>
      </form>

      {/* Summary + AI Pattern Detector */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Logged Readings &amp; Flare-Ups ({entries.length})
            </h2>
            {avgSys && avgDia && (
              <p className="text-xs text-slate-500 mt-0.5">
                Average BP across {bpEntries.length} readings: <strong>{avgSys}/{avgDia} mmHg</strong>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 print-hide">
            <button
              type="button"
              onClick={detectPatterns}
              disabled={analyzing || entries.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {analyzing ? <RotateCcw size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>{analyzing ? "Analyzing..." : "Detect Trigger Patterns"}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold cursor-pointer"
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {aiPattern && (
          <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <TrendingUp size={16} className="text-emerald-600" />
              <span>{cleanMarkdown(aiPattern.headline)}</span>
            </div>
            {(aiPattern.patterns || []).length > 0 && (
              <ul className="space-y-1 text-xs sm:text-sm text-slate-700">
                {aiPattern.patterns.map((p, idx) => (
                  <li key={idx} className="flex items-start gap-2 font-medium">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{cleanMarkdown(p)}</span>
                  </li>
                ))}
              </ul>
            )}
            {aiPattern.actionTip && (
              <p className="text-xs font-semibold text-emerald-800 pt-1">
                Tip: {cleanMarkdown(aiPattern.actionTip)}
              </p>
            )}
          </div>
        )}

        {entries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No readings logged yet. Use the logger above to record your first reading.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {entries.map((item) => {
              const badge = classifyEntry(item);
              return (
                <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                        {item.type === "bp"
                          ? `${item.systolic}/${item.diastolic} mmHg`
                          : item.type === "sugar"
                          ? `${item.glucose} mg/dL (${item.mealState})`
                          : item.flareName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          badge.tone === "rose"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : badge.tone === "amber"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>

                    {item.triggers?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.triggers.map((tr) => (
                          <span key={tr} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                            {tr}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.note && <p className="text-xs text-slate-600">{item.note}</p>}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer print-hide"
                    title="Delete entry"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
