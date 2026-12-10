import { Link } from "react-router-dom";
import {
  Pill,
  Activity,
  HeartPulse,
  Leaf,
  Bot,
  Scale,
  Flame,
  Droplets,
  Heart,
  TrendingUp,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  FlaskConical,
  Baby,
  ScanLine,
  Clock,
  Lock,
  FolderHeart
} from "lucide-react";
import { useAuth } from "../Context/AuthContext";

const clinicalModules = [
  {
    title: "MedClock 24-Hour Routine",
    description: "Align medications with your body's circadian biology, optimize meal-timing intervals, and simulate safe missed-dose decisions.",
    icon: Clock,
    path: "/medclock",
    badge: "Chronotherapy",
    exclusive: true,
    tagColor: "bg-teal-50 text-teal-800 border-teal-200",
    iconBg: "bg-teal-50 text-teal-600",
  },
  {
    title: "Code Green Emergency First-Aid & CPR",
    description: "Direct emergency dialer, live 110 BPM audio/visual CPR metronome, and step-by-step triage protocols for cardiac arrest, choking, burns, and bleeding.",
    icon: HeartPulse,
    path: "/first-aid",
    badge: "Emergency Triage",
    tagColor: "bg-rose-50 text-rose-800 border-rose-200",
    iconBg: "bg-rose-50 text-rose-600",
  },
  {
    title: "Medicine Monograph Search",
    description: "Detailed therapeutic uses, clinical dosages, potential adverse side effects, drug interactions, and storage guidelines.",
    icon: Pill,
    path: "/medicine",
    badge: "Pharmacology",
    tagColor: "bg-emerald-50 text-emerald-800 border-emerald-200",
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Drug & Food Interaction Checker",
    description: "Screen for adverse pharmacokinetic clashes, dietary timing warnings, and severity contraindications between medications and foods.",
    icon: ShieldAlert,
    path: "/interactions",
    badge: "Patient Safety",
    exclusive: true,
    tagColor: "bg-rose-50 text-rose-800 border-rose-200",
    iconBg: "bg-rose-50 text-rose-600",
  },
  {
    title: "Disease & Pathology Guide",
    description: "Understand disease symptoms, underlying causes, risk factors, clinical treatments, and preventive recommendations.",
    icon: Activity,
    path: "/disease",
    badge: "Pathology",
    tagColor: "bg-teal-50 text-teal-800 border-teal-200",
    iconBg: "bg-teal-50 text-teal-600",
  },
  {
    title: "AI Symptom Checker & Body Map",
    description: "Explore symptoms visually using an interactive anatomical body map or free-text to receive clinical differential insights and urgency triaging.",
    icon: Stethoscope,
    path: "/symptoms",
    badge: "Interactive Triage",
    tagColor: "bg-blue-50 text-blue-800 border-blue-200",
    iconBg: "bg-blue-50 text-blue-600",
  },
  {
    title: "AI Prescription, Lab & Radiology Scanner",
    description: "Upload or photograph prescriptions, blood panels, Chest X-Rays, Brain MRIs, and Abdominal CT scans for instant breakdown & archiving.",
    icon: ScanLine,
    path: "/scan",
    badge: "Medical Vision",
    exclusive: true,
    tagColor: "bg-emerald-50 text-emerald-800 border-emerald-200",
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Lab Test & Blood Report Explainer",
    description: "Decode complex laboratory blood panels, reference ranges, and diagnostic metrics into plain-English clinical insights and physician discussion points.",
    icon: FlaskConical,
    path: "/lab-tests",
    badge: "Diagnostics",
    tagColor: "bg-teal-50 text-teal-800 border-teal-200",
    iconBg: "bg-teal-50 text-teal-600",
  },
  {
    title: "Evidence-Based Remedies",
    description: "Explore natural, non-pharmacological home remedies, dietary guidelines, and holistic lifestyle optimizations.",
    icon: Leaf,
    path: "/remedies",
    badge: "Holistic Health",
    tagColor: "bg-green-50 text-green-800 border-green-200",
    iconBg: "bg-green-50 text-green-600",
  },
  {
    title: "24/7 AI Doctor Assistant",
    description: "Converse with our clinical healthcare assistant to resolve queries, analyze symptoms, and receive triage recommendations.",
    icon: Bot,
    path: "/doctor",
    badge: "Conversational AI",
    exclusive: true,
    tagColor: "bg-indigo-50 text-indigo-800 border-indigo-200",
    iconBg: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Personal Medical Vault",
    description: "Access your saved Prescriptions, X-Ray/CT/MRI reports, synced MedClock doses, AI Doctor history, and clinical profile in one place.",
    icon: FolderHeart,
    path: "/vault",
    badge: "Member Vault",
    exclusive: true,
    tagColor: "bg-amber-50 text-amber-800 border-amber-200",
    iconBg: "bg-amber-50 text-amber-600",
  },
];

