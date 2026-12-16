const StudentProfile = require('../models/StudentProfile');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User'); // Add this line
const Application = require("../models/Application")
const Notification = require('../models/Notification');

const upsertProfile = async (req, res) => {
  try {
    const { enrollmentNo, branch, cgpa, activeBacklogs, resumeUrl } = req.body;

    let profile = await StudentProfile.findOne({ userId: req.user._id });

    if (profile) {
      // 1. Check if the critical academic data changed
      const academicDataChanged = (cgpa !== profile.cgpa || activeBacklogs !== profile.activeBacklogs);

      // 2. Update the fields
      profile.enrollmentNo = enrollmentNo || profile.enrollmentNo;
      profile.branch = branch || profile.branch;
      profile.resumeUrl = resumeUrl || profile.resumeUrl;
      profile.cgpa = cgpa !== undefined ? cgpa : profile.cgpa;
      profile.activeBacklogs = activeBacklogs !== undefined ? activeBacklogs : profile.activeBacklogs;

      // 3. THE FIX: Reset to 'Pending' if they were previously Rejected OR if they changed their grades
      if (profile.verificationStatus === 'Rejected' || academicDataChanged) {
        profile.verificationStatus = 'Pending';
      }

      const updatedProfile = await profile.save();
      return res.json(updatedProfile);
    }

    profile = await StudentProfile.create({
      userId: req.user._id,
      enrollmentNo,
      branch,
      cgpa,
      activeBacklogs,
      resumeUrl,
      verificationStatus: 'Pending',
      isPlaced: false
    });

    res.status(201).json(profile);
  } catch (error) {

    if (error.code === 11000) {
      return res.status(400).json({ message: 'Enrollment Number already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id })
      .populate('userId', 'email isActive');

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


const verifyProfile = async (req, res) => {
  try {
    const { status } = req.body;
    const profileId = req.params.id;

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const profile = await StudentProfile.findById(profileId);

    if (!profile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    profile.verificationStatus = status;
    const updatedProfile = await profile.save();

    await AuditLog.create({
      performedBy: req.user._id,
      action: `${status} Profile for Enrollment: ${profile.enrollmentNo}`,
      targetId: profile._id
    });

    await Notification.create({
      userId: profile.userId, // Send to the specific student
      title: `Profile ${status}`,
      message: status === 'Rejected'
        ? 'Your profile was rejected. Please update your details.'
        : 'Your profile has been verified! You can now apply for jobs.',
      type: 'Profile'
    });

    res.json({
      message: `Profile successfully marked as ${status}`,
      profile: updatedProfile
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllProfiles = async (req, res) => {
  try {
    const profiles = await StudentProfile.find()
      .populate('userId', 'email')
      .sort({ createdAt: -1 });
    res.json(profiles);
  } catch (error) {
    console.log("BACKEND CRASH REASON:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getStudentSummary = async (req, res) => {
  try {
    const profile = await StudentProfile.findById(req.params.id).populate('userId', 'email');
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Fetch all job applications for this specific student profile
    const applications = await Application.find({ profileId: profile._id })
      .populate({
        path: 'driveId',
        select: 'jobRole companyId',
        populate: { path: 'companyId', select: 'companyName' }
      })
      .sort({ appliedOn: -1 });

    res.json({
      profile,
      applications,
      totalApplications: applications.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single student profile + all their applied jobs
const getStudentFullDetails = async (req, res) => {
  try {
    const profile = await StudentProfile.findById(req.params.id)
      .populate('userId', 'fullName email phone profilePicUrl isActive');

    if (!profile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const applications = await Application.find({ profileId: profile._id })
      .populate({
        path: 'driveId',
        select: 'jobRole ctc deadline companyId',
        populate: { path: 'companyId', select: 'companyName' }
      })
      .sort({ appliedOn: -1 });

    res.json({ profile, applications });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin edit student profile
const updateStudentByAdmin = async (req, res) => {
  try {
    const updatedProfile = await StudentProfile.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('userId', 'fullName email phone');

    if (!updatedProfile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.json(updatedProfile);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin delete student profile, applications, and user account
const deleteStudentByAdmin = async (req, res) => {
  try {
    const profile = await StudentProfile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    await Application.deleteMany({ profileId: profile._id });
    if (profile.userId) {
      await User.findByIdAndDelete(profile.userId);
    }
    await profile.deleteOne();

    res.json({ message: 'Student account, profile, and applications deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  upsertProfile,
  getMyProfile,
  verifyProfile,
  getAllProfiles,
  getStudentSummary,
  getStudentFullDetails,
  updateStudentByAdmin,
  deleteStudentByAdmin
};