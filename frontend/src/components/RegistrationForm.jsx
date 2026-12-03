import { useState } from "react";

import FormInput from "./FormInput";
import { registrationsApi } from "../api";
import { useToast } from "../context/ToastContext";
import useMeta from "../hooks/useMeta";
import { validateRegistration, mergeErrors } from "../utils/validation";
import "./RegistrationForm.css";

const blank = {
  fullName: "",
  email: "",
  department: "",
  event: "",
  ticketType: "Regular",
  status: "active",
  notes: "",
};

function toValues(registration) {
  if (!registration) return blank;
  return {
    fullName: registration.fullName || "",
    email: registration.email || "",
    department: registration.department || "",
    event: registration.event ? registration.event._id || registration.event : "",
    ticketType: registration.ticketType || "Regular",
    status: registration.status || "active",
    notes: registration.notes || "",
  };
}

// The submission form. It creates a new record through POST /api/registrations
// or, when `registration` is passed, saves edits through PUT /api/registrations/:id.
// `initialEvent` pre-selects an event (used by the "Register" buttons).
export default function RegistrationForm({ events = [], registration, initialEvent = "", onSaved, onCancel, submitLabel }) {
  const toast = useToast();
  const meta = useMeta();

  const [values, setValues] = useState(() =>
    registration
      ? toValues(registration)
      : { ...blank, event: initialEvent }
  );
  const [errors, setErrors] = useState({});
  const [serverMessage, setServerMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(registration);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const clientErrors = validateRegistration(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const payload = {
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        notes: values.notes.trim(),
      };

      const result = isEdit
        ? await registrationsApi.update(registration._id, payload)
        : await registrationsApi.create(payload);

      toast.success(result.message);
      if (!isEdit) setValues(blank);
      setServerMessage("");
      onSaved(result.registration);
    } catch (err) {
      setErrors(mergeErrors({}, err.errors));
      setServerMessage(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="registration-form" onSubmit={handleSubmit} noValidate>
      {serverMessage && <div className="alert alert-error">{serverMessage}</div>}

      <div className="registration-grid">
        <FormInput
          label="Full name"
          name="fullName"
          value={values.fullName}
          onChange={handleChange}
          placeholder="Jane Doe"
          error={errors.fullName}
        />

        <FormInput
          label="Email address"
          type="email"
          name="email"
          value={values.email}
          onChange={handleChange}
          placeholder="jane@campus.edu"
          error={errors.email}
        />

        <FormInput label="Department" as="select" name="department" value={values.department} onChange={handleChange} error={errors.department}>
          <option value="">Select department</option>
          {meta.departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </FormInput>

        <FormInput label="Event" as="select" name="event" value={values.event} onChange={handleChange} error={errors.event}>
          <option value="">Select event</option>
          {events.map((event) => (
            <option key={event._id} value={event._id}>
              {event.title}
            </option>
          ))}
        </FormInput>

        <FormInput label="Ticket type" as="select" name="ticketType" value={values.ticketType} onChange={handleChange} error={errors.ticketType}>
          {meta.ticketTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </FormInput>

        <FormInput label="Status" as="select" name="status" value={values.status} onChange={handleChange} error={errors.status}>
          {meta.statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </FormInput>
      </div>

      <FormInput
        label="Notes"
        as="textarea"
        name="notes"
        value={values.notes}
        onChange={handleChange}
        placeholder="Dietary requirements, accessibility needs, etc."
        error={errors.notes}
        hint={`${values.notes.length}/300 characters`}
      />

      <div className="registration-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel || (isEdit ? "Save changes" : "Submit registration")}
        </button>
      </div>
    </form>
  );
}
