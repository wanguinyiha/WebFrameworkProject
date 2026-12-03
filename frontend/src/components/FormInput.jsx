import "./FormInput.css";

// Reusable labelled input with inline error message.
// Keeps every form looking and behaving the same way.
export default function FormInput({
  label,
  error,
  hint,
  as = "input",
  ...props
}) {
  const id = props.id || props.name;

  return (
    <div className={`form-input ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>

      {as === "textarea" ? (
        <textarea id={id} aria-invalid={Boolean(error)} {...props} />
      ) : as === "select" ? (
        <select id={id} aria-invalid={Boolean(error)} {...props} />
      ) : (
        <input id={id} aria-invalid={Boolean(error)} {...props} />
      )}

      {error ? (
        <span className="form-input-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="form-input-hint">{hint}</span>
      ) : null}
    </div>
  );
}
