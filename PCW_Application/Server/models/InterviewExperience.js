const mongoose = require("mongoose");

const interviewExperienceSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  jobDriveId: { type: mongoose.Schema.Types.ObjectId, ref: "JobDrive" }, // optional
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },

  roleApplied: { type: String, required: true }, // e.g., "SDE-1", "Web developer"
  batchYear: { type: Number, required: true },   // e.g., 2026

  outcome: {
    type: String,
    enum: ["Selected"],
    default: "Selected"
  },
  difficulty: {
    type: String,
    enum: ["Easy", "Medium", "Hard"],
    default: "Medium"
  },

  linkedinUrl: { type: String, trim: true },
  imageUrl: { type: String },                    // profile photo or notes image
  introSummary: { type: String, required: true },

  // Interview Timeline (sorted chronologically on save/display)
  timeline: [{
    date: { type: Date, required: true },
    milestone: { type: String, required: true }  // e.g., "Cleared Online Assessment"
  }],

  // Round-by-Round Breakdown ("What Was Asked?")
  rounds: [{
    roundNumber: { type: Number, required: true },
    title: { type: String, required: true },     // e.g., "Binary Search"
    roundType: { type: String, default: "Technical" }, // "OA", "Technical", "HM", "Bar Raiser", "HR"
    mode: { type: String, enum: ["Online", "In-person"], default: "Online" },
    questionsAsked: [{ type: String }],          // array of bullet points
    notes: { type: String }                      // follow-ups, difficulty, performance
  }],

  finalReflection: { type: String },             // takeaways / tips for juniors
  isVerifiedPlaced: { type: Boolean, default: true },
  status: {
    type: String,
    enum: ["approved"],
    default: "approved"
  }
}, { timestamps: true });

module.exports = mongoose.model("InterviewExperience", interviewExperienceSchema);