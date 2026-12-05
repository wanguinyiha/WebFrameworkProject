
function notFound(req, res, next) { 
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}


function errorHandler(err, req, res, next) { 
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.message);

  
  if (err.name === "ValidationError") {
    const errors = {};
    for (const field of Object.keys(err.errors)) {
      errors[field] = err.errors[field].message;
    }
    return res.status(422).json({ message: "Validation failed.", errors });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid identifier supplied." });
  }

  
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
