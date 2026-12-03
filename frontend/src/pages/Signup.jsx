import { useState } from "react";
import { Link, useNavigate } from "react-router";

import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { validateSignup, mergeErrors } from "../utils/validation";
import "./Auth.css";

const INITIAL = { name: "", email: "", password: "", confirm: "" };

export default function Signup() {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverMessage, setServerMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const clientErrors = validateSignup(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const user = await signup({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast.success(`Account created. Welcome, ${user.name}!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrors(mergeErrors({}, err.errors));
      setServerMessage(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-card card">
        <h1 className="page-title">Create your account</h1>
        <p className="page-subtitle">Join Campus Event Hub to register for events.</p>

        {serverMessage && <div className="alert alert-error">{serverMessage}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <FormInput
            label="Full name"
            type="text"
            name="name"
            value={values.name}
            onChange={handleChange}
            placeholder="Jane Doe"
            error={errors.name}
            autoComplete="name"
          />

          <FormInput
            label="Email address"
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            placeholder="you@campus.edu"
            error={errors.email}
            autoComplete="email"
          />

          <FormInput
            label="Password"
            type="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            error={errors.password}
            hint="Must be at least 8 characters."
            autoComplete="new-password"
          />

          <FormInput
            label="Confirm password"
            type="password"
            name="confirm"
            value={values.confirm}
            onChange={handleChange}
            placeholder="Repeat your password"
            error={errors.confirm}
            autoComplete="new-password"
          />

          <button className="btn auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
