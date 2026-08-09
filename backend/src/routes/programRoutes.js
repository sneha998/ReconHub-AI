const express = require("express");
const router = express.Router();
const {
  getPrograms,
  getProgramById,
  createPrograms,
  updatePrograms,
  deletePrograms,
} = require("../controllers/programController");
const { protect } = require("../middleware/auth");

router.route("/")
  .get(protect, getPrograms)
  .post(protect, createPrograms);

router.route("/:id")
  .get(protect, getProgramById)
  .put(protect, updatePrograms)
  .delete(protect, deletePrograms);

module.exports = router;
