const mongoose = require("mongoose");

const jobDriveSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  jobRole: { type: String, required: true },
  roleCategory: { type: String, default: "Other" }, // e.g., "SDE", "Web", "ML", "HR"
  jobType: { type: String, enum: ["Full-time", "Internship"], default: "Full-time" },
  ctc: { type: String },

  eligibility: {
    minCgpa: { type: Number, default: 0 },
    maxBacklogs: { type: Number, default: 0 },
    allowedBranches: [{ type: String }]
  },

  deadline: { type: Date, required: true },
  description: { type: String },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "user" },

  selectionRounds: [{
    roundNumber: { type: Number, required: true },
    roundName: { type: String, required: true },     // e.g., "Round 1 - Binary Search / OA"
    roundType: { type: String, default: "Technical" }, // "OA", "Technical", "ML", "HM", "HR"
    mode: { type: String, enum: ["Online", "In-person", "TBD"], default: "TBD" },
    details: { type: String }                        // topics, duration, syllabus
  }],

  // Confirmed Schedules (updated later when exact date & venue/link are fixed)
  interviewSchedules: [{
    roundName: { type: String, required: true },
    dateTime: { type: Date, required: true },
    venueOrLink: { type: String, required: true }
  }]
}, { timestamps: true });

module.exports = mongoose.model("JobDrive", jobDriveSchema);