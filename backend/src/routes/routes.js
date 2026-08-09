const express = require("express");

const router = express.Router();

const{
  getPrograms,
  createPrograms,
  updatePrograms,
  deletePrograms
}=require("../controllers/programController")

const {
  generateReport,
} = require("../controllers/reportController");

const{
  sanitizeOutput
} = require("../controllers/sanitizeController");

router.get(
  "/programs",
  getPrograms
);

router.post(
  "/programs",
  createPrograms
);
router.put(
  "/programs/:id",
  updatePrograms
);

router.delete(
  "/programs/:id",
  deletePrograms
);

router.post(
  "/report",
  generateReport
);

router.post(
  "/sanitize",
  sanitizeOutput
);

module.exports=router;