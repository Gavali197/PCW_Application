const express = require("express");
const router = express.Router();
const {
  createExperience,
  getExperiencesByCompany,
  getEligibleCompanies
} = require("../controllers/experienceController");

const { protect } = require("../Middleware/authMiddleware");
const upload = require("../Middleware/uploadMiddleware");

router.get("/eligible-companies", protect, getEligibleCompanies);
router.get("/company/:companyId", protect, getExperiencesByCompany);
router.post("/", protect, upload.single("image"), createExperience);

module.exports = router;