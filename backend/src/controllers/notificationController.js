const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const memDb = require("../db/memDb");

const getNotifications = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const logs = memDb.notifications || [];
      logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json(logs);
    }

    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.notifications.findIndex(n => n._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Notification not found" });
      }
      memDb.notifications[idx].read = true;
      return res.status(200).json(memDb.notifications[idx]);
    }

    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    if (notification.userId.toString() !== req.user._id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    notification.read = true;
    await notification.save();
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createNotification = async (req, res) => {
  try {
    const { userId, title, message, type, link } = req.body;

    if (mongoose.connection.readyState !== 1) {
      const newNotification = {
        _id: "n_" + Math.random().toString(36).substr(2, 9),
        userId,
        title,
        message,
        type: type || "SYSTEM",
        read: false,
        link: link || "",
        createdAt: new Date(),
      };
      memDb.notifications.push(newNotification);
      return res.status(201).json(newNotification);
    }

    const notification = await Notification.create({ userId, title, message, type, link });
    res.status(201).json(notification);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  createNotification,
};
