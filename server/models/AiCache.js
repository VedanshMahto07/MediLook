import mongoose from "mongoose";

const aiCacheSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    text: {
      type: String,
      required: true,
    },
    expireAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // MongoDB TTL index automatically purges expired cached responses
    },
  },
  { timestamps: false }
);

export default mongoose.model("AiCache", aiCacheSchema);
