import { Link } from "react-router-dom";
import { ShieldAlert, ShieldCheck, AlertTriangle, ArrowRight, UserCog } from "lucide-react";
import { useAuth } from "../Context/AuthContext";
import { evaluatePersonalGuardrail } from "../Utils/clinicalGuardrail";

/**
 * Automatic Personal Allergy & Condition Guardrail Banner
 * Cross-checks medications against the logged-in user's Clinical Profile (allergies & chronic conditions).
 */
export default function PersonalGuardrailBanner({ medications, compact = false }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !medications) return null;

  const { hasProfileData, alerts } = evaluatePersonalGuardrail(medications, user?.clinicalProfile);

  // User hasn't added allergies or chronic conditions yet
  if (!hasProfileData) {
    if (compact) return null;
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 print-hide">
        <div className="flex items-center gap-2">
          <UserCog size={15} className="text-emerald-600 shrink-0" />
          <span>
            <strong className="text-slate-800">Personal Safety Guardrail:</strong> Add your allergies or chronic conditions in your Medical Vault for automatic conflict checks.
          </span>
        </div>
        <Link
          to="/vault"
          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
        >
          <span>Update Profile</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    );
  }

  // Conflicts detected!
  if (alerts.length > 0) {
    const hasCritical = alerts.some((a) => a.severity === "critical");
    return (
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
          hasCritical
            ? "bg-rose-50/80 border-rose-200 text-rose-950"
            : "bg-amber-50/80 border-amber-200 text-amber-950"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                hasCritical ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
              }`}
            >
              {hasCritical ? <ShieldAlert size={19} /> : <AlertTriangle size={19} />}
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-extrabold">
                Personal Safety Guardrail Alert ({alerts.length})
              </h4>
              <p className="text-xs opacity-80 font-medium">
                Automatically flagged against your saved Clinical Profile
              </p>
            </div>
          </div>

          <Link
            to="/vault"
            className="text-xs font-bold underline underline-offset-2 opacity-85 hover:opacity-100 print-hide"
          >
            Edit Clinical Profile
          </Link>
        </div>

        <div className="space-y-2">
          {alerts.map((alert, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-white/90 border border-black/5 px-3.5 py-2.5 text-xs sm:text-sm"
            >
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    alert.severity === "critical"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {alert.type}
                </span>
                <span className="font-bold text-slate-900">{alert.title}</span>
              </div>
              <p className="text-slate-700 leading-relaxed">{alert.message}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // All clear!
  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
      <div className="flex items-center gap-2">
        <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
        <span className="font-semibold">
          Personal Guardrail Clear — No conflicts found with your saved allergies or chronic conditions.
        </span>
      </div>
      <Link
        to="/vault"
        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 whitespace-nowrap print-hide"
      >
        Clinical Profile
      </Link>
    </div>
  );
}
