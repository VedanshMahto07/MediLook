# MediLook — Clinical Health & Pharmacology Intelligence Platform

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-AI-8E75B2?logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)

**MediLook** is a full-stack clinical health, pharmacology, and personal wellness intelligence platform. It combines a **React + Vite + Tailwind CSS** interface with a secure **Node.js + Express + MongoDB** backend that proxies Google Gemini AI requests, manages authenticated Personal Medical Vaults, and powers evidence-informed patient tools.

---

## Key Features

### Clinical Intelligence & Safety
- **Medicine Monograph Search**: Indications, dosing parameters, side effects, contraindications, food interactions, pregnancy guidance, and storage rules.
- **Automatic Personal Allergy & Condition Guardrail**: Cross-checks searched medicines, scanned prescriptions, and MedClock routines against your saved allergies (including drug-family cross-reactivity) and chronic conditions.
- **Drug-to-Drug Interaction Checker**: Multi-drug interaction analysis and clinical severity breakdown.
- **Disease & Condition Directory**: Pathology overview, hallmark symptoms, etiology, clinical management, prevention, and lifestyle guidance.
- **Symptom Triage & AI Doctor**: Structured triage assessment and 24/7 conversational AI Doctor with automatic emergency red-flag detection.

### Diagnostics, Prescriptions & MedClock
- **AI Scan Rx & Radiology Vision**: Multimodal extraction for handwritten prescriptions, lab panels, Chest X-Rays, Brain MRIs, and Abdominal CT scans with automatic Personal Medical Vault archiving.
- **MedClock 24-Hour Chronotherapy**: Circadian dose scheduling, **Medication-Aware Meal & Timing Planner**, **Travel & Time-Zone Medication Shifter** (with WhatsApp share), and **Caregiver Adherence Streak** tracking.
- **Before vs After Lab Comparator**: Side-by-side longitudinal biomarker delta analysis from saved Vault scans, uploaded reports, or pasted text.
- **Pre-Lab & Procedure Checklist**: Fasting windows, hydration rules, and medication-hold verification before lab tests or procedures.

### Patient Workspace & Preparedness
- **Personal Medical Vault**: Authenticated workspace storing saved scans, MedClock routines, health calculator logs, AI Doctor transcripts, and Clinical Profile (`Age`, `Blood Group`, `Allergies`, `Chronic Conditions`).
- **30-Second Emergency QR Pass**: Generates a scannable, zero-login emergency medical card (blood group, allergies, conditions, active meds, emergency contact).
- **10-Minute Doctor Visit Prep**: Generates a 30-second opening summary, top 5 targeted questions with live appointment note-taking, and a visit checklist.
- **Vaccination & Booster Wallet**: Immunization tracker with automatic booster due-date alerts and destination travel vaccine lookup.
- **BP, Sugar & Flare-Up Diary**: Vitals and symptom flare-up tracker with 1-tap trigger tags and AI pattern detection.
- **Biometric & Clinical Calculators**: BMI, Calorie & Macro Visualizer, Hydration, Body Fat, Target Heart Rate Zones, Ideal Body Weight, and Pediatric Dosage.

---

## Project Structure

```text
MediLook/
├── api/
│   └── index.js            # Vercel serverless entry point
├── public/                 # Static assets & sample medical report images
├── server/
│   ├── config/db.js        # MongoDB connection setup
│   ├── middleware/auth.js  # JWT authentication middleware
│   ├── models/             # Mongoose schemas (User, ScanRecord, MedRoutine, DoctorChat, EmailOtp, HealthLog)
│   ├── routes/             # API routes (/api/auth, /api/ai, /api/vault)
│   ├── utils/              # Email domain validator & Nodemailer OTP mailer
│   └── index.js            # Express API entry point
├── src/
│   ├── Components/         # Navbar, Footer, PersonalGuardrailBanner, ExclusiveMemberGate, etc.
│   ├── Config/Gemini.js    # Client wrapper routing AI calls through /api/ai/generate
│   ├── Context/AuthContext.jsx
│   ├── Pages/              # Application pages & clinical tools
│   └── Utils/              # Clinical guardrail engine, text formatters, speech helpers
├── .gitignore
├── package.json
├── vercel.json             # Vercel API & SPA routing config
└── vite.config.js
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local `mongod` or MongoDB Atlas URI)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/VedanshMahto07/MediLook.git
   cd MediLook
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**  
   Create a `.env` file in the project root (`.env` is gitignored and never committed):
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/MediLook?retryWrites=true&w=majority
   JWT_SECRET=your_random_secret_string
   GEMINI_API_KEYS=your_gemini_key_1,your_gemini_key_2
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
   SMTP_USER=your_gmail@gmail.com
   SMTP_PASS=your_gmail_app_password
   ```

4. **Start frontend + backend together**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

5. **Build for production**
   ```bash
   npm run build
   ```

---

## Medical Disclaimer

MediLook is an educational and informational platform intended to help users organize health records and understand medical information. It is **not** a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified physician or pharmacist. In an emergency, call **911**, **112**, or your local emergency service immediately.

---

## License

This project is open source and available under the [MIT License](LICENSE).
