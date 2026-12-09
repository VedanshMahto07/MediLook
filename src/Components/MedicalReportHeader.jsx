import { HeartPulse } from "lucide-react";

export default function MedicalReportHeader({ title = "Clinical Summary Report", subtitle = "Confidential Patient Reference" }) {
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="print-only mb-6 pb-4 border-b-2 border-slate-900">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
            +
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              MediLook Clinical Intelligence
            </h1>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="text-right text-xs text-slate-500">
          <div className="font-bold text-slate-800">{title}</div>
          <div>Generated: {currentDate}</div>
        </div>
      </div>
    </div>
  );
}

