const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const memDb = require("../db/memDb");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret_key");

      // Get user from DB or memDb fallback
      if (mongoose.connection.readyState === 1) {
        req.user = await User.findById(decoded.id).select("-password");
      } else {
        const u = memDb.users.find(user => user._id === decoded.id);
        if (u) {
          const { password, ...userWithoutPassword } = u;
          req.user = userWithoutPassword;
        }
      }

      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

      next();
    } catch (error) {
      console.error("JWT Auth error:", error);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user ? req.user.role : "none"}) is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
