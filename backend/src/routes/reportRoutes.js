const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  generateReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
  exportReport,
} = require("../controllers/reportController");

router.route("/")
  .get(protect, getReports);

router.post("/generate", protect, generateReport);

router.route("/:id")
  .get(protect, getReportById)
  .put(protect, updateReport)
  .delete(protect, deleteReport);

router.get("/:id/export", protect, exportReport);

module.exports = router;
