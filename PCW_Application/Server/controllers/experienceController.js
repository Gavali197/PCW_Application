const InterviewExperience = require("../models/InterviewExperience");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");

const parseJsonArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string" && val.trim() !== "") return JSON.parse(val);
  return [];
};

// 1. Return ONLY companies where student isPlaced === true AND Application status === "Placed"
exports.getEligibleCompanies = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile || !profile.isPlaced) {
      return res.json([]);
    }

    const placedApps = await Application.find({
      profileId: profile._id,
      status: "Placed"
    }).populate({
      path: "driveId",
      populate: { path: "companyId", select: "companyName name" }
    });

    const uniqueMap = new Map();
    placedApps.forEach((app) => {
      const comp = app.driveId?.companyId;
      if (comp && !uniqueMap.has(String(comp._id))) {
        uniqueMap.set(String(comp._id), {
          companyId: comp._id,
          companyName: comp.companyName || comp.name,
          jobDriveId: app.driveId._id,
          jobRole: app.driveId.jobRole
        });
      }
    });

    res.json(Array.from(uniqueMap.values()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Get all published experiences for a company
exports.getExperiencesByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { role } = req.query;

    const filter = { companyId, status: "approved" };
    if (role) filter.roleApplied = role;

    const experiences = await InterviewExperience.find(filter)
      .populate("studentId", "fullName name email")
      .sort({ createdAt: -1 })
      .lean();

    res.json(experiences);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Create Experience (ONLY if isPlaced === true AND Placed at that company)
exports.createExperience = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const {
      companyId,
      jobDriveId,
      roleApplied,
      batchYear,
      difficulty,
      linkedinUrl,
      introSummary,
      finalReflection
    } = req.body;

    const profile = await StudentProfile.findOne({ userId });
    if (!profile || !profile.isPlaced) {
      return res.status(403).json({
        message: "Only placed students can share an interview experience."
      });
    }

    const placedApps = await Application.find({
      profileId: profile._id,
      status: "Placed"
    }).populate("driveId", "companyId");

    const isPlacedHere = placedApps.some(
      (app) => String(app.driveId?.companyId) === String(companyId)
    );

    if (!isPlacedHere) {
      return res.status(403).json({
        message: "Only students placed in this company can share an interview experience."
      });
    }

    let timeline = [];
    let rounds = [];
    try {
      timeline = parseJsonArray(req.body.timeline);
      rounds = parseJsonArray(req.body.rounds);
    } catch {
      return res.status(400).json({ message: "Invalid JSON format for timeline or rounds" });
    }

    timeline.sort((a, b) => new Date(a.date) - new Date(b.date));

    const experience = await InterviewExperience.create({
      companyId,
      jobDriveId: jobDriveId || undefined,
      studentId: userId,
      roleApplied,
      batchYear: Number(batchYear),
      outcome: "Selected",
      difficulty: difficulty || "Medium",
      linkedinUrl,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl,
      introSummary,
      timeline,
      rounds,
      finalReflection,
      isVerifiedPlaced: true,
      status: "approved"
    });

    res.status(201).json({
      message: "Interview experience published!",
      experience
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};