import mongoose from "mongoose";

const healthLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    toolType: {
      type: String,
      required: true,
    },
    summaryValue: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: "",
    },
    inputs: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    metrics: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.model("HealthLog", healthLogSchema);
