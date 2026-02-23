import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/form.css";

/* ── Toastr helper ── */
const toast = {
  _cfg: {
    positionClass: "toast-top-right",
    timeOut: 4000,
    extendedTimeOut: 1000,
    closeButton: true,
    progressBar: true,
    newestOnTop: true,
    preventDuplicates: false,
    target: "body",
    containerId: "toast-container",
    iconClasses: {
      error:   "toast-error",
      info:    "toast-info",
      success: "toast-success",
      warning: "toast-warning",
    },
  },
  _fire(type, msg, title) {
    if (!window.toastr) return;
    window.toastr.options = this._cfg;
    window.toastr[type](msg, title);
  },
  success(msg, title = "Success")  { this._fire("success", msg, title); },
  error  (msg, title = "Error")    { this._fire("error",   msg, title); },
  warning(msg, title = "Warning")  { this._fire("warning", msg, title); },
  info   (msg, title = "Info")     { this._fire("info",    msg, title); },
};

/* ── Initial form state ── */
const INIT = {
  fullName: "", phone: "", role: "", salary: "",
  joiningDate: "", shiftTime: "", username: "", password: "",
};

function AddStaff() {
  const [collapsed,    setCollapsed]    = useState(false);
  const [isMobile,     setIsMobile]     = useState(window.innerWidth <= 767);
  const [form,         setForm]         = useState(INIT);
  const [errors,       setErrors]       = useState({});
  const [submitted,    setSubmitted]    = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  /* ── Resize listener ── */
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 767;
      setIsMobile(mobile);
      if (!mobile) document.body.classList.remove("mob");
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* ── Sidebar helpers ── */
  const handleToggle = () => {
    if (isMobile) document.body.classList.toggle("mob");
    else { setCollapsed(c => !c); document.body.classList.toggle("col"); }
  };
  const closeMobile = () => document.body.classList.remove("mob");

  /* ── Validation ── */
  const validate = (data) => {
    const e = {};

    if (!data.fullName.trim())                    e.fullName = "Full name is required.";
    else if (data.fullName.trim().length < 3)     e.fullName = "Name must be at least 3 characters.";

    if (!data.phone.trim())                       e.phone = "Phone number is required.";
    else if (!/^\d{10}$/.test(data.phone.trim())) e.phone = "Enter a valid 10-digit phone number.";

    if (!data.role)                               e.role = "Please select a role.";

    if (!data.salary)                             e.salary = "Salary is required.";
    else if (Number(data.salary) <= 0)            e.salary = "Salary must be a positive number.";

    if (!data.joiningDate)                        e.joiningDate = "Joining date is required.";
    if (!data.shiftTime)                          e.shiftTime   = "Please select a shift time.";

    if (!data.username.trim())                    e.username = "Username is required.";
    else if (data.username.trim().length < 4)     e.username = "Username must be at least 4 characters.";

    if (!data.password)                           e.password = "Password is required.";
    else if (data.password.length < 6)            e.password = "Password must be at least 6 characters.";

    return e;
  };

  /* ── Field change ── */
  const handleChange = (e) => {
    const { id, value } = e.target;
    const next = { ...form, [id]: value };
    setForm(next);
    if (submitted) setErrors(validate(next));
  };

  /* ── Submit ── */
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(form);
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      toast.error("Please fix the highlighted errors before submitting.", "Validation Error");
      return;
    }

    console.log("Submitting:", form);
    toast.success("Staff added successfully!", "Saved");
    setForm(INIT);
    setSubmitted(false);
    setErrors({});
  };

  /* ── Field CSS helpers ── */
  const cls    = (f) => submitted ? `form-control ${errors[f] ? "is-invalid" : "is-valid"}` : "form-control";
  const selCls = (f) => submitted ? `form-select ${errors[f]  ? "is-invalid" : "is-valid"}` : "form-select";

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content">

          {/* ── Breadcrumb ── */}
          <div className="pgh">
            <div className="pgw">
              <h4>Add Staff</h4>
              <p>Manage and register new gym Staff.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Add Staff
                </p>
              </div>
            </div>
          </div>

          {/* ── Card ── */}
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-person-plus me-2"></i>
                Staff Registration Form
              </h5>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit} noValidate>

                {/* ════════════════════════════════
                    A. PERSONAL INFORMATION
                ════════════════════════════════ */}
                <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">
                  <i className="bi bi-person-lines-fill me-2"></i>A. Personal Information
                </h6>

                {/* Row 1: Full Name · Phone */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="fullName" className="form-label">
                      Full Name <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-person"></i></span>
                      <input
                        type="text" className={cls("fullName")} id="fullName"
                        value={form.fullName} onChange={handleChange}
                        placeholder="e.g. Rahul Verma" minLength={3} maxLength={80}
                      />
                    </div>
                    {submitted && errors.fullName && <div className="invalid-feedback d-block">{errors.fullName}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="phone" className="form-label">
                      Phone <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-telephone"></i></span>
                      <input
                        type="tel" className={cls("phone")} id="phone"
                        value={form.phone} onChange={handleChange}
                        placeholder="10-digit number" maxLength={10}
                      />
                    </div>
                    {submitted && errors.phone && <div className="invalid-feedback d-block">{errors.phone}</div>}
                  </div>
                </div>

                {/* Row 2: Role · Salary */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="role" className="form-label">
                      Role <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-briefcase"></i></span>
                      <select className={selCls("role")} id="role" value={form.role} onChange={handleChange}>
                        <option value="">— Select role —</option>
                        <option value="Trainer">Trainer</option>
                        <option value="Receptionist">Receptionist</option>
                        <option value="Cleaner">Cleaner</option>
                        <option value="Accountant">Accountant</option>
                      </select>
                    </div>
                    {submitted && errors.role && <div className="invalid-feedback d-block">{errors.role}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="salary" className="form-label">
                      Salary (₹) <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-currency-rupee"></i></span>
                      <input
                        type="number" className={cls("salary")} id="salary"
                        value={form.salary} onChange={handleChange}
                        placeholder="e.g. 25000" min={0}
                      />
                    </div>
                    {submitted && errors.salary && <div className="invalid-feedback d-block">{errors.salary}</div>}
                  </div>
                </div>

                {/* Row 3: Joining Date · Shift Time */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label htmlFor="joiningDate" className="form-label">
                      Joining Date <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-calendar-check"></i></span>
                      <input
                        type="date" className={cls("joiningDate")} id="joiningDate"
                        value={form.joiningDate} onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    {submitted && errors.joiningDate && <div className="invalid-feedback d-block">{errors.joiningDate}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="shiftTime" className="form-label">
                      Shift Time <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-clock"></i></span>
                      <select className={selCls("shiftTime")} id="shiftTime" value={form.shiftTime} onChange={handleChange}>
                        <option value="">— Select shift —</option>
                        <option value="Morning (6AM – 2PM)">Morning (6AM – 2PM)</option>
                        <option value="Afternoon (2PM – 10PM)">Afternoon (2PM – 10PM)</option>
                        <option value="Night (10PM – 6AM)">Night (10PM – 6AM)</option>
                      </select>
                    </div>
                    {submitted && errors.shiftTime && <div className="invalid-feedback d-block">{errors.shiftTime}</div>}
                  </div>
                </div>

                {/* ════════════════════════════════
                    B. ACCOUNT CREDENTIALS
                ════════════════════════════════ */}
                <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">
                  <i className="bi bi-shield-lock me-2"></i>B. Account Credentials
                </h6>

                {/* Row 1: Username · Password */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label htmlFor="username" className="form-label">
                      Username <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-at"></i></span>
                      <input
                        type="text" className={cls("username")} id="username"
                        value={form.username} onChange={handleChange}
                        placeholder="e.g. rahul_verma" minLength={4} maxLength={40}
                      />
                    </div>
                    {submitted && errors.username && <div className="invalid-feedback d-block">{errors.username}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="password" className="form-label">
                      Password <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-lock"></i></span>
                      <input
                        type={showPassword ? "text" : "password"}
                        className={cls("password")} id="password"
                        value={form.password} onChange={handleChange}
                        placeholder="Min. 6 characters"
                      />
                      <button
                        type="button" className="btn btn-outline-secondary"
                        onClick={() => setShowPassword(p => !p)}
                        tabIndex={-1}
                      >
                        <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                      </button>
                    </div>
                    {submitted && errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                  </div>
                </div>

                {/* ── Actions ── */}
                <hr className="my-3" />
                <div className="d-flex flex-wrap gap-2 justify-content-end">
                  <button type="button" className="btn btn-outline-danger px-4" onClick={() => navigate(-1)}>
                    <i className="bi bi-x-circle me-2"></i>Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-4">
                    <i className="bi bi-check-circle me-2"></i>Save
                  </button>
                </div>

              </form>
            </div>
          </div>

        </main>
        <Footer />
      </div>
    </>
  );
}

export default AddStaff;