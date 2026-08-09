const mongoose = require("mongoose");
const ReconRecord = require("../models/ReconRecord");
const Target = require("../models/Target");
const Program = require("../models/Program");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");

// Helpers for validation
const DOMAIN_REGEX = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i;
const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
const URL_REGEX = /^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/i;

const isValidEntry = (str) => {
  return DOMAIN_REGEX.test(str) || IP_REGEX.test(str) || URL_REGEX.test(str);
};

const determineType = (str) => {
  if (IP_REGEX.test(str)) return "IP";
  if (URL_REGEX.test(str)) return "URL";
  return "Subdomain";
};

// Generic parser function
const parseRawData = (content, filename = "") => {
  let rawEntries = [];

  const isJSON = filename.endsWith(".json") || content.trim().startsWith("[") || content.trim().startsWith("{");
  const isCSV = filename.endsWith(".csv");

  if (isJSON) {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        rawEntries = parsed.map(item => typeof item === 'object' ? JSON.stringify(item) : String(item));
      } else if (typeof parsed === 'object') {
        const extractStrings = (obj) => {
          let strings = [];
          for (let k in obj) {
            if (typeof obj[k] === 'string') strings.push(obj[k]);
            else if (typeof obj[k] === 'object' && obj[k] !== null) strings.push(...extractStrings(obj[k]));
          }
          return strings;
        };
        rawEntries = extractStrings(parsed);
      }
    } catch (e) {
      rawEntries = content.split(/[\n,]+/).map(s => s.trim());
    }
  } else if (isCSV) {
    const lines = content.split(/\r?\n/);
    lines.forEach(line => {
      const cols = line.split(",").map(col => col.trim());
      rawEntries.push(...cols);
    });
  } else {
    rawEntries = content.split(/[\n,\s]+/);
  }

  rawEntries = rawEntries.map(s => s.trim()).filter(Boolean);

  let validEntries = [];
  let invalidCount = 0;

  rawEntries.forEach(entry => {
    let clean = entry.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0].split(":")[0];
    if (isValidEntry(entry)) {
      validEntries.push(entry);
    } else if (isValidEntry(clean)) {
      validEntries.push(clean);
    } else {
      invalidCount++;
    }
  });

  const totalRaw = rawEntries.length;
  const uniqueEntriesSet = new Set(validEntries.map(e => e.toLowerCase()));
  const uniqueEntries = Array.from(uniqueEntriesSet);
  const duplicatesRemoved = totalRaw - uniqueEntries.length - invalidCount;

  return {
    rawEntries,
    uniqueEntries,
    duplicatesRemoved,
    invalidCount,
    totalRaw,
    uniqueCount: uniqueEntries.length,
  };
};

