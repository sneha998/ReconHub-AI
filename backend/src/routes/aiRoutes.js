const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  summarize,
  prioritize,
  summarizeFinding,
  explainImpact,
  suggestRemediation,
} = require("../controllers/aiController");

router.post("/summarize-recon", protect, summarize);
router.post("/prioritize-assets", protect, prioritize);
router.post("/summarize-finding", protect, summarizeFinding);
router.post("/explain-impact", protect, explainImpact);
router.post("/suggest-remediation", protect, suggestRemediation);

module.exports = router;