const { fetchFromNvd, pickFromCache } = require("../services/cveService");

const getLatestCVEs = async (req, res) => {
  try {
    const { keyword, resultsPerPage = 20 } = req.query;
    const limit = Math.min(parseInt(resultsPerPage, 10) || 20, 50);
    const result = await fetchFromNvd(keyword, limit);
    res.status(200).json({
      success: true,
      data: result.cves,
      source: result.source,
      degraded: result.source === "NVD_CACHE",
      errorCode: result.error ? "CVE_FEED_DEGRADED" : null,
    });
  } catch (error) {
    console.error("CVE fetch error:", error.message);
    res.status(200).json({
      success: true,
      data: pickFromCache(req.query.keyword, 20),
      source: "NVD_CACHE",
      degraded: true,
      errorCode: "CVE_FEED_DEGRADED",
      message: "CVE feed unavailable. Serving cached demo data.",
    });
  }
};

const searchCVEs = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: "q query parameter is required" });
    const result = await fetchFromNvd(q, 15);
    res.status(200).json({
      success: true,
      data: result.cves,
      source: result.source,
      degraded: result.source === "NVD_CACHE",
      errorCode: result.error ? "CVE_SEARCH_DEGRADED" : null,
    });
  } catch (error) {
    console.error("CVE search error:", error.message);
    res.status(200).json({
      success: true,
      data: pickFromCache(req.query.q, 15),
      source: "NVD_CACHE",
      degraded: true,
      errorCode: "CVE_SEARCH_DEGRADED",
    });
  }
};

module.exports = { getLatestCVEs, searchCVEs };