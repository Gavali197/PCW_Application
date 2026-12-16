const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect } = require('../Middleware/authMiddleware');
const upload = require('../Middleware/uploadMiddleware');

router.get('/', protect, getSettings);
router.put('/', protect, upload.single('profilePic'), updateSettings);

module.exports = router;