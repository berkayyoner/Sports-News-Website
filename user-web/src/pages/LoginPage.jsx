import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../store/authSlice";
import useT from "../i18n/useT";
import CloseIcon from "../components/Icons/CloseIcon";
import previousPage from "./previousPage";
import "./LoginPage.css";

/**
 * Login page: email and password go to the API through the auth slice,
 * then the visitor is sent back to the page they came from.
 */
function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const t = useT();
  const isSubmitting = useSelector((s) => s.auth.loading);

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);

  const from = previousPage(location);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleBackClick = () => {
    navigate(from);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) navigate(from, { replace: true });
    else setError(result.payload);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* X button to go back */}
        <button className="login-back-btn" onClick={handleBackClick} aria-label={t("auth.close")}>
          <CloseIcon className="login-back-icon" />
        </button>

        {/* Login title */}
        <h1 className="login-title">{t("auth.loginTitle")}</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              {t("auth.email")}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-input"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              {t("auth.password")}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-input"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
          </div>

          {error && <span className="form-error">{t(`errors.${error}`)}</span>}

          <button type="submit" className="login-submit-btn" disabled={isSubmitting}>
            {t("auth.login")}
          </button>
        </form>

        {/* Register link */}
        <div className="login-footer">
          <p>
            {t("auth.noAccount")}{" "}
            <Link to="/register" state={{ from }} className="login-register-link">
              {t("auth.register")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
