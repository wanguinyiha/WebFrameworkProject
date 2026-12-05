const { validationResult } = require("express-validator");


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
