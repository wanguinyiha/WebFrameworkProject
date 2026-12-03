import { useState } from "react";

import FormInput from "./FormInput";
import { eventsApi } from "../api";
import { useToast } from "../context/ToastContext";
import useMeta from "../hooks/useMeta";
import { validateEvent, mergeErrors } from "../utils/validation";

function toLocalInput(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const blank = {
  title: "",
  description: "",
  category: "",
  date: "",
  venue: "",
  capacity: "",
};

// Create / edit form for an event. Posting to the API through the
// shared client keeps validation and error messages consistent.
export default function EventForm({ event, onSaved, onCancel }) {
  const toast = useToast();
  const meta = useMeta();
  const isEdit = Boolean(event);

  const [values, setValues] = useState(() =>
    isEdit
      ? {
          title: event.title || "",
          description: event.description || "",
          category: event.category || "",
          date: toLocalInput(event.date),
          venue: event.venue || "",
          capacity: event.capacity != null ? String(event.capacity) : "",
        }
      : blank
  );
  const [errors, setErrors] = useState({});
  const [serverMessage, setServerMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const clientErrors = validateEvent({ ...values, allowPast: isEdit });
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const payload = {
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        date: new Date(values.date).toISOString(),
        venue: values.venue.trim(),
        capacity: Number(values.capacity),
      };

      const result = isEdit
        ? await eventsApi.update(event._id, payload)
        : await eventsApi.create(payload);

      toast.success(result.message);
      onSaved(result.event);
    } catch (err) {
      setErrors(mergeErrors({}, err.errors));
      setServerMessage(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverMessage && <div className="alert alert-error">{serverMessage}</div>}

      <FormInput
        label="Event title"
        name="title"
        value={values.title}
        onChange={handleChange}
        placeholder="Annual Tech Fair"
        error={errors.title}
      />

      <FormInput
        label="Description"
        as="textarea"
        name="description"
        value={values.description}
        onChange={handleChange}
        placeholder="What is this event about?"
        error={errors.description}
        hint={`${values.description.length}/500 characters`}
      />

      <div className="registration-grid">
        <FormInput label="Category" as="select" name="category" value={values.category} onChange={handleChange} error={errors.category}>
          <option value="">Select category</option>
          {meta.categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </FormInput>

        <FormInput
          label="Date and time"
          type="datetime-local"
          name="date"
          value={values.date}
          onChange={handleChange}
          error={errors.date}
        />

        <FormInput label="Venue" name="venue" value={values.venue} onChange={handleChange} placeholder="Main Auditorium" error={errors.venue} />

        <FormInput
          label="Capacity"
          type="number"
          min="1"
          name="capacity"
          value={values.capacity}
          onChange={handleChange}
          placeholder="100"
          error={errors.capacity}
        />
      </div>

      <div className="registration-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Create event"}
        </button>
      </div>
    </form>
  );
}
