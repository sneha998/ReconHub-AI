const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { getLatestCVEs, searchCVEs } = require("../controllers/cveController");

router.get("/latest", protect, getLatestCVEs);
router.get("/search", protect, searchCVEs);

module.exports = router;
