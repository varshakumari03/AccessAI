
import mongoose from "mongoose";

// Schema for individual accessibility issues
const IssueSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    impact: {
      type: String,
      enum: ["critical", "serious", "moderate", "minor"],
      default: "moderate",
    },
    help: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    helpUrl: {
      type: String,
      default: "",
    },
    tags: {
      type: [String],
      default: [],
    },
    count: {
      type: Number,
      default: 0,
    },
    nodes: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  {
    _id: false,
  }
);

// Schema for website scan results
const ScanSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    pageTitle: {
      type: String,
      default: "",
    },
    scannedAt: {
      type: Date,
      default: Date.now,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    summary: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    issues: {
      type: [IssueSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model recompilation errors
const Scan =
  mongoose.models.Scan ||
  mongoose.model("Scan", ScanSchema);

export default Scan;