const uploadRecon = async (req, res) => {
  try {
    const { targetId } = req.body;
    if (!targetId) {
      return res.status(400).json({ message: "targetId is required" });
    }

    if (mongoose.connection.readyState !== 1) {
      const target = memDb.targets.find(t => t._id === targetId);
      if (!target) {
        return res.status(404).json({ message: "Target not found" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Please upload a file (.txt, .csv, or .json)" });
      }

      const content = req.file.buffer.toString("utf8");
      const filename = req.file.originalname;

      const stats = parseRawData(content, filename);

      let addedCount = 0;
      let dbDuplicatesCount = 0;

      for (const val of stats.uniqueEntries) {
        const existing = memDb.reconRecords.find(r => r.targetId === targetId && r.value.toLowerCase() === val.toLowerCase());
        if (existing) {
          dbDuplicatesCount++;
          continue;
        }

        memDb.reconRecords.push({
          _id: "rec_" + Math.random().toString(36).substr(2, 9),
          targetId,
          programId: target.programId,
          value: val,
          type: determineType(val),
          source: "Uploaded",
          status: "Active",
          createdAt: new Date(),
        });
        addedCount++;
      }

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "recon_imported",
        programId: target.programId,
        targetId: target._id,
        userId: req.user ? req.user._id : null,
        description: `Imported recon data for target "${target.domain}" in-memory. Processed ${stats.totalRaw} entries (Unique: ${stats.uniqueCount}, Duplicates: ${stats.duplicatesRemoved}, New: ${addedCount}).`,
        timestamp: new Date(),
      });

      return res.status(200).json({
        message: "Recon data uploaded and parsed successfully (In-Memory)",
        stats: {
          rawEntries: stats.totalRaw,
          uniqueEntries: stats.uniqueCount,
          duplicatesRemoved: stats.duplicatesRemoved,
          invalidCount: stats.invalidCount,
          newRecordsAdded: addedCount,
          existingInDB: dbDuplicatesCount,
        },
      });
    }

    const target = await Target.findById(targetId);
    if (!target) {
      return res.status(404).json({ message: "Target not found" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please upload a file (.txt, .csv, or .json)" });
    }

    const content = req.file.buffer.toString("utf8");
    const filename = req.file.originalname;

    const stats = parseRawData(content, filename);

    let addedCount = 0;
    let dbDuplicatesCount = 0;

    for (const val of stats.uniqueEntries) {
      const existing = await ReconRecord.findOne({ targetId, value: val });
      if (existing) {
        dbDuplicatesCount++;
        continue;
      }

      await ReconRecord.create({
        targetId,
        programId: target.programId,
        value: val,
        type: determineType(val),
        source: "Uploaded",
        status: "Active",
      });
      addedCount++;
    }

    await ActivityLog.create({
      eventType: "recon_imported",
      programId: target.programId,
      targetId: target._id,
      userId: req.user ? req.user._id : null,
      description: `Imported recon data for target "${target.domain}". Processed ${stats.totalRaw} entries (Unique: ${stats.uniqueCount}, Duplicates: ${stats.duplicatesRemoved}, New stored: ${addedCount}).`,
    });

    res.status(200).json({
      message: "Recon data uploaded and parsed successfully",
      stats: {
        rawEntries: stats.totalRaw,
        uniqueEntries: stats.uniqueCount,
        duplicatesRemoved: stats.duplicatesRemoved,
        invalidCount: stats.invalidCount,
        newRecordsAdded: addedCount,
        existingInDB: dbDuplicatesCount,
      },
    });
  } catch (error) {
    console.error("Upload recon error:", error);
    res.status(500).json({ message: error.message });
  }
};

const getReconByTarget = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const records = memDb.reconRecords.filter(r => r.targetId === req.params.targetId);
      records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json(records);
    }

    const records = await ReconRecord.find({ targetId: req.params.targetId }).sort({ createdAt: -1 });
    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteReconRecord = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.reconRecords.findIndex(r => r._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Recon record not found" });
      }

      const rec = memDb.reconRecords[idx];
      memDb.reconRecords.splice(idx, 1);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "recon_deleted",
        programId: rec.programId,
        targetId: rec.targetId,
        userId: req.user ? req.user._id : null,
        description: `Recon record "${rec.value}" was deleted in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json({ message: "Recon record deleted successfully", id: req.params.id });
    }

    const record = await ReconRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: "Recon record not found" });
    }

    await ReconRecord.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      eventType: "recon_deleted",
      programId: record.programId,
      targetId: record.targetId,
      userId: req.user ? req.user._id : null,
      description: `Recon record "${record.value}" was deleted.`,
    });

    res.status(200).json({ message: "Recon record deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const sanitizeInput = async (req, res) => {
  try {
    const { rawText } = req.body;
    if (!rawText) {
      return res.status(400).json({ message: "rawText is required" });
    }

    const stats = parseRawData(rawText);

    res.status(200).json({
      cleaned: stats.uniqueEntries,
      stats: {
        rawEntries: stats.totalRaw,
        uniqueEntries: stats.uniqueCount,
        duplicatesRemoved: stats.duplicatesRemoved,
        invalidCount: stats.invalidCount,
      }
    });
  } catch (error) {
    console.error("Sanitize input error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadRecon,
  getReconByTarget,
  deleteReconRecord,
  sanitizeInput,
};
