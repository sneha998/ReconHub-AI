const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  getFindings,
  getFindingById,
  createFinding,
  updateFinding,
  deleteFinding,
} = require("../controllers/findingController");

router.route("/")
  .get(protect, getFindings)
  .post(protect, createFinding);

router.route("/:id")
  .get(protect, getFindingById)
  .put(protect, updateFinding)
  .delete(protect, deleteFinding);

module.exports = router;
