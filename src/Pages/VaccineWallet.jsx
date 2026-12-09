import { useState, useEffect } from "react";
import {
  Syringe,
  Plus,
  Trash2,
  Printer,
  Copy,
  Check,
  Plane,
  Sparkles,
  RotateCcw,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock
} from "lucide-react";
import { model } from "../Config/Gemini";
import { cleanMarkdown } from "../Utils/textFormatter";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const STORAGE_KEY = "medilook_vaccines_v1";

const VACCINE_PRESETS = [
  { name: "Tetanus / Tdap Booster", intervalYears: 10 },
  { name: "Annual Influenza (Flu)", intervalYears: 1 },
  { name: "COVID-19 Booster", intervalYears: 1 },
  { name: "Hepatitis B", intervalYears: 0 },
  { name: "MMR (Measles, Mumps, Rubella)", intervalYears: 0 },
  { name: "HPV (Human Papillomavirus)", intervalYears: 0 },
  { name: "Pneumococcal", intervalYears: 5 },
  { name: "Typhoid (Travel)", intervalYears: 3 },
];

function computeNextDue(dateTaken, intervalYears) {
  if (!dateTaken || !intervalYears) return "";
  const d = new Date(dateTaken);
  if (Number.isNaN(d.getTime())) return "";
  d.setFullYear(d.getFullYear() + intervalYears);
  return d.toISOString().slice(0, 10);
}

function getDueStatus(nextDueDate) {
  if (!nextDueDate) return { label: "Series / Lifelong", tone: "slate" };
  const today = new Date();
  const due = new Date(nextDueDate);
  const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: "Booster Overdue", tone: "rose" };
  if (diffDays <= 45) return { label: `Due in ${diffDays}d`, tone: "amber" };
  return { label: "Up to Date", tone: "emerald" };
}

