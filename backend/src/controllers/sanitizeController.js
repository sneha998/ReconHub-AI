const sanitizeOutput = async (
  req,
  res
) => {
  try {
    const { rawText } = req.body;

    const cleaned = [
      ...new Set(
        rawText
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];

    res.status(200).json(cleaned);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  sanitizeOutput,
};