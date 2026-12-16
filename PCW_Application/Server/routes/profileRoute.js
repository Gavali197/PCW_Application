const express = require('express');
const router = express.Router();
const { upsertProfile, getMyProfile, verifyProfile, getAllProfiles, getStudentSummary, deleteStudentByAdmin, getStudentFullDetails, updateStudentByAdmin } = require('../controllers/StudentProfileController');
const { protect, authorizeRoles } = require('../Middleware/authMiddleware');
const upload = require('../Middleware/uploadMiddleware');

// Student Routes
router.post('/', protect, authorizeRoles('Student'), upload.single('profilePic'), upsertProfile);
router.get('/me', protect, authorizeRoles('Student'), getMyProfile);
// Committee & SuperAdmin Routes
router.get('/', protect, authorizeRoles('Committee', 'SuperAdmin'), getAllProfiles);
router.get('/:id/summary', protect, authorizeRoles('SuperAdmin', 'Committee'), getStudentSummary);
router.put('/:id/verify', protect, authorizeRoles('Committee', 'SuperAdmin'), verifyProfile);

router.get('/:id/details', protect, authorizeRoles('SuperAdmin', 'Committee'), getStudentFullDetails);
router.put('/:id', protect, authorizeRoles('SuperAdmin'), updateStudentByAdmin);
router.delete('/:id', protect, authorizeRoles('SuperAdmin'), deleteStudentByAdmin);

module.exports = router;