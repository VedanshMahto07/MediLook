import { useState } from "react";
import { 
  Sparkles, 
  RotateCcw, 
  Check, 
  Plus, 
  X, 
  ArrowRight, 
  Activity, 
  ShieldAlert,
  Info,
  Dna,
  Layers
} from "lucide-react";

// Anatomical zones with clinical symptoms and muscle group naming
const ANATOMICAL_REGIONS = {
  front: [
    {
      id: "head",
      label: "Head & Cranium",
      sublabel: "Frontalis, Temporalis & Cranial Vault",
      icon: "🧠",
      cx: 160,
      cy: 48,
      r: 26,
      symptoms: [
        "Throbbing Headache",
        "Migraine with Aura",
        "Dizziness / Vertigo",
        "Light & Sound Sensitivity",
        "Brain Fog & Fatigue",
        "Facial Numbness"
      ]
    },
    {
      id: "ent",
      label: "Eyes, Nose & Throat",
      sublabel: "Orbital, Maxillofacial & Pharynx",
      icon: "👃",
      cx: 160,
      cy: 82,
      r: 16,
      symptoms: [
        "Sore Throat & Pain Swallowing",
        "Sinus Pressure & Congestion",
        "Runny Nose & Post-Nasal Drip",
        "Ear Pain & Fullness",
        "Watery / Itchy Eyes",
        "Loss of Smell or Taste"
      ]
    },
    {
      id: "neck",
      label: "Neck & Thyroid",
      sublabel: "Sternocleidomastoid & Cervical Chain",
      icon: "🧣",
      cx: 160,
      cy: 110,
      r: 15,
      symptoms: [
        "Stiff Neck / Reduced Mobility",
        "Swollen Lymph Nodes",
        "Sternocleidomastoid Spasms",
        "Difficulty Swallowing (Dysphagia)"
      ]
    },
    {
      id: "chest",
      label: "Chest & Pectorals",
      sublabel: "Pectoralis Major / Minor, Heart & Lungs",
      icon: "🫀",
      cx: 160,
      cy: 148,
      r: 30,
      symptoms: [
        "Sharp / Pleuritic Chest Pain",
        "Crushing Retrosternal Pressure",
        "Shortness of Breath (Dyspnea)",
        "Heart Palpitations / Rapid Pulse",
        "Persistent Dry Cough",
        "Wheezing / Stridor"
      ]
    },
    {
      id: "upper_abdomen",
      label: "Upper Abdomen & Core",
      sublabel: "Rectus Abdominis (Upper) & Epigastrium",
      icon: "🫄",
      cx: 160,
      cy: 205,
      r: 22,
      symptoms: [
        "Acid Reflux & Heartburn",
        "Burning Upper Stomach Pain",
        "Nausea & Vomiting",
        "Bloating & Early Satiety",
        "Loss of Appetite",
        "Abdominal Muscle Strain"
      ]
    },
    {
      id: "lower_abdomen",
      label: "Lower Abdomen & Obliques",
      sublabel: "External Obliques, Inguinal & Pelvis",
      icon: "🩺",
      cx: 160,
      cy: 255,
      r: 22,
      symptoms: [
        "Lower Abdominal Cramping",
        "Burning Pain on Urination (Dysuria)",
        "Frequent Urgency to Urinate",
        "Diarrhea & Watery Stools",
        "Constipation & Straining",
        "Pelvic / Groin Discomfort"
      ]
    },
    {
      id: "arms_l",
      label: "Left Arm & Shoulder",
      sublabel: "Deltoid, Biceps Brachii & Elbow",
      icon: "💪",
      cx: 104,
      cy: 168,
      r: 17,
      symptoms: [
        "Left Shoulder Pain",
        "Shooting Pain Down Arm",
        "Bicep Tendon Soreness",
        "Elbow Joint Stiffness"
      ]
    },
    {
      id: "arms_r",
      label: "Right Arm & Shoulder",
      sublabel: "Deltoid, Biceps Brachii & Elbow",
      icon: "💪",
      cx: 216,
      cy: 168,
      r: 17,
      symptoms: [
        "Right Shoulder Pain",
        "Elbow Joint Stiffness",
        "Bicep & Tricep Aches",
        "Shoulder Impingement"
      ]
    },
    {
      id: "hands",
      label: "Forearms & Hands",
      sublabel: "Brachioradialis, Carpal Joint & Fingers",
      icon: "🖐️",
      cx: 88,
      cy: 250,
      r: 16,
      symptoms: [
        "Wrist Pain / Carpal Tunnel",
        "Finger Joint Swelling",
        "Numbness & Tingling in Fingers",
        "Weak Grip Strength",
        "Forearm Muscle Tightness"
      ]
    },
    {
      id: "knees",
      label: "Quadriceps & Knees",
      sublabel: "Rectus Femoris, Vastus Medialis & Patella",
      icon: "🦵",
      cx: 160,
      cy: 350,
      r: 22,
      symptoms: [
        "Knee Joint Swelling",
        "Clicking / Popping Knee Pain",
        "Quadriceps Muscle Strain",
        "Difficulty Bearing Weight",
        "Patellar Tendon Tenderness"
      ]
    },
    {
      id: "feet",
      label: "Shins, Calves & Feet",
      sublabel: "Tibialis Anterior, Ankles & Plantar",
      icon: "🦶",
      cx: 160,
      cy: 450,
      r: 18,
      symptoms: [
        "Ankle Sprain & Swelling",
        "Heel Pain (Plantar Fasciitis)",
        "Burning Nerve Sensation in Feet",
        "Edema / Fluid Retention in Ankles",
        "Shin Splints & Lower Leg Soreness"
      ]
    }
  ],
  back: [
    {
      id: "back_head",
      label: "Occiput & Cervical Spine",
      sublabel: "Suboccipital Base & Upper Cervicals",
      icon: "🧠",
      cx: 160,
      cy: 50,
      r: 26,
      symptoms: [
        "Occipital Headache",
        "Tension at Base of Skull",
        "Cervical Spinal Stiffness",
        "Lightheadedness on Turning Head"
      ]
    },
    {
      id: "upper_back",
      label: "Trapezius & Upper Back",
      sublabel: "Trapezius, Rhomboids & Infraspinatus",
      icon: "🫁",
      cx: 160,
      cy: 135,
      r: 28,
      symptoms: [
        "Trapezius Muscle Knots",
        "Shoulder Blade Pain",
        "Intercostal Muscle Spasms",
        "Thoracic Spinal Stiffness"
      ]
    },
    {
      id: "lower_back",
      label: "Lats & Lumbar Spine",
      sublabel: "Latissimus Dorsi & Erector Spinae",
      icon: "🦴",
      cx: 160,
      cy: 220,
      r: 26,
      symptoms: [
        "Sharp Lower Back Pain",
        "Sciatica (Radiating Down Leg)",
        "Morning Lumbar Stiffness",
        "Muscle Spasm on Bending",
        "Flank & Rib Soreness"
      ]
    },
    {
      id: "glutes",
      label: "Gluteals & Pelvis",
      sublabel: "Gluteus Maximus, Medius & Sacrum",
      icon: "🏃",
      cx: 160,
      cy: 285,
      r: 24,
      symptoms: [
        "Sacroiliac (SI) Joint Pain",
        "Piriformis / Deep Gluteal Pain",
        "Tailbone (Coccyx) Pain",
        "Hamstring Origin Tenderness"
      ]
    },
    {
      id: "calves",
      label: "Hamstrings, Calves & Achilles",
      sublabel: "Biceps Femoris, Gastrocnemius & Achilles",
      icon: "🦵",
      cx: 160,
      cy: 405,
      r: 22,
      symptoms: [
        "Severe Nocturnal Calf Cramps",
        "Achilles Tendon Stiffness",
        "Hamstring Muscle Strain",
        "Popliteal Behind-the-Knee Pain",
        "Restless Legs at Night"
      ]
    }
  ]
};

