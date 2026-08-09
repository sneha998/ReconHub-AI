const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes");
const programRoutes = require("./programRoutes");
const targetRoutes = require("./targetRoutes");
const reconRoutes = require("./reconRoutes");
const findingRoutes = require("./findingRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const activityRoutes = require("./activityRoutes");
const reportRoutes = require("./reportRoutes");

// Mount main routers
router.use("/auth", authRoutes);
router.use("/programs", programRoutes);
router.use("/targets", targetRoutes);
router.use("/recon", reconRoutes);
router.use("/findings", findingRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/activity", activityRoutes);
router.use("/reports", reportRoutes);

module.exports = router;
