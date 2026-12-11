import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    repeat_password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lms-auth-wrapper">
      <div className="card lms-auth-card">
        <div className="card-body p-4 p-sm-5">
          <div className="mb-4">
            <h4 className="fw-bold mb-1">Create Account</h4>
            <p className="text-muted mb-0">Register a librarian account to continue</p>
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-12 col-sm-6">
                <label className="form-label" htmlFor="reg-first-name">
                  First Name
                </label>
                <input
                  id="reg-first-name"
                  type="text"
                  autoComplete="given-name"
                  className="form-control"
                  placeholder="First Name"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 col-sm-6">
                <label className="form-label" htmlFor="reg-last-name">
                  Last Name
                </label>
                <input
                  id="reg-last-name"
                  type="text"
                  autoComplete="family-name"
                  className="form-control"
                  placeholder="Last Name"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className="form-control"
                placeholder="Enter Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                className="form-control"
                placeholder="Enter Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="reg-repeat-password">
                Repeat Password
              </label>
              <input
                id="reg-repeat-password"
                type="password"
                autoComplete="new-password"
                className="form-control"
                placeholder="Repeat Password"
                value={form.repeat_password}
                onChange={(e) => setForm({ ...form, repeat_password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={submitting}>
              {submitting ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            Already have an account?{" "}
            <Link to="/login" className="text-decoration-none fw-semibold">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
