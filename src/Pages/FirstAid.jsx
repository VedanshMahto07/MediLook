import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  PhoneCall,
  HeartPulse,
  Flame,
  Droplets,
  AlertOctagon,
  ShieldAlert,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Printer,
  ChevronRight,
  Info,
  HelpCircle,
  Zap,
  ArrowRight
} from "lucide-react";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import VoiceInput from "../Components/VoiceInput";

// Emergency numbers database by region
const EMERGENCY_REGIONS = [
  { id: "in", name: "India", number: "112", ambulance: "108", medical: "102" },
  { id: "us", name: "United States / Canada", number: "911", ambulance: "911", medical: "911" },
  { id: "uk", name: "United Kingdom", number: "999", ambulance: "999", medical: "111" },
  { id: "eu", name: "European Union", number: "112", ambulance: "112", medical: "112" },
  { id: "au", name: "Australia", number: "000", ambulance: "000", medical: "000" }
];

// Clinical Emergency Protocols
const EMERGENCY_PROTOCOLS = [
  {
    id: "cpr",
    title: "Cardiac Arrest & Adult CPR",
    urgency: "CRITICAL EMERGENCY",
    urgencyColor: "bg-red-600 text-white",
    icon: HeartPulse,
    iconColor: "text-red-600",
    summary: "Immediate chest compressions maintain cerebral blood flow until a defibrillator (AED) or paramedics arrive.",
    actionSteps: [
      { step: 1, title: "Check Responsiveness & Breathing", text: "Tap shoulders firmly and shout: 'Are you okay?'. Check chest for normal breathing for no more than 10 seconds." },
      { step: 2, title: "Call Emergency Services (112 / 911)", text: "Put phone on speaker, call ambulance, and instruct a bystander to locate an Automated External Defibrillator (AED)." },
      { step: 3, title: "Position Hands on Sternum", text: "Place heel of one hand in the center of the chest (lower half of breastbone). Interlock fingers of other hand on top. Keep arms straight and shoulders directly over hands." },
      { step: 4, title: "Push Hard & Fast (100–120 BPM)", text: "Compress chest to a depth of at least 2 to 2.4 inches (5–6 cm). Allow full chest recoil after each compression. Use the live CPR metronome below." },
      { step: 5, title: "Cycle of 30 Compressions : 2 Breaths", text: "Deliver 30 rapid compressions, then tilt head back, lift chin, pinch nose, and deliver 2 gentle 1-second rescue breaths (hands-only CPR is acceptable if untrained)." }
    ],
    myths: [
      { myth: "You might break a rib so you shouldn't press hard.", fact: "Effective compressions require deep force. A cracked rib heals; a dead brain does not. Never stop compressions for fear of injury." },
      { myth: "You must stop CPR to check for a pulse frequently.", fact: "Pulse checks waste vital perfusion time. Continue CPR uninterrupted until paramedics relieve you or patient clearly moves." }
    ]
  },
  {
    id: "choking",
    title: "Choking & Airway Obstruction",
    urgency: "HIGH URGENCY",
    urgencyColor: "bg-amber-600 text-white",
    icon: AlertOctagon,
    iconColor: "text-amber-600",
    summary: "Complete airway obstruction leads to loss of consciousness within minutes. Apply the 5-and-5 Heimlich protocol.",
    actionSteps: [
      { step: 1, title: "Assess Severity (Can they speak or cough?)", text: "If the victim can cough forcefully or speak, encourage coughing. Do NOT slap their back if they are coughing forcefully." },
      { step: 2, title: "Give 5 Sharp Back Blows", text: "Lean victim forward. Support their chest with one hand. Deliver 5 firm, sharp blows between shoulder blades with the heel of your hand." },
      { step: 3, title: "Perform 5 Abdominal Thrusts (Heimlich)", text: "Stand behind victim. Wrap arms around waist. Make a fist with thumb side just above navel. Grasp fist with other hand and thrust inward and upward rapidly 5 times." },
      { step: 4, title: "Alternate 5 & 5 Until Clear", text: "Repeat 5 back blows followed by 5 abdominal thrusts until foreign object is expelled or patient becomes unconscious." },
      { step: 5, title: "If Victim Collapses", text: "Lower gently to floor, call 112 / 911, and begin immediate CPR. Look inside mouth before rescue breaths; sweep only if an object is visibly seen." }
    ],
    myths: [
      { myth: "Give the choking person water to wash it down.", fact: "DANGEROUS: Liquid can enter the blocked airway, causing pulmonary aspiration and worsening hypoxia." },
      { myth: "Blind finger sweeps inside the mouth.", fact: "Blind sweeps can push the lodged foreign body deeper into the larynx. Only remove an object if visibly loose." }
    ]
  },
  {
    id: "bleeding",
    title: "Severe Bleeding & Hemorrhage",
    urgency: "HIGH URGENCY",
    urgencyColor: "bg-red-600 text-white",
    icon: Droplets,
    iconColor: "text-rose-600",
    summary: "Arterial or severe venous bleeding requires continuous direct mechanical compression to preserve blood volume.",
    actionSteps: [
      { step: 1, title: "Apply Immediate Direct Pressure", text: "Place a sterile gauze or clean cloth directly over the wound. Press down firmly with both hands without lifting the cloth to check." },
      { step: 2, title: "Maintain Continuous Pressure for 10–15 Mins", text: "Do not remove blood-soaked pads. Add additional clean cloths on top and continue pressing firmly." },
      { step: 3, title: "Elevate If Feasible", text: "If an extremity (arm or leg) is bleeding and there are no suspected fractures, elevate the limb above heart level." },
      { step: 4, title: "Tourniquet for Life-Threatening Limb Bleeding", text: "If bleeding is spurting uncontrollably from an arm or leg, apply a commercial tourniquet 2–3 inches above the wound (not over a joint). Tighten until bleeding stops. Record the exact application time." },
      { step: 5, title: "Treat for Circulatory Shock", text: "Keep victim warm with a blanket, lie them flat with legs slightly elevated (if no spinal trauma), and reassure them while awaiting ambulance." }
    ],
    myths: [
      { myth: "Loosen the tourniquet every 10 minutes to let blood flow.", fact: "LETHAL: Loosening a tourniquet causes fatal hemorrhagic shock. Once applied, only hospital surgeons should remove it." },
      { myth: "Apply coffee powder, turmeric, or mud on deep wounds.", fact: "Causes severe bacterial sepsis, tissue necrosis, and wound contamination. Use only clean dry dressings." }
    ]
  },
  {
    id: "burns",
    title: "Thermal & Chemical Burns",
    urgency: "MODERATE TO HIGH",
    urgencyColor: "bg-orange-600 text-white",
    icon: Flame,
    iconColor: "text-orange-600",
    summary: "Immediate cooling halts progressive thermal tissue necrosis and preserves the epidermal layer.",
    actionSteps: [
      { step: 1, title: "Cool Immediately with Running Tap Water", text: "Hold burned area under cool (not ice-cold) running water for at least 15 to 20 minutes continuously." },
      { step: 2, title: "Remove Constricting Items Gently", text: "Carefully remove rings, watches, tight clothing, or shoes before swelling begins. Do NOT tear off clothing stuck directly to charred skin." },
      { step: 3, title: "Cover with Clean, Non-Adherent Dressing", text: "Cover loosely with sterile plastic cling film or clean, lint-free cloth. Do not wrap tightly." },
      { step: 4, title: "Manage Pain & Hydration", text: "Over-the-counter paracetamol or ibuprofen can relieve pain. Provide sips of water if burn is extensive." },
      { step: 5, title: "Seek Immediate Emergency Care If:", text: "Burn covers face, hands, joints, genitals, is larger than victim's palm, or skin appears white, leathery, or charred." }
    ],
    myths: [
      { myth: "Apply ice or ice-water directly to a burn.", fact: "Ice causes vasoconstriction, severe frostbite damage, and worsens skin tissue death. Use cool running tap water." },
      { myth: "Apply butter, toothpaste, oil, or flour on burns.", fact: "Traps heat inside skin, causes severe bacterial infection, and must be painfully scrubbed off at the hospital." },
      { myth: "Pop burn blisters to let fluid drain.", fact: "Intact blister skin is nature's sterile biological bandage. Popping blisters opens an expressway for bacterial infection." }
    ]
  },
  {
    id: "anaphylaxis",
    title: "Anaphylaxis (Severe Allergic Reaction)",
    urgency: "CRITICAL EMERGENCY",
    urgencyColor: "bg-red-600 text-white",
    icon: Zap,
    iconColor: "text-purple-600",
    summary: "Rapid allergic vasodilation and airway edema can be fatal within minutes. Epinephrine is the sole life-saving antidote.",
    actionSteps: [
      { step: 1, title: "Recognize Anaphylactic Signs", text: "Hives, swelling of lips/tongue/throat, wheezing, stridor, dizziness, sudden drop in BP, nausea after food, insect sting, or medication." },
      { step: 2, title: "Inject Epinephrine (EpiPen) Immediately", text: "Grasp autoinjector firmly. Swing and push orange tip into outer mid-thigh at 90-degree angle until it clicks. Hold firmly for 3 to 10 seconds." },
      { step: 3, title: "Call Emergency Services (112 / 911)", text: "State clearly: 'Patient in severe anaphylactic shock. Epinephrine administered.'" },
      { step: 4, title: "Position Patient Appropriately", text: "Lay patient flat on back with legs raised. If breathing is difficult, allow them to sit up slightly. Do NOT let them stand or walk." },
      { step: 5, title: "Prepare Second Dose", text: "If symptoms do not improve after 5 to 10 minutes and paramedics have not arrived, administer a second epinephrine injection in the opposite thigh." }
    ],
    myths: [
      { myth: "Just give an oral antihistamine (Cetirizine/Benadryl) first.", fact: "Oral antihistamines take 30 to 60 minutes to work and cannot reverse airway closure or hypotension. Epinephrine is the only first-line emergency medicine." }
    ]
  },
  {
    id: "seizure",
    title: "Seizures & Convulsions",
    urgency: "HIGH URGENCY",
    urgencyColor: "bg-indigo-600 text-white",
    icon: ShieldAlert,
    iconColor: "text-indigo-600",
    summary: "Most generalized tonic-clonic seizures resolve within 1 to 3 minutes. Focus on physical protection and airway management.",
    actionSteps: [
      { step: 1, title: "Protect from Physical Harm", text: "Clear away hard, sharp, or hot objects (furniture, glasses). Place a soft folded jacket or pillow under their head." },
      { step: 2, title: "Time the Seizure Carefully", text: "Note the start time on your phone watch. If convulsion lasts longer than 5 minutes (status epilepticus), call 112 / 911 immediately." },
      { step: 3, title: "Do NOT Restrain or Hold Them Down", text: "Allow involuntary muscle contractions to occur naturally. Restraining can cause severe bone fractures or dislocated joints." },
      { step: 4, title: "Never Put Anything in Their Mouth", text: "Do not insert spoons, keys, fingers, or cloths. It is physiologically impossible to 'swallow your tongue', and objects cause broken teeth and airway blockage." },
      { step: 5, title: "Turn to Recovery Position After Jerking Stops", text: "Once convulsions cease, roll patient gently onto their side (lateral recovery position) to keep airway open and drain saliva." }
    ],
    myths: [
      { myth: "Make the patient smell an onion or shoe to stop the seizure.", fact: "Ancient folklore myth with zero medical basis. Seizures originate from electrical cortical firing in the brain, unaffected by odors." },
      { myth: "Hold down the tongue with a metal spoon.", fact: "Causes broken teeth, shattered enamel, and airway choking hazards." }
    ]
  },
  {
    id: "stroke",
    title: "Acute Stroke Triage (F.A.S.T.)",
    urgency: "TIME-CRITICAL EMERGENCY",
    urgencyColor: "bg-red-600 text-white",
    icon: AlertTriangle,
    iconColor: "text-rose-600",
    summary: "'Time is Brain'. Every minute of untreated cerebral ischemia destroys ~1.9 million neurons. Apply the F.A.S.T. test.",
    actionSteps: [
      { step: 1, title: "F — Face Drooping", text: "Ask person to smile. Does one side of the face droop or feel numb? Is the smile uneven or lopsided?" },
      { step: 2, title: "A — Arm Weakness", text: "Ask person to raise both arms out straight with palms up for 10 seconds. Does one arm drift downward or feel paralyzed?" },
      { step: 3, title: "S — Speech Difficulty", text: "Ask person to repeat a simple sentence: 'The sky is blue'. Is speech slurred, garbled, or are they unable to find words?" },
      { step: 4, title: "T — Time to Call Ambulance (112 / 911)", text: "If ANY of these signs are present, call immediately. Note the EXACT time symptoms were first noticed (crucial for clot-busting tPA / thrombectomy eligibility)." },
      { step: 5, title: "Do NOT Administer Food, Drinks, or Aspirin", text: "Stroke patients frequently have impaired swallowing (dysphagia). Aspirin is dangerous if the stroke is hemorrhagic (bleeding into brain)." }
    ],
    myths: [
      { myth: "Give aspirin immediately like a heart attack.", fact: "Up to 15-20% of strokes are hemorrhagic (bleeding). Aspirin can cause fatal intracranial bleeding until a CT scan confirms ischemic origin." },
      { myth: "Let the person sleep off a mini-stroke (TIA).", fact: "Transient ischemic attacks are warning heralds of an impending massive stroke. Urgent emergency evaluation is mandatory." }
    ]
  }
];

