import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Search, 
  Pill, 
  Activity, 
  Stethoscope, 
  Leaf, 
  Calculator, 
  Bot, 
  ArrowRight, 
  ShieldAlert,
  Sparkles,
  HeartPulse,
  FlaskConical,
  ScanLine,
  Clock
} from "lucide-react";
import VoiceInput from "./VoiceInput";

function Hero() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("medicine");
  const [searchQuery, setSearchQuery] = useState("");

  const searchTabs = [
    { id: "medicine", label: "Medicines", icon: Pill, path: "/medicine", placeholder: "Search medicine (e.g., Paracetamol, Amoxicillin, Metformin)..." },
    { id: "scan", label: "Scan Rx", icon: ScanLine, path: "/scan", placeholder: "Upload or photograph a prescription, lab report, X-Ray, CT, or MRI..." },
    { id: "interactions", label: "Interactions", icon: ShieldAlert, path: "/interactions", placeholder: "Check drug or food combinations (e.g., Warfarin + Ibuprofen, Metformin + Alcohol)..." },
    { id: "disease", label: "Diseases", icon: Activity, path: "/disease", placeholder: "Search disease (e.g., Type 2 Diabetes, Hypertension, Asthma)..." },
    { id: "symptoms", label: "Symptoms", icon: Stethoscope, path: "/symptoms", placeholder: "Describe symptoms or explore our interactive Body Map..." },
    { id: "medclock", label: "MedClock", icon: Clock, path: "/medclock", placeholder: "Build 24h routine (e.g., Atorvastatin, Pantoprazole, Metformin)..." },
    { id: "firstaid", label: "First Aid", icon: HeartPulse, path: "/first-aid", placeholder: "Emergency triage protocol (e.g., CPR, Choking, Bleeding, Stroke)..." },
    { id: "labtests", label: "Lab Tests", icon: FlaskConical, path: "/lab-tests", placeholder: "Search lab test or blood panel (e.g., Hemoglobin, HbA1c, Cholesterol, TSH)..." },
    { id: "remedies", label: "Remedies", icon: Leaf, path: "/remedies", placeholder: "Search health condition for natural home remedies..." },
    { id: "tools", label: "Calculators", icon: Calculator, path: "/health-tools", placeholder: "Explore BMI, Pediatric Dosage, Calorie, and Hydration tools..." },
  ];

  const currentTab = searchTabs.find(tab => tab.id === activeTab) || searchTabs[0];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (activeTab === "scan") {
      navigate("/scan");
      return;
    }
    if (activeTab === "medclock") {
      navigate(searchQuery.trim() ? `/medclock?meds=${encodeURIComponent(searchQuery.trim())}` : "/medclock");
      return;
    }
    if (activeTab === "firstaid") {
      navigate(searchQuery.trim() ? `/first-aid?q=${encodeURIComponent(searchQuery.trim())}` : "/first-aid");
      return;
    }
    if (!searchQuery.trim() && activeTab !== "tools") {
      navigate(currentTab.path);
      return;
    }
    const queryParam = activeTab === "labtests" ? "test" : "q";
    navigate(`${currentTab.path}?${queryParam}=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleChipClick = (tabId, query) => {
    setActiveTab(tabId);
    setSearchQuery(query);
    const target = searchTabs.find(t => t.id === tabId);
    if (target) {
      const queryParam = tabId === "labtests" ? "test" : "q";
      navigate(`${target.path}?${queryParam}=${encodeURIComponent(query)}`);
    }
  };

  return (
    <section className="relative overflow-hidden pt-6 pb-6 md:pt-10 md:pb-8">
      {/* Background Soft Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-72 bg-gradient-to-b from-emerald-100/50 via-teal-50/20 to-transparent -z-10 blur-2xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Top Badge */}
        {/* <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold shadow-xs mb-4">
          <Sparkles size={15} className="text-emerald-600" />
          <span>Evidence-Based Healthcare Intelligence & Wellness Tools</span>
        </div> */}

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
          Your Trusted Companion for{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700">
            Clinical Health Insights
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-3.5 text-sm sm:text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
          Search comprehensive medicine monographs, research diseases, triage symptoms, and calculate your metabolic health metrics with AI-guided precision.
        </p>

        {/* Unified Search Hub Card */}
        <div className="mt-7 max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/40 p-4 sm:p-5 text-left transition-all">
          
          {/* Tab Selection */}
          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-2 scrollbar-none border-b border-slate-100 mb-3.5 w-full justify-start sm:justify-between">
            {searchTabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchQuery("");
                  }}
                  className={`flex items-center justify-center gap-1.5 px-2 sm:px-2.5 md:px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer flex-1 text-center shrink-0 sm:shrink ${
                    isSelected
                      ? "bg-emerald-600 text-white shadow-xs shadow-emerald-500/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input Box */}
          <form onSubmit={handleSearchSubmit} className="relative flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative flex-1 w-full">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={currentTab.placeholder}
                className="w-full pl-11 pr-24 sm:pr-28 py-3.5 text-sm sm:text-base rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-medium"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                <VoiceInput
                  variant="icon"
                  value={searchQuery}
                  onChange={(val) => setSearchQuery(val)}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Explore</span>
              <ArrowRight size={17} />
            </button>
          </form>

          {/* Quick Suggestion Chips */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500">
            <span className="font-semibold text-slate-700 mr-1">Popular:</span>
            <button
              type="button"
              onClick={() => handleChipClick("medicine", "Paracetamol")}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200/80 font-semibold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              Paracetamol
            </button>
            <button
              type="button"
              onClick={() => navigate("/scan")}
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              Scan Prescription
            </button>
            <button
              type="button"
              onClick={() => handleChipClick("interactions", "Warfarin, Ibuprofen")}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200/80 font-semibold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              Drug Interactions
            </button>
            <button
              type="button"
              onClick={() => handleChipClick("disease", "Type 2 Diabetes")}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200/80 font-semibold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              Type 2 Diabetes
            </button>
            <button
              type="button"
              onClick={() => handleChipClick("labtests", "HbA1c")}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200/80 font-semibold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              HbA1c Lab Test
            </button>
            <button
              type="button"
              onClick={() => navigate("/medclock")}
              className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              MedClock Routine
            </button>
            <button
              type="button"
              onClick={() => navigate("/first-aid")}
              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              First Aid & CPR
            </button>
            <button
              type="button"
              onClick={() => handleChipClick("tools", "")}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200/80 font-semibold transition-colors cursor-pointer text-xs sm:text-sm"
            >
              Health Calculators
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}

export default Hero;