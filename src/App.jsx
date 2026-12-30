import Home from "./Pages/Home.jsx";
import Disease from "./Pages/Disease.jsx";
import Doctor from "./Pages/Doctor.jsx";
import Medicines from "./Pages/Medicines.jsx";
import DrugInteractions from "./Pages/DrugInteractions.jsx";
import Remedies from "./Pages/Remedies.jsx";
import Symptoms from "./Pages/Symptoms.jsx";
import LabTests from "./Pages/LabTests.jsx";
import PediatricDosage from "./Pages/PediatricDosage.jsx";
import PrescriptionScanner from "./Pages/PrescriptionScanner.jsx";
import MedClock from "./Pages/MedClock.jsx";
import FirstAid from "./Pages/FirstAid.jsx";
import Auth from "./Pages/Auth.jsx";
import MedicalVault from "./Pages/MedicalVault.jsx";
import VisitPrep from "./Pages/VisitPrep.jsx";
import LabComparator from "./Pages/LabComparator.jsx";
import EmergencyPass from "./Pages/EmergencyPass.jsx";
import PreProcedurePrep from "./Pages/PreProcedurePrep.jsx";
import VaccineWallet from "./Pages/VaccineWallet.jsx";
import HealthDiary from "./Pages/HealthDiary.jsx";
import NotFound from "./Pages/NotFound.jsx";
import { Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar.jsx";
import Footer from "./Components/Footer.jsx";
import HealthTools from "./Pages/HealthTools.jsx";
import Bmi from "./Pages/Bmi.jsx";
import BodyFat from "./Pages/BodyFat.jsx";
import Calories from "./Pages/Calories.jsx";
import HeartRateZone from "./Pages/HeartRateZone.jsx";
import IdealWeight from "./Pages/IdealWeight.jsx";
import WaterIntake from "./Pages/WaterIntake.jsx";
import ScrollToTop from "./Components/ScrollToTop.jsx";
import ExclusiveMemberGate from "./Components/ExclusiveMemberGate.jsx";
import { AuthProvider } from "./Context/AuthContext.jsx";

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased overflow-x-hidden">
        <ScrollToTop />
        <Navbar />

        <main className="flex-1 w-full min-w-0">
          <Routes>
            {/* Open Guest Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/medicine" element={<Medicines />} />
            <Route path="/disease" element={<Disease />} />
            <Route path="/symptoms" element={<Symptoms />} />
            <Route path="/remedies" element={<Remedies />} />
            <Route path="/lab-tests" element={<LabTests />} />
            <Route path="/lab-comparator" element={<LabComparator />} />
            <Route path="/procedure-prep" element={<PreProcedurePrep />} />
            <Route path="/visit-prep" element={<VisitPrep />} />
            <Route path="/emergency-pass" element={<EmergencyPass />} />
            <Route path="/vaccines" element={<VaccineWallet />} />
            <Route path="/health-diary" element={<HealthDiary />} />
            <Route path="/first-aid" element={<FirstAid />} />
            <Route path="/emergency" element={<FirstAid />} />
            <Route path="/code-green" element={<FirstAid />} />

            {/* Exclusive Pediatric & Metabolic Routes */}
            <Route
              path="/pediatric-dosage"
              element={
                <ExclusiveMemberGate
                  featureName="Pediatric Dosage Calculator"
                  featureDescription="Calculate weight-calibrated liquid medication doses (mg & mL), verify 24-hour safety ceilings, and save dosing logs to your Medical Vault."
                >
                  <PediatricDosage />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/calories"
              element={
                <ExclusiveMemberGate
                  featureName="Calorie & Macro Visualizer"
                  featureDescription="Generate BMR/TDEE targets, interactive macronutrient charts, meal splits, and save calorie logs to your Medical Vault."
                >
                  <Calories />
                </ExclusiveMemberGate>
              }
            />

            {/* Auth Route */}
            <Route path="/auth" element={<Auth />} />
            <Route path="/login" element={<Auth />} />

            {/* Exclusive Clinical Member Routes */}
            <Route
              path="/scan"
              element={
                <ExclusiveMemberGate
                  featureName="AI Scan Rx & Radiology Vision"
                  featureDescription="Upload handwritten prescriptions, blood panels, Chest X-Rays, Brain MRIs, and Abdominal CT scans — and automatically archive every report in your Personal Medical Vault."
                >
                  <PrescriptionScanner />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/prescription-scanner"
              element={
                <ExclusiveMemberGate
                  featureName="AI Scan Rx & Radiology Vision"
                  featureDescription="Upload handwritten prescriptions, blood panels, Chest X-Rays, Brain MRIs, and Abdominal CT scans — and automatically archive every report in your Personal Medical Vault."
                >
                  <PrescriptionScanner />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/medclock"
              element={
                <ExclusiveMemberGate
                  featureName="MedClock 24h Smart Routine"
                  featureDescription="Build circadian-optimized daily medication schedules, simulate missed doses, and sync your regimen securely across sessions."
                >
                  <MedClock />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/routine"
              element={
                <ExclusiveMemberGate
                  featureName="MedClock 24h Smart Routine"
                  featureDescription="Build circadian-optimized daily medication schedules, simulate missed doses, and sync your regimen securely across sessions."
                >
                  <MedClock />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/doctor"
              element={
                <ExclusiveMemberGate
                  featureName="Private AI Doctor Consultation"
                  featureDescription="Consult MediLook's clinical AI physician 24/7 with encrypted session persistence and saved consultation transcripts."
                >
                  <Doctor />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/interactions"
              element={
                <ExclusiveMemberGate
                  featureName="Drug & Food Interactions Checker"
                  featureDescription="Screen multi-medication prescriptions and food clashes with clinical severity scoring available exclusively to Clinical Members."
                >
                  <DrugInteractions />
                </ExclusiveMemberGate>
              }
            />
            <Route
              path="/vault"
              element={
                <ExclusiveMemberGate
                  featureName="Personal Medical Vault"
                  featureDescription="View your saved Prescriptions, X-Ray/CT/MRI reports, synced MedClock routine, AI Doctor transcripts, and clinical profile."
                >
                  <MedicalVault />
                </ExclusiveMemberGate>
              }
            />

            {/* Health Calculators Hub (BMI, Hydration & Ideal Weight open to Guests; advanced clinical tools require Sign-In) */}
            <Route path="/health-tools" element={<HealthTools />}>
              <Route path="bmi" element={<Bmi />} />
              <Route path="ideal-weight" element={<IdealWeight />} />
              <Route path="water" element={<WaterIntake />} />
              <Route
                path="body-fat"
                element={
                  <ExclusiveMemberGate
                    featureName="Body Fat Percentage Estimator"
                    featureDescription="Analyze lean vs. fat tissue composition and archive your progress in your Personal Medical Vault."
                  >
                    <BodyFat />
                  </ExclusiveMemberGate>
                }
              />
              <Route
                path="calories"
                element={
                  <ExclusiveMemberGate
                    featureName="Calorie & Macro Visualizer"
                    featureDescription="Generate BMR/TDEE targets, interactive macronutrient charts, and save your nutrition plans."
                  >
                    <Calories />
                  </ExclusiveMemberGate>
                }
              />
              <Route
                path="heart-rate"
                element={
                  <ExclusiveMemberGate
                    featureName="Heart Rate Training Zones"
                    featureDescription="Calculate 5-zone aerobic and anaerobic cardiovascular thresholds and track heart rate history."
                  >
                    <HeartRateZone />
                  </ExclusiveMemberGate>
                }
              />
              <Route
                path="pediatric-dosage"
                element={
                  <ExclusiveMemberGate
                    featureName="Pediatric Dosage Calculator"
                    featureDescription="Calculate weight-calibrated liquid medication doses (mg & mL) and save pediatric logs safely."
                  >
                    <PediatricDosage />
                  </ExclusiveMemberGate>
                }
              />
              <Route
                path="medclock"
                element={
                  <ExclusiveMemberGate featureName="MedClock 24h Smart Routine">
                    <MedClock />
                  </ExclusiveMemberGate>
                }
              />
              <Route path="first-aid" element={<FirstAid />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
