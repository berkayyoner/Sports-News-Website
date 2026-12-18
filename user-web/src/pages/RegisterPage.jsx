import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { register } from "../store/authSlice";
import useT from "../i18n/useT";
import previousPage from "./previousPage";
import terms from "../content/terms.json";
import "./RegistrationPage.css";

const EMPTY = { fullName: "", email: "", password: "", passwordAgain: "", acceptTerms: false };

/**
 * Registration page: name, email, password and the terms checkbox.
 */
function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);
  const isSubmitting = useSelector((s) => s.auth.loading);

  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const from = previousPage(location);
  const termsText = terms[lang] || terms.tr;

  function handleChange(e) {
    const { name, type, checked, value } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  // check what we can here, the API repeats these checks anyway
  function validate() {
    if (form.password.length < 6) return "PASSWORD_SHORT";
    if (form.password !== form.passwordAgain) return "PASSWORD_MISMATCH";
    if (!form.acceptTerms) return "TERMS_NOT_ACCEPTED";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    // eslint-disable-next-line no-unused-vars
    const { passwordAgain, ...body } = form;
    const result = await dispatch(register(body));
    if (register.fulfilled.match(result)) navigate(from, { replace: true });
    else setError(result.payload);
  }

  return (
    <div className="registration-page">
      <div className="registration-container">
        <h1 className="registration-title">{t("auth.registerTitle")}</h1>

        {error && <div className="registration-error-banner">{t(`errors.${error}`)}</div>}

        <form className="registration-form" onSubmit={handleSubmit}>
          {/* Full Name field */}
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              {t("auth.fullName")}
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className="form-input"
              value={form.fullName}
              onChange={handleChange}
              disabled={isSubmitting}
              required
              maxLength={100}
              autoComplete="name"
            />
          </div>

          {/* Email field */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              {t("auth.email")}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-input"
              value={form.email}
              onChange={handleChange}
              disabled={isSubmitting}
              required
              autoComplete="email"
            />
          </div>

          {/* Password field */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              {t("auth.password")}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="form-input"
              value={form.password}
              onChange={handleChange}
              disabled={isSubmitting}
              required
              autoComplete="new-password"
            />
          </div>

          {/* Confirm Password field */}
          <div className="form-group">
            <label htmlFor="passwordAgain" className="form-label">
              {t("auth.passwordAgain")}
            </label>
            <input
              id="passwordAgain"
              name="passwordAgain"
              type="password"
              className="form-input"
              value={form.passwordAgain}
              onChange={handleChange}
              disabled={isSubmitting}
              required
              autoComplete="new-password"
            />
          </div>

          {/* Terms and Conditions */}
          <div className="form-group">
            <div className="terms-section">
              <label className="terms-label">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={form.acceptTerms}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="terms-checkbox"
                />
                <span>{t("auth.acceptTerms")}</span>
              </label>
            </div>

            {/* Terms content */}
            <div className="terms-content">
              {termsText.sections.map((section) => (
                <div key={section.heading}>
                  <h3>{section.heading}</h3>
                  <p>{section.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Register button */}
          <button type="submit" className="registration-submit-btn" disabled={isSubmitting}>
            {t("auth.register")}
          </button>
        </form>

        {/* Login link */}
        <div className="registration-footer">
          <p>
            {t("auth.haveAccount")}{" "}
            <Link to="/login" state={{ from }} className="registration-login-link">
              {t("auth.login")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
