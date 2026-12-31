import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  ScanLine,
  Clock,
  Bot,
  Trash2,
  User,
  FileText,
  Pill,
  FlaskConical,
  Save,
  Check,
  LogOut,
  ArrowRight,
  AlertCircle,
  HeartPulse,
  Layers,
  Eye,
  X,
  CheckCircle2,
  Activity,
  LayoutDashboard,
  Plus,
  ClipboardList,
  QrCode,
  Search
} from "lucide-react";
import { useAuth } from "../Context/AuthContext";
import { useDebounce } from "../Hooks/useDebounce";

const BLOOD_GROUPS = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const HEALTH_TOOL_ROUTES = {
  "Calories & Macros": "/health-tools/calories",
  "BMI Calculator": "/health-tools/bmi",
  "Daily Hydration": "/health-tools/water",
  "Ideal Body Weight": "/health-tools/ideal-weight",
  "Body Fat Estimator": "/health-tools/body-fat",
  "Heart Rate Zones": "/health-tools/heart-rate",
  "Pediatric Dosage": "/health-tools/pediatric-dosage",
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function MedicalVault() {
  const navigate = useNavigate();
  const { user, logout, authFetch, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [scans, setScans] = useState([]);
  const [scansPagination, setScansPagination] = useState({ page: 1, hasMore: false, total: 0 });
  const [scanSearch, setScanSearch] = useState("");
  const debouncedScanSearch = useDebounce(scanSearch, 300);
  const [loadingMoreScans, setLoadingMoreScans] = useState(false);
  const [medClockMeds, setMedClockMeds] = useState([]);
  const [doctorHistory, setDoctorHistory] = useState([]);
  const [healthLogs, setHealthLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedScan, setSelectedScan] = useState(null);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    age: user?.clinicalProfile?.age || "",
    bloodGroup: user?.clinicalProfile?.bloodGroup || "",
    allergies: user?.clinicalProfile?.allergies || "",
    chronicConditions: user?.clinicalProfile?.chronicConditions || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadVaultData() {
      try {
        setLoading(true);
        const [scansRes, medRes, docRes, healthRes] = await Promise.all([
          authFetch("/api/vault/scans?page=1&limit=12"),
          authFetch("/api/vault/medclock"),
          authFetch("/api/vault/doctor-history?page=1&limit=30"),
          authFetch("/api/vault/health-logs?page=1&limit=20"),
        ]);
        if (!active) return;
        setScans(scansRes.scans || []);
        setScansPagination(scansRes.pagination || { page: 1, hasMore: false, total: (scansRes.scans || []).length });
        setMedClockMeds(medRes.medications || []);
        setDoctorHistory(docRes.history || []);
        setHealthLogs(healthRes.logs || []);
      } catch (err) {
        if (active) setError(err.message || "Failed to load vault data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadVaultData();
    return () => {
      active = false;
    };
  }, [authFetch]);

  useEffect(() => {
    let active = true;
    async function fetchFilteredScans() {
      try {
        const qParam = debouncedScanSearch.trim()
          ? `&q=${encodeURIComponent(debouncedScanSearch.trim())}`
          : "";
        const res = await authFetch(`/api/vault/scans?page=1&limit=12${qParam}`);
        if (!active) return;
        setScans(res.scans || []);
        setScansPagination(res.pagination || { page: 1, hasMore: false, total: (res.scans || []).length });
      } catch {
        // Keep current list on transient search failure
      }
    }
    if (!loading) {
      fetchFilteredScans();
    }
    return () => {
      active = false;
    };
  }, [debouncedScanSearch, authFetch, loading]);

  const handleLoadMoreScans = async () => {
    if (!scansPagination.hasMore || loadingMoreScans) return;
    try {
      setLoadingMoreScans(true);
      const nextPage = scansPagination.page + 1;
      const qParam = debouncedScanSearch.trim()
        ? `&q=${encodeURIComponent(debouncedScanSearch.trim())}`
        : "";
      const res = await authFetch(`/api/vault/scans?page=${nextPage}&limit=12${qParam}`);
      setScans((prev) => [...prev, ...(res.scans || [])]);
      setScansPagination(res.pagination || { page: nextPage, hasMore: false, total: scans.length });
    } catch (err) {
      setError(err.message || "Failed to load more scans.");
    } finally {
      setLoadingMoreScans(false);
    }
  };

  const handleDeleteScan = async (id) => {
    try {
      await authFetch(`/api/vault/scans/${id}`, { method: "DELETE" });
      setScans((prev) => prev.filter((s) => s._id !== id));
      if (selectedScan?._id === id) setSelectedScan(null);
      refreshProfile();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClearDoctorHistory = async () => {
    try {
      await authFetch("/api/vault/doctor-history", { method: "DELETE" });
      setDoctorHistory([]);
      refreshProfile();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteHealthLog = async (id) => {
    try {
      await authFetch(`/api/vault/health-logs/${id}`, { method: "DELETE" });
      setHealthLogs((prev) => prev.filter((l) => l._id !== id));
      refreshProfile();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await authFetch("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify(profile),
      });
      await refreshProfile();
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const firstName = user?.name?.split(" ")[0] || "Member";

  const navItems = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "scans", label: "Scans & Radiology", icon: ScanLine, count: scans.length },
    { id: "medclock", label: "MedClock Routine", icon: Clock, count: medClockMeds.length },
    { id: "metrics", label: "Health Metrics", icon: Activity, count: healthLogs.length },
    { id: "doctor", label: "AI Doctor History", icon: Bot, count: doctorHistory.length },
    { id: "profile", label: "Clinical Profile", icon: User },
  ];

  const kpiCards = [
    {
      id: "scans",
      label: "Scans & Reports",
      value: scans.length,
      sub: scans.length ? "Reports archived" : "Ready to scan",
      icon: ScanLine,
      iconBg: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60",
      borderHover: "hover:border-emerald-300",
    },
    {
      id: "medclock",
      label: "MedClock Doses",
      value: medClockMeds.length,
      sub: medClockMeds.length ? "Active schedule" : "No active doses",
      icon: Clock,
      iconBg: "bg-teal-50 text-teal-600 ring-1 ring-teal-200/60",
      borderHover: "hover:border-teal-300",
    },
    {
      id: "metrics",
      label: "Health Metrics",
      value: healthLogs.length,
      sub: healthLogs.length ? "Tracked logs" : "Run a calculator",
      icon: Activity,
      iconBg: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/60",
      borderHover: "hover:border-violet-300",
    },
    {
      id: "doctor",
      label: "Doctor Consults",
      value: doctorHistory.length,
      sub: doctorHistory.length ? "Saved transcripts" : "Ask AI Doctor",
      icon: Bot,
      iconBg: "bg-sky-50 text-sky-600 ring-1 ring-sky-200/60",
      borderHover: "hover:border-sky-300",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
      {/* Scan Detail Modal */}
      {selectedScan && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedScan(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wide">
                  {selectedScan.radiologyFindings?.modality || selectedScan.documentType}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1.5">
                  {selectedScan.fileName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Archived on {new Date(selectedScan.createdAt).toLocaleString()}
                  {selectedScan.doctorOrClinic ? ` • ${selectedScan.doctorOrClinic}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {selectedScan.overallSummary && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-slate-700 leading-relaxed">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Clinical Summary
                </span>
                {selectedScan.overallSummary}
              </div>
            )}

            {selectedScan.radiologyFindings && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-800">
                  Radiology Findings ({selectedScan.radiologyFindings.anatomicalRegion || "Scan"})
                </div>
                {selectedScan.radiologyFindings.overallImpression && (
                  <p className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 text-sm text-slate-800 font-medium">
                    {selectedScan.radiologyFindings.overallImpression}
                  </p>
                )}
              </div>
            )}

            {selectedScan.prescribedMedicines?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Prescribed Medications ({selectedScan.prescribedMedicines.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedScan.prescribedMedicines.map((m, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-teal-50/60 border border-teal-200/80 text-xs">
                      <div className="font-bold text-slate-900">{m.brandName || m.genericName}</div>
                      <div className="text-slate-600 mt-0.5">
                        {m.dosage} • {m.frequency}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedScan.labBiomarkers?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  Lab Biomarkers ({selectedScan.labBiomarkers.length})
                </div>
                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden text-xs">
                  {selectedScan.labBiomarkers.map((b, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3.5 py-2.5 bg-white">
                      <span className="font-semibold text-slate-800">{b.testName}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{b.measuredValue}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT SIDEBAR: Patient Card + Navigation */}
        <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 space-y-5">
            {/* User Identity */}
            <div className="flex items-center gap-3.5">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || "User"}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-emerald-100 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-lg font-extrabold flex items-center justify-center shadow-xs shrink-0">
                  {(user?.name?.[0] || "M").toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-extrabold text-slate-900 text-base truncate">
                  {user?.name || "Member"}
                </h2>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>

            {/* Emergency Quick Vitals Strip */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span>Health Summary</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className="text-emerald-700 hover:underline cursor-pointer normal-case font-semibold"
                >
                  Edit
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-bold">
                  <HeartPulse size={12} />
                  {profile.bloodGroup || "Blood: --"}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold">
                  Age: {profile.age || "--"}
                </span>
              </div>
              {profile.allergies && (
                <p className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200/70 rounded-lg px-2.5 py-1 font-medium truncate">
                  Allergies: {profile.allergies}
                </p>
              )}
            </div>

            {/* Sidebar Links */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === "number" && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-700 text-xs font-bold transition-all cursor-pointer"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* RIGHT WORKSPACE: Header + KPIs (Overview only) + Dynamic Views */}
        <div className="lg:col-span-9 space-y-6">
          
          {activeTab === "overview" && (
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-7">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Personal Health Workspace
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                    {getGreeting()}, {firstName}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/scan"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all"
                  >
                    <Plus size={16} />
                    <span>Scan Document</span>
                  </Link>
                  <Link
                    to="/doctor"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs sm:text-sm font-bold transition-all"
                  >
                    <Bot size={16} className="text-emerald-600" />
                    <span>Ask AI Doctor</span>
                  </Link>
                  <Link
                    to="/visit-prep"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-800 text-xs sm:text-sm font-bold transition-all"
                  >
                    <ClipboardList size={16} className="text-emerald-600" />
                    <span>Visit Prep</span>
                  </Link>
                  <Link
                    to="/emergency-pass"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold transition-all"
                  >
                    <QrCode size={16} className="text-rose-600" />
                    <span>Emergency QR</span>
                  </Link>
                </div>
              </div>

              {/* 4 Interactive KPI Cards */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 mt-6">
                {kpiCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setActiveTab(card.id)}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer group bg-white border-slate-200/90 ${card.borderHover} hover:shadow-xs`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                          <Icon size={19} />
                        </div>
                        <ArrowRight size={14} className="text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 leading-none">
                        {card.value}
                      </div>
                      <div className="text-xs font-bold text-slate-700 mt-1.5">
                        {card.label}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {card.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2.5">
              <AlertCircle size={18} className="text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-14 text-center space-y-3">
              <div className="w-10 h-10 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-500">Loading your health workspace...</p>
            </div>
          ) : (
            <>
              {/* 0. DASHBOARD OVERVIEW TAB */}
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  
                  {/* Recent Scans Widget */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <ScanLine size={18} />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base">
                          Recent Scans &amp; Labs
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("scans")}
                        className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        View all
                      </button>
                    </div>

                    {scans.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Upload prescriptions, blood panels, X-Rays, CT scans, or MRIs to automatically archive reports here.
                        </p>
                        <Link
                          to="/scan"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                        >
                          <span>Launch Scan Rx</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {scans.slice(0, 2).map((scan) => (
                          <div
                            key={scan._id}
                            onClick={() => navigate("/scan", { state: { savedScan: scan } })}
                            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/80 hover:border-emerald-200 transition-all cursor-pointer flex items-center justify-between gap-3"
                            title="Open full scan report in Scan Rx"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">
                                {scan.fileName}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {scan.radiologyFindings?.modality || scan.documentType} •{" "}
                                {new Date(scan.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                            <ArrowRight size={15} className="text-emerald-600 shrink-0" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Latest Doctor Consultation Widget */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                          <Bot size={18} />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base">
                          Latest AI Doctor Consult
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("doctor")}
                        className="text-xs font-bold text-sky-700 hover:underline cursor-pointer"
                      >
                        View all
                      </button>
                    </div>

                    {doctorHistory.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Consult MediLook&apos;s AI Doctor anytime for symptom guidance and clinical next steps.
                        </p>
                        <Link
                          to="/doctor"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-800"
                        >
                          <span>Start Consultation</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    ) : (
                      <div
                        onClick={() => navigate("/doctor")}
                        className="p-4 rounded-2xl bg-slate-50 hover:bg-sky-50/50 border border-slate-200/80 hover:border-sky-200 transition-all cursor-pointer space-y-1.5"
                        title="Open full consultation in Ask AI Doctor"
                      >
                        <div className="text-[11px] font-bold text-emerald-700">
                          {new Date(doctorHistory[doctorHistory.length - 1].createdAt).toLocaleString()}
                        </div>
                        <p className="text-xs font-bold text-slate-900 line-clamp-1">
                          {doctorHistory[doctorHistory.length - 1].question}
                        </p>
                        {doctorHistory[doctorHistory.length - 1].aiResponse?.answer && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {doctorHistory[doctorHistory.length - 1].aiResponse.answer}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* MedClock Routine Widget */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                          <Clock size={18} />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base">
                          24h MedClock Schedule
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("medclock")}
                        className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>

                    {medClockMeds.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Align your daily medications with morning, mealtime, and bedtime windows.
                        </p>
                        <Link
                          to="/medclock"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
                        >
                          <span>Build 24h Routine</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {medClockMeds.slice(0, 3).map((m, idx) => (
                          <div
                            key={idx}
                            onClick={() => navigate("/medclock")}
                            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-teal-50/60 border border-slate-200/80 hover:border-teal-200 transition-all cursor-pointer text-xs"
                            title="Open full schedule in MedClock"
                          >
                            <span className="font-bold text-slate-800 truncate">{m.name}</span>
                            <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-bold text-[10px] uppercase shrink-0">
                              {m.slot}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Health Metrics Widget */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                          <Activity size={18} />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base">
                          Latest Health Metrics
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("metrics")}
                        className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                      >
                        View all
                      </button>
                    </div>

                    {healthLogs.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Calculate BMI, Hydration, Body Fat, Calories, or Heart Rate Zones to start tracking trends.
                        </p>
                        <Link
                          to="/health-tools"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-800"
                        >
                          <span>Open Health Calculators</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {healthLogs.slice(0, 3).map((log) => (
                          <div
                            key={log._id}
                            onClick={() =>
                              navigate(HEALTH_TOOL_ROUTES[log.toolType] || "/health-tools", {
                                state: { savedLog: log },
                              })
                            }
                            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-violet-50/60 border border-slate-200/80 hover:border-violet-200 transition-all cursor-pointer text-xs"
                            title={`Open full ${log.toolType} view`}
                          >
                            <span className="font-semibold text-slate-600">{log.toolType}</span>
                            <span className="font-extrabold text-slate-900">{log.summaryValue}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* 1. SAVED SCANS TAB */}
              {activeTab === "scans" && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        Prescriptions, Lab Reports &amp; Radiology Archive
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Every document analyzed in Scan Rx is automatically organized here.
                      </p>
                    </div>
                    <Link
                      to="/scan"
                      className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all"
                    >
                      <ScanLine size={16} />
                      <span>Scan New Document</span>
                    </Link>
                  </div>

                  {/* Debounced Scan Search */}
                  <div className="relative max-w-md">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={scanSearch}
                      onChange={(e) => setScanSearch(e.target.value)}
                      placeholder="Search saved scans by name, clinic, or summary..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                    />
                  </div>

                  {scans.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-10 shadow-2xs">
                      <div className="max-w-xl mx-auto text-center space-y-2 mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                          <FileText size={24} />
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          Build Your Digital Health Archive
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                          Upload any handwritten prescription, blood panel, or imaging scan in Scan Rx and MediLook will extract and archive every clinical detail here automatically.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
                        <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2.5">
                            <Pill size={18} />
                          </div>
                          <h4 className="font-bold text-sm text-slate-900">Prescriptions (Rx)</h4>
                          <p className="text-xs text-slate-500 mt-1">
                            Extracts medications, dosages, meal timing &amp; drug interactions.
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                          <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-2.5">
                            <FlaskConical size={18} />
                          </div>
                          <h4 className="font-bold text-sm text-slate-900">Blood &amp; Lab Panels</h4>
                          <p className="text-xs text-slate-500 mt-1">
                            Decodes biomarkers, reference intervals &amp; high/low flags.
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                          <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-2.5">
                            <Layers size={18} />
                          </div>
                          <h4 className="font-bold text-sm text-slate-900">X-Ray, CT &amp; MRI</h4>
                          <p className="text-xs text-slate-500 mt-1">
                            Summarizes anatomical observations &amp; radiologist impressions.
                          </p>
                        </div>
                      </div>

                      <div className="text-center">
                        <Link
                          to="/scan"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-all"
                        >
                          <span>Open Scan Rx &amp; Radiology</span>
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {scans.map((scan) => (
                        <div
                          key={scan._id}
                          className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-300 p-5 shadow-2xs transition-all flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase">
                                  {scan.radiologyFindings?.modality || scan.documentType}
                                </span>
                                <h3 className="font-bold text-slate-900 mt-1.5 text-base">
                                  {scan.fileName}
                                </h3>
                                <p className="text-xs text-slate-500">
                                  {new Date(scan.createdAt).toLocaleString()}
                                  {scan.doctorOrClinic ? ` • ${scan.doctorOrClinic}` : ""}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteScan(scan._id)}
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete saved scan"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            {scan.overallSummary && (
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                                {scan.overallSummary}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                            <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                              {scan.prescribedMedicines?.length > 0 && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800">
                                  <Pill size={12} />
                                  {scan.prescribedMedicines.length} Meds
                                </span>
                              )}
                              {scan.labBiomarkers?.length > 0 && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800">
                                  <FlaskConical size={12} />
                                  {scan.labBiomarkers.length} Labs
                                </span>
                              )}
                              {scan.radiologyFindings && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800">
                                  <ScanLine size={12} />
                                  {scan.radiologyFindings.anatomicalRegion || "Radiology"}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setSelectedScan(scan)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                              >
                                <Eye size={13} />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => navigate("/scan", { state: { savedScan: scan } })}
                                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer shrink-0"
                              >
                                <span>Open Full View</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {scansPagination.hasMore && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={handleLoadMoreScans}
                        disabled={loadingMoreScans}
                        className="px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
                      >
                        {loadingMoreScans ? "Loading more..." : "Load More Scans"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 2. SYNCED MEDCLOCK TAB */}
              {activeTab === "medclock" && (
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        Synced 24h MedClock Schedule
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Synced securely to your account and automatically restored whenever you open MedClock.
                      </p>
                    </div>
                    <Link
                      to="/medclock"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold self-start shadow-xs"
                    >
                      <Clock size={15} />
                      <span>Manage in MedClock</span>
                    </Link>
                  </div>

                  {medClockMeds.length === 0 ? (
                    <div className="py-10 text-center space-y-3 border-t border-slate-100">
                      <Clock size={30} className="mx-auto text-teal-400" />
                      <h3 className="font-bold text-slate-800">No active routine synced yet</h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                        Organize your morning, midday, evening, and bedtime doses in MedClock and save your schedule here.
                      </p>
                      <Link
                        to="/medclock"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold"
                      >
                        <span>Build 24h Routine</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {medClockMeds.map((med, i) => (
                        <div
                          key={i}
                          onClick={() => navigate("/medclock")}
                          className="p-4 rounded-2xl bg-slate-50/80 hover:bg-teal-50/60 border border-slate-200/90 hover:border-teal-300 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                        >
                          <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wide">
                              {med.slot}
                            </span>
                            <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                              {med.name}
                            </h4>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {med.dose} • {med.food}
                            </p>
                          </div>
                          <ArrowRight size={15} className="text-slate-300 group-hover:text-teal-700 shrink-0 transition-colors" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 3. HEALTH METRICS TAB */}
              {activeTab === "metrics" && (
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        Saved Health &amp; Calculator Metrics
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Calculations from BMI, Hydration, Body Fat, Calories, Heart Rate Zones, Ideal Weight &amp; Pediatric Dosage are automatically logged here.
                      </p>
                    </div>
                    <Link
                      to="/health-tools"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold self-start shadow-xs"
                    >
                      <Activity size={15} />
                      <span>Open Calculators</span>
                    </Link>
                  </div>

                  {healthLogs.length === 0 ? (
                    <div className="py-10 text-center space-y-3 border-t border-slate-100">
                      <Activity size={30} className="mx-auto text-violet-400" />
                      <h3 className="font-bold text-slate-800">No saved metrics yet</h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                        Use any Health Calculator while signed in and your metrics will be tracked automatically here over time.
                      </p>
                      <Link
                        to="/health-tools"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold"
                      >
                        <span>Launch Health Tools</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {healthLogs.map((log) => (
                        <div
                          key={log._id}
                          onClick={() =>
                            navigate(HEALTH_TOOL_ROUTES[log.toolType] || "/health-tools", {
                              state: { savedLog: log },
                            })
                          }
                          className="p-4 rounded-2xl bg-slate-50/80 hover:bg-violet-50/50 border border-slate-200/90 hover:border-violet-300 transition-all cursor-pointer flex items-start justify-between gap-3 group"
                        >
                          <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 text-[10px] font-bold uppercase tracking-wide">
                              {log.toolType}
                            </span>
                            <div className="text-lg font-extrabold text-slate-900 mt-1.5">
                              {log.summaryValue}
                            </div>
                            {log.status && (
                              <div className="text-xs font-semibold text-emerald-700 mt-0.5">
                                {log.status}
                              </div>
                            )}
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1.5">
                              <span>{new Date(log.createdAt).toLocaleString()}</span>
                              <span className="text-violet-700 font-bold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5">
                                Open full view <ArrowRight size={11} />
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteHealthLog(log._id);
                            }}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete health log"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4. AI DOCTOR HISTORY TAB */}
              {activeTab === "doctor" && (
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        Saved AI Doctor Consultations
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Private clinical Q&amp;A transcripts tied to your account.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {doctorHistory.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearDoctorHistory}
                          className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                        >
                          Clear History
                        </button>
                      )}
                      <Link
                        to="/doctor"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                      >
                        <Bot size={15} />
                        <span>Open AI Doctor</span>
                      </Link>
                    </div>
                  </div>

                  {doctorHistory.length === 0 ? (
                    <div className="py-10 text-center space-y-3 border-t border-slate-100">
                      <Bot size={30} className="mx-auto text-sky-400" />
                      <h3 className="font-bold text-slate-800">No consultations recorded yet</h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                        Ask MediLook&apos;s AI Doctor about symptoms, medications, or test results and your conversations will be preserved here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {doctorHistory.map((item) => (
                        <div
                          key={item._id}
                          onClick={() => navigate("/doctor")}
                          className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 hover:bg-sky-50/50 border border-slate-200/90 hover:border-sky-300 transition-all cursor-pointer space-y-2.5 group"
                        >
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                              <CheckCircle2 size={13} />
                              Patient Inquiry
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <span>{new Date(item.createdAt).toLocaleString()}</span>
                              <ArrowRight size={13} className="text-sky-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </span>
                          </div>
                          <p className="font-bold text-sm text-slate-900">{item.question}</p>
                          {item.aiResponse?.answer && (
                            <p className="text-xs sm:text-sm text-slate-600 pt-2.5 border-t border-slate-200/70 leading-relaxed">
                              <span className="font-bold text-slate-800">Clinical Guidance: </span>
                              {item.aiResponse.answer}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 5. CLINICAL PROFILE TAB */}
              {activeTab === "profile" && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleSaveProfile}
                    className="xl:col-span-8 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-2xs"
                  >
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                        <ShieldCheck size={20} className="text-emerald-600" />
                        <span>Personal Clinical Profile</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Saved securely to your private account for emergency reference and personal record keeping.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Age
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., 28 years"
                          value={profile.age}
                          onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Blood Group
                        </label>
                        <select
                          value={profile.bloodGroup}
                          onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        >
                          <option value="">Select blood group</option>
                          {BLOOD_GROUPS.filter(Boolean).map((bg) => (
                            <option key={bg} value={bg}>
                              {bg}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Known Allergies
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Penicillin, Peanuts"
                          value={profile.allergies}
                          onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Chronic Conditions &amp; Medical Notes
                      </label>
                      <textarea
                        rows={3}
                        placeholder="e.g., Mild Asthma, Type 2 Diabetes"
                        value={profile.chronicConditions}
                        onChange={(e) => setProfile({ ...profile, chronicConditions: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-all"
                      >
                        {profileSaved ? <Check size={16} /> : <Save size={16} />}
                        <span>
                          {savingProfile
                            ? "Saving..."
                            : profileSaved
                            ? "Changes Saved"
                            : "Save Clinical Profile"}
                        </span>
                      </button>
                    </div>
                  </form>

                  {/* Emergency Medical ID Card Preview */}
                  <div className="xl:col-span-4 bg-white rounded-3xl border border-rose-200/90 p-6 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <HeartPulse size={19} />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">Emergency Medical ID</h3>
                        <p className="text-[11px] text-slate-500">Quick-glance health summary</p>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500 font-semibold">Patient</span>
                        <span className="font-bold text-slate-900">{profile.name || user?.name}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500 font-semibold">Blood Group</span>
                        <span className="font-bold text-rose-700">{profile.bloodGroup || "Not set"}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500 font-semibold">Age</span>
                        <span className="font-bold text-slate-900">{profile.age || "Not set"}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100">
                        <span className="text-slate-500 font-semibold block mb-1">Allergies</span>
                        <span className="font-semibold text-amber-800">
                          {profile.allergies || "None recorded"}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-100">
                        <span className="text-slate-500 font-semibold block mb-1">Conditions</span>
                        <span className="font-semibold text-slate-700">
                          {profile.chronicConditions || "None recorded"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
