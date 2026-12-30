import mongoose from "mongoose";

const rateLimitSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  count: {
    type: Number,
    required: true,
    default: 1,
  },
  expireAt: {
    type: Date,
    required: true,
    index: { expires: 0 }, // MongoDB TTL index automatically purges expired rate-limit windows
  },
});

export default mongoose.model("RateLimit", rateLimitSchema);
