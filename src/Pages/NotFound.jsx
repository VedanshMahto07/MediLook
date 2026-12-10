import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FileQuestion,
  Home,
  ArrowLeft,
  Bot,
  Pill,
  Activity,
  Stethoscope,
  Calculator,
  FolderHeart,
  HeartPulse
} from "lucide-react";

const QUICK_LINKS = [
  { name: "Medicines", path: "/medicine", icon: Pill },
  { name: "Diseases", path: "/disease", icon: Activity },
  { name: "Symptoms", path: "/symptoms", icon: Stethoscope },
  { name: "Health Tools", path: "/health-tools", icon: Calculator },
  { name: "Medical Vault", path: "/vault", icon: FolderHeart },
  { name: "First Aid", path: "/first-aid", icon: HeartPulse },
];

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
          <FileQuestion size={32} />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
            404 • Page Not Found
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
            The route{" "}
            <code className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold">
              {location.pathname}
            </code>{" "}
            does not exist or may have been moved.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs transition-all"
          >
            <Home size={16} />
            <span>Back to Home</span>
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold text-sm transition-all cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Go Back</span>
          </button>

          <Link
            to="/doctor"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-700 font-bold text-sm transition-all"
          >
            <Bot size={16} className="text-emerald-600" />
            <span>Ask AI Doctor</span>
          </Link>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Explore MediLook Tools
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200/80 hover:border-emerald-200 text-xs font-semibold text-slate-700 hover:text-emerald-800 transition-colors"
                >
                  <Icon size={14} className="text-emerald-600" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
