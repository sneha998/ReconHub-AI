const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { getNotifications, markAsRead, createNotification } = require("../controllers/notificationController");

router.route("/")
  .get(protect, getNotifications);

router.patch("/:id/read", protect, markAsRead);

router.post("/", protect, createNotification);

module.exports = router;
