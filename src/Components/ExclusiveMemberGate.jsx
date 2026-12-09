import { Link, useLocation } from "react-router-dom";
import {
  Lock,
  ShieldCheck,
  FolderHeart,
  Clock,
  ScanLine,
  Bot,
  ArrowRight,
  HeartPulse,
  Activity,
} from "lucide-react";
import { useAuth } from "../Context/AuthContext";

const MEMBER_BENEFITS = [
  {
    icon: ScanLine,
    title: "AI Scan & Radiology Archive",
    desc: "Auto-save prescriptions, lab panels, X-Rays, CT & MRI reports.",
  },
  {
    icon: Clock,
    title: "Synced 24h MedClock",
    desc: "Keep your daily medication timings saved across devices.",
  },
  {
    icon: Bot,
    title: "Private AI Doctor History",
    desc: "Preserve your symptom consultations and guidance securely.",
  },
  {
    icon: Activity,
    title: "Health Metrics & Medical Vault",
    desc: "Track BMI, calories, body fat, heart zones & emergency profile.",
  },
];

export default function ExclusiveMemberGate({
  featureName = "Exclusive Clinical Feature",
  featureDescription = "Sign in to your free MediLook account to access this tool and automatically save your records.",
  children,
}) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();
  const redirectPath = encodeURIComponent(location.pathname + location.search);

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 animate-pulse">
          <ShieldCheck size={24} />
        </div>
        <p className="text-sm font-semibold text-slate-600">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (isAuthenticated) {
    return children;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/40 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column: Core Gate Message & Immediate Sign-In CTAs */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold">
                <Lock size={13} className="text-emerald-600" />
                <span>Member Access Required</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Sign in to unlock{" "}
                <span className="text-emerald-700">{featureName}</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {featureDescription}
              </p>

              {/* Primary CTAs placed cleanly above the fold */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
                <Link
                  to={`/auth?mode=login&redirect=${redirectPath}`}
                  className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-98"
                >
                  <span>Sign In to Continue</span>
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to={`/auth?mode=register&redirect=${redirectPath}`}
                  className="px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-900 border border-slate-200/90 font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-98"
                >
                  <span>Create Free Account</span>
                </Link>
              </div>
            </div>

            {/* Guest Tools Quick Navigation */}
            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span>
                Free without sign-in:{" "}
                <Link to="/medicine" className="font-semibold text-slate-700 hover:text-emerald-700 underline underline-offset-2">
                  Medicines
                </Link>
                ,{" "}
                <Link to="/symptoms" className="font-semibold text-slate-700 hover:text-emerald-700 underline underline-offset-2">
                  Symptoms
                </Link>
                ,{" "}
                <Link to="/health-tools/bmi" className="font-semibold text-slate-700 hover:text-emerald-700 underline underline-offset-2">
                  BMI
                </Link>
                {" "}&amp;{" "}
                <Link to="/health-tools/water" className="font-semibold text-slate-700 hover:text-emerald-700 underline underline-offset-2">
                  Hydration
                </Link>
              </span>

              <Link
                to="/first-aid"
                className="inline-flex items-center gap-1.5 text-rose-600 hover:text-rose-700 font-bold whitespace-nowrap"
              >
                <HeartPulse size={14} />
                <span>Emergency First Aid</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Subtle Highlight Panel */}
          <div className="lg:col-span-5 bg-slate-50/90 border-t lg:border-t-0 lg:border-l border-slate-200/80 p-7 sm:p-9 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-5">
              <FolderHeart size={15} className="text-emerald-600" />
              <span>Included With Your Free Account</span>
            </div>

            <div className="space-y-4">
              {MEMBER_BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                      <Icon size={17} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
