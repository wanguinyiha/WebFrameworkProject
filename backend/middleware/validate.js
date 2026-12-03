const { validationResult } = require("express-validator");

// Runs after express-validator rule sets.
// On failure it returns 422 with a { field: message } map so the React
// forms can highlight the exact input that needs attention.
function validate(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = {};
  for (const issue of result.array()) {
    const field = issue.path || issue.param || "form";
    if (!errors[field]) errors[field] = issue.msg;
  }

  return res.status(422).json({
    message: "Please fix the highlighted fields.",
    errors,
  });
}

module.exports = validate;