export default function VaccineWallet() {
  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [name, setName] = useState(VACCINE_PRESETS[0].name);
  const [dateTaken, setDateTaken] = useState(new Date().toISOString().slice(0, 10));
  const [nextDue, setNextDue] = useState(() =>
    computeNextDue(new Date().toISOString().slice(0, 10), VACCINE_PRESETS[0].intervalYears)
  );
  const [doseNote, setDoseNote] = useState("");
  const [copied, setCopied] = useState(false);

  // Travel vaccine advisor state
  const [destination, setDestination] = useState("");
  const [travelAdvice, setTravelAdvice] = useState(null);
  const [travelLoading, setTravelLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const handleSelectPreset = (presetName) => {
    setName(presetName);
    const preset = VACCINE_PRESETS.find((p) => p.name === presetName);
    if (preset) {
      setNextDue(computeNextDue(dateTaken, preset.intervalYears));
    }
  };

  const handleDateChange = (val) => {
    setDateTaken(val);
    const preset = VACCINE_PRESETS.find((p) => p.name === name);
    if (preset) {
      setNextDue(computeNextDue(val, preset.intervalYears));
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || !dateTaken) return;
    const entry = {
      id: Date.now().toString(),
      name: name.trim(),
      dateTaken,
      nextDue: nextDue || "",
      doseNote: doseNote.trim(),
    };
    setRecords((prev) => [entry, ...prev]);
    setDoseNote("");
  };

  const handleDelete = (id) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const copySummary = () => {
    const text =
      records.length === 0
        ? "No vaccination records saved yet."
        : `MediLook Vaccination Wallet:\n${records
            .map((r) => `• ${r.name} — Taken: ${r.dateTaken}${r.nextDue ? ` | Next Due: ${r.nextDue}` : ""}`)
            .join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const checkTravelVaccines = async (e) => {
    e.preventDefault();
    if (!destination.trim()) return;
    try {
      setTravelLoading(true);
      setTravelAdvice(null);
      const prompt = `
You are a travel medicine specialist.
A traveler is visiting: "${destination.trim()}".
List required and recommended travel vaccinations/boosters in valid JSON only (no markdown, no asterisks):
{
  "destination": "${destination.trim()}",
  "summary": "1-sentence travel immunization overview.",
  "vaccines": [
    { "name": "Vaccine name", "priority": "Required / Recommended / Routine Booster", "timing": "e.g., At least 2-4 weeks before travel" }
  ]
}
`;
      const res = await model.generateContent(prompt);
      const raw = res.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
      setTravelAdvice(JSON.parse(raw));
    } catch {
      setTravelAdvice({ destination, summary: "Unable to fetch travel vaccine guidance right now.", vaccines: [] });
    } finally {
      setTravelLoading(false);
    }
  };

  const overdueCount = records.filter((r) => getDueStatus(r.nextDue).tone === "rose").length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <MedicalReportHeader
        title="Immunization & Booster Wallet"
        subtitle="Personal Vaccination Record & Due-Date Tracker"
      />

      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Vaccination &amp; Booster Wallet
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Keep your vaccination dates in one place, track upcoming booster due dates automatically, and check travel vaccine requirements.
        </p>
      </div>

      {/* Add Vaccine Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-6 space-y-5 print-hide"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">Log Vaccination or Booster</h2>
          <div className="flex flex-wrap gap-1.5">
            {VACCINE_PRESETS.slice(0, 4).map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => handleSelectPreset(p.name)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  name === p.name
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50"
                }`}
              >
                {p.name.split(" (")[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Vaccine Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Tetanus / Tdap Booster"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Date Taken
            </label>
            <input
              type="date"
              value={dateTaken}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Next Booster Due (Optional)
            </label>
            <input
              type="date"
              value={nextDue}
              onChange={(e) => setNextDue(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={doseNote}
            onChange={(e) => setDoseNote(e.target.value)}
            placeholder="Optional note (e.g., Dose 2, Clinic name, Lot #)"
            className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs cursor-pointer"
          >
            <Plus size={16} />
            <span>Save to Wallet</span>
          </button>
        </div>
      </form>

      {/* Saved Vaccine Records */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Your Immunization Record ({records.length})
            </h2>
            <p className="text-xs text-slate-500">
              {overdueCount > 0
                ? `${overdueCount} booster${overdueCount > 1 ? "s" : ""} overdue — review below.`
                : "Track booster windows and export a clean record anytime."}
            </p>
          </div>

          <div className="flex items-center gap-2 print-hide">
            <button
              type="button"
              onClick={copySummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold cursor-pointer"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              <span>{copied ? "Copied!" : "Copy Record"}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No vaccinations logged yet. Add your first shot or booster above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {records.map((rec) => {
              const status = getDueStatus(rec.nextDue);
              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">{rec.name}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          status.tone === "rose"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : status.tone === "amber"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : status.tone === "emerald"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {status.tone === "rose" ? (
                          <AlertTriangle size={11} />
                        ) : status.tone === "amber" ? (
                          <Clock size={11} />
                        ) : (
                          <CheckCircle2 size={11} />
                        )}
                        <span>{status.label}</span>
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-slate-400" />
                        Taken: <strong>{rec.dateTaken}</strong>
                      </span>
                      {rec.nextDue && (
                        <span>
                          Next Due: <strong>{rec.nextDue}</strong>
                        </span>
                      )}
                    </div>

                    {rec.doseNote && (
                      <p className="text-xs text-slate-500 font-medium">{rec.doseNote}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(rec.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer print-hide"
                    title="Delete record"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Travel Vaccine Checker */}
      <form
        onSubmit={checkTravelVaccines}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 sm:p-7 space-y-4 print-hide"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Plane size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Travel Vaccine &amp; Destination Checker</h3>
            <p className="text-xs text-slate-500">Enter a country or region to see recommended or required travel immunizations.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g., Thailand, Kenya, Brazil, United Kingdom..."
            className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={travelLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {travelLoading ? <RotateCcw size={15} className="animate-spin" /> : <Sparkles size={15} />}
            <span>{travelLoading ? "Checking..." : "Check Destination"}</span>
          </button>
        </div>

        {travelAdvice && (
          <div className="rounded-2xl bg-blue-50/40 border border-blue-100 p-4 space-y-3">
            <p className="text-sm font-medium text-slate-800">{cleanMarkdown(travelAdvice.summary)}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(travelAdvice.vaccines || []).map((v, i) => (
                <div key={i} className="rounded-xl bg-white border border-blue-100 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                    <span>{cleanMarkdown(v.name)}</span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px]">
                      {cleanMarkdown(v.priority)}
                    </span>
                  </div>
                  <div className="text-slate-600 mt-1">{cleanMarkdown(v.timing)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
