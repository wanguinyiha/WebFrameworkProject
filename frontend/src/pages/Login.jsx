import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { validateLogin, mergeErrors } from "../utils/validation";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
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

    const clientErrors = validateLogin(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name}!`);
      const destination = (location.state && location.state.from) || "/dashboard";
      navigate(destination, { replace: true });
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
        <h1 className="page-title">Welcome back</h1>
        <p className="page-subtitle">Log in to manage events and registrations.</p>

        {serverMessage && <div className="alert alert-error">{serverMessage}</div>}

        <form onSubmit={handleSubmit} noValidate>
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
            placeholder="Your password"
            error={errors.password}
            autoComplete="current-password"
          />

          <button className="btn auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          No account yet? <Link to="/signup">Create one</Link>
        </p>

        <p className="auth-demo">
          Demo account: <code>demo@campus.edu</code> / <code>password123</code>
        </p>
      </div>
    </div>
  );
}