const healthCalculators = [
  {
    title: "BMI Calculator",
    description: "Quantify your Body Mass Index and assess your clinical weight status category.",
    icon: Scale,
    path: "/health-tools/bmi",
    exclusive: false,
  },
  {
    title: "Pediatric Dosage Calculator",
    description: "Calculate weight-calibrated liquid medication doses (mL and mg) and 24-hr safety limits for children.",
    icon: Baby,
    path: "/health-tools/pediatric-dosage",
    exclusive: true,
  },
  {
    title: "Interactive Calorie & Macro Visualizer",
    description: "Calculate BMR & TDEE, interactively visualize macronutrient ratios, meal-by-meal allocations, and trajectory.",
    icon: Flame,
    path: "/health-tools/calories",
    exclusive: true,
  },
  {
    title: "Hydration Calculator",
    description: "Determine your optimal daily fluid intake customized to body weight and climate.",
    icon: Droplets,
    path: "/health-tools/water",
    exclusive: false,
  },
  {
    title: "Body Fat Estimator",
    description: "Calculate your body fat percentage, lean muscle mass, and healthy body composition.",
    icon: UserCheck,
    path: "/health-tools/body-fat",
    exclusive: true,
  },
  {
    title: "Heart Rate Training Zones",
    description: "Target specific aerobic, fat-burning, and peak anaerobic cardiovascular training thresholds.",
    icon: Heart,
    path: "/health-tools/heart-rate",
    exclusive: true,
  },
  {
    title: "Ideal Weight Calculator",
    description: "Discover your optimal biological weight window according to health authority formulas.",
    icon: TrendingUp,
    path: "/health-tools/ideal-weight",
    exclusive: false,
  },
];

function Features() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 sm:pt-6 sm:pb-16 space-y-12">
      
      {/* Clinical Intelligence Section */}
      <div>
        <div className="text-center max-w-3xl mx-auto mb-8"> 
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Medical Guidance, At Your Fingertips
          </h2>
          <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed">
            Engineered to empower patients and health enthusiasts with transparent, validated, and readily accessible healthcare knowledge.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {clinicalModules.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={idx}
                to={item.path}
                className="group relative bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center transition-transform group-hover:scale-110 duration-200`}>
                      <Icon size={24} />
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {item.exclusive && !isAuthenticated && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/90">
                          <Lock size={11} className="text-amber-600" />
                          <span>Member</span>
                        </span>
                      )}
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${item.tagColor}`}>
                        {item.badge}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center gap-2 text-sm sm:text-base font-semibold text-emerald-700 group-hover:gap-3 transition-all">
                  <span>Open Module</span>
                  <ArrowRight size={17} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Action Doctor Promo Banner (Full width, no dedicated column) */}
        <div className="mt-5 bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md shadow-emerald-950/10">
          <div className="space-y-2 text-center md:text-left">
            <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-white/15 text-emerald-200">
              AI Consultation
            </span>
            <h3 className="text-xl sm:text-2xl font-bold">Have a Specific Health Question?</h3>
            <p className="text-sm sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
              Describe your concern directly to our conversational AI assistant to receive structured insights and red-flag warning signs.
            </p>
          </div>
          <Link
            to="/doctor"
            className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-emerald-950 font-bold text-sm sm:text-base hover:bg-emerald-50 active:scale-95 transition-all shadow-sm"
          >
            <Bot size={19} className="text-emerald-700" />
            <span>Launch Consultation</span>
          </Link>
        </div>
      </div>

      {/* Precision Health Calculators Section */}
      <div className="bg-slate-50/80 rounded-3xl border border-slate-200/90 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Precision Health & Wellness Calculators
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-xl">
              Validated physiological calculators to track your fitness, body composition, and caloric intake.
            </p>
          </div>

          <Link
            to="/health-tools"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-700 hover:border-emerald-300 text-sm font-semibold shadow-xs transition-all self-start md:self-auto"
          >
            <span>View All Calculators</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {healthCalculators.map((calc, idx) => {
            const Icon = calc.icon;
            return (
              <Link
                key={idx}
                to={calc.path}
                className="group bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-emerald-400 hover:shadow-md transition-all duration-200 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-slate-100 group-hover:bg-emerald-50 text-slate-700 group-hover:text-emerald-700 flex items-center justify-center shrink-0 transition-colors">
                  <Icon size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors text-sm sm:text-base">
                      {calc.title}
                    </h3>
                    {calc.exclusive && !isAuthenticated && (
                      <Lock size={13} className="text-amber-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-snug">
                    {calc.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Safety & Protocol Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row items-center gap-5 justify-between">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-emerald-950">
              Committed to Patient Safety & Transparent Medicine
            </h3>
            <p className="text-xs sm:text-sm md:text-base text-emerald-900/90 mt-1 max-w-2xl leading-relaxed">
              MediLook is designed to support, not replace, the relationship between patient and physician. Our algorithmic models apply safety filters to detect high-risk emergencies and advise timely clinical intervention.
            </p>
          </div>
        </div>

        <Link
          to="/doctor"
          className="shrink-0 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors"
        >
          Explore Safety Protocols
        </Link>
      </div>

    </section>
  );
}

export default Features;
