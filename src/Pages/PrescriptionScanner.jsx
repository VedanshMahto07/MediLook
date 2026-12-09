import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { model } from "../Config/Gemini";
import {
  Camera,
  Upload,
  FileText,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Pill,
  FlaskConical,
  ShieldAlert,
  ArrowRight,
  Printer,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  Bot,
  Info,
  X,
  Eye,
  Maximize2,
  ScanLine,
  Layers,
  Activity,
  FileCheck,
  FolderHeart
} from "lucide-react";
import MedicalReportHeader from "../Components/MedicalReportHeader";
import PersonalGuardrailBanner from "../Components/PersonalGuardrailBanner";
import { cleanMarkdown } from "../Utils/textFormatter";
import { useAuth } from "../Context/AuthContext";

// Helper: Generates realistic synthetic clinical document images on-the-fly for 1-click demos
function createSampleDocumentDataUrl(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background - high quality paper texture
  ctx.fillStyle = "#FCFDFD";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border outline
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

  if (type === "prescription") {
    // Clinic Header Banner
    ctx.fillStyle = "#0F766E";
    ctx.fillRect(30, 30, canvas.width - 60, 110);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px Inter, Arial, sans-serif";
    ctx.fillText("APEX METROPOLITAN HEALTH CLINIC", 60, 75);

    ctx.font = "16px Inter, Arial, sans-serif";
    ctx.fillStyle = "#CCFBF1";
    ctx.fillText("Department of Internal Medicine & Cardiology • Reg #MED-94021", 60, 105);
    ctx.fillText("Tel: +1 (555) 019-2834 • 450 Healthway Boulevard, Suite 300", 60, 125);

    // Doctor info & Patient details
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 20px Inter, Arial, sans-serif";
    ctx.fillText("Dr. Arthur Pendelton, MD, FACP", 60, 190);
    ctx.font = "15px Inter, Arial, sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText("Senior Consultant Physician", 60, 215);

    // Patient bar
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(50, 240, canvas.width - 100, 65);
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 240, canvas.width - 100, 65);

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("PATIENT: Michael R. Henderson", 70, 268);
    ctx.fillText("AGE / SEX: 54 Yrs / Male", 400, 268);
    ctx.fillText("DATE: 12-Nov-2026", 660, 268);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#334155";
    ctx.fillText("DIAGNOSIS: Essential Hypertension Stage II & Type 2 Diabetes Mellitus (Mild)", 70, 292);

    // Large Rx Symbol
    ctx.fillStyle = "#0F766E";
    ctx.font = "bold italic 48px Georgia, serif";
    ctx.fillText("℞", 60, 380);

    // Divider
    ctx.strokeStyle = "#0F766E";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 370);
    ctx.lineTo(canvas.width - 60, 370);
    ctx.stroke();

    // Prescribed Medications
    const meds = [
      {
        num: "1.",
        name: "Tab. Telmisartan 40 mg",
        salt: "(Angiotensin II Receptor Antagonist)",
        dose: "1 Tablet Once Daily (OD)",
        timing: "Take in the morning after breakfast with plain water",
        days: "30 Days"
      },
      {
        num: "2.",
        name: "Tab. Metformin Hydrochloride 500 mg",
        salt: "(Biguanide Antidiabetic)",
        dose: "1 Tablet Twice Daily (BD)",
        timing: "Take with or immediately after meals (Breakfast & Dinner)",
        days: "30 Days"
      },
      {
        num: "3.",
        name: "Tab. Atorvastatin Calcium 20 mg",
        salt: "(HMG-CoA Reductase Inhibitor / Statin)",
        dose: "1 Tablet at Bedtime (HS)",
        timing: "Take at night before sleep. Avoid grapefruit juice.",
        days: "30 Days"
      }
    ];

    let currentY = 430;
    meds.forEach((m) => {
      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 20px Inter, Arial, sans-serif";
      ctx.fillText(`${m.num}  ${m.name}`, 70, currentY);

      ctx.fillStyle = "#0D9488";
      ctx.font = "italic 14px Inter, Arial, sans-serif";
      ctx.fillText(m.salt, 380, currentY);

      ctx.fillStyle = "#334155";
      ctx.font = "600 16px Inter, Arial, sans-serif";
      ctx.fillText(`   Dosage: ${m.dose}  —  Duration: ${m.days}`, 95, currentY + 28);

      ctx.fillStyle = "#64748B";
      ctx.font = "15px Inter, Arial, sans-serif";
      ctx.fillText(`   Directions: ${m.timing}`, 95, currentY + 50);

      // Light underline
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(70, currentY + 68);
      ctx.lineTo(canvas.width - 70, currentY + 68);
      ctx.stroke();

      currentY += 105;
    });

    // Special Advice Box
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(60, 770, canvas.width - 120, 110);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(60, 770, canvas.width - 120, 110);

    ctx.fillStyle = "#92400E";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("CLINICAL ADVICE & DIETARY CAUTIONS:", 80, 800);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#78350F";
    ctx.fillText("• Restrict daily sodium intake below 2,000 mg (DASH Diet guidelines).", 80, 825);
    ctx.fillText("• Maintain daily log of resting morning blood pressure & fasting capillary blood glucose.", 80, 848);
    ctx.fillText("• Review in OPD with repeat Renal Function Test (Serum Creatinine & Electrolytes) in 4 weeks.", 80, 870);

    // Signature Area
    ctx.fillStyle = "#1E293B";
    ctx.font = "italic bold 22px 'Brush Script MT', cursive, Georgia";
    ctx.fillText("Arthur Pendelton, MD", canvas.width - 320, 990);
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(canvas.width - 330, 1005);
    ctx.lineTo(canvas.width - 80, 1005);
    ctx.stroke();
    ctx.font = "13px Inter, Arial, sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText("Physician Signature & License Seal", canvas.width - 310, 1025);

  } else if (type === "lab_report") {
    // Diagnostic Center Header
    ctx.fillStyle = "#1E3A8A";
    ctx.fillRect(30, 30, canvas.width - 60, 115);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px Inter, Arial, sans-serif";
    ctx.fillText("GLOBAL PATHOLOGY & CLINICAL LABS", 60, 75);

    ctx.font = "15px Inter, Arial, sans-serif";
    ctx.fillStyle = "#BFDBFE";
    ctx.fillText("ISO 15189 & CAP Accredited Clinical Reference Laboratory", 60, 103);
    ctx.fillText("Barcoded Specimen ID: #GP-8839201 | Sample: Venous Blood Serum", 60, 125);

    // Patient & Specimen Info Box
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(50, 170, canvas.width - 100, 90);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 170, canvas.width - 100, 90);

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 14px Inter, Arial, sans-serif";
    ctx.fillText("PATIENT NAME: Brenda Martinez", 70, 200);
    ctx.fillText("PATIENT ID: PID-938210", 380, 200);
    ctx.fillText("AGE / GENDER: 47 Yrs / Female", 620, 200);

    ctx.fillText("COLLECTION DATE: 10-Nov-2026 (Fasting: 12 hrs)", 70, 230);
    ctx.fillText("REFERRED BY: Dr. H. Watson, MD", 380, 230);
    ctx.fillText("STATUS: Verified Final Report", 620, 230);

    // Table Header
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(50, 280, canvas.width - 100, 40);
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 14px Inter, Arial, sans-serif";
    ctx.fillText("INVESTIGATION / BIOMARKER", 70, 305);
    ctx.fillText("MEASURED RESULT", 380, 305);
    ctx.fillText("BIOLOGICAL REF. INTERVAL", 560, 305);
    ctx.fillText("FLAG", 780, 305);

    const tests = [
      { name: "Fasting Blood Sugar (Glucose)", val: "138 mg/dL", ref: "70.0 - 99.0 mg/dL", flag: "HIGH", color: "#DC2626" },
      { name: "Glycated Hemoglobin (HbA1c)", val: "6.8 %", ref: "4.0 - 5.6 % (Normal)", flag: "HIGH", color: "#DC2626" },
      { name: "Total Cholesterol", val: "248 mg/dL", ref: "< 200.0 mg/dL", flag: "HIGH", color: "#DC2626" },
      { name: "Triglycerides", val: "215 mg/dL", ref: "< 150.0 mg/dL", flag: "HIGH", color: "#DC2626" },
      { name: "HDL Cholesterol (Good)", val: "38 mg/dL", ref: "> 50.0 mg/dL (Desirable)", flag: "LOW", color: "#2563EB" },
      { name: "LDL Cholesterol (Calculated)", val: "167 mg/dL", ref: "< 100.0 mg/dL (Optimal)", flag: "HIGH", color: "#DC2626" },
      { name: "Serum Creatinine", val: "1.02 mg/dL", ref: "0.50 - 1.10 mg/dL", flag: "NORMAL", color: "#16A34A" },
      { name: "eGFR (CKD-EPI Formula)", val: "84 mL/min/1.73m²", ref: "> 60.0 mL/min/1.73m²", flag: "NORMAL", color: "#16A34A" }
    ];

    let testY = 360;
    tests.forEach((t) => {
      ctx.fillStyle = "#0F172A";
      ctx.font = "600 15px Inter, Arial, sans-serif";
      ctx.fillText(t.name, 70, testY);

      ctx.font = "bold 15px Inter, Arial, sans-serif";
      ctx.fillStyle = t.color;
      ctx.fillText(t.val, 380, testY);

      ctx.font = "14px Inter, Arial, sans-serif";
      ctx.fillStyle = "#475569";
      ctx.fillText(t.ref, 560, testY);

      // Flag Pill
      ctx.fillStyle = t.color === "#16A34A" ? "#DCFCE7" : t.color === "#2563EB" ? "#DBEAFE" : "#FEE2E2";
      ctx.fillRect(775, testY - 17, 65, 24);
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(775, testY - 17, 65, 24);

      ctx.fillStyle = t.color;
      ctx.font = "bold 11px Inter, Arial, sans-serif";
      ctx.fillText(t.flag, 786, testY);

      // Row separator
      ctx.strokeStyle = "#F1F5F9";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(50, testY + 15);
      ctx.lineTo(canvas.width - 50, testY + 15);
      ctx.stroke();

      testY += 50;
    });

    // Clinical Interpretation Banner
    ctx.fillStyle = "#EFF6FF";
    ctx.fillRect(50, 780, canvas.width - 100, 105);
    ctx.strokeStyle = "#3B82F6";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(50, 780, canvas.width - 100, 105);

    ctx.fillStyle = "#1E40AF";
    ctx.font = "bold 14px Inter, Arial, sans-serif";
    ctx.fillText("LABORATORY CLINICAL INTERPRETATION NOTE:", 70, 810);

    ctx.font = "13px Inter, Arial, sans-serif";
    ctx.fillStyle = "#1E3A8A";
    ctx.fillText("• Dyslipidemia marked by elevated Total Cholesterol & LDL-C alongside sub-optimal HDL.", 70, 835);
    ctx.fillText("• Elevated Fasting Glucose (138 mg/dL) & HbA1c (6.8%) consistent with Diabetic Range.", 70, 856);
    ctx.fillText("• Normal Renal Markers (Creatinine 1.02 mg/dL with preserved glomerular filtration).", 70, 876);

    // Pathologist Seal
    ctx.fillStyle = "#1E293B";
    ctx.font = "italic bold 20px 'Brush Script MT', cursive, Georgia";
    ctx.fillText("Dr. Rebecca Myers, MD", canvas.width - 320, 990);
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(canvas.width - 330, 1005);
    ctx.lineTo(canvas.width - 80, 1005);
    ctx.stroke();
    ctx.font = "13px Inter, Arial, sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText("Chief Medical Pathologist & Lab Director", canvas.width - 315, 1025);

  } else if (type === "xray") {
    // Dark radiological film background
    ctx.fillStyle = "#0A0E17";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle film border
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Radiology Banner Header
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(25, 25, canvas.width - 50, 100);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 1;
    ctx.strokeRect(25, 25, canvas.width - 50, 100);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 22px Inter, Arial, sans-serif";
    ctx.fillText("METRO ADVANCED RADIOLOGY & IMAGING INSTITUTE", 45, 60);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("DEPARTMENT OF THORACIC RADIOLOGY • DIGITAL RADIOGRAPHY (CR/DR)", 45, 85);
    ctx.fillText("PATIENT: David K. Vance • AGE/SEX: 42Y / Male • EXAM: CHEST PA ERECT • DATE: 12-Nov-2026", 45, 108);

    // Right Anatomical Orientation Marker
    ctx.fillStyle = "#FACC15";
    ctx.font = "bold 42px monospace";
    ctx.fillText("R", canvas.width - 80, 80);
    ctx.font = "11px Inter, Arial, sans-serif";
    ctx.fillStyle = "#64748B";
    ctx.fillText("LATERAL", canvas.width - 88, 100);

    // Technical Exposure Parameters
    ctx.font = "12px monospace";
    ctx.fillStyle = "#64748B";
    ctx.fillText("kVp: 120 | mAs: 3.2 | FFD: 180cm | EI: 218 | DOSE: 0.02 mSv", 45, 150);

    // Radiograph Viewport (Center)
    const viewY = 165;
    const viewH = 650;
    ctx.fillStyle = "#060911";
    ctx.fillRect(45, viewY, canvas.width - 90, viewH);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(45, viewY, canvas.width - 90, viewH);

    // 1. Central spine shadow down midline
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(canvas.width / 2 - 24, viewY + 40, 48, viewH - 120);
    for (let sy = viewY + 60; sy < viewY + viewH - 100; sy += 38) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.fillRect(canvas.width / 2 - 22, sy, 44, 28);
    }

    // 2. Translucent bilateral lung fields (darker air radiolucency)
    const leftLungGrad = ctx.createRadialGradient(280, viewY + 300, 40, 280, viewY + 300, 200);
    leftLungGrad.addColorStop(0, "rgba(5, 10, 20, 0.95)");
    leftLungGrad.addColorStop(1, "rgba(20, 30, 45, 0.4)");
    ctx.fillStyle = leftLungGrad;
    ctx.beginPath();
    ctx.ellipse(280, viewY + 300, 150, 220, 0, 0, Math.PI * 2);
    ctx.fill();

    const rightLungGrad = ctx.createRadialGradient(620, viewY + 300, 40, 620, viewY + 300, 200);
    rightLungGrad.addColorStop(0, "rgba(5, 10, 20, 0.95)");
    rightLungGrad.addColorStop(1, "rgba(20, 30, 45, 0.4)");
    ctx.fillStyle = rightLungGrad;
    ctx.beginPath();
    ctx.ellipse(620, viewY + 300, 150, 220, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Clavicles (horizontal dense bone)
    ctx.strokeStyle = "rgba(240, 245, 255, 0.45)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 30, viewY + 80);
    ctx.quadraticCurveTo(280, viewY + 65, 140, viewY + 95);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 + 30, viewY + 80);
    ctx.quadraticCurveTo(620, viewY + 65, 760, viewY + 95);
    ctx.stroke();

    // 4. Rib cage arches (translucent osseous contours)
    ctx.lineWidth = 7;
    ctx.strokeStyle = "rgba(220, 235, 255, 0.22)";
    for (let r = 0; r < 9; r++) {
      const ribY = viewY + 120 + r * 50;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 25, ribY);
      ctx.bezierCurveTo(260, ribY + 15, 150, ribY + 45, 120, ribY + 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 + 25, ribY);
      ctx.bezierCurveTo(640, ribY + 15, 750, ribY + 45, 780, ribY + 60);
      ctx.stroke();
    }

    // 5. Trachea air column
    ctx.fillStyle = "rgba(5, 8, 15, 0.8)";
    ctx.fillRect(canvas.width / 2 - 8, viewY + 30, 16, 120);

    // 6. Cardiac silhouette (Heart shadow with left ventricular apex & aortic arch)
    ctx.fillStyle = "rgba(240, 245, 255, 0.52)";
    ctx.beginPath();
    ctx.arc(canvas.width / 2 + 15, viewY + 230, 38, Math.PI, 0, false);
    ctx.bezierCurveTo(canvas.width / 2 + 90, viewY + 320, canvas.width / 2 + 160, viewY + 430, canvas.width / 2 + 150, viewY + 480);
    ctx.lineTo(canvas.width / 2 - 90, viewY + 480);
    ctx.bezierCurveTo(canvas.width / 2 - 100, viewY + 400, canvas.width / 2 - 75, viewY + 290, canvas.width / 2 - 20, viewY + 230);
    ctx.closePath();
    ctx.fill();

    // 7. Diaphragm domes & sharp costophrenic angles
    ctx.fillStyle = "rgba(220, 230, 245, 0.65)";
    ctx.beginPath();
    ctx.moveTo(110, viewY + 540);
    ctx.quadraticCurveTo(280, viewY + 440, canvas.width / 2, viewY + 485);
    ctx.lineTo(canvas.width / 2, viewY + viewH);
    ctx.lineTo(110, viewY + viewH);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, viewY + 485);
    ctx.quadraticCurveTo(620, viewY + 460, 790, viewY + 545);
    ctx.lineTo(790, viewY + viewH);
    ctx.lineTo(canvas.width / 2, viewY + viewH);
    ctx.closePath();
    ctx.fill();

    // Pulmonary bronchovascular markings
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    for (let side of [-1, 1]) {
      const cx = canvas.width / 2 + side * 120;
      const cy = viewY + 310;
      for (let angle of [-0.6, -0.3, 0, 0.3, 0.6]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const ex = cx + side * Math.cos(angle) * 110;
        const ey = cy + Math.sin(angle) * 110;
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }

    // Radiologist Impression Box at bottom
    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(45, 835, canvas.width - 90, 220);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(45, 835, canvas.width - 90, 220);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("RADIOLOGICAL INTERPRETATION & OFFICIAL FINDINGS:", 65, 865);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#E2E8F0";
    ctx.fillText("• LUNGS: Well expanded bilaterally. Clear lung parenchyma without focal airspace consolidation or masses.", 65, 895);
    ctx.fillText("• PLEURA: Normal costophrenic angles bilaterally. No pleural effusion or pneumothorax.", 65, 920);
    ctx.fillText("• CARDIAC & MEDIASTINUM: Cardiothoracic ratio is normal (< 0.50). Mediastinal and hilar contours are within normal limits.", 65, 945);
    ctx.fillText("• OSSEOUS STRUCTURES: Thoracic skeleton and visualized soft tissues are intact with no acute fracture or lytic lesion.", 65, 970);

    ctx.fillStyle = "#4ADE80";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("IMPRESSION: Normal Chest PA Radiograph. No active cardiopulmonary or acute osseous pathology.", 65, 1005);

    ctx.font = "13px Inter, Arial, sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("Interpreting Radiologist: Dr. Steven Huang, MD, ABR Board Certified • License #RAD-882104", 65, 1035);

  } else if (type === "mri") {
    // Brain MRI 3.0T Canvas
    ctx.fillStyle = "#070A12";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Header Banner
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(25, 25, canvas.width - 50, 105);
    ctx.strokeStyle = "#818CF8";
    ctx.lineWidth = 1;
    ctx.strokeRect(25, 25, canvas.width - 50, 105);

    ctx.fillStyle = "#818CF8";
    ctx.font = "bold 22px Inter, Arial, sans-serif";
    ctx.fillText("ADVANCED NEURO-IMAGING & MRI CONSORTIUM", 45, 60);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("MAGNETIC RESONANCE NEUROIMAGING (3.0 TESLA SIEMENS MAGNETOM SKYRA)", 45, 85);
    ctx.fillText("PATIENT: Elena Rostova • AGE/SEX: 36Y / Female • EXAM: MRI BRAIN W/O CONTRAST • DATE: 12-Nov-2026", 45, 108);

    // Multi-Slice 2x2 Grid Viewports
    const gridY = 145;
    const sliceW = 390;
    const sliceH = 330;
    const slices = [
      { col: 45, row: gridY, label: "Slice 10/28: Axial T2-TSE (Basal Ganglia)", seq: "TR: 4500ms • TE: 98ms" },
      { col: 465, row: gridY, label: "Slice 14/28: Axial T1-FLAIR (Ventricular Body)", seq: "TR: 9000ms • TI: 2500ms" },
      { col: 45, row: gridY + 345, label: "Slice 18/28: Axial T2 (Centrum Semiovale)", seq: "TR: 4500ms • TE: 98ms" },
      { col: 465, row: gridY + 345, label: "Slice 08/28: Axial DWI / ADC (Diffusion Trace)", seq: "b=1000 s/mm² • EPI" }
    ];

    slices.forEach((s, idx) => {
      ctx.fillStyle = "#03060C";
      ctx.fillRect(s.col, s.row, sliceW, sliceH);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.strokeRect(s.col, s.row, sliceW, sliceH);

      ctx.fillStyle = "#A5B4FC";
      ctx.font = "bold 12px Inter, Arial, sans-serif";
      ctx.fillText(s.label, s.col + 12, s.row + 22);
      ctx.font = "10px monospace";
      ctx.fillStyle = "#64748B";
      ctx.fillText(s.seq, s.col + 12, s.row + 36);

      ctx.fillStyle = "#FACC15";
      ctx.font = "bold 12px monospace";
      ctx.fillText("A", s.col + sliceW / 2 - 4, s.row + 24);
      ctx.fillText("P", s.col + sliceW / 2 - 4, s.row + sliceH - 10);
      ctx.fillText("R", s.col + 12, s.row + sliceH / 2);
      ctx.fillText("L", s.col + sliceW - 22, s.row + sliceH / 2);

      const headCenterX = s.col + sliceW / 2;
      const headCenterY = s.row + sliceH / 2 + 10;

      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(headCenterX, headCenterY, 120, 135, 0, 0, Math.PI * 2);
      ctx.stroke();

      const parenchGrad = ctx.createRadialGradient(headCenterX, headCenterY, 20, headCenterX, headCenterY, 115);
      parenchGrad.addColorStop(0, idx === 1 ? "rgba(100, 110, 130, 0.65)" : "rgba(140, 155, 180, 0.55)");
      parenchGrad.addColorStop(1, "rgba(80, 90, 110, 0.35)");
      ctx.fillStyle = parenchGrad;
      ctx.beginPath();
      ctx.ellipse(headCenterX, headCenterY, 112, 127, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(headCenterX, headCenterY - 120);
      ctx.lineTo(headCenterX, headCenterY + 120);
      ctx.stroke();

      ctx.fillStyle = idx === 1 ? "rgba(10, 15, 25, 0.9)" : "rgba(255, 255, 255, 0.75)";
      ctx.beginPath();
      ctx.ellipse(headCenterX - 24, headCenterY - 10, 12, 28, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(headCenterX + 24, headCenterY - 10, 12, 28, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 8; g++) {
        const rad = 0.4 + g * 0.7;
        ctx.beginPath();
        ctx.arc(headCenterX, headCenterY, 95, rad, rad + 0.35);
        ctx.stroke();
      }
    });

    // Neuroradiologist Impression Box at bottom
    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(45, 850, canvas.width - 90, 210);
    ctx.strokeStyle = "#818CF8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(45, 850, canvas.width - 90, 210);

    ctx.fillStyle = "#818CF8";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("NEURORADIOLOGY OFFICIAL INTERPRETATION REPORT:", 65, 880);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#E2E8F0";
    ctx.fillText("• BRAIN PARENCHYMA: Normal gray-white matter differentiation. No territorial acute infarction, hemorrhage, or mass effect.", 65, 910);
    ctx.fillText("• VENTRICULAR SYSTEM: Symmetrical lateral ventricles and third ventricle of normal caliber. Midline structures aligned.", 65, 935);
    ctx.fillText("• DIFFUSION IMAGING (DWI/ADC): No focus of restricted diffusion to suggest acute cellular ischemia.", 65, 960);

    ctx.fillStyle = "#4ADE80";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("IMPRESSION: Normal MRI of the Brain without contrast. No intracranial neurovascular pathology.", 65, 995);

    ctx.font = "13px Inter, Arial, sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("Neuroradiologist: Dr. Claire Sterling, MD • Chief of Neuroradiology • Board ID #NRAD-59218", 65, 1025);

  } else if (type === "ct_scan") {
    // Abdominal CT Scan 128-Slice CECT
    ctx.fillStyle = "#060911";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Header Banner
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(25, 25, canvas.width - 50, 105);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 1;
    ctx.strokeRect(25, 25, canvas.width - 50, 105);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 22px Inter, Arial, sans-serif";
    ctx.fillText("GLOBAL ADVANCED COMPUTED TOMOGRAPHY SUITE", 45, 60);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("128-SLICE MULTI-DETECTOR CECT SCAN (CONTRAST-ENHANCED ABDOMEN & PELVIS)", 45, 85);
    ctx.fillText("PATIENT: Marcus Sterling • AGE/SEX: 58Y / Male • PHASE: Portal Venous (70s) • DATE: 12-Nov-2026", 45, 108);

    // CT Scan Axial Slice Viewport (Center)
    const ctY = 150;
    const ctH = 670;
    ctx.fillStyle = "#020408";
    ctx.fillRect(45, ctY, canvas.width - 90, ctH);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(45, ctY, canvas.width - 90, ctH);

    // Orientation & Calibration Scale
    ctx.fillStyle = "#FACC15";
    ctx.font = "bold 14px monospace";
    ctx.fillText("A (Anterior)", canvas.width / 2 - 40, ctY + 28);
    ctx.fillText("P (Posterior)", canvas.width / 2 - 40, ctY + ctH - 15);
    ctx.fillText("R (Right)", 60, ctY + ctH / 2);
    ctx.fillText("L (Left)", canvas.width - 120, ctY + ctH / 2);

    ctx.font = "12px monospace";
    ctx.fillStyle = "#64748B";
    ctx.fillText("WL: 40 | WW: 400 (Soft Tissue Window) | Slice: 1.25 mm | 120 kV | 250 mAs", 60, ctY + 28);

    const centerX = canvas.width / 2;
    const centerY = ctY + ctH / 2 + 10;

    // Subcutaneous fat contour
    ctx.fillStyle = "rgba(45, 55, 72, 0.7)";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, 330, 230, 0, 0, Math.PI * 2);
    ctx.fill();

    // Abdominal wall muscle ring
    ctx.strokeStyle = "rgba(160, 174, 192, 0.45)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, 310, 215, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Dense Lumbar Vertebra
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 130, 48, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0B0F19";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 130, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Abdominal Aorta
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.arc(centerX - 24, centerY + 85, 18, 0, Math.PI * 2);
    ctx.fill();

    // Inferior Vena Cava
    ctx.fillStyle = "rgba(200, 220, 240, 0.75)";
    ctx.beginPath();
    ctx.arc(centerX + 26, centerY + 85, 17, 0, Math.PI * 2);
    ctx.fill();

    // Liver (Right Upper Quadrant)
    const liverGrad = ctx.createRadialGradient(centerX - 130, centerY - 20, 30, centerX - 130, centerY - 20, 160);
    liverGrad.addColorStop(0, "rgba(180, 195, 215, 0.8)");
    liverGrad.addColorStop(1, "rgba(120, 135, 155, 0.6)");
    ctx.fillStyle = liverGrad;
    ctx.beginPath();
    ctx.ellipse(centerX - 130, centerY - 20, 145, 125, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Spleen (Left Upper Quadrant)
    ctx.fillStyle = "rgba(160, 180, 205, 0.75)";
    ctx.beginPath();
    ctx.ellipse(centerX + 180, centerY - 20, 65, 80, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Bilateral Kidneys
    ctx.fillStyle = "rgba(220, 235, 250, 0.85)";
    ctx.beginPath();
    ctx.ellipse(centerX - 160, centerY + 105, 42, 60, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + 160, centerY + 105, 42, 60, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Bowel loops with subtle luminal gas bubbles
    ctx.fillStyle = "rgba(10, 15, 25, 0.9)";
    ctx.beginPath();
    ctx.arc(centerX + 30, centerY - 70, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX - 20, centerY - 60, 18, 0, Math.PI * 2);
    ctx.fill();

    // CT Radiologist Readout Box at bottom
    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(45, 840, canvas.width - 90, 220);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(45, 840, canvas.width - 90, 220);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("COMPUTED TOMOGRAPHY (CECT) OFFICIAL RADIOLOGY REPORT:", 65, 870);

    ctx.font = "14px Inter, Arial, sans-serif";
    ctx.fillStyle = "#E2E8F0";
    ctx.fillText("• LIVER & BILIARY: Normal hepatic size and homogeneous attenuation. No focal mass, abscess, or intrahepatic biliary dilatation.", 65, 900);
    ctx.fillText("• SPLEEN, PANCREAS, ADRENALS: Unremarkable morphology and contrast enhancement.", 65, 925);
    ctx.fillText("• RENAL TRACT: Symmetrical prompt nephrogram bilaterally. Normal corticomedullary junction. No hydronephrosis or renal calculi.", 65, 950);
    ctx.fillText("• PERITONEAL CAVITY: No free intraperitoneal fluid (ascites), pneumoperitoneum, or suspicious lymphadenopathy.", 65, 975);

    ctx.fillStyle = "#4ADE80";
    ctx.font = "bold 15px Inter, Arial, sans-serif";
    ctx.fillText("IMPRESSION: Normal Contrast-Enhanced Abdominal CT Examination. No acute abdominal pathology.", 65, 1010);

    ctx.font = "13px Inter, Arial, sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("Consultant Radiologist: Dr. Raymond Vance, MD, FACR • Head of Cross-Sectional Imaging • Lic #CT-77401", 65, 1038);
  }

  return canvas.toDataURL("image/png");
}

export default function PrescriptionScanner() {
  const navigate = useNavigate();
  const savedScan = useLocation().state?.savedScan;
  const { isAuthenticated, authFetch, refreshProfile } = useAuth();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // States
  const [imagePreview, setImagePreview] = useState(null);
  const [base64Data, setBase64Data] = useState(null);
  const [mimeType, setMimeType] = useState("image/png");
  const [fileName, setFileName] = useState(() => savedScan?.fileName || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(() => savedScan || null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [savedToVault, setSavedToVault] = useState(() => Boolean(savedScan));
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [stream, setStream] = useState(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Clean up webcam stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Handle incoming file selection (from picker or dropzone)
  const processFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a supported image file (JPEG, PNG, WEBP).");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("Image size exceeds 15 MB. Please select a smaller document photo.");
      return;
    }

    setError(null);
    setResult(null);
    setFileName(file.name);
    setMimeType(file.type || "image/jpeg");

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setImagePreview(dataUrl);
      const rawBase64 = dataUrl.split(",")[1];
      setBase64Data(rawBase64);

      // Auto-trigger analysis immediately on upload so user doesn't have to hunt for a button
      executeScannerAnalysis(rawBase64, file.type || "image/jpeg");
    };
    reader.onerror = () => {
      setError("Failed to read image file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  // Preset demo loader (instantly loads synthetic doctor Rx, blood test, X-Ray, MRI, or CT Scan)
  const loadPresetDemo = (type) => {
    setError(null);
    setResult(null);
    const dataUrl = createSampleDocumentDataUrl(type);
    if (!dataUrl) return;

    setImagePreview(dataUrl);
    const fileNames = {
      prescription: "sample_doctor_prescription.png",
      lab_report: "sample_blood_lab_report.png",
      xray: "sample_chest_xray_pa.png",
      mri: "sample_brain_mri_3t.png",
      ct_scan: "sample_abdominal_ct_scan.png"
    };
    setFileName(fileNames[type] || "sample_medical_document.png");
    setMimeType("image/png");
    const rawBase64 = dataUrl.split(",")[1];
    setBase64Data(rawBase64);

    // Automatically trigger scanner analysis
    executeScannerAnalysis(rawBase64, "image/png");
  };

  // Start live webcam view
  const startCamera = async () => {
    try {
      setError(null);
      setIsCameraActive(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setIsCameraActive(false);
      // Fallback: trigger native file camera input
      if (cameraInputRef.current) {
        cameraInputRef.current.click();
      } else {
        setError("Unable to access live webcam. Please use the camera or file upload button.");
      }
    }
  };

  // Capture snapshot from webcam
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      setImagePreview(dataUrl);
      setFileName("camera_capture.jpg");
      setMimeType("image/jpeg");
      const rawBase64 = dataUrl.split(",")[1];
      setBase64Data(rawBase64);
      stopCamera();

      // Auto-trigger scanning analysis immediately upon camera snapshot
      executeScannerAnalysis(rawBase64, "image/jpeg");
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  };

  // Clear current document
  const handleClear = () => {
    setImagePreview(null);
    setBase64Data(null);
    setResult(null);
    setError(null);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  // Gemini Multimodal Medical Vision Core Analysis
  const executeScannerAnalysis = async (customBase64, customMime) => {
    const dataToSend = customBase64 || base64Data;
    const mimeToSend = customMime || mimeType;

    if (!dataToSend) {
      setError("Please select or capture a prescription or lab report image first.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const prompt = `
You are an expert Senior Diagnostic Radiologist, Clinical Pharmacist, Pathologist, and Multimodal Medical Vision AI for MediLook.
Examine this medical image with extreme diagnostic precision. The image may be:
- A medical imaging scan film or digital radiograph: X-Ray (Chest, Skeletal, Spine, Abdominal, Dental, Orthopedic), CT Scan (Axial/Coronal cross-sections, 128-slice CECT, non-contrast CT), or MRI (Brain neuroimaging, Spine, Musculoskeletal, T1, T2, FLAIR, DWI sequences)
- A typed radiology or diagnostic imaging report
- A doctor's physical handwritten or printed prescription slip
- A diagnostic laboratory report (complete blood count, metabolic panel, lipid profile, liver/kidney function, thyroid, urine routine)
- A medication strip, blister pack, tablet box, or syrup bottle label
- A doctor's clinical consultation or discharge summary

STEP 1: STRICT CLINICAL VALIDATION & OCR
First inspect whether this image contains a genuine medical document, prescription slip, drug packaging, clinical test report, or radiological imaging scan (X-Ray, CT Scan, MRI, Ultrasound).
If this image is completely unrelated to medicine, pharmacy, radiology, or clinical healthcare (such as a picture of an animal, car, random scenery, food selfie, cartoon, receipt, or non-medical paper):
Return ONLY a valid JSON object matching this schema:
{
  "isValid": false,
  "searchedQuery": "Uploaded Non-Medical Image",
  "message": "No recognized medical prescription, drug label, lab report, or radiological scan (X-Ray, CT, MRI) detected in this image. Please upload a clear photo of a doctor's prescription, medicine strip, lab report, or scan film.",
  "suggestions": [
    "Upload a clear photo or screenshot of an X-Ray, CT Scan, or MRI scan film",
    "Upload a typed radiology or diagnostic ultrasound report",
    "Upload a clear photo of a doctor's handwritten or printed prescription slip",
    "Upload a screenshot or photo of a diagnostic blood test or pathology report",
    "Upload a photo of a medicine blister pack, tablet strip, or syrup bottle label"
  ]
}

STEP 2: IF THE IMAGE IS A REAL MEDICAL DOCUMENT OR SCAN:
Perform complete, comprehensive information gathering from every region of the image:
- Identify document modality: "Prescription", "Laboratory Test Report", "Radiology Scan / Imaging", "Radiology Written Report", "Medicine Packaging", or "Clinical Discharge Note".
- If this is an imaging scan (X-Ray, CT Scan, MRI, Ultrasound) or a typed radiology report:
  Populate the "radiologyFindings" object:
  - isRadiology: true
  - modality: "X-Ray" | "CT Scan" | "MRI" | "Ultrasound" | "Radiology Report"
  - anatomicalRegion: e.g. "Thorax / Chest", "Brain / Neuro", "Abdomen & Pelvis", "Cervical/Lumbar Spine", "Musculoskeletal / Extremity"
  - scanTechnique: e.g. "Chest PA Erect Radiograph", "128-Slice CECT Abdomen & Pelvis (Portal Venous Phase)", "3.0T Brain MRI Axial T2 & FLAIR"
  - overallImpression: High-level 2-4 sentence radiologist impression in plain, empathetic yet clinically accurate terms.
  - severity: "Normal" | "Mild" | "Moderate" | "Critical / Urgent"
  - findingsByStructure: Array of anatomical structures examined and specific findings, e.g.
    [{ "structure": "Lungs / Parenchyma", "observation": "Clear bilaterally without focal airspace consolidation or effusion.", "status": "Normal" },
     { "structure": "Cardiac Silhouette", "observation": "Cardiothoracic ratio within normal physiological limits (< 0.50).", "status": "Normal" },
     { "structure": "Osseous Framework", "observation": "Intact cortical margins, no acute fracture or suspicious osteolytic lesion.", "status": "Normal" }]
  - clinicalCorrelation: Recommended clinical correlation with patient symptoms and follow-up scan timeline.
  - urgentAlert: String if critical life-threatening finding is detected (or null if none).
  - questionsForRadiologist: 2-3 specific questions the patient should ask their doctor regarding these imaging results.
- If it is a prescription: extract prescribedMedicines, followUpTestsAdvised, lifestyleAndDietAdvice, nextReviewDate, crossDrugInteractions.
- If it is a lab report: extract labBiomarkers with flags and clinicalMeaning.
- Cross-drug safety check if multiple medicines are present.
- Overall summary synthesizing the document findings.

Return ONLY a valid JSON object matching this exact schema:
{
  "isValid": true,
  "documentType": "Prescription", // Options: "Prescription", "Laboratory Test Report", "Radiology Scan / Imaging", "Radiology Written Report", "Medicine Packaging", "Clinical Discharge Note"
  "documentDate": "Date as seen (e.g. 12-Nov-2026) or null if not visible",
  "doctorOrClinic": "Doctor's name, Clinic, Hospital, Imaging Center, or Laboratory name if visible",
  "doctorCredentials": "Doctor qualifications (MD, Radiologist, etc.) or registration number if visible, or null",
  "patientDetails": {
    "name": "Patient name or Anonymous if unreadable/absent",
    "ageGender": "Age and gender (e.g. 54 Yrs / Male) or null",
    "vitals": "Recorded vitals e.g. BP 138/88 mmHg, Pulse 76, Weight 72kg, or null if none written",
    "diagnosis": "Doctor's written diagnosis or clinical indication (e.g. Cough, Rule out fracture, Hypertension) or null"
  },
  "overallSummary": "Comprehensive 2-4 sentence overview explaining the clinical findings, why these medicines, scans, or tests were ordered, and key observations.",
  "radiologyFindings": {
    "isRadiology": true,
    "modality": "X-Ray", // "X-Ray", "CT Scan", "MRI", "Ultrasound", "Radiology Report"
    "anatomicalRegion": "Thoracic / Chest",
    "scanTechnique": "Chest PA Erect Radiograph",
    "overallImpression": "Clear lung fields bilaterally with normal cardiac silhouette and mediastinal contours. No acute cardiopulmonary pathology identified.",
    "severity": "Normal", // "Normal", "Mild", "Moderate", "Critical / Urgent"
    "findingsByStructure": [
      {
        "structure": "Lungs / Parenchyma",
        "observation": "Clear bilaterally without focal consolidation, infiltrate, or mass.",
        "status": "Normal"
      },
      {
        "structure": "Pleura & Diaphragm",
        "observation": "Costophrenic angles are sharp. No pneumothorax or pleural effusion.",
        "status": "Normal"
      },
      {
        "structure": "Cardiac Silhouette",
        "observation": "Cardiothoracic ratio normal (< 0.50). Normal aortic contour.",
        "status": "Normal"
      },
      {
        "structure": "Osseous Skeleton",
        "observation": "Visualized ribs, clavicles, and vertebrae show intact cortical margins.",
        "status": "Normal"
      }
    ],
    "clinicalCorrelation": "Findings correlate with absence of acute lower respiratory tract consolidation. Correlate with clinical symptoms.",
    "urgentAlert": null,
    "questionsForRadiologist": [
      "Does this scan show any evidence of chronic bronchial irritation or past scarring?",
      "Are there any follow-up imaging recommendations if symptoms persist?"
    ]
  },
  "prescribedMedicines": [
    {
      "brandName": "Brand / Trade name as written",
      "genericName": "Generic active salt / chemical molecule",
      "form": "Tablet / Capsule / Syrup / Drops / Inhaler / Injection / Cream",
      "dosage": "Strength (e.g. 500 mg, 40 mg, 5 ml)",
      "frequency": "Frequency & timing in plain words (e.g. Twice daily - Morning and Night after food)",
      "dosageCode": "Original notation if seen (e.g. 1-0-1, BD, OD, HS)",
      "duration": "Duration (e.g. 5 Days, 30 Days, Continuous) or As directed",
      "instructions": "Specific administration rules (e.g. Take with food, swallow whole with water)",
      "purpose": "Primary therapeutic indication (e.g. Blood pressure reduction, Antibiotic for infection)"
    }
  ],
  "followUpTestsAdvised": [
    "Investigation 1 advised by physician (e.g. Fasting Blood Sugar, Lipid Profile, Follow-up CT)"
  ],
  "lifestyleAndDietAdvice": [
    "Doctor's dietary or lifestyle instruction (e.g. Restrict sodium under 2g/day, Avoid sugary drinks)"
  ],
  "nextReviewDate": "Doctor's follow-up instruction (e.g. Review in OPD after 7 days) or null",
  "labBiomarkers": [
    {
      "testName": "Exact biomarker name (e.g. Fasting Blood Glucose, Total Cholesterol, HbA1c, Serum Creatinine)",
      "measuredValue": "Patient's numeric value with unit (e.g. 138 mg/dL)",
      "referenceRange": "Standard biological reference range (e.g. 70.0 - 99.0 mg/dL)",
      "status": "High", // Options: "Normal", "High", "Low", "Critical"
      "clinicalMeaning": "Plain English explanation of what this specific result indicates (under 15 words)"
    }
  ],
  "crossDrugInteractions": [
    {
      "itemA": "Medicine 1",
      "itemB": "Medicine 2",
      "severity": "Moderate", // Options: "Severe", "Moderate", "Minor", "None"
      "warning": "Concise clinical alert regarding interaction between these prescribed items"
    }
  ],
  "safetyPrecautions": [
    "Crucial clinical caution or safety rule (under 15 words)"
  ],
  "questionsForDoctor": [
    "High-priority question the patient should ask their consulting doctor (under 15 words)"
  ]
}

CRITICAL RULES:
- If the image is an imaging scan (X-Ray, CT Scan, MRI, Ultrasound) or radiology report, populate "radiologyFindings" with high anatomical precision.
- If the image is purely a prescription or lab test without radiological scan, return "radiologyFindings": null.
- If no lab biomarkers are present in the image, return "labBiomarkers": [].
- If no medicines are prescribed, return "prescribedMedicines": [].
- If no follow-up tests are written, return "followUpTestsAdvised": [].
- Output clean, valid JSON only. Strictly no markdown formatting, no code backticks, no bold asterisks inside string values.
`;

      const imagePart = {
        inlineData: {
          data: dataToSend,
          mimeType: mimeToSend
        }
      };

      const response = await model.generateContent([prompt, imagePart]);
      const text = response.response.text();

      const cleaned = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);
      setResult(parsed);
      setError(null);
      setSavedToVault(false);

      if (parsed?.isValid !== false && isAuthenticated) {
        try {
          await authFetch("/api/vault/scans", {
            method: "POST",
            body: JSON.stringify({ ...parsed, fileName: fileName || "Scanned Medical Document" }),
          });
          setSavedToVault(true);
          refreshProfile();
        } catch (vaultErr) {
          console.warn("Could not archive scan to vault:", vaultErr.message);
        }
      }
    } catch (err) {
      console.error("Prescription scanning error:", err);
      setError(
        "Unable to decipher the document image. Please ensure the photo is well-lit, not blurry, and shows clear text, or try one of our sample presets."
      );
    } finally {
      setLoading(false);
    }
  };

  // Copy clinical summary to clipboard
  const copyClinicalSummary = () => {
    if (!result) return;
    const medsText = result.prescribedMedicines?.map((m) => 
      `• ${m.brandName || m.genericName} (${m.dosage || "As directed"}) - ${m.frequency || "Daily"} [${m.instructions || ""}]`
    ).join("\n") || "No medications listed.";

    const labsText = result.labBiomarkers?.map((l) => 
      `• ${l.testName}: ${l.measuredValue} (Ref: ${l.referenceRange}) [${l.status}]`
    ).join("\n") || "No lab biomarkers listed.";

    let radiologyText = "No radiological scan evaluated.";
    if (result.radiologyFindings) {
      const rf = result.radiologyFindings;
      const structText = rf.findingsByStructure?.map((f) => `  - ${f.structure}: ${f.observation} [${f.status}]`).join("\n") || "";
      radiologyText = `Modality: ${rf.modality || "Imaging Scan"} (${rf.anatomicalRegion || "General"})\nTechnique: ${rf.scanTechnique || "Standard"}\nSeverity: ${rf.severity || "Normal"}\nImpression: ${rf.overallImpression || "N/A"}\nFindings:\n${structText}\nClinical Correlation: ${rf.clinicalCorrelation || "N/A"}`;
    }

    const textToCopy = `
MEDILOOK - AI CLINICAL, PRESCRIPTION & RADIOLOGY SCAN REPORT
=============================================================
Document Type: ${result.documentType || "Clinical Document"}
Doctor / Clinic: ${result.doctorOrClinic || "N/A"}
Date: ${result.documentDate || "N/A"}
Patient Details: ${result.patientDetails?.name || result.patientContext || "N/A"} (${result.patientDetails?.ageGender || ""})

CLINICAL OVERVIEW:
${result.overallSummary || "Analyzed document summary."}

RADIOLOGICAL SCAN FINDINGS:
${radiologyText}

EXTRACTED MEDICATIONS:
${medsText}

LABORATORY BIOMARKERS:
${labsText}

CROSS-DRUG SAFETY CHECKS:
${result.crossDrugInteractions?.map(i => `! [${i.severity}] ${i.itemA} + ${i.itemB}: ${i.warning}`).join("\n") || "No severe cross-drug interactions flagged."}

SAFETY PRECAUTIONS:
${result.safetyPrecautions?.map(s => `• ${s}`).join("\n") || "Follow physician instructions."}

QUESTIONS FOR PHYSICIAN / RADIOLOGIST:
${(result.radiologyFindings?.questionsForRadiologist || result.questionsForDoctor)?.map(q => `? ${q}`).join("\n") || "Consult doctor during next visit."}

Generated by MediLook Medical Vision AI (Informational reference; consult a certified physician for official treatment changes).
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Navigation helpers to other MediLook features
  const navigateToMedClock = () => {
    if (!result?.prescribedMedicines?.length) return;
    const medNames = result.prescribedMedicines
      .map((m) => m.genericName || m.brandName)
      .filter(Boolean)
      .join(", ");
    navigate(`/medclock?meds=${encodeURIComponent(medNames)}`);
  };

  const navigateToInteractions = () => {
    if (!result?.prescribedMedicines?.length) return;
    const medNames = result.prescribedMedicines
      .map((m) => m.genericName || m.brandName)
      .filter(Boolean)
      .join(",");
    navigate(`/interactions?q=${encodeURIComponent(medNames)}`);
  };

  const navigateToLabTests = () => {
    if (!result?.labBiomarkers?.length) return;
    const testNames = result.labBiomarkers
      .map((l) => l.testName)
      .filter(Boolean)
      .join(", ");
    navigate(`/lab-tests?q=${encodeURIComponent(testNames)}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Hidden File & Camera Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="environment"
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Official Medical Print Report Header */}
      <MedicalReportHeader 
        title="AI Prescription & Diagnostic Vision Report" 
        subtitle="Multimodal Medical Transcription & Drug Safety Verification" 
      />

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 print-hide">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          AI Medical Vision, Prescription & Scan Analyzer
        </h1>
        <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600">
          Upload or photograph any doctor's prescription, medicine strip, lab test, X-Ray, CT Scan, or MRI film. 
          MediLook's clinical vision AI deciphers handwriting, analyzes radiological imaging scans, and checks cross-drug safety in seconds.
        </p>
      </div>

      {/* Webcam Live Capture Modal */}
      {isCameraActive && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden max-w-2xl w-full relative shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Camera size={18} className="text-emerald-400" />
                <span>Live Document Viewfinder</span>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative aspect-4/3 bg-black flex items-center justify-center overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              {/* Document Alignment Frame Overlay */}
              <div className="absolute inset-8 sm:inset-12 border-2 border-dashed border-emerald-400/70 rounded-2xl pointer-events-none flex items-center justify-center">
                <span className="text-xs font-semibold text-emerald-200/80 bg-black/50 px-3 py-1 rounded-full">
                  Align prescription or lab report inside box
                </span>
              </div>
            </div>

            <div className="p-5 flex items-center justify-center gap-4 bg-slate-950">
              <button
                type="button"
                onClick={stopCamera}
                className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm font-semibold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={capturePhoto}
                className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition-all cursor-pointer"
              >
                <Camera size={18} />
                <span>Capture & Scan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {isZoomOpen && imagePreview && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsZoomOpen(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition-colors cursor-pointer z-10"
            >
              <X size={20} />
            </button>
            <img 
              src={imagePreview} 
              alt="Zoomed document" 
              className="max-h-[85vh] w-auto rounded-xl object-contain mx-auto" 
            />
          </div>
        </div>
      )}

      {/* Main Upload / Document Intake Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-8 print-hide">
        
        {/* Upload Zone */}
        {!imagePreview ? (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-3xl p-8 sm:p-12 text-center transition-all bg-slate-50/60 hover:bg-emerald-50/20 group"
          >
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Upload size={28} />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-1">
              Upload Prescription, Lab Report, X-Ray, CT Scan, or MRI
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto mb-6">
              Drag & drop your document or scan film here, or choose an option below. Supports high-resolution doctor prescriptions, medicine packaging, blood test panels, thoracic X-Rays, Brain MRIs, and Abdominal CT scans.
            </p>

            {/* Upload Action Triggers */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <FileText size={18} />
                <span>Browse Document or Scan File</span>
              </button>

              <button
                type="button"
                onClick={startCamera}
                className="px-6 py-3 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 font-semibold text-sm shadow-2xs transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Camera size={18} className="text-emerald-600" />
                <span>Use Camera / Webcam</span>
              </button>
            </div>

            {/* Quick Demo Presets */}
            <div className="mt-8 pt-6 border-t border-slate-200/80">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Or test immediately with a 1-click sample document or scan:
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => loadPresetDemo("prescription")}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Pill size={15} className="text-emerald-600" />
                  <span>Doctor Prescription (Rx)</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadPresetDemo("lab_report")}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-teal-50 hover:text-teal-800 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <FlaskConical size={15} className="text-teal-600" />
                  <span>Blood Lab Report</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadPresetDemo("xray")}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-sky-50 hover:text-sky-800 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <ScanLine size={15} className="text-sky-600" />
                  <span>Chest X-Ray (PA View)</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadPresetDemo("mri")}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 hover:text-indigo-800 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Layers size={15} className="text-indigo-600" />
                  <span>Brain MRI (3.0T Neuro)</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadPresetDemo("ct_scan")}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-blue-50 hover:text-blue-800 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Activity size={15} className="text-blue-600" />
                  <span>Abdominal CT Scan (CECT)</span>
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* Active Document Preview & Action Bar */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <FileText size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base sm:text-lg">
                    {fileName || "Captured Medical Document"}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Image ready for Multimodal Gemini Vision transcription
                  </p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                  title="View full image"
                >
                  <Eye size={15} />
                  <span>Inspect</span>
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw size={15} />
                  <span>Change Document</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => executeScannerAnalysis()}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Deciphering Document...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>{result ? "Re-Scan Document" : "Analyze Document with AI"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Document Thumbnail Preview Strip */}
            <div className="relative rounded-2xl bg-slate-100/70 border border-slate-200 overflow-hidden max-h-64 flex items-center justify-center p-3 group">
              <img
                src={imagePreview}
                alt="Document preview"
                className="max-h-56 object-contain rounded-xl shadow-xs"
              />
              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-semibold text-sm gap-2 cursor-pointer"
              >
                <Maximize2 size={20} />
                <span>Click to Expand Document</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-5 text-red-700 flex items-start gap-3.5 mb-8 animate-in fade-in duration-200">
          <AlertCircle size={22} className="shrink-0 mt-0.5 text-red-500" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm sm:text-base">Document Analysis Notice</h4>
            <p className="text-xs sm:text-sm leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-14 text-center animate-pulse space-y-6 mb-8">
          <div className="w-20 h-20 bg-emerald-100 rounded-3xl mx-auto flex items-center justify-center">
            <Sparkles size={36} className="text-emerald-600 animate-spin" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800">
              Transcribing Clinical Document & Analyzing Medical Scans...
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-lg mx-auto">
              Deciphering doctor handwriting, interpreting X-Ray/CT/MRI radiological patterns, extracting drug salt compositions, and evaluating biomarkers.
            </p>
          </div>
          <div className="max-w-md mx-auto space-y-2.5 pt-4">
            <div className="h-3.5 bg-slate-100 rounded-full w-full"></div>
            <div className="h-3.5 bg-slate-100 rounded-full w-4/5 mx-auto"></div>
            <div className="h-3.5 bg-slate-100 rounded-full w-2/3 mx-auto"></div>
          </div>
        </div>
      )}

      {/* NON-MEDICAL IMAGE ALERT VIEW */}
      {result && !loading && result.isValid === false && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-6 sm:p-8 mb-8 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wide">
                <span>Non-Clinical Image Detected</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                No Medical Document, Prescription, or Imaging Scan Found
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {result.message || "MediLook strictly validates uploaded documents. Please upload a clear photo of an authentic doctor's prescription, medicine strip, diagnostic lab report, X-Ray, CT Scan, or MRI film."}
              </p>

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 mt-4">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Recommended Upload Checklist:
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {result.suggestions.map((sug, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALID CLINICAL EXTRACTION VIEW */}
      {result && !loading && result.isValid !== false && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Main Clinical Header Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={13} className="text-emerald-600" />
                    <span>{result.documentType || "Verified Medical Document"}</span>
                  </span>

                  {result.documentDate && (
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5">
                      <Clock size={13} className="text-slate-500" />
                      <span>Date: {cleanMarkdown(result.documentDate)}</span>
                    </span>
                  )}

                  {result.doctorOrClinic && (
                    <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
                      Prescriber: {cleanMarkdown(result.doctorOrClinic)}
                    </span>
                  )}

                  {savedToVault && (
                    <Link
                      to="/vault"
                      className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:bg-emerald-700 transition-colors"
                    >
                      <FolderHeart size={12} />
                      <span>Archived in Medical Vault</span>
                    </Link>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
                  Clinical Document Transcription
                </h2>

                {/* Patient Context & Vitals */}
                {(result.patientDetails?.vitals || result.patientDetails?.diagnosis || result.nextReviewDate || result.patientContext) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {result.patientDetails?.diagnosis && (
                      <span className="px-3 py-1 rounded-xl bg-purple-50 text-purple-900 border border-purple-200 text-xs font-semibold flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-purple-600" />
                        <span>Diagnosis: {cleanMarkdown(result.patientDetails.diagnosis)}</span>
                      </span>
                    )}

                    {result.patientDetails?.vitals && (
                      <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 text-xs font-semibold flex items-center gap-1.5">
                        <Activity size={13} className="text-blue-600" />
                        <span>Vitals: {cleanMarkdown(result.patientDetails.vitals)}</span>
                      </span>
                    )}

                    {result.nextReviewDate && (
                      <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold flex items-center gap-1.5">
                        <Clock size={13} className="text-amber-600" />
                        <span>Next Review: {cleanMarkdown(result.nextReviewDate)}</span>
                      </span>
                    )}

                    {result.patientContext && !result.patientDetails?.diagnosis && !result.patientDetails?.vitals && (
                      <p className="text-xs sm:text-sm font-semibold text-slate-500">
                        Patient Info: {cleanMarkdown(result.patientContext)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={copyClinicalSummary}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 text-xs sm:text-sm font-semibold text-slate-700 transition-all cursor-pointer"
                >
                  {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                  <span>{copied ? "Copied!" : "Copy Summary"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer shadow-xs"
                  title="Export Official PDF Report"
                >
                  <Printer size={16} />
                  <span>Export PDF</span>
                </button>

                <Link
                  to={`/doctor?q=${encodeURIComponent(`I scanned a medical document: ${result.overallSummary || ""}. Can you explain what this means for my daily routine?`)}`}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-all shadow-2xs"
                >
                  <Bot size={16} />
                  <span>Ask AI Doctor</span>
                </Link>
              </div>
            </div>

            {/* Document Overview Narrative */}
            {result.overallSummary && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Clinical Overview & Synthesis
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
                  {cleanMarkdown(result.overallSummary)}
                </p>
              </div>
            )}
          </div>

          {/* Personal Allergy & Condition Guardrail for extracted medications */}
          {result.medications && result.medications.length > 0 && (
            <PersonalGuardrailBanner medications={result.medications} />
          )}

          {/* RADIOLOGICAL IMAGING & SCAN FINDINGS */}
          {result.radiologyFindings && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
              
              {/* Card Header & Modality Badges */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center font-bold">
                    <ScanLine size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-md bg-sky-100 text-sky-800 text-xs font-bold uppercase tracking-wider">
                        {result.radiologyFindings.modality || "Imaging Scan"}
                      </span>
                      {result.radiologyFindings.anatomicalRegion && (
                        <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                          Region: {cleanMarkdown(result.radiologyFindings.anatomicalRegion)}
                        </span>
                      )}
                      {result.radiologyFindings.severity && (
                        <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide border ${
                          result.radiologyFindings.severity.toLowerCase().includes("urgent") || result.radiologyFindings.severity.toLowerCase().includes("critical")
                            ? "bg-rose-100 text-rose-800 border-rose-300"
                            : result.radiologyFindings.severity.toLowerCase().includes("moderate")
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : result.radiologyFindings.severity.toLowerCase().includes("mild")
                            ? "bg-blue-100 text-blue-800 border-blue-300"
                            : "bg-emerald-100 text-emerald-800 border-emerald-300"
                        }`}>
                          {result.radiologyFindings.severity}
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl mt-1">
                      Radiological Imaging & Diagnostic Analysis
                    </h3>
                  </div>
                </div>

                {/* Scan Technique Pill */}
                {result.radiologyFindings.scanTechnique && (
                  <div className="text-xs sm:text-sm font-mono px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 self-start sm:self-auto">
                    Technique: {cleanMarkdown(result.radiologyFindings.scanTechnique)}
                  </div>
                )}
              </div>

              {/* Urgent Critical Alert (if flagged) */}
              {result.radiologyFindings.urgentAlert && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3">
                  <AlertTriangle size={20} className="text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-sm">Critical Radiological Finding</h5>
                    <p className="text-xs sm:text-sm mt-0.5">{cleanMarkdown(result.radiologyFindings.urgentAlert)}</p>
                  </div>
                </div>
              )}

              {/* Radiologist Impression Callout */}
              {result.radiologyFindings.overallImpression && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-sky-50/80 via-slate-50 to-emerald-50/50 border border-sky-200/80">
                  <div className="flex items-center gap-2 text-sky-900 font-bold text-xs uppercase tracking-wider mb-1.5">
                    <FileCheck size={16} className="text-sky-600" />
                    <span>Official Radiologist Diagnostic Impression</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
                    {cleanMarkdown(result.radiologyFindings.overallImpression)}
                  </p>
                </div>
              )}

              {/* Structure-by-Structure Anatomical Findings */}
              {result.radiologyFindings.findingsByStructure && result.radiologyFindings.findingsByStructure.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Structure-By-Structure Anatomical Observations:
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {result.radiologyFindings.findingsByStructure.map((item, idx) => {
                      const isAbnormal = item.status?.toLowerCase().includes("abnormal");
                      const isBorderline = item.status?.toLowerCase().includes("borderline");
                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border transition-all ${
                            isAbnormal 
                              ? "bg-rose-50/60 border-rose-200 text-rose-900" 
                              : isBorderline 
                              ? "bg-amber-50/60 border-amber-200 text-amber-900" 
                              : "bg-slate-50/80 border-slate-200/90 text-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-bold text-sm text-slate-900">
                              {cleanMarkdown(item.structure)}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
                              isAbnormal 
                                ? "bg-rose-100 text-rose-800 border-rose-300" 
                                : isBorderline 
                                ? "bg-amber-100 text-amber-800 border-amber-300" 
                                : "bg-emerald-100 text-emerald-800 border-emerald-300"
                            }`}>
                              {item.status || "Normal"}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {cleanMarkdown(item.observation)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Clinical Correlation & Doctor Questions Bottom Bar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {result.radiologyFindings.clinicalCorrelation && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
                    <span className="font-bold text-slate-800 block mb-1">
                      Clinical Correlation & Next Steps:
                    </span>
                    <p className="text-slate-600 leading-relaxed">
                      {cleanMarkdown(result.radiologyFindings.clinicalCorrelation)}
                    </p>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 text-xs sm:text-sm flex flex-col justify-between gap-3">
                  <div>
                    <span className="font-bold text-sky-950 block mb-1">
                      Consult Your Physician or Radiologist
                    </span>
                    <p className="text-sky-800/90 text-xs">
                      Discuss these findings alongside your physical examination, clinical symptoms, and prior scans.
                    </p>
                  </div>
                  <Link
                    to={`/doctor?q=${encodeURIComponent(`I have an imaging scan (${result.radiologyFindings.modality || "Scan"} of ${result.radiologyFindings.anatomicalRegion || "the body"}): ${result.radiologyFindings.overallImpression || ""}. Can you explain what this means in simple patient terms?`)}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer self-start"
                  >
                    <Bot size={15} />
                    <span>Ask AI Doctor About This Scan</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

            </div>
          )}

          {/* EXTRACTED PRESCRIBED MEDICATIONS TABLE */}
          {result.prescribedMedicines && result.prescribedMedicines.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg sm:text-xl">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                    <Pill size={22} />
                  </div>
                  <div>
                    <span>Extracted Medications</span>
                    <span className="text-xs font-normal text-slate-500 block">
                      {result.prescribedMedicines.length} prescription items deciphered
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={navigateToMedClock}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold transition-all cursor-pointer"
                  >
                    <Clock size={16} />
                    <span>Build 24h Routine</span>
                    <ArrowRight size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={navigateToInteractions}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs sm:text-sm font-bold transition-all cursor-pointer"
                  >
                    <ShieldAlert size={16} />
                    <span>Check Interactions</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* Medication Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.prescribedMedicines.map((med, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 hover:border-teal-300 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-bold text-base sm:text-lg text-slate-900">
                            {med.brandName || med.genericName}
                          </h4>
                          {med.form && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wide">
                              {med.form}
                            </span>
                          )}
                          {med.dosageCode && (
                            <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-mono font-bold">
                              {med.dosageCode}
                            </span>
                          )}
                        </div>
                        {med.genericName && med.genericName !== med.brandName && (
                          <p className="text-xs font-medium text-teal-700 mt-0.5">
                            Active Salt: {med.genericName}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {med.dosage && (
                          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-slate-800 shrink-0">
                            {med.dosage}
                          </span>
                        )}
                        {med.duration && (
                          <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 text-[10px] font-bold">
                            {med.duration}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs sm:text-sm text-slate-600 pt-1 border-t border-slate-200/70">
                      {med.frequency && (
                        <div className="flex items-start gap-2">
                          <Clock size={15} className="text-slate-400 mt-0.5 shrink-0" />
                          <span className="font-semibold text-slate-800">
                            {med.frequency}
                          </span>
                        </div>
                      )}

                      {med.instructions && (
                        <div className="flex items-start gap-2">
                          <Info size={15} className="text-teal-600 mt-0.5 shrink-0" />
                          <span>{med.instructions}</span>
                        </div>
                      )}

                      {med.purpose && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 size={15} className="text-emerald-600 mt-0.5 shrink-0" />
                          <span className="text-slate-500 italic">Target: {med.purpose}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <Link
                        to={`/medicine?q=${encodeURIComponent(med.genericName || med.brandName)}`}
                        className="text-xs font-bold text-teal-700 hover:text-teal-900 hover:underline flex items-center gap-1"
                      >
                        <span>Full Drug Monograph</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADVISED FOLLOW-UP DIAGNOSTIC TESTS (If specified by doctor on prescription) */}
          {result.followUpTestsAdvised && result.followUpTestsAdvised.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base sm:text-lg">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                    <FlaskConical size={20} />
                  </div>
                  <div>
                    <span>Follow-Up Diagnostic Tests Advised by Doctor</span>
                    <span className="text-xs font-normal text-slate-500 block">
                      Ordered blood panels, pathology investigations, or imaging scans
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/lab-tests?q=${encodeURIComponent(result.followUpTestsAdvised.join(", "))}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition-all cursor-pointer self-start sm:self-auto"
                >
                  <FlaskConical size={14} />
                  <span>Explore Tests in Lab Center</span>
                  <ArrowRight size={12} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {result.followUpTestsAdvised.map((test, i) => (
                  <span
                    key={i}
                    className="px-3.5 py-1.5 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-900 font-semibold text-xs sm:text-sm flex items-center gap-1.5"
                  >
                    <CheckCircle2 size={14} className="text-teal-600 shrink-0" />
                    <span>{test}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AUTOMATED CROSS-DRUG INTERACTION ALERT */}
          {result.crossDrugInteractions && result.crossDrugInteractions.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-lg">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <ShieldAlert size={22} />
                </div>
                <div>
                  <span>Automated Cross-Drug Safety Analysis</span>
                  <span className="text-xs font-normal text-slate-500 block">
                    Automatic clinical clash check between all scanned prescription items
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {result.crossDrugInteractions.map((inter, idx) => {
                  const isSevere = inter.severity === "Severe";
                  const isMod = inter.severity === "Moderate";
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSevere
                          ? "bg-rose-50/70 border-rose-200 text-rose-900"
                          : isMod
                          ? "bg-amber-50/70 border-amber-200 text-amber-900"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            isSevere ? "bg-rose-600 text-white" : isMod ? "bg-amber-600 text-white" : "bg-slate-200 text-slate-700"
                          }`}>
                            {inter.severity} Interaction
                          </span>
                          <span className="font-bold">
                            {inter.itemA} + {inter.itemB}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                          {inter.warning}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={navigateToInteractions}
                        className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-bold text-xs transition-all shrink-0 cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <span>Examine Chemistry</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* EXTRACTED LABORATORY BIOMARKERS TABLE */}
          {result.labBiomarkers && result.labBiomarkers.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg sm:text-xl">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <FlaskConical size={22} />
                  </div>
                  <div>
                    <span>Diagnostic Lab Biomarkers</span>
                    <span className="text-xs font-normal text-slate-500 block">
                      {result.labBiomarkers.length} pathology tests parsed and evaluated against standard clinical ranges
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={navigateToLabTests}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs sm:text-sm font-bold transition-all cursor-pointer"
                >
                  <FlaskConical size={16} />
                  <span>Explain in Lab Test Center</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Biomarkers Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3.5">Biomarker / Test</th>
                      <th className="px-4 py-3.5">Patient Result</th>
                      <th className="px-4 py-3.5">Standard Biological Range</th>
                      <th className="px-4 py-3.5">Flag</th>
                      <th className="px-4 py-3.5">Clinical Insight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.labBiomarkers.map((b, idx) => {
                      const isHigh = b.status?.toLowerCase().includes("high");
                      const isLow = b.status?.toLowerCase().includes("low");
                      const isCritical = b.status?.toLowerCase().includes("critical");

                      return (
                        <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3.5 font-bold text-slate-900">
                            {b.testName}
                          </td>
                          <td className={`px-4 py-3.5 font-extrabold ${
                            isCritical || isHigh ? "text-rose-600" : isLow ? "text-blue-600" : "text-emerald-700"
                          }`}>
                            {b.measuredValue}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 font-medium">
                            {b.referenceRange || "Standard"}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
                              isCritical
                                ? "bg-rose-100 text-rose-800 border-rose-300"
                                : isHigh
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : isLow
                                ? "bg-blue-50 text-blue-800 border-blue-200"
                                : "bg-emerald-50 text-emerald-800 border-emerald-200"
                            }`}>
                              {b.status || "Normal"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 text-xs">
                            {b.clinicalMeaning || "Within physiological expectations."}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PATIENT SAFETY PRECAUTIONS & QUESTIONS FOR PHYSICIAN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Safety Guidance */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-emerald-300 transition-all">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={20} />
                </div>
                <span>Key Safety Guidance & Dietary Rules</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                {result.safetyPrecautions?.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold mt-0.5">•</span>
                    <span>{rule}</span>
                  </li>
                )) || <li>Follow primary care instructions carefully.</li>}
              </ul>
            </div>

            {/* Questions for Doctor */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-blue-300 transition-all">
              <div className="flex items-center gap-2.5 mb-4 text-slate-900 font-bold text-base sm:text-lg">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <span>Questions for Your Prescribing Physician</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                {result.questionsForDoctor?.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold mt-0.5">?</span>
                    <span>{q}</span>
                  </li>
                )) || <li>Confirm follow-up lab dates with your doctor.</li>}
              </ul>
            </div>

          </div>

          {/* Legal Medical Disclaimer Strip */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-xs sm:text-sm text-emerald-900 flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <Sparkles size={16} className="text-emerald-600 shrink-0" />
              <span>
                MediLook Medical Vision transcription is for informational verification. Do not discontinue or alter physician-prescribed drug regimens without formal clinical consultation.
              </span>
            </span>
          </div>

        </div>
      )}

    </div>
  );
}
