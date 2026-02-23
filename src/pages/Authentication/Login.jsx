import { useState } from "react";
import "../../assets/css/login.css";
import { useNavigate } from "react-router-dom";

const GymLogin = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "", userid: "", email: "", password: "", remember: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const { toastr } = window;

  const showToast = (type, message) => {
    if (!toastr) return;
    toastr.options = { closeButton: true, progressBar: true, positionClass: "toast-top-right", timeOut: 3500 };
    toastr[type](message);
  };

  const validate = () => {
    const e = {};
    if (!formData.role)          e.role     = "Please select a role.";
    if (!formData.userid.trim()) e.userid   = "User ID is required.";
    if (!formData.email.trim())  e.email    = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Enter a valid email.";
    if (!formData.password)      e.password = "Password is required.";
    else if (formData.password.length < 6) e.password = "Min 6 characters.";
    return e;
  };

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [id]: type === "checkbox" ? checked : value }));
    if (errors[id]) setErrors((prev) => ({ ...prev, [id]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      showToast("error", Object.values(errs)[0]);
      return;
    }
    if (formData.email === "admin@gmail.com" && formData.password === "admin123") {
      showToast("success", "Welcome back! Redirecting…");
      setTimeout(() => navigate("/Home"), 1400);
    } else {
      showToast("error", "Invalid credentials. Please try again.");
    }
  };

  return (
    <main className="login-page">
      <div className="login-page__card">

        {/* ══ LEFT: Brand Panel ══ */}
        <div className="login-page__brand">
          <div className="login-page__logo">
            <div className="login-page__logo-mark">
              <i className="bi bi-lightning-fill" />
            </div>
            <div className="login-page__logo-text">FLEX<span>ZONE</span></div>
          </div>

          <div className="login-page__brand-body">
            <div className="login-page__eyebrow">
              <span className="login-page__eyebrow-dot" />
              Staff Portal
            </div>
            <div className="login-page__headline">
              TRAIN<br /><em>HARDER.</em><br />
              <span className="ghost">TRACK</span><br /><em>SMARTER.</em>
            </div>
            <p className="login-page__brand-desc">
              Your all-in-one gym management platform. Manage members,
              schedules, and performance — all in one place.
            </p>
            <div className="login-page__stats">
              <div className="login-page__stat">
                <div className="login-page__stat-num">2.4K</div>
                <div className="login-page__stat-lbl">Members</div>
              </div>
              <div className="login-page__stat">
                <div className="login-page__stat-num">98%</div>
                <div className="login-page__stat-lbl">Uptime</div>
              </div>
              <div className="login-page__stat">
                <div className="login-page__stat-num">12+</div>
                <div className="login-page__stat-lbl">Locations</div>
              </div>
            </div>
          </div>

          <div className="login-page__brand-footer">FlexZone Pro · v2.0 · Secure</div>
        </div>

        {/* ══ RIGHT: Form Panel ══ */}
        <div className="login-page__form-panel">
          <h2 className="login-page__title">Welcome Back</h2>
          <p className="login-page__subtitle">Sign in to your account to continue</p>

          <form className="login-page__form" noValidate onSubmit={handleSubmit}>

            {/* Role + User ID */}
            <div className="login-page__row">
              <div className="login-page__field">
                <label className="login-page__label" htmlFor="role">Role</label>
                <div className={`login-page__input-group login-page__input-group--select${errors.role ? " is-invalid" : ""}`}>
                  <span className="login-page__input-icon"><i className="bi bi-shield-fill" /></span>
                  <select className="login-page__select" id="role" value={formData.role} onChange={handleChange} required>
                    <option value="">Select role</option>
                    <option value="admin">Admin</option>
                    <option value="staff">Staff</option>
                  </select>
                </div>
                <span className="login-page__error">{errors.role}</span>
              </div>

              <div className="login-page__field">
                <label className="login-page__label" htmlFor="userid">User ID</label>
                <div className={`login-page__input-group${errors.userid ? " is-invalid" : ""}`}>
                  <span className="login-page__input-icon"><i className="bi bi-person-fill" /></span>
                  <input type="text" className="login-page__input" id="userid" placeholder="User ID" value={formData.userid} onChange={handleChange} required />
                </div>
                <span className="login-page__error">{errors.userid}</span>
              </div>
            </div>

            {/* Email */}
            <div className="login-page__field">
              <label className="login-page__label" htmlFor="email">Email Address</label>
              <div className={`login-page__input-group${errors.email ? " is-invalid" : ""}`}>
                <span className="login-page__input-icon"><i className="bi bi-envelope-fill" /></span>
                <input type="email" className="login-page__input" id="email" placeholder="you@flexzone.com" value={formData.email} onChange={handleChange} required />
              </div>
              <span className="login-page__error">{errors.email}</span>
            </div>

            {/* Password */}
            <div className="login-page__field">
              <label className="login-page__label" htmlFor="password">Password</label>
              <div className={`login-page__input-group${errors.password ? " is-invalid" : ""}`}>
                <span className="login-page__input-icon"><i className="bi bi-lock-fill" /></span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="login-page__input" id="password"
                  placeholder="Enter your password"
                  value={formData.password} onChange={handleChange} required
                />
                <button type="button" className="login-page__toggle-password" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password">
                  <i className={`bi ${showPassword ? "bi-eye-slash-fill" : "bi-eye-fill"}`} />
                </button>
              </div>
              <span className="login-page__error">{errors.password}</span>
            </div>

            {/* Remember */}
            <div className="login-page__options">
              <div className="login-page__remember">
                <input className="login-page__checkbox" type="checkbox" id="remember" checked={formData.remember} onChange={handleChange} />
                <label className="login-page__checkbox-label" htmlFor="remember">Remember me</label>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" className="login-page__submit">
              <i className="bi bi-box-arrow-in-right" />
              LOGIN
            </button>

          </form>
        </div>

      </div>
    </main>
  );
};

export default GymLogin;