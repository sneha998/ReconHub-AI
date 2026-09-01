const express = require("express");
const router = express.Router();
const multer = require("multer");
const { protect } = require("../middleware/auth");
const {
  uploadRecon,
  getReconByTarget,
  getReconByProgram,
  deleteReconRecord,
  sanitizeInput,
} = require("../controllers/reconController");

// Use memory storage for Multer uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

router.post("/upload", protect, upload.single("file"), uploadRecon);
router.post("/sanitize", protect, sanitizeInput);
router.get("/program/:programId", protect, getReconByProgram);
router.get("/:targetId", protect, getReconByTarget);
router.delete("/:id", protect, deleteReconRecord);

module.exports = router;
