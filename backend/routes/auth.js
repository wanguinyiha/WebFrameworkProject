const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body } = require("express-validator");

const User = require("../models/User");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");

// Creates a signed JSON Web Token for an authenticated user.
function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

// POST /api/auth/signup - create an account
router.post(
  "/signup",
  [
    body("name")
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage("Name must be between 2 and 60 characters"),
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email address")
      .normalizeEmail(),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;

      // Friendly duplicate check (a unique index also protects us).
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({
          message: "An account with that email already exists.",
          errors: { email: "This email is already registered." },
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, passwordHash });

      res.status(201).json({
        message: "Account created successfully.",
        token: signToken(user),
        user,
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login - verify credentials and return a token
router.post(
  "/login",
  [
    body("email").trim().isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user) {
        return res.status(401).json({
          message: "Invalid email or password.",
          errors: { email: "No account found with that email." },
        });
      }

      const matches = await bcrypt.compare(password, user.passwordHash);
      if (!matches) {
        return res.status(401).json({
          message: "Invalid email or password.",
          errors: { password: "Password is incorrect." },
        });
      }

      res.json({
        message: "Login successful.",
        token: signToken(user),
        user,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me - returns the logged in user (used on page refresh)
router.get("/me", protect, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
