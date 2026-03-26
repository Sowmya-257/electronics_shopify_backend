// const jwt = require("jsonwebtoken");
// const User = require("../models/User");

// exports.protect = async (req, res, next) => {
//   let token;

//   if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
//     token = req.headers.authorization.split(" ")[1];

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = await User.findById(decoded.id).select("-password");

//     next();
//   } else {
//     return res.status(401).json({ message: "Not authorized" });
//   }
// };

// exports.admin = (req, res, next) => {
//   if (req.user.role === "admin") {
//     next();
//   } else {
//     return res.status(403).json({ message: "Admin only" });
//   }
// };



const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // 1. Extract token
      token = req.headers.authorization.split(" ")[1];

      // 2. Verify token (This throws an error if invalid/expired)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Attach user to request
      req.user = await User.findById(decoded.id).select("-password");

      // 4. Check if user still exists in DB
      if (!req.user) {
        return res.status(401).json({ message: "User no longer exists" });
      }

      next();
    } catch (error) {
      console.error("JWT_VERIFICATION_FAILED:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

exports.admin = (req, res, next) => {
  // Always check if req.user exists before checking the role
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({ message: "Admin Access Denied" });
  }
};