export default function FirstAid() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("in");
  const [activeProtocolId, setActiveProtocolId] = useState("cpr");

  // CPR Metronome State
  const [isMetronomeActive, setIsMetronomeActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [compressionCount, setCompressionCount] = useState(0);
  const [cycleCount, setCycleCount] = useState(1);
  const [cprPrompt, setCprPrompt] = useState("Push hard & fast in center of chest");

  const audioCtxRef = useRef(null);
  const intervalRef = useRef(null);

  const currentRegion = EMERGENCY_REGIONS.find((r) => r.id === selectedRegion) || EMERGENCY_REGIONS[0];
  const activeProtocol = EMERGENCY_PROTOCOLS.find((p) => p.id === activeProtocolId) || EMERGENCY_PROTOCOLS[0];

  // Filter protocols by search
  const filteredProtocols = EMERGENCY_PROTOCOLS.filter((p) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(query) ||
      p.summary.toLowerCase().includes(query) ||
      p.actionSteps.some((s) => s.title.toLowerCase().includes(query) || s.text.toLowerCase().includes(query))
    );
  });

  // Sound generator using Web Audio API (110 BPM beep)
  const playMetronomeBeep = (isAccent = false) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = isAccent ? 880 : 587.33; // A5 for accent / D5 for regular

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Audio not permitted without interaction
    }
  };

  // Toggle CPR Metronome (110 BPM = 545.45 ms interval)
  const toggleMetronome = () => {
    if (isMetronomeActive) {
      clearInterval(intervalRef.current);
      setIsMetronomeActive(false);
      setCompressionCount(0);
      setCprPrompt("Metronome paused. Press Start to resume CPR coaching.");
    } else {
      setIsMetronomeActive(true);
      setCompressionCount(0);
      setCprPrompt("Push hard and fast: 100–120 compressions per minute!");

      const bpmInterval = 60000 / 110; // 545.45 ms
      intervalRef.current = setInterval(() => {
        setCompressionCount((prev) => {
          const next = prev + 1;
          const isAccent = next === 1 || next === 30;
          playMetronomeBeep(isAccent);

          if (next === 30) {
            setCprPrompt("Give 2 Rescue Breaths! Tilt head, pinch nose.");
            setCycleCount((c) => c + 1);
            return 0;
          } else if (next > 0) {
            setCprPrompt(`Compression ${next} of 30 (Keep pace)`);
          }
          return next;
        });
      }, bpmInterval);
    }
  };

  const resetMetronome = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsMetronomeActive(false);
    setCompressionCount(0);
    setCycleCount(1);
    setCprPrompt("Press Start to begin 110 BPM CPR tempo guidance.");
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="Emergency First-Aid & Resuscitation Triage Protocol" 
        subtitle="Clinical Life-Support Algorithms & Critical Action Sequences" 
      />

      {/* Emergency Call Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white rounded-3xl p-5 sm:p-7 shadow-lg shadow-red-600/20 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 print-hide">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 animate-pulse">
            <PhoneCall size={28} className="text-white" />
          </div>
          <div>
    
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Call Emergency Medical Services Now
            </h2>
            <p className="text-xs sm:text-sm text-red-100 max-w-xl mt-0.5">
              If the patient is unconscious, unresponsive, has severe difficulty breathing, chest pain, or arterial bleeding, contact paramedics immediately.
            </p>
          </div>
        </div>

        {/* Region selector & Direct dial */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold cursor-pointer focus:outline-none"
          >
            {EMERGENCY_REGIONS.map((r) => (
              <option key={r.id} value={r.id} className="text-slate-900 font-semibold">
                {r.name}
              </option>
            ))}
          </select>

          <a
            href={`tel:${currentRegion.number}`}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white hover:bg-red-50 text-red-700 font-black text-base shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <PhoneCall size={20} className="text-red-600" />
            <span>Call {currentRegion.number}</span>
          </a>
        </div>
      </div>

      {/* Page Heading & Search */}
      <div className="text-center max-w-3xl mx-auto mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Code Green: Emergency First-Aid Triage
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Immediate, evidence-based life support instructions, myth-busting cautions, and an interactive 110 BPM CPR tempo metronome.
        </p>

        {/* Search Bar */}
        <div className="mt-6 max-w-xl mx-auto relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search emergency (e.g. CPR, Choking, Burn, Bleeding, Stroke, Seizure)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-14 py-3 rounded-2xl bg-white border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 shadow-sm"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
            <VoiceInput
              variant="icon"
              value={searchQuery}
              onChange={(val) => setSearchQuery(val)}
            />
          </div>
        </div>
      </div>

      {/* CPR LIVE METRONOME COACH CARD */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl mb-10 relative overflow-hidden">
        
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          
          {/* Left Info Column */}
          <div className="space-y-3 max-w-xl text-center lg:text-left">

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Live CPR Rhythm Coach & Audio Metronome
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
              Maintain the clinical compression tempo (100–120 compressions/minute, rhythm of <em>"Stayin' Alive"</em>). 
              Position both hands in the center of the chest, push down 2 to 2.4 inches (5–6 cm), and allow complete chest recoil.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                type="button"
                onClick={toggleMetronome}
                className={`px-7 py-3 rounded-2xl text-sm font-extrabold flex items-center gap-2 shadow-lg transition-all cursor-pointer active:scale-95 ${
                  isMetronomeActive
                    ? "bg-red-600 hover:bg-red-700 text-white ring-4 ring-red-500/30"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20"
                }`}
              >
                {isMetronomeActive ? <Pause size={18} /> : <Play size={18} />}
                <span>{isMetronomeActive ? "Pause Metronome" : "Start 110 BPM Metronome"}</span>
              </button>

              <button
                type="button"
                onClick={resetMetronome}
                className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                title="Reset counter"
              >
                <RotateCcw size={18} />
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-3 rounded-2xl border transition-colors cursor-pointer ${
                  soundEnabled
                    ? "bg-slate-800 border-slate-700 text-emerald-400"
                    : "bg-slate-900 border-slate-800 text-slate-500"
                }`}
                title={soundEnabled ? "Mute audio beep" : "Unmute audio beep"}
              >
                {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>
          </div>

          {/* Right Visual Metronome Pulsing Circle */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
              
              {/* Pulsing Compression Waves */}
              {isMetronomeActive && (
                <>
                  <span className="absolute inset-0 rounded-full border-2 border-red-500/40 animate-ping" />
                  <span className="absolute -inset-4 rounded-full border border-red-500/20 animate-pulse" />
                </>
              )}

              {/* Main Circular Dial */}
              <div
                className={`w-40 h-40 sm:w-48 sm:h-48 rounded-full border-4 flex flex-col items-center justify-center transition-all ${
                  isMetronomeActive
                    ? "bg-red-950/80 border-red-500 shadow-2xl shadow-red-500/30"
                    : "bg-slate-950 border-slate-700"
                }`}
              >
                <span className="text-3xl sm:text-4xl font-black text-white">
                  {compressionCount > 0 ? compressionCount : "30"}
                </span>
                <span className="text-[10px] font-extrabold text-red-400 uppercase tracking-widest mt-0.5">
                  Compressions
                </span>
                <span className="text-[11px] font-semibold text-slate-400 mt-1">
                  Cycle #{cycleCount}
                </span>
              </div>
            </div>

            {/* Prompt Banner */}
            <div className="mt-3 text-center">
              <span className={`text-xs sm:text-sm font-bold ${
                isMetronomeActive ? "text-red-400 animate-pulse" : "text-slate-400"
              }`}>
                {cprPrompt}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* EMERGENCY PROTOCOLS SELECTOR & CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Navigation Drawer: Protocol Topics */}
        <div className="lg:col-span-4 space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 px-1">
            Life-Support Protocols:
          </div>

          <div className="space-y-1.5">
            {filteredProtocols.map((protocol) => {
              const Icon = protocol.icon;
              const isSelected = activeProtocolId === protocol.id;

              return (
                <button
                  key={protocol.id}
                  type="button"
                  onClick={() => setActiveProtocolId(protocol.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-white border-red-300 shadow-sm ring-2 ring-red-500/20"
                      : "bg-white/60 hover:bg-white border-slate-200/80 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-600"
                    }`}>
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                        {protocol.title}
                      </h4>
                      <span className="text-[10px] font-semibold text-slate-400 block truncate">
                        {protocol.urgency}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={16} className={`shrink-0 ${isSelected ? "text-red-600" : "text-slate-400"}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Protocol Details Card */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider inline-block mb-2 ${activeProtocol.urgencyColor}`}>
                  {activeProtocol.urgency}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {activeProtocol.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Printer size={15} />
                <span>Print Guide</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium leading-relaxed">
              {activeProtocol.summary}
            </p>

            {/* Step-by-Step Action Sequence */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Step-by-Step Resuscitation Sequence:
              </h4>

              <div className="space-y-3">
                {activeProtocol.actionSteps.map((step) => (
                  <div
                    key={step.step}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3.5"
                  >
                    <div className="w-8 h-8 rounded-xl bg-red-600 text-white font-black text-sm flex items-center justify-center shrink-0">
                      {step.step}
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm sm:text-base">
                        {step.title}
                      </h5>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                        {step.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dangerous Myths vs Clinical Facts */}
            {activeProtocol.myths && activeProtocol.myths.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
                  <XCircle size={15} className="text-rose-600" />
                  <span>Crucial "What NOT To Do" & Debunked Myths:</span>
                </h4>

                <div className="space-y-2.5">
                  {activeProtocol.myths.map((m, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs sm:text-sm space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-rose-950">
                        <span className="text-rose-600">✕ Myth:</span>
                        <span>"{m.myth}"</span>
                      </div>
                      <div className="text-rose-900 leading-relaxed">
                        <strong className="text-emerald-700">✓ Clinical Fact: </strong>
                        {m.fact}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Emergency Dispatcher Checklist */}
          <div className="bg-amber-50/70 border border-amber-200/90 rounded-3xl p-5 sm:p-6 text-amber-950 flex items-start gap-3.5">
            <Info size={22} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <h5 className="font-bold text-amber-900">
                What to Tell the Ambulance Dispatcher:
              </h5>
              <p className="leading-relaxed">
                1. Exact physical address & landmark • 2. Patient age, gender, and current consciousness • 3. Breathing status • 4. Hazards at the scene. <em>Do not hang up until the dispatcher tells you to.</em>
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

