import mongoose from "mongoose";

const scanRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fileName: { type: String, default: "Medical Document" },
    documentType: { type: String, default: "Clinical Document" },
    documentDate: { type: String, default: null },
    doctorOrClinic: { type: String, default: null },
    patientDetails: {
      name: { type: String, default: null },
      ageGender: { type: String, default: null },
      vitals: { type: String, default: null },
      diagnosis: { type: String, default: null },
    },
    overallSummary: { type: String, default: "" },
    radiologyFindings: { type: mongoose.Schema.Types.Mixed, default: null },
    prescribedMedicines: { type: [mongoose.Schema.Types.Mixed], default: [] },
    labBiomarkers: { type: [mongoose.Schema.Types.Mixed], default: [] },
    followUpTestsAdvised: { type: [String], default: [] },
    lifestyleAndDietAdvice: { type: [String], default: [] },
    crossDrugInteractions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    safetyPrecautions: { type: [String], default: [] },
    questionsForDoctor: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("ScanRecord", scanRecordSchema);
