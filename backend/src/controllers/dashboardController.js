const mongoose = require("mongoose");
const Program = require("../models/Program");
const Target = require("../models/Target");
const ReconRecord = require("../models/ReconRecord");
const Finding = require("../models/Finding");
const Report = require("../models/Report");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");

const getDashboardStats = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // 1. In-Memory KPIs
      const totalPrograms = memDb.programs.length;
      const activeTargets = memDb.targets.filter(t => ["Active", "Monitored"].includes(t.status)).length;
      const subdomainsDiscovered = memDb.reconRecords.length;
      const openFindings = memDb.findings.filter(f => !["Resolved", "Closed"].includes(f.status)).length;
      const criticalFindings = memDb.findings.filter(f => f.severity === "Critical").length;
      const reportsGenerated = memDb.reports.length;

      let totalBounties = 0;
      memDb.programs.forEach(p => {
        const rangeStr = p.rewardRange || "";
        const numbers = rangeStr.match(/\d+/g);
        if (numbers && numbers.length > 0) {
          totalBounties += Math.max(...numbers.map(Number));
        }
      });

      // 2. In-Memory Charts

      // Chart 1: Recon Activity last 7 days
      const chartActivityOverTime = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateString = d.toISOString().split("T")[0];

        // Filter recon records created on this day
        const dayRecords = memDb.reconRecords.filter(r => {
          const rDate = new Date(r.createdAt).toISOString().split("T")[0];
          return rDate === dateString;
        });

        chartActivityOverTime.push({
          date: dateString,
          scans: dayRecords.length,
        });
      }

      // Chart 2: Severity Distribution
      const severities = ["Critical", "High", "Medium", "Low", "Informational"];
      const chartSeverityDistribution = severities.map(sev => {
        const count = memDb.findings.filter(f => f.severity === sev).length;
        return { name: sev, value: count };
      });

      // Chart 3: Findings by Target (Top 5)
      const targetFindingsMap = {};
      memDb.findings.forEach(f => {
        targetFindingsMap[f.targetId] = (targetFindingsMap[f.targetId] || 0) + 1;
      });
      const sortedTargets = Object.entries(targetFindingsMap)
        .map(([tid, count]) => {
          const target = memDb.targets.find(t => t._id === tid);
          return {
            name: target ? target.domain : "Unknown",
            findings: count,
          };
        })
        .sort((a, b) => b.findings - a.findings)
        .slice(0, 5);

      if (sortedTargets.length === 0) {
        sortedTargets.push({ name: "No Data", findings: 0 });
      }

      // Chart 4: Program Status
      const statuses = ["Active", "Paused", "Archived"];
      const chartProgramStatus = statuses.map(st => {
        const count = memDb.programs.filter(p => p.status === st).length;
        return { name: st, value: count };
      });

      // Chart 5: Recon Source/Type Distribution
      const typesMap = {};
      memDb.reconRecords.forEach(r => {
        const t = r.type || "Subdomain";
        typesMap[t] = (typesMap[t] || 0) + 1;
      });
      const chartReconTypeDistribution = Object.entries(typesMap).map(([t, count]) => ({
        name: t,
        value: count,
      }));
      if (chartReconTypeDistribution.length === 0) {
        chartReconTypeDistribution.push({ name: "Subdomain", value: 0 });
      }

      // 3. Recent Activity Logs (last 10)
      const logs = [...memDb.activityLogs];
      logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const recentActivity = logs.slice(0, 10).map(l => {
        const target = memDb.targets.find(t => t._id === l.targetId);
        const program = memDb.programs.find(p => p._id === l.programId);
        const user = memDb.users.find(u => u._id === l.userId);
        return {
          ...l,
          targetId: target ? { _id: target._id, domain: target.domain } : l.targetId,
          programId: program ? { _id: program._id, name: program.name } : l.programId,
          userId: user ? { _id: user._id, name: user.name } : l.userId,
        };
      });

      return res.status(200).json({
        stats: {
          totalPrograms,
          activeTargets,
          subdomainsDiscovered,
          openFindings,
          criticalFindings,
          reportsGenerated,
          totalBounties,
        },
        charts: {
          activityOverTime: chartActivityOverTime,
          severityDistribution: chartSeverityDistribution,
          findingsByTarget: sortedTargets,
          programStatus: chartProgramStatus,
          reconTypeDistribution: chartReconTypeDistribution,
        },
        recentActivity,
      });
    }

    // 1. Core KPIs
    const totalPrograms = await Program.countDocuments();
    const activeTargets = await Target.countDocuments({ status: { $in: ["Active", "Monitored"] } });
    const subdomainsDiscovered = await ReconRecord.countDocuments();
    const openFindings = await Finding.countDocuments({ status: { $nin: ["Resolved", "Closed"] } });
    const criticalFindings = await Finding.countDocuments({ severity: "Critical" });
    const reportsGenerated = await Report.countDocuments();

    // Compute total bounties from reward ranges (simple heuristic)
    let totalBounties = 0;
    const allPrograms = await Program.find({});
    for (const prog of allPrograms) {
      const rangeStr = prog.rewardRange || "";
      const numbers = rangeStr.match(/\d+/g);
      if (numbers && numbers.length > 0) {
        const maxNum = Math.max(...numbers.map(Number));
        totalBounties += maxNum;
      }
    }

    // 2. Charts Calculations

    // Chart 1: Recon Activity over time (Grouped by Date for last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const reconRecordsLast7Days = await ReconRecord.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Format chart data to have continuous days
    const chartActivityOverTime = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split("T")[0];
      const match = reconRecordsLast7Days.find(r => r._id === dateString);
      chartActivityOverTime.push({
        date: dateString,
        scans: match ? match.count : 0,
      });
    }

    // Chart 2: Severity Distribution
    const severities = ["Critical", "High", "Medium", "Low", "Informational"];
    const severityCounts = await Finding.aggregate([
      { $group: { _id: "$severity", count: { $sum: 1 } } }
    ]);
    const chartSeverityDistribution = severities.map(sev => {
      const match = severityCounts.find(s => s._id === sev);
      return {
        name: sev,
        value: match ? match.count : 0,
      };
    });

    // Chart 3: Findings by Target
    const findingsByTargetAgg = await Finding.aggregate([
      {
        $group: {
          _id: "$targetId",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);
    const chartFindingsByTarget = [];
    for (const agg of findingsByTargetAgg) {
      if (agg._id) {
        const target = await Target.findById(agg._id);
        chartFindingsByTarget.push({
          name: target ? target.domain : "Unknown",
          findings: agg.count,
        });
      }
    }
    if (chartFindingsByTarget.length === 0) {
      chartFindingsByTarget.push({ name: "No Data", findings: 0 });
    }

    // Chart 4: Program Status
    const statuses = ["Active", "Paused", "Archived"];
    const programStatusAgg = await Program.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const chartProgramStatus = statuses.map(st => {
      const match = programStatusAgg.find(p => p._id === st);
      return {
        name: st,
        value: match ? match.count : 0,
      };
    });

    // Chart 5: Recon Source/Type Distribution
    const reconTypeAgg = await ReconRecord.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);
    const chartReconTypeDistribution = reconTypeAgg.map(rt => ({
      name: rt._id || "Subdomain",
      value: rt.count,
    }));
    if (chartReconTypeDistribution.length === 0) {
      chartReconTypeDistribution.push({ name: "Subdomain", value: 0 });
    }

    // 3. Recent Activity Feed (Limit 10)
    const recentActivity = await ActivityLog.find()
      .populate("targetId", "domain")
      .populate("programId", "name")
      .populate("userId", "name email")
      .sort({ timestamp: -1 })
      .limit(10);

    res.status(200).json({
      stats: {
        totalPrograms,
        activeTargets,
        subdomainsDiscovered,
        openFindings,
        criticalFindings,
        reportsGenerated,
        totalBounties,
      },
      charts: {
        activityOverTime: chartActivityOverTime,
        severityDistribution: chartSeverityDistribution,
        findingsByTarget: chartFindingsByTarget,
        programStatus: chartProgramStatus,
        reconTypeDistribution: chartReconTypeDistribution,
      },
      recentActivity,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};
