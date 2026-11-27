const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

const authUserMiddleware = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Token not provided",
    });
  }

  let isBlacklistedToken;
  try {
    isBlacklistedToken = await tokenBlacklistModel.findOne({ token });
  } catch (error) {
    console.error("Authentication token lookup failed:", error.message);
    return res.status(503).json({
      message: "Authentication service is temporarily unavailable",
    });
  }

  if (isBlacklistedToken) {
    return res.status(401).json({
      message: "Token is no longer valid",
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

module.exports = { authUserMiddleware };
