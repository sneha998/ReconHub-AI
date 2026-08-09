const mongoose = require("mongoose");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");

const getActivityLogs = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const logs = [...memDb.activityLogs];

      const populated = logs.map(l => {
        const target = memDb.targets.find(t => t._id === l.targetId);
        const program = memDb.programs.find(p => p._id === l.programId);
        const user = memDb.users.find(u => u._id === l.userId);

        return {
          ...l,
          targetId: target ? { _id: target._id, domain: target.domain, type: target.type } : l.targetId,
          programId: program ? { _id: program._id, name: program.name, company: program.company } : l.programId,
          userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : l.userId,
        };
      });

      populated.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return res.status(200).json(populated);
    }

    const logs = await ActivityLog.find()
      .populate("targetId", "domain type")
      .populate("programId", "name company")
      .populate("userId", "name email role")
      .sort({ timestamp: -1 })
      .limit(100);

    res.status(200).json(logs);
  } catch (error) {
    console.error("Activity logs error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getActivityLogs,
};
