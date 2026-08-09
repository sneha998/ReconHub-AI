const mongoose = require("mongoose");
const Program = require("../models/Program");
const Target = require("../models/Target");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");

const getPrograms = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { search, status, priority, platform } = req.query;
      let programs = [...memDb.programs];

      if (search) {
        const s = search.toLowerCase();
        programs = programs.filter(
          p =>
            p.name.toLowerCase().includes(s) ||
            p.company.toLowerCase().includes(s) ||
            (p.notes && p.notes.toLowerCase().includes(s))
        );
      }

      if (status) programs = programs.filter(p => p.status === status);
      if (priority) programs = programs.filter(p => p.priority === priority);
      if (platform) programs = programs.filter(p => p.platform === platform);

      // Sort by createdAt desc
      programs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json(programs);
    }

    const { search, status, priority, platform } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
      ];
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (platform) query.platform = platform;

    const programs = await Program.find(query).sort({ createdAt: -1 });
    res.status(200).json(programs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProgramById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const program = memDb.programs.find(p => p._id === req.params.id);
      if (!program) {
        return res.status(404).json({ message: "Program not found" });
      }
      return res.status(200).json(program);
    }

    const program = await Program.findById(req.params.id);
    if (!program) {
      return res.status(404).json({ message: "Program not found" });
    }
    res.status(200).json(program);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPrograms = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const newProgram = {
        _id: "p_" + Math.random().toString(36).substr(2, 9),
        name: req.body.name,
        company: req.body.company,
        platform: req.body.platform,
        URL: req.body.URL || "",
        scope: req.body.scope || "",
        status: req.body.status || "Active",
        priority: req.body.priority || "Medium",
        rewardRange: req.body.rewardRange || "",
        notes: req.body.notes || "",
        createdAt: new Date(),
      };

      memDb.programs.push(newProgram);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "program_created",
        programId: newProgram._id,
        userId: req.user ? req.user._id : null,
        description: `Program "${newProgram.name}" was created in-memory.`,
        timestamp: new Date(),
      });

      return res.status(201).json(newProgram);
    }

    const program = new Program(req.body);
    await program.save();

    await ActivityLog.create({
      eventType: "program_created",
      programId: program._id,
      userId: req.user ? req.user._id : null,
      description: `Program "${program.name}" was created.`,
    });

    res.status(201).json(program);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updatePrograms = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.programs.findIndex(p => p._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Program not found" });
      }

      const updated = {
        ...memDb.programs[idx],
        ...req.body,
        updatedAt: new Date(),
      };

      memDb.programs[idx] = updated;

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "program_updated",
        programId: updated._id,
        userId: req.user ? req.user._id : null,
        description: `Program "${updated.name}" was updated in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json(updated);
    }

    const updatedProgram = await Program.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedProgram) {
      return res.status(404).json({ message: "Program not found" });
    }

    await ActivityLog.create({
      eventType: "program_updated",
      programId: updatedProgram._id,
      userId: req.user ? req.user._id : null,
      description: `Program "${updatedProgram.name}" was updated.`,
    });

    res.status(200).json(updatedProgram);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deletePrograms = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.programs.findIndex(p => p._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Program not found" });
      }

      const prog = memDb.programs[idx];
      memDb.programs.splice(idx, 1);

      // delete targets
      memDb.targets = memDb.targets.filter(t => t.programId !== req.params.id);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "program_deleted",
        userId: req.user ? req.user._id : null,
        description: `Program "${prog.name}" and associated targets were deleted in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json({ message: "Program deleted successfully", id: req.params.id });
    }

    const program = await Program.findById(req.params.id);
    if (!program) {
      return res.status(404).json({ message: "Program not found" });
    }

    await Program.findByIdAndDelete(req.params.id);
    await Target.deleteMany({ programId: req.params.id });

    await ActivityLog.create({
      eventType: "program_deleted",
      userId: req.user ? req.user._id : null,
      description: `Program "${program.name}" and its associated targets were deleted.`,
    });

    res.status(200).json({ message: "Program deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getPrograms,
  getProgramById,
  createPrograms,
  updatePrograms,
  deletePrograms,
};
