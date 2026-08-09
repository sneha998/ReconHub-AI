const express = require("express");
const router = express.Router();
const {
  getTargets,
  getTargetById,
  createTarget,
  updateTarget,
  deleteTarget,
} = require("../controllers/targetController");
const { protect } = require("../middleware/auth");

router.route("/")
  .get(protect, getTargets)
  .post(protect, createTarget);

router.route("/:id")
  .get(protect, getTargetById)
  .put(protect, updateTarget)
  .delete(protect, deleteTarget);

module.exports = router;
