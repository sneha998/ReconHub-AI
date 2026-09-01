const mongoose = require("mongoose");
const Target = require("../models/Target");
const Program = require("../models/Program");
const ReconRecord = require("../models/ReconRecord");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");

const getTargets = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { programId, search, type, status, scope } = req.query;
      let targets = [...memDb.targets];

      if (programId) targets = targets.filter(t => t.programId === programId);
      if (type) targets = targets.filter(t => t.type === type);
      if (status) targets = targets.filter(t => t.status === status);
      if (scope) targets = targets.filter(t => t.scope === scope);

      if (search) {
        const s = search.toLowerCase();
        targets = targets.filter(
          t => t.domain.toLowerCase().includes(s) || (t.notes && t.notes.toLowerCase().includes(s))
        );
      }

      // Populate programId
      const populatedTargets = targets.map(t => {
        const program = memDb.programs.find(p => p._id === t.programId);
        return {
          ...t,
          programId: program ? { _id: program._id, name: program.name, company: program.company, platform: program.platform } : t.programId,
        };
      });

      populatedTargets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json(populatedTargets);
    }

    const { programId, search, type, status, scope } = req.query;
    let query = {};

    if (programId) query.programId = programId;
    if (type) query.type = type;
    if (status) query.status = status;
    if (scope) query.scope = scope;

    if (search) {
      query.$or = [
        { domain: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
      ];
    }

    const targets = await Target.find(query)
      .populate("programId", "name company platform")
      .sort({ createdAt: -1 });

    res.status(200).json(targets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTargetById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const target = memDb.targets.find(t => t._id === req.params.id);
      if (!target) {
        return res.status(404).json({ message: "Target not found" });
      }
      const program = memDb.programs.find(p => p._id === target.programId);
      const populatedTarget = {
        ...target,
        programId: program ? { _id: program._id, name: program.name, company: program.company, platform: program.platform } : target.programId,
      };
      return res.status(200).json(populatedTarget);
    }

    const target = await Target.findById(req.params.id).populate("programId", "name company platform");
    if (!target) {
      return res.status(404).json({ message: "Target not found" });
    }
    res.status(200).json(target);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTarget = async (req, res) => {
  try {
    const { programId, domain, type, scope, status, notes, authorizationConfirmed } = req.body;

    if (!programId || !domain) {
      return res.status(400).json({ message: "programId and domain are required" });
    }

    if (authorizationConfirmed !== true) {
      return res.status(400).json({
        message: "You must confirm ownership or explicit authorization before adding a target.",
        errorCode: "AUTHORIZATION_REQUIRED",
      });
    }

    if (mongoose.connection.readyState !== 1) {
      const program = memDb.programs.find(p => p._id === programId);
      if (!program) {
        return res.status(404).json({ message: "Program not found" });
      }

      const newTarget = {
        _id: "t_" + Math.random().toString(36).substr(2, 9),
        programId,
        domain,
        type: type || "Domain",
        scope: scope || "In-Scope",
        status: status || "Active",
        notes: notes || "",
        authorizationConfirmed: true,
        createdAt: new Date(),
      };

      memDb.targets.push(newTarget);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "target_created",
        programId,
        targetId: newTarget._id,
        userId: req.user ? req.user._id : null,
        description: `Target "${newTarget.domain}" (${newTarget.type}) was added to program "${program.name}" in-memory.`,
        timestamp: new Date(),
      });

      return res.status(201).json(newTarget);
    }

    const program = await Program.findById(programId);
    if (!program) {
      return res.status(404).json({ message: "Program not found" });
    }

    const target = await Target.create({
      programId,
      domain,
      type: type || "Domain",
      scope: scope || "In-Scope",
      status: status || "Active",
      notes: notes || "",
      authorizationConfirmed: true,
    });

    await ActivityLog.create({
      eventType: "target_created",
      programId: target.programId,
      targetId: target._id,
      userId: req.user ? req.user._id : null,
      description: `Target "${target.domain}" (${target.type}) was added to program "${program.name}".`,
    });

    res.status(201).json(target);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateTarget = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.targets.findIndex(t => t._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Target not found" });
      }

      const updated = {
        ...memDb.targets[idx],
        ...req.body,
        updatedAt: new Date(),
      };

      memDb.targets[idx] = updated;

      const program = memDb.programs.find(p => p._id === updated.programId);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "target_updated",
        programId: updated.programId,
        targetId: updated._id,
        userId: req.user ? req.user._id : null,
        description: `Target "${updated.domain}" was updated in-memory.`,
        timestamp: new Date(),
      });

      const populated = {
        ...updated,
        programId: program ? { _id: program._id, name: program.name } : updated.programId,
      };

      return res.status(200).json(populated);
    }

    const updatedTarget = await Target.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("programId", "name");

    if (!updatedTarget) {
      return res.status(404).json({ message: "Target not found" });
    }

    await ActivityLog.create({
      eventType: "target_updated",
      programId: updatedTarget.programId._id,
      targetId: updatedTarget._id,
      userId: req.user ? req.user._id : null,
      description: `Target "${updatedTarget.domain}" was updated.`,
    });

    res.status(200).json(updatedTarget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteTarget = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.targets.findIndex(t => t._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Target not found" });
      }

      const target = memDb.targets[idx];
      memDb.targets.splice(idx, 1);

      // delete recon records
      memDb.reconRecords = memDb.reconRecords.filter(r => r.targetId !== req.params.id);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "target_deleted",
        programId: target.programId,
        userId: req.user ? req.user._id : null,
        description: `Target "${target.domain}" and associated recon records were deleted in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json({ message: "Target deleted successfully", id: req.params.id });
    }

    const target = await Target.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: "Target not found" });
    }

    await Target.findByIdAndDelete(req.params.id);
    await ReconRecord.deleteMany({ targetId: req.params.id });

    await ActivityLog.create({
      eventType: "target_deleted",
      programId: target.programId,
      userId: req.user ? req.user._id : null,
      description: `Target "${target.domain}" and associated recon records were deleted.`,
    });

    res.status(200).json({ message: "Target deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getTargets,
  getTargetById,
  createTarget,
  updateTarget,
  deleteTarget,
};
