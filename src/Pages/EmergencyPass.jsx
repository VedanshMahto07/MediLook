import { useState, useEffect, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  QrCode,
  ShieldAlert,
  HeartPulse,
  PhoneCall,
  Pill,
  Activity,
  Printer,
  Copy,
  Check,
  Download,
  ExternalLink,
  AlertTriangle,
  UserCheck
} from "lucide-react";
import { useAuth } from "../Context/AuthContext";

function encodePassPayload(payload) {
  const json = JSON.stringify(payload);
  return btoa(unescape(encodeURIComponent(json)));
}

function decodePassPayload(encoded) {
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const EMERGENCY_CONTACT_KEY = "medilook_emergency_contact";

export default function EmergencyPass() {
  const [searchParams] = useSearchParams();
  const encodedParam = searchParams.get("d");
  const { isAuthenticated, user, authFetch } = useAuth();

  const [meds, setMeds] = useState([]);
  const [contactName, setContactName] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(EMERGENCY_CONTACT_KEY) || "{}").name || "";
    } catch {
      return "";
    }
  });
  const [contactPhone, setContactPhone] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(EMERGENCY_CONTACT_KEY) || "{}").phone || "";
    } catch {
      return "";
    }
  });
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  // If ?d= is present, render the zero-login public Emergency Pass view
  const scannedPass = useMemo(() => {
    if (!encodedParam) return null;
    return decodePassPayload(encodedParam);
  }, [encodedParam]);

  useEffect(() => {
    if (encodedParam || !isAuthenticated) return;
    authFetch("/api/vault/medclock")
      .then((res) => {
        if (Array.isArray(res.medications)) {
          setMeds(res.medications.map((m) => `${m.name}${m.dose ? ` (${m.dose})` : ""}`));
        }
      })
      .catch(() => {});
  }, [encodedParam, isAuthenticated, authFetch]);

  useEffect(() => {
    if (encodedParam) return;
    localStorage.setItem(
      EMERGENCY_CONTACT_KEY,
      JSON.stringify({ name: contactName, phone: contactPhone })
    );
  }, [contactName, contactPhone, encodedParam]);

  const livePayload = useMemo(() => {
    if (scannedPass) return scannedPass;
    return {
      n: user?.name || "MediLook Member",
      a: user?.clinicalProfile?.age || "",
      b: user?.clinicalProfile?.bloodGroup || "",
      al: user?.clinicalProfile?.allergies || "",
      c: user?.clinicalProfile?.chronicConditions || "",
      m: meds,
      ec: contactName || contactPhone ? { n: contactName, p: contactPhone } : null,
      t: new Date().toLocaleDateString()
    };
  }, [scannedPass, user, meds, contactName, contactPhone]);

  const shareUrl = useMemo(() => {
    const encoded = encodePassPayload(livePayload);
    return `${window.location.origin}/emergency-pass?d=${encodeURIComponent(encoded)}`;
  }, [livePayload]);

  useEffect(() => {
    if (scannedPass || !isAuthenticated) return;
    QRCode.toDataURL(shareUrl, {
      width: 280,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" }
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [shareUrl, scannedPass, isAuthenticated]);

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // RENDER 1: PUBLIC SCANNED PASS (ZERO-LOGIN EMERGENCY VIEW)
  if (encodedParam) {
    if (!scannedPass) {
      return (
        <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
            <AlertTriangle size={28} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Invalid Emergency Pass</h1>
          <p className="text-sm text-slate-600">
            This QR code link appears incomplete or damaged.
          </p>
          <Link
            to="/first-aid"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm"
          >
            Open Emergency First Aid
          </Link>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-3xl border-2 border-rose-200 shadow-lg overflow-hidden">
          <div className="bg-rose-600 text-white px-6 py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <HeartPulse size={24} />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-rose-100">
                  MediLook 30-Second Emergency Pass
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight">{scannedPass.n}</h1>
              </div>
            </div>

            {scannedPass.b && (
              <div className="px-4 py-2 rounded-2xl bg-white text-rose-700 text-center shrink-0">
                <div className="text-[10px] font-bold uppercase tracking-wider">Blood</div>
                <div className="text-xl font-black leading-none">{scannedPass.b}</div>
              </div>
            )}
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Age</div>
                <div className="font-bold text-slate-900 mt-0.5">{scannedPass.a || "Not specified"}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pass Updated</div>
                <div className="font-bold text-slate-900 mt-0.5">{scannedPass.t || "Recent"}</div>
              </div>
            </div>

            {/* Allergies — High Visibility */}
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-1">
              <div className="flex items-center gap-2 text-rose-800 font-extrabold text-xs uppercase tracking-wider">
                <ShieldAlert size={16} />
                <span>Critical Drug &amp; Food Allergies</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-rose-950">
                {scannedPass.al || "No known allergies recorded"}
              </p>
            </div>

            {/* Chronic Conditions */}
            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-1">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                <Activity size={16} />
                <span>Chronic Conditions</span>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {scannedPass.c || "None recorded"}
              </p>
            </div>

            {/* Active Medications */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-extrabold text-xs uppercase tracking-wider">
                <Pill size={16} className="text-emerald-600" />
                <span>Active Medications</span>
              </div>
              {Array.isArray(scannedPass.m) && scannedPass.m.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {scannedPass.m.map((med, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-800"
                    >
                      {med}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No active MedClock medications listed.</p>
              )}
            </div>

            {/* Emergency Contact */}
            {scannedPass.ec && (scannedPass.ec.n || scannedPass.ec.p) && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    Emergency Contact
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-slate-900">
                    {scannedPass.ec.n || "Family / Guardian"} {scannedPass.ec.p ? `• ${scannedPass.ec.p}` : ""}
                  </div>
                </div>
                {scannedPass.ec.p && (
                  <a
                    href={`tel:${scannedPass.ec.p}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs"
                  >
                    <PhoneCall size={15} />
                    <span>Call Now</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // RENDER 2: MEMBER GENERATOR VIEW
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          30-Second Emergency QR Pass
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Generate a scannable QR card containing your blood group, drug allergies, conditions, and active meds so paramedics or clinics can view it instantly without logging in.
        </p>
      </div>

      {!isAuthenticated ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
            <UserCheck size={28} />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Sign In to Generate Your Personal QR Pass</h2>
          <p className="text-sm text-slate-600">
            Your Emergency QR Pass automatically pulls your saved Clinical Profile and active MedClock medications from your Medical Vault.
          </p>
          <Link
            to="/auth?redirect=/emergency-pass"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm"
          >
            Sign In to Continue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Customize & Preview Details */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5 print-hide">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Emergency Card Details</h2>
                <p className="text-xs text-slate-500">Synced live from your Medical Vault</p>
              </div>
              <Link
                to="/vault"
                className="text-xs font-bold text-emerald-700 hover:underline"
              >
                Edit Clinical Profile
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                <div className="text-[11px] font-bold uppercase text-slate-400">Patient</div>
                <div className="font-bold text-slate-900 mt-0.5">{livePayload.n}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                <div className="text-[11px] font-bold uppercase text-slate-400">Blood Group / Age</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {livePayload.b || "Not set"} {livePayload.a ? `• Age ${livePayload.a}` : ""}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-rose-50/50 border border-rose-200/80 p-3.5">
              <div className="text-[11px] font-bold uppercase text-rose-700">Allergies Included</div>
              <div className="text-sm font-semibold text-slate-800 mt-0.5">
                {livePayload.al || "None saved in profile"}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="text-[11px] font-bold uppercase text-slate-500">
                Active MedClock Medications ({meds.length})
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-700 mt-1">
                {meds.length > 0 ? meds.join(", ") : "No active MedClock medications"}
              </div>
            </div>

            {/* Optional Emergency Contact */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Emergency Contact (Optional, included in QR)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Contact Name (e.g., Mom / Spouse)"
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Phone Number (e.g., +91 98...)"
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Right: Printable Wallet QR Card */}
          <div className="lg:col-span-5 bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-extrabold uppercase tracking-wider">
              <HeartPulse size={14} />
              <span>Scan For Emergency Info</span>
            </div>

            {qrDataUrl && (
              <div className="inline-block p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <img
                  src={qrDataUrl}
                  alt="MediLook Emergency QR Pass"
                  className="w-52 h-52 mx-auto"
                />
              </div>
            )}

            <div>
              <div className="text-lg font-extrabold text-slate-900">{livePayload.n}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">
                Blood Group: <strong className="text-rose-700">{livePayload.b || "N/A"}</strong> •{" "}
                {meds.length} Active Meds
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 print-hide">
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`MediLook-Emergency-QR-${(livePayload.n || "Pass").replace(/\s+/g, "-")}.png`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                >
                  <Download size={14} />
                  <span>Save QR PNG</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <Printer size={14} />
                <span>Print Card</span>
              </button>

              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copied ? "Copied!" : "Copy Link"}</span>
              </button>

              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-emerald-700 text-xs font-bold"
              >
                <ExternalLink size={14} />
                <span>Preview Pass</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