export default function BodyMap({ onSelectSymptoms, currentSymptoms = [] }) {
  const [modelMode, setModelMode] = useState("muscular"); // "muscular" | "schematic"
  const [view, setView] = useState("front"); // "front" | "back"
  const [activeRegionId, setActiveRegionId] = useState("chest");
  const [hoveredRegionId, setHoveredRegionId] = useState(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState(
    Array.isArray(currentSymptoms) ? currentSymptoms : []
  );

  const currentRegions = ANATOMICAL_REGIONS[view];
  const activeRegion = currentRegions.find((r) => r.id === activeRegionId) || currentRegions[0];
  const displayRegion = currentRegions.find((r) => r.id === (hoveredRegionId || activeRegionId)) || activeRegion;

  const toggleSymptom = (symptom) => {
    let updated;
    if (selectedSymptoms.includes(symptom)) {
      updated = selectedSymptoms.filter((s) => s !== symptom);
    } else {
      updated = [...selectedSymptoms, symptom];
    }
    setSelectedSymptoms(updated);
  };

  const clearAllSelected = () => {
    setSelectedSymptoms([]);
  };

  const handleApplyToChecker = () => {
    if (onSelectSymptoms) {
      onSelectSymptoms(selectedSymptoms);
    }
  };

  // Switch views and ensure activeRegionId exists in new view
  const switchView = (newView) => {
    setView(newView);
    if (newView === "front") {
      if (!ANATOMICAL_REGIONS.front.some((r) => r.id === activeRegionId)) {
        setActiveRegionId("chest");
      }
    } else {
      if (!ANATOMICAL_REGIONS.back.some((r) => r.id === activeRegionId)) {
        setActiveRegionId("upper_back");
      }
    }
  };

  // Helper for muscular part styling
  const getMuscleProps = (regionId, baseFill = "url(#muscleGrad)", hoverFill = "url(#muscleHoverGrad)") => {
    const isActive = activeRegionId === regionId;
    const isHovered = hoveredRegionId === regionId;

    return {
      onClick: () => setActiveRegionId(regionId),
      onMouseEnter: () => setHoveredRegionId(regionId),
      onMouseLeave: () => setHoveredRegionId(null),
      className: "cursor-pointer transition-all duration-200",
      fill: isActive 
        ? "url(#activeMuscleGrad)" 
        : (isHovered ? hoverFill : baseFill),
      stroke: isActive 
        ? "#2563EB" 
        : (isHovered ? "#3B82F6" : "#64748B"),
      strokeWidth: isActive ? "2.5" : (isHovered ? "2" : "1.2"),
      filter: isActive ? "url(#activeGlow)" : undefined
    };
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 mb-6">
      
      {/* Top Header & Dual Toggle Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>

          <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
            Interactive Body Symptom Map
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Switch between realistic muscular anatomy and clinical schematic. Click any muscle group to explore symptoms.
          </p>
        </div>

        {/* Dual Control Switchers */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* Mode Switcher: Muscular vs Schematic */}
          <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setModelMode("muscular")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                modelMode === "muscular"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Switch to detailed realistic musculoskeletal human body"
            >
              <span>Muscular Anatomy</span>
            </button>
            <button
              type="button"
              onClick={() => setModelMode("schematic")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                modelMode === "schematic"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Switch to geometric clinical node schematic"
            >
              <span>Clinical Schematic</span>
            </button>
          </div>

          {/* Perspective Switcher: Anterior (Front) vs Posterior (Back) */}
          <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => switchView("front")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                view === "front"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Anterior (Front)
            </button>
            <button
              type="button"
              onClick={() => switchView("back")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                view === "back"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Posterior (Back)
            </button>
          </div>

        </div>
      </div>

      {/* Main Grid: Body Model Column + Symptoms Drawer Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
        
        {/* Left Column: Interactive Anatomical Viewer */}
        <div className="lg:col-span-5 bg-gradient-to-b from-slate-50 via-blue-50/20 to-slate-100/50 rounded-3xl p-5 border border-slate-200 flex flex-col items-center justify-center relative min-h-[510px]">
          
          {/* Active Muscle HUD Badge */}
          <div className="w-full flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                {modelMode === "muscular" ? "Musculoskeletal System" : "Clinical Schematic"} • {view === "front" ? "Anterior" : "Posterior"}
              </span>
            </div>
            <span className="text-xs font-bold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-lg truncate max-w-[150px]">
              {displayRegion.label}
            </span>
          </div>

          <div className="relative w-full max-w-[300px] h-[480px] flex items-center justify-center">
            
            {/* SVG Definitions for Gradients and Glow Filters */}
            <svg
              viewBox="0 0 320 540"
              className="w-full h-full select-none"
            >
              <defs>
                {/* Muscular Base Gradient (Anatomical Slate-Blue) */}
                <linearGradient id="muscleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#CBD5E1" />
                  <stop offset="50%" stopColor="#94A3B8" />
                  <stop offset="100%" stopColor="#64748B" />
                </linearGradient>

                {/* Muscular Deep Tone */}
                <linearGradient id="muscleDeepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#94A3B8" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>

                {/* Muscular Hover Gradient */}
                <linearGradient id="muscleHoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#BAE6FD" />
                  <stop offset="100%" stopColor="#60A5FA" />
                </linearGradient>

                {/* Active Highlight Gradient */}
                <linearGradient id="activeMuscleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="50%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>

                {/* Subtle Glow Filter for Active Muscle Group */}
                <filter id="activeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* MODE 1: MUSCULAR ANATOMY MODEL */}
              {modelMode === "muscular" && view === "front" && (
                <g id="muscular-anterior">
                  
                  {/* Subtle Background Silhouette Contour */}
                  <path
                    d="M 160 22 C 144 22 134 38 134 52 C 134 70 144 84 150 92 L 132 100 L 98 128 L 86 210 L 76 270 L 92 278 L 102 215 L 118 170 L 122 250 L 126 360 L 122 475 L 146 515 L 158 515 L 156 385 L 160 300 L 164 385 L 162 515 L 174 515 L 198 475 L 194 360 L 198 250 L 202 170 L 218 215 L 228 278 L 244 270 L 234 210 L 222 128 L 188 100 L 170 92 C 176 84 186 70 186 52 C 186 38 176 22 160 22 Z"
                    fill="#F1F5F9"
                    stroke="#E2E8F0"
                    strokeWidth="1.5"
                  />

                  {/* HEAD & CRANIUM (Frontalis & Cranial Vault) */}
                  <g {...getMuscleProps("head")}>
                    {/* Cranial Dome */}
                    <path
                      d="M 142 46 C 142 26, 178 26, 178 46 C 178 56, 174 66, 160 67 C 146 66, 142 56, 142 46 Z"
                    />
                    {/* Frontalis striations */}
                    <line x1="149" y1="36" x2="171" y2="36" stroke="#475569" strokeWidth="1" opacity="0.4" />
                    <line x1="148" y1="42" x2="172" y2="42" stroke="#475569" strokeWidth="1" opacity="0.4" />
                  </g>

                  {/* EYES, NOSE & THROAT (Maxillofacial, Masseter & Mandible) */}
                  <g {...getMuscleProps("ent")}>
                    {/* Facial Mandible & Chin */}
                    <path
                      d="M 144 58 L 148 76 C 152 86, 168 86, 172 76 L 176 58 C 170 63, 150 63, 144 58 Z"
                    />
                    {/* Eye/Brow contours */}
                    <ellipse cx="153" cy="52" rx="3.5" ry="2" fill="#475569" opacity="0.6" />
                    <ellipse cx="167" cy="52" rx="3.5" ry="2" fill="#475569" opacity="0.6" />
                    {/* Nose bridge */}
                    <path d="M 160 52 L 158 64 L 162 64 Z" fill="#64748B" opacity="0.5" />
                  </g>

                  {/* NECK (Sternocleidomastoid & Sternal Notch) */}
                  <g {...getMuscleProps("neck")}>
                    {/* Left SCM Muscle */}
                    <path
                      d="M 150 78 L 142 104 L 148 106 L 156 82 Z"
                    />
                    {/* Right SCM Muscle */}
                    <path
                      d="M 170 78 L 178 104 L 172 106 L 164 82 Z"
                    />
                    {/* Center Thyroid Cartilage */}
                    <ellipse cx="160" cy="88" rx="4" ry="5" fill="#64748B" opacity="0.5" />
                  </g>

                  {/* CHEST (Pectoralis Major & Sternal Cleavage) */}
                  <g {...getMuscleProps("chest")}>
                    {/* Left Pec Major */}
                    <path
                      d="M 158 108 L 138 107 C 122 110, 116 128, 118 145 C 122 160, 140 165, 158 163 Z"
                    />
                    {/* Right Pec Major */}
                    <path
                      d="M 162 108 L 182 107 C 198 110, 204 128, 202 145 C 198 160, 180 165, 162 163 Z"
                    />
                    {/* Clavicles */}
                    <line x1="136" y1="104" x2="158" y2="108" stroke="#475569" strokeWidth="1.5" opacity="0.6" />
                    <line x1="184" y1="104" x2="162" y2="108" stroke="#475569" strokeWidth="1.5" opacity="0.6" />
                    {/* Sternal Midline */}
                    <line x1="160" y1="108" x2="160" y2="164" stroke="#334155" strokeWidth="1.5" opacity="0.7" />
                  </g>

                  {/* LEFT SHOULDER & ARM (Deltoid & Biceps Brachii) */}
                  <g {...getMuscleProps("arms_l")}>
                    {/* Left Anterior Deltoid */}
                    <path
                      d="M 136 102 C 122 104, 106 114, 102 130 C 99 144, 108 152, 116 150 C 122 140, 126 124, 136 102 Z"
                    />
                    {/* Left Biceps Brachii */}
                    <path
                      d="M 114 150 C 106 158, 100 176, 104 198 C 108 204, 116 204, 120 196 C 124 182, 124 164, 114 150 Z"
                    />
                  </g>

                  {/* RIGHT SHOULDER & ARM (Deltoid & Biceps Brachii) */}
                  <g {...getMuscleProps("arms_r")}>
                    {/* Right Anterior Deltoid */}
                    <path
                      d="M 184 102 C 198 104, 214 114, 218 130 C 221 144, 212 152, 204 150 C 198 140, 194 124, 184 102 Z"
                    />
                    {/* Right Biceps Brachii */}
                    <path
                      d="M 206 150 C 214 158, 220 176, 216 198 C 212 204, 204 204, 200 196 C 196 182, 196 164, 206 150 Z"
                    />
                  </g>

                  {/* FOREARMS & HANDS (Brachioradialis & Carpal/Palms) */}
                  <g {...getMuscleProps("hands")}>
                    {/* Left Forearm */}
                    <path
                      d="M 104 200 C 96 215, 90 236, 88 258 L 98 260 C 106 242, 114 222, 118 200 Z"
                    />
                    {/* Left Hand & Fingers */}
                    <path
                      d="M 88 258 L 84 286 L 94 286 L 98 260 Z"
                    />
                    {/* Right Forearm */}
                    <path
                      d="M 216 200 C 224 215, 230 236, 232 258 L 222 260 C 214 242, 206 222, 202 200 Z"
                    />
                    {/* Right Hand & Fingers */}
                    <path
                      d="M 232 258 L 236 286 L 226 286 L 222 260 Z"
                    />
                  </g>

                  {/* UPPER ABDOMEN & CORE (Rectus Abdominis 4-Pack & Serratus) */}
                  <g {...getMuscleProps("upper_abdomen")}>
                    {/* Left Upper Abs Pack 1 */}
                    <rect x="145" y="168" width="13" height="18" rx="4" />
                    {/* Right Upper Abs Pack 1 */}
                    <rect x="162" y="168" width="13" height="18" rx="4" />
                    {/* Left Mid Abs Pack 2 */}
                    <rect x="145" y="190" width="13" height="20" rx="4" />
                    {/* Right Mid Abs Pack 2 */}
                    <rect x="162" y="190" width="13" height="20" rx="4" />
                    {/* Serratus Anterior Left */}
                    <path d="M 124 165 L 136 172 L 134 182 L 122 175 Z" opacity="0.85" />
                    <path d="M 124 182 L 136 189 L 134 199 L 122 192 Z" opacity="0.85" />
                    {/* Serratus Anterior Right */}
                    <path d="M 196 165 L 184 172 L 186 182 L 198 175 Z" opacity="0.85" />
                    <path d="M 196 182 L 184 189 L 186 199 L 198 192 Z" opacity="0.85" />
                    {/* Linea Alba groove */}
                    <line x1="160" y1="166" x2="160" y2="215" stroke="#334155" strokeWidth="1.5" opacity="0.8" />
                  </g>

                  {/* LOWER ABDOMEN & OBLIQUES (Lower Abs, External Obliques & Pelvic V-Taper) */}
                  <g {...getMuscleProps("lower_abdomen")}>
                    {/* Left Lower Abs Pack 3 */}
                    <rect x="146" y="214" width="12" height="22" rx="4" />
                    {/* Right Lower Abs Pack 3 */}
                    <rect x="162" y="214" width="12" height="22" rx="4" />
                    {/* Left External Oblique */}
                    <path
                      d="M 126 205 C 128 226, 132 248, 142 262 L 144 246 C 138 235, 136 218, 136 205 Z"
                    />
                    {/* Right External Oblique */}
                    <path
                      d="M 194 205 C 192 226, 188 248, 178 262 L 176 246 C 182 235, 184 218, 184 205 Z"
                    />
                    {/* Inguinal / Pelvic V-Taper */}
                    <path
                      d="M 142 248 L 160 274 L 178 248 L 160 262 Z"
                    />
                  </g>

                  {/* QUADRICEPS & KNEES (Rectus Femoris, Vastus Lateralis/Medialis & Patella) */}
                  <g {...getMuscleProps("knees")}>
                    {/* Left Quad - Vastus Lateralis & Rectus Femoris */}
                    <path
                      d="M 134 274 C 122 295, 118 335, 126 370 C 132 376, 142 376, 146 368 C 152 350, 154 315, 152 278 Z"
                    />
                    {/* Left Vastus Medialis (Teardrop) */}
                    <path
                      d="M 144 340 C 144 362, 150 374, 154 372 C 156 360, 154 346, 150 338 Z"
                    />
                    {/* Left Patella (Knee Cap) */}
                    <ellipse cx="138" cy="384" rx="7" ry="8" />

                    {/* Right Quad - Vastus Lateralis & Rectus Femoris */}
                    <path
                      d="M 186 274 C 198 295, 202 335, 194 370 C 188 376, 178 376, 174 368 C 168 350, 166 315, 168 278 Z"
                    />
                    {/* Right Vastus Medialis (Teardrop) */}
                    <path
                      d="M 176 340 C 176 362, 170 374, 166 372 C 164 360, 166 346, 170 338 Z"
                    />
                    {/* Right Patella (Knee Cap) */}
                    <ellipse cx="182" cy="384" rx="7" ry="8" />
                  </g>

                  {/* SHINS, CALVES & FEET (Tibialis Anterior, Gastrocnemius & Ankles) */}
                  <g {...getMuscleProps("feet")}>
                    {/* Left Shin & Calves */}
                    <path
                      d="M 132 396 C 124 416, 126 448, 130 478 C 132 485, 144 485, 146 476 C 148 450, 146 418, 142 396 Z"
                    />
                    {/* Left Ankle & Foot */}
                    <path
                      d="M 130 482 L 124 514 L 142 516 L 144 482 Z"
                    />
                    {/* Right Shin & Calves */}
                    <path
                      d="M 188 396 C 196 416, 194 448, 190 478 C 188 485, 176 485, 174 476 C 172 450, 174 418, 178 396 Z"
                    />
                    {/* Right Ankle & Foot */}
                    <path
                      d="M 190 482 L 196 514 L 178 516 L 176 482 Z"
                    />
                  </g>

                </g>
              )}

              {/* MODE 1: MUSCULAR ANATOMY MODEL (POSTERIOR / BACK) */}
              {modelMode === "muscular" && view === "back" && (
                <g id="muscular-posterior">
                  
                  {/* Subtle Background Silhouette Contour */}
                  <path
                    d="M 160 22 C 144 22 134 38 134 52 C 134 70 144 84 150 92 L 132 100 L 98 128 L 86 210 L 76 270 L 92 278 L 102 215 L 118 170 L 122 250 L 126 360 L 122 475 L 146 515 L 158 515 L 156 385 L 160 300 L 164 385 L 162 515 L 174 515 L 198 475 L 194 360 L 198 250 L 202 170 L 218 215 L 228 278 L 244 270 L 234 210 L 222 128 L 188 100 L 170 92 C 176 84 186 70 186 52 C 186 38 176 22 160 22 Z"
                    fill="#F1F5F9"
                    stroke="#E2E8F0"
                    strokeWidth="1.5"
                  />

                  {/* OCCIPUT & CERVICAL SPINE (Back of Skull & Nuchal Line) */}
                  <g {...getMuscleProps("back_head")}>
                    <path
                      d="M 142 46 C 142 25, 178 25, 178 46 C 178 65, 170 76, 160 76 C 150 76, 142 65, 142 46 Z"
                    />
                    {/* Occipital protuberance line */}
                    <line x1="152" y1="58" x2="168" y2="58" stroke="#475569" strokeWidth="1.5" opacity="0.5" />
                  </g>

                  {/* TRAPEZIUS & UPPER BACK (Diamond Kite Muscle & Scapulae) */}
                  <g {...getMuscleProps("upper_back")}>
                    {/* Trapezius Kite Muscle */}
                    <path
                      d="M 160 76 L 140 98 L 124 122 L 150 166 L 160 172 L 170 166 L 196 122 L 180 98 Z"
                    />
                    {/* Left Infraspinatus & Posterior Deltoid */}
                    <path
                      d="M 124 122 L 102 134 C 98 146, 108 156, 116 152 L 136 150 Z"
                    />
                    {/* Right Infraspinatus & Posterior Deltoid */}
                    <path
                      d="M 196 122 L 218 134 C 222 146, 212 156, 204 152 L 184 150 Z"
                    />
                    {/* Spine midline indicator */}
                    <line x1="160" y1="76" x2="160" y2="172" stroke="#334155" strokeWidth="1.5" opacity="0.7" />
                  </g>

                  {/* LATS & LUMBAR SPINE (Latissimus Dorsi & Erector Spinae) */}
                  <g {...getMuscleProps("lower_back")}>
                    {/* Left Latissimus Dorsi */}
                    <path
                      d="M 128 154 C 122 178, 126 216, 140 250 C 148 252, 154 248, 156 238 C 154 210, 150 176, 146 164 Z"
                    />
                    {/* Right Latissimus Dorsi */}
                    <path
                      d="M 192 154 C 198 178, 194 216, 180 250 C 172 252, 166 248, 164 238 C 166 210, 170 176, 174 164 Z"
                    />
                    {/* Erector Spinae / Lumbar midline */}
                    <rect x="156" y="174" width="8" height="74" rx="3" fill="#64748B" opacity="0.6" />
                    <line x1="160" y1="174" x2="160" y2="248" stroke="#1E293B" strokeWidth="1.5" opacity="0.7" />
                  </g>

                  {/* GLUTEALS & SACRUM (Gluteus Maximus Left & Right) */}
                  <g {...getMuscleProps("glutes")}>
                    {/* Left Gluteus Maximus */}
                    <path
                      d="M 158 250 C 140 250, 124 262, 124 286 C 124 314, 142 322, 158 318 Z"
                    />
                    {/* Right Gluteus Maximus */}
                    <path
                      d="M 162 250 C 180 250, 196 262, 196 286 C 196 314, 178 322, 162 318 Z"
                    />
                    {/* Intergluteal Cleft */}
                    <line x1="160" y1="250" x2="160" y2="318" stroke="#334155" strokeWidth="1.5" opacity="0.8" />
                  </g>

                  {/* HAMSTRINGS, CALVES & ACHILLES (Biceps Femoris, Gastrocnemius & Calcaneus) */}
                  <g {...getMuscleProps("calves")}>
                    {/* Left Hamstring (Biceps femoris) */}
                    <path
                      d="M 126 318 C 120 338, 122 364, 130 384 L 152 384 C 156 364, 156 338, 156 318 Z"
                    />
                    {/* Right Hamstring (Biceps femoris) */}
                    <path
                      d="M 194 318 C 200 338, 198 364, 190 384 L 168 384 C 164 364, 164 338, 164 318 Z"
                    />
                    {/* Left Gastrocnemius (Calf) & Achilles */}
                    <path
                      d="M 130 388 C 120 408, 122 444, 132 472 L 146 470 C 150 445, 148 408, 142 388 Z"
                    />
                    <path d="M 132 472 L 132 506 L 144 506 L 144 472 Z" />
                    {/* Left Heel */}
                    <path d="M 128 506 L 126 516 L 142 516 L 144 506 Z" />

                    {/* Right Gastrocnemius (Calf) & Achilles */}
                    <path
                      d="M 190 388 C 200 408, 198 444, 188 472 L 174 470 C 170 445, 172 408, 178 388 Z"
                    />
                    <path d="M 188 472 L 188 506 L 176 506 L 176 472 Z" />
                    {/* Right Heel */}
                    <path d="M 192 506 L 194 516 L 178 516 L 176 506 Z" />
                  </g>

                </g>
              )}

              {/* MODE 2: CLINICAL SCHEMATIC MODEL */}
              {modelMode === "schematic" && (
                <g id="clinical-schematic">
                  {/* Base Human Silhouette Wireframe */}
                  <ellipse cx="160" cy="50" rx="26" ry="32" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="2" />
                  <rect x="151" y="80" width="18" height="24" rx="4" fill="#E2E8F0" />
                  <path
                    d="M 115 105 C 115 100, 205 100, 205 105 L 195 240 C 195 270, 125 270, 125 240 Z"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />
                  <path
                    d="M 115 105 L 80 200 L 65 275 L 78 280 L 95 205 L 122 135 Z"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 205 105 L 240 200 L 255 275 L 242 280 L 225 205 L 198 135 Z"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 125 250 L 120 370 L 122 470 L 138 470 L 145 375 L 155 270 L 165 270 L 175 375 L 182 470 L 198 470 L 200 370 L 195 250 Z"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />

                  {/* Spine dashed indicator for Back view */}
                  {view === "back" && (
                    <line
                      x1="160"
                      y1="90"
                      x2="160"
                      y2="280"
                      stroke="#94A3B8"
                      strokeWidth="3"
                      strokeDasharray="4 4"
                    />
                  )}

                  {/* Clickable Schematic Target Pins (Without buggy transform scale) */}
                  {currentRegions.map((region) => {
                    const isActive = activeRegionId === region.id;
                    const isHovered = hoveredRegionId === region.id;

                    return (
                      <g
                        key={region.id}
                        onClick={() => setActiveRegionId(region.id)}
                        onMouseEnter={() => setHoveredRegionId(region.id)}
                        onMouseLeave={() => setHoveredRegionId(null)}
                        className="cursor-pointer group"
                      >
                        {/* Safe Pulsing Glow Ring (Fixed: Uses opacity pulse instead of transform scale) */}
                        {isActive && (
                          <circle
                            cx={region.cx}
                            cy={region.cy}
                            r={region.r + 6}
                            className="fill-blue-500/25 stroke-blue-500 stroke-2 animate-pulse pointer-events-none"
                          />
                        )}

                        {/* Outer node circle */}
                        <circle
                          cx={region.cx}
                          cy={region.cy}
                          r={region.r}
                          className={`transition-all duration-300 ${
                            isActive
                              ? "fill-blue-600 stroke-white stroke-2 shadow-lg"
                              : isHovered
                              ? "fill-blue-100 stroke-blue-500 stroke-2"
                              : "fill-white/95 stroke-blue-400 stroke-2 hover:fill-blue-50"
                          }`}
                        />

                        {/* Center Icon/Dot */}
                        <circle
                          cx={region.cx}
                          cy={region.cy}
                          r={isActive ? 5 : 4}
                          className={isActive ? "fill-white" : "fill-blue-500"}
                        />
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>
          </div>

          {/* Quick anatomical selector badges */}
          <div className="w-full mt-3 pt-3 border-t border-slate-200/80 flex flex-wrap gap-1.5 justify-center">
            {currentRegions.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRegionId(r.id)}
                onMouseEnter={() => setHoveredRegionId(r.id)}
                onMouseLeave={() => setHoveredRegionId(null)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeRegionId === r.id
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                }`}
              >
                {r.label.split("&")[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Symptoms for Active Region */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Active Region Header Card */}
          <div className="bg-blue-50/70 border border-blue-200/90 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  {activeRegion.label}
                </h4>
                <p className="text-xs font-medium text-blue-700">
                  {activeRegion.sublabel}
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 shrink-0">
                {activeRegion.symptoms.length} Hallmark Symptoms
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Select any symptoms you are experiencing in this anatomical area. They will be staged below for AI analysis.
            </p>

            {/* Symptom Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
              {activeRegion.symptoms.map((symptom, idx) => {
                const isSelected = selectedSymptoms.includes(symptom);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                        : "bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-700"
                    }`}
                  >
                    <span className="leading-snug">{symptom}</span>
                    <span
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-white/20 text-white" : "border border-slate-300 text-slate-400"
                      }`}
                    >
                      {isSelected ? <Check size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Symptoms Staging Container */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-blue-600" />
                <h5 className="text-sm font-bold text-slate-900">
                  Your Selected Symptoms ({selectedSymptoms.length})
                </h5>
              </div>

              {selectedSymptoms.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllSelected}
                  className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {selectedSymptoms.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs sm:text-sm">
                No symptoms selected yet. Click on muscle groups or nodes in the body map above to choose symptoms.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedSymptoms.map((sym, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-blue-900 font-semibold text-xs sm:text-sm shadow-2xs"
                  >
                    <span>{sym}</span>
                    <button
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-0.5"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Launch Triage Button */}
            <button
              type="button"
              disabled={selectedSymptoms.length === 0}
              onClick={handleApplyToChecker}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-98 disabled:opacity-50 text-white font-semibold text-sm sm:text-base rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Analyze Selected Symptoms ({selectedSymptoms.length})</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
