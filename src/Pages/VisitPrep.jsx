import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Printer,
  Copy,
  Check,
  RotateCcw,
  Stethoscope,
  Pill,
  FileText,
  AlertCircle,
  MessageSquarePlus,
  ShieldCheck
} from "lucide-react";
import { model } from "../Config/Gemini";
import { useAuth } from "../Context/AuthContext";
import { cleanMarkdown } from "../Utils/textFormatter";
import MedicalReportHeader from "../Components/MedicalReportHeader";

const VISIT_TYPES = [
  "General Checkup",
  "New Symptoms",
  "Lab Report Review",
  "Medication Review",
  "Chronic Condition Follow-Up"
];

export default function VisitPrep() {
  const { isAuthenticated, user, authFetch } = useAuth();

  const [visitType, setVisitType] = useState("General Checkup");
  const [concern, setConcern] = useState("");
  const [vaultContext, setVaultContext] = useState({
    meds: [],
    scans: [],
    consults: []
  });
  const [loadingContext, setLoadingContext] = useState(Boolean(isAuthenticated));

  const [brief, setBrief] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [checkedQuestions, setCheckedQuestions] = useState({});
  const [doctorNotes, setDoctorNotes] = useState({});

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    authFetch("/api/vault/overview")
      .then((data) => {
        if (!active) return;
        setVaultContext({
          meds: data.medRoutine?.medications || [],
          scans: data.recentScans || [],
          consults: data.recentConsults || []
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingContext(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, authFetch]);

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    try {
      setGenerating(true);
      setError(null);
      setCheckedQuestions({});
      setDoctorNotes({});

      const profileSummary = user?.clinicalProfile
        ? `Age: ${user.clinicalProfile.age || "Not set"}, Blood Group: ${user.clinicalProfile.bloodGroup || "Not set"}, Allergies: ${user.clinicalProfile.allergies || "None"}, Chronic Conditions: ${user.clinicalProfile.chronicConditions || "None"}`
        : "Guest patient (no saved profile)";

      const medsList =
        vaultContext.meds.length > 0
          ? vaultContext.meds.map((m) => `${m.name} (${m.dose || "standard"})`).join(", ")
          : "None listed";

      const recentScanSummary =
        vaultContext.scans.length > 0
          ? vaultContext.scans
              .slice(0, 3)
              .map((s) => `${s.documentType || "Report"}: ${s.title || s.diagnosis || "Saved scan"}`)
              .join("; ")
          : "None";

      const recentConsultSummary =
        vaultContext.consults.length > 0
          ? vaultContext.consults
              .slice(0, 2)
              .map((c) => c.title || c.chiefComplaint || "Previous AI consult")
              .join("; ")
          : "None";

      const prompt = `
You are an experienced clinical patient advocate helping a patient prepare for a focused 10-minute doctor appointment.
Generate a structured, concise "10-Minute Doctor Visit Brief".

Patient Context:
- Visit Type: ${visitType}
- Primary Concern / Reason for Visit: ${concern.trim() || "Routine clinical review"}
- Clinical Profile: ${profileSummary}
- Active Medications: ${medsList}
- Recent Scans / Labs: ${recentScanSummary}
- Recent Symptom Topics: ${recentConsultSummary}

Return ONLY valid JSON matching this exact schema (no markdown, no asterisks):
{
  "openingSummary": "A crisp 2-sentence script the patient can read aloud in 30 seconds to open the appointment clearly.",
  "questions": [
    {
      "question": "Specific, direct question 1 for the doctor",
      "whyItMatters": "Short 1-sentence reason why asking this helps care",
      "priority": "High"
    },
    {
      "question": "Specific, direct question 2",
      "whyItMatters": "Short 1-sentence reason",
      "priority": "High"
    },
    {
      "question": "Specific, direct question 3",
      "whyItMatters": "Short 1-sentence reason",
      "priority": "Important"
    },
    {
      "question": "Specific, direct question 4",
      "whyItMatters": "Short 1-sentence reason",
      "priority": "Important"
    },
    {
      "question": "Specific, direct question 5",
      "whyItMatters": "Short 1-sentence reason",
      "priority": "Helpful"
    }
  ],
  "checklist": [
    "Item 1 to bring or mention (e.g., current medication list or fasting lab slip)",
    "Item 2 to bring or mention",
    "Item 3 to bring or mention"
  ]
}
`;
      const response = await model.generateContent(prompt);
      const text = response.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(text);
      setBrief(parsed);
    } catch (err) {
      console.error("Visit prep error:", err);
      setError("Unable to generate your visit brief right now. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleQuestion = (idx) => {
    setCheckedQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const copyBrief = () => {
    if (!brief) return;
    const qs = (brief.questions || [])
      .map((q, i) => `${i + 1}. ${q.question}${doctorNotes[i] ? `\n   Notes: ${doctorNotes[i]}` : ""}`)
      .join("\n");
    const text = `10-MINUTE DOCTOR VISIT BRIEF (${visitType})\n\n30-Second Summary:\n${brief.openingSummary}\n\nTop Questions:\n${qs}\n\n(Generated by MediLook)`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <MedicalReportHeader
        title="10-Minute Doctor Visit Brief"
        subtitle="Targeted Clinical Questions & Appointment Checklist"
      />

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          10-Minute Doctor Visit Prep
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Turn your symptoms, medications, and reports into the top 5 questions to ask your doctor — with an interactive appointment checklist.
        </p>
      </div>

      {/* Input / Context Card */}
      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-6 space-y-5 print-hide"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Customize Your Visit Brief
            </h2>
            <p className="text-xs text-slate-500">
              {isAuthenticated
                ? loadingContext
                  ? "Loading your Medical Vault context..."
                  : `Synced with your Vault: ${vaultContext.meds.length} meds, ${vaultContext.scans.length} scans, ${vaultContext.consults.length} consults`
                : "Sign in to auto-include your Medical Vault meds, scans, and allergies, or enter your concern below."}
            </p>
          </div>
          {isAuthenticated && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold self-start sm:self-auto">
              <ShieldCheck size={14} />
              <span>Vault Context Ready</span>
            </span>
          )}
        </div>

        {/* Visit Type Chips */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Appointment Type
          </label>
          <div className="flex flex-wrap gap-2">
            {VISIT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setVisitType(type)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                  visitType === type
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-200"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Main Concern */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Main Concern, Symptoms, or Goal for This Visit
          </label>
          <textarea
            rows={3}
            value={concern}
            onChange={(e) => setConcern(e.target.value)}
            placeholder="e.g., Persistent morning fatigue for 2 weeks, checking whether my Vitamin D or Metformin dose needs adjustment..."
            className="w-full rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {!isAuthenticated && (
            <Link
              to="/auth"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
            >
              Sign in to auto-include your MedClock &amp; Lab Scans
            </Link>
          )}
          <button
            type="submit"
            disabled={generating}
            className="ml-auto inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            {generating ? (
              <>
                <RotateCcw size={17} className="animate-spin" />
                <span>Preparing Brief...</span>
              </>
            ) : (
              <>
                <Sparkles size={17} />
                <span>Generate 10-Min Visit Brief</span>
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

      {/* Generated Brief */}
      {brief && !generating && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Opening Summary + Toolbar */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Stethoscope size={22} />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {visitType}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      30-Second Opening Summary
                    </h2>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 sm:p-5 text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
                {cleanMarkdown(brief.openingSummary)}
              </div>
            </div>

            <div className="px-6 sm:px-8 py-3.5 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 print-hide">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyBrief}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                  <span>{copied ? "Copied!" : "Copy Brief & Notes"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  <Printer size={15} />
                  <span>Print / Export PDF</span>
                </button>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Check off questions &amp; jot notes live during your appointment
              </span>
            </div>
          </div>

          {/* Top 5 Interactive Questions */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <MessageSquarePlus size={20} className="text-emerald-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  Top 5 Questions to Ask Your Doctor
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-500">
                {Object.values(checkedQuestions).filter(Boolean).length} / {(brief.questions || []).length} asked
              </span>
            </div>

            <div className="space-y-4">
              {(brief.questions || []).map((item, idx) => {
                const isDone = Boolean(checkedQuestions[idx]);
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                      isDone
                        ? "bg-emerald-50/40 border-emerald-200"
                        : "bg-slate-50/50 border-slate-200/80"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleQuestion(idx)}
                        className="mt-0.5 text-emerald-600 hover:scale-105 transition-transform cursor-pointer shrink-0 print-hide"
                        title="Mark question as asked"
                      >
                        {isDone ? <CheckCircle2 size={21} /> : <Circle size={21} className="text-slate-400" />}
                      </button>

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4
                            className={`text-sm sm:text-base font-bold ${
                              isDone ? "line-through text-slate-500" : "text-slate-900"
                            }`}
                          >
                            {idx + 1}. {cleanMarkdown(item.question)}
                          </h4>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                              item.priority === "High"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-teal-50 text-teal-700 border border-teal-200"
                            }`}
                          >
                            {cleanMarkdown(item.priority) || "Important"}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600">
                          <strong className="text-slate-700">Why ask:</strong> {cleanMarkdown(item.whyItMatters)}
                        </p>

                        <input
                          type="text"
                          value={doctorNotes[idx] || ""}
                          onChange={(e) =>
                            setDoctorNotes((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          placeholder="Jot down your doctor's answer here..."
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-400 print-hide"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* What to Bring Checklist */}
          {brief.checklist && brief.checklist.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 sm:p-7">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base mb-3">
                <FileText size={18} className="text-teal-600" />
                <span>What to Bring &amp; Mention</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-700">
                {brief.checklist.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 font-medium">
                    <Pill size={15} className="text-emerald-600 shrink-0 mt-1" />
                    <span>{cleanMarkdown(c)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
