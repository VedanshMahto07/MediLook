import { useState, useRef, useEffect } from "react";
import { 
  HeartPulse, 
  Menu, 
  X, 
  Bot, 
  Pill, 
  Activity, 
  Stethoscope, 
  Leaf, 
  Calculator, 
  ChevronRight,
  ChevronDown,
  ShieldAlert, 
  FlaskConical, 
  ScanLine, 
  Clock,
  Lock,
  FolderHeart,
  LogIn,
  LogOut,
  ClipboardList,
  QrCode,
  GitCompareArrows,
  ClipboardCheck,
  Syringe,
  Download
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { usePwaInstall } from "../Hooks/usePwaInstall";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { canInstall, showIosHint, promptInstall } = usePwaInstall();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate("/");
  };

  // Primary clinical navigation links (kept clean & spacious so nothing overflows)
  const primaryLinks = [
    { name: "Medicines", path: "/medicine", icon: Pill, exclusive: false },
    { name: "Interactions", path: "/interactions", icon: ShieldAlert, exclusive: true },
    { name: "Diseases", path: "/disease", icon: Activity, exclusive: false },
    { name: "Symptoms", path: "/symptoms", icon: Stethoscope, exclusive: false },
    { name: "Scan Rx", path: "/scan", icon: ScanLine, exclusive: true },
    { name: "MedClock", path: "/medclock", icon: Clock, exclusive: true },
  ];

  // Secondary links grouped cleanly inside "More Tools" on desktop, flat in mobile drawer
  const secondaryLinks = [
    { name: "Lab Tests", path: "/lab-tests", icon: FlaskConical, desc: "Blood panels & biomarker ranges", exclusive: false },
    { name: "Lab Comparator", path: "/lab-comparator", icon: GitCompareArrows, desc: "Before vs after biomarker delta", exclusive: false },
    { name: "Procedure Prep", path: "/procedure-prep", icon: ClipboardCheck, desc: "Fasting & med-hold checklist", exclusive: false },
    { name: "Remedies", path: "/remedies", icon: Leaf, desc: "Natural lifestyle & home care", exclusive: false },
    { name: "Health Tools", path: "/health-tools", icon: Calculator, desc: "BMI, Calories, Dosage & Hydration", exclusive: false },
    { name: "10-Min Visit Prep", path: "/visit-prep", icon: ClipboardList, desc: "Smart doctor questions & visit brief", exclusive: false },
    { name: "Vaccine Wallet", path: "/vaccines", icon: Syringe, desc: "Immunizations & booster due dates", exclusive: false },
    { name: "BP & Trigger Diary", path: "/health-diary", icon: Activity, desc: "BP, sugar & flare-up pattern log", exclusive: false },
    { name: "Emergency QR Pass", path: "/emergency-pass", icon: QrCode, desc: "30-sec zero-login emergency card", exclusive: false },
    { name: "Medical Vault", path: "/vault", icon: FolderHeart, desc: "Saved scans, MedClock & profile", exclusive: true },
  ];

  const allMobileLinks = [...primaryLinks, ...secondaryLinks];

  const isSecondaryActive = secondaryLinks.some(
    (item) => location.pathname === item.path || location.pathname.startsWith(item.path)
  );

  // Close More dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* Main Single-Bar Sticky Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <HeartPulse size={21} className="text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              MediLook
            </span>
          </Link>

          {/* Center Navigation Tags — Clean, Spacious, Zero Clipping */}
          <div className="hidden lg:flex items-center justify-center flex-1 gap-4 xl:gap-6 text-[14px] xl:text-[15px] font-semibold">
            {primaryLinks.map((link) => {
              const isActive =
                location.pathname === link.path ||
                (link.path !== "/" && location.pathname.startsWith(link.path));
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  title={
                    link.exclusive && !isAuthenticated
                      ? `${link.name} (Member Exclusive — Sign In)`
                      : link.name
                  }
                  className={`relative py-2 transition-colors duration-200 whitespace-nowrap ${
                    isActive
                      ? "text-emerald-700 font-bold"
                      : "text-slate-600 hover:text-emerald-700"
                  }`}
                >
                  <span>{link.name}</span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-emerald-600 rounded-full" />
                  )}
                </NavLink>
              );
            })}

            {/* More Tools Dropdown */}
            <div
              ref={moreRef}
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`relative py-2 inline-flex items-center gap-1 transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                  isSecondaryActive
                    ? "text-emerald-700 font-bold"
                    : "text-slate-600 hover:text-emerald-700"
                }`}
              >
                <span>More Tools</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${moreOpen ? "rotate-180" : ""}`}
                />
                {isSecondaryActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-emerald-600 rounded-full" />
                )}
              </button>

              {moreOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[560px] xl:w-[740px] z-50">
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl p-3 grid grid-cols-2 xl:grid-cols-3 gap-1.5">
                    {secondaryLinks.map((item) => {
                      const Icon = item.icon;
                      const active =
                        location.pathname === item.path ||
                        location.pathname.startsWith(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                            active
                              ? "bg-emerald-50 text-emerald-900"
                              : "hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold text-slate-900">
                              <span>{item.name}</span>
                              {item.exclusive && !isAuthenticated && (
                                <Lock size={11} className="text-amber-500 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Right Controls: Install App + Sign In / Profile Pill + Stacked Ask AI Doctor & Emergency First Aid */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs xl:text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap"
                title="Install MediLook as a standalone app"
              >
                <Download size={15} className="text-emerald-700" />
                <span>Install App</span>
              </button>
            )}
            {isAuthenticated ? (
              <div className="inline-flex items-center gap-2">
                <Link
                  to="/vault"
                  className="inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-2xl bg-white hover:bg-emerald-50/70 text-slate-800 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 shadow-2xs text-[13px] xl:text-sm font-bold transition-all whitespace-nowrap"
                  title="Open Personal Medical Vault"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "User"}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-emerald-500/20"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-2xs">
                      {(user?.name?.[0] || "U").toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[105px] truncate">
                    {user?.name?.split(" ")[0] || "Account"}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200 hover:border-rose-200 shadow-2xs text-xs xl:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap"
                  title="Sign Out"
                >
                  <LogOut size={15} />
                  <span className="hidden xl:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 shadow-2xs text-[13px] xl:text-sm font-bold transition-all whitespace-nowrap"
                title="Sign in to unlock Exclusive Member Tools"
              >
                <LogIn size={16} className="text-emerald-600" />
                <span>Sign In</span>
              </Link>
            )}

            <div className="flex flex-col items-end justify-center gap-1 shrink-0">
              <Link
                to="/doctor"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] xl:text-sm font-bold shadow-xs transition-all active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <Bot size={16} />
                <span>Ask AI Doctor</span>
              </Link>

              <Link
                to="/first-aid"
                className="inline-flex items-center gap-1 text-[11px] xl:text-xs font-bold text-rose-600 hover:text-rose-700 transition-colors whitespace-nowrap group/aid px-1 rounded hover:bg-rose-50"
                title="Emergency First-Aid Triage & 110 BPM CPR Metronome"
              >
                <HeartPulse size={12} className="text-rose-500 group-hover/aid:scale-110 transition-transform" />
                <span>Emergency First Aid</span>
              </Link>
            </div>
          </div>

          {/* Mobile & Tablet Right Controls */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <div className="flex flex-col items-end gap-1.5">
              <Link
                to="/doctor"
                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center gap-1 text-xs font-bold"
                title="Ask AI Doctor"
              >
                <Bot size={15} />
                <span className="hidden sm:inline">AI Doctor</span>
              </Link>
              <Link
                to="/first-aid"
                className="min-h-[28px] px-2 py-1 rounded-md hover:bg-rose-50 text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                title="Emergency First Aid"
              >
                <HeartPulse size={12} className="text-rose-500" />
                <span>First Aid</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-slate-200 bg-white/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1.5 shadow-xl animate-in slide-in-from-top duration-200">
            
            {/* Member Status Banner in Mobile Menu */}
            {isAuthenticated ? (
              <div className="space-y-1.5 mb-2">
                <Link
                  to="/vault"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name || "User"}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                        {(user?.name?.[0] || "U").toUpperCase()}
                      </span>
                    )}
                    <span>{user?.name}&apos;s Medical Vault</span>
                  </div>
                  <ChevronRight size={15} className="text-emerald-500" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-rose-50/70 hover:bg-rose-50 border border-rose-200/80 text-rose-700 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </div>
                  <ChevronRight size={15} className="text-rose-400" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-sm mb-2"
              >
                <div className="flex items-center gap-2.5">
                  <LogIn size={17} className="text-amber-600" />
                  <span>Sign In / Unlock Exclusive Features</span>
                </div>
                <ChevronRight size={15} className="text-amber-500" />
              </Link>
            )}

            {/* Install App Button / iOS Tip in Mobile Menu */}
            {canInstall && (
              <button
                type="button"
                onClick={async () => {
                  await promptInstall();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm mb-2 shadow-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Download size={17} />
                  <span>Install MediLook App</span>
                </div>
                <ChevronRight size={15} className="text-emerald-100" />
              </button>
            )}

            {showIosHint && (
              <div className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium mb-2">
                Install App on iOS: tap <span className="font-bold">Share</span> →{" "}
                <span className="font-bold">Add to Home Screen</span>
              </div>
            )}

            {/* Quick First Aid Banner in Mobile Menu */}
            <Link
              to="/first-aid"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold text-sm mb-2"
            >
              <div className="flex items-center gap-2.5">
                <HeartPulse size={17} className="text-rose-600" />
                <span>Emergency First Aid &amp; CPR</span>
              </div>
              <ChevronRight size={15} className="text-rose-400" />
            </Link>

            <NavLink
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-base font-semibold transition-all ${
                location.pathname === "/"
                  ? "bg-emerald-50 text-emerald-800 font-bold"
                  : "text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
              }`}
            >
              <span>Home</span>
              <ChevronRight size={16} className="text-slate-400" />
            </NavLink>

            {allMobileLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                location.pathname === link.path ||
                (link.path !== "/" && location.pathname.startsWith(link.path));
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800 font-bold"
                      : "text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {Icon && (
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isActive ? "bg-emerald-200/60 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
                        <Icon size={16} />
                      </div>
                    )}
                    <span>{link.name}</span>
                    {link.exclusive && !isAuthenticated && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                        <Lock size={10} />
                        Member
                      </span>
                    )}
                  </div>
                  <ChevronRight size={15} className="text-slate-400" />
                </NavLink>
              );
            })}

            <div className="pt-3">
              <Link
                to="/doctor"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white font-bold text-base shadow-md"
              >
                <Bot size={18} />
                <span>Start AI Doctor Consultation</span>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

export default Navbar;
