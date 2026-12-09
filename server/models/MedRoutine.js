import mongoose from "mongoose";

const medItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    dose: { type: String, default: "1 Dose" },
    slot: {
      type: String,
      enum: ["dawn", "morning", "midday", "dinner", "bedtime"],
      default: "morning",
    },
    food: { type: String, default: "After food" },
    reason: { type: String, default: "" },
  },
  { _id: false }
);

const medRoutineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    medications: { type: [medItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("MedRoutine", medRoutineSchema);
