const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  generateReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
} = require("../controllers/reportController");

router.route("/")
  .get(protect, getReports);

router.post("/generate", protect, generateReport);

router.route("/:id")
  .get(protect, getReportById)
  .put(protect, updateReport)
  .delete(protect, deleteReport);

module.exports = router;
