// Client side validation rules. They mirror the express-validator rules
// on the server, so the user gets instant feedback before a request is sent.

export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function validateSignup(values) {
  const errors = {};

  if (!values.name.trim()) errors.name = "Name is required.";
  else if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";

  if (!values.password) errors.password = "Password is required.";
  else if (values.password.length < 8) errors.password = "Password must be at least 8 characters.";

  if (!values.confirm) errors.confirm = "Please confirm your password.";
  else if (values.confirm !== values.password) errors.confirm = "Passwords do not match.";

  return errors;
}

export function validateLogin(values) {
  const errors = {};

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";

  if (!values.password) errors.password = "Password is required.";

  return errors;
}

export function validateRegistration(values) {
  const errors = {};

  if (!values.fullName.trim()) errors.fullName = "Full name is required.";
  else if (values.fullName.trim().length < 2) errors.fullName = "Full name must be at least 2 characters.";

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";

  if (!values.department) errors.department = "Please choose a department.";
  if (!values.event) errors.event = "Please choose an event.";

  if (values.notes && values.notes.length > 300) errors.notes = "Notes must be 300 characters or fewer.";

  return errors;
}

export function validateEvent(values) {
  const errors = {};

  if (!values.title.trim()) errors.title = "Title is required.";
  else if (values.title.trim().length < 3) errors.title = "Title must be at least 3 characters.";

  if (!values.description.trim()) errors.description = "Description is required.";
  else if (values.description.trim().length < 10) errors.description = "Description must be at least 10 characters.";

  if (!values.category) errors.category = "Please choose a category.";

  if (!values.date) errors.date = "Please choose a date and time.";
  else if (new Date(values.date).getTime() < Date.now() - 86400000 && !values.allowPast) {
    errors.date = "Event date cannot be in the past.";
  }

  if (!values.venue.trim()) errors.venue = "Venue is required.";

  if (!String(values.capacity).trim()) errors.capacity = "Capacity is required.";
  else if (Number(values.capacity) < 1) errors.capacity = "Capacity must be at least 1.";

  return errors;
}

// Merges client errors with field errors returned by the API (422).
export function mergeErrors(clientErrors, serverErrors = {}) {
  const merged = { ...clientErrors };
  for (const [field, message] of Object.entries(serverErrors || {})) {
    merged[field] = message;
  }
  return merged;
}
