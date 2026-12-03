// 404 handler for unknown API routes.
function notFound(req, res, next) { // eslint-disable-line no-unused-vars
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Central error handler - every thrown/forwarded error ends up here,
// so the API always responds with JSON instead of an HTML stack trace.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.message);

  // Mongoose schema validation -> 422 with field level messages
  if (err.name === "ValidationError") {
    const errors = {};
    for (const field of Object.keys(err.errors)) {
      errors[field] = err.errors[field].message;
    }
    return res.status(422).json({ message: "Validation failed.", errors });
  }

  // Bad ObjectId or malformed value
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid identifier supplied." });
  }

  // Duplicate unique index (for example an email already registered)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({
      message: `That ${field} is already in use.`,
      errors: { [field]: `This ${field} is already registered.` },
    });
  }

  res.status(err.status || 500).json({
    message: err.message || "Something went wrong on the server.",
  });
}

module.exports = { notFound, errorHandler };
