import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";

/* ── Toastr helper ── */
const toast = {
  _cfg: {
    positionClass: "toast-top-right",
    timeOut: 3500,
    extendedTimeOut: 1000,
    closeButton: true,
    progressBar: true,
    newestOnTop: true,
    target: "body",
  },
  _fire(type, msg, title) {
    if (!window.toastr) return;
    window.toastr.options = this._cfg;
    window.toastr[type](msg, title);
  },
  success(msg, title = "Success") { this._fire("success", msg, title); },
  error  (msg, title = "Error")   { this._fire("error",   msg, title); },
  warning(msg, title = "Warning") { this._fire("warning", msg, title); },
  info   (msg, title = "Info")    { this._fire("info",    msg, title); },
};

/* ── Initial form state ── */
const INIT = {
  planName: "",
  price: "",
  duration: "",
  description: "",
  status: "",
};

function AddPlan() {
  const navigate = useNavigate();

  const [collapsed,  setCollapsed]  = useState(false);
  const [isMobile,   setIsMobile]   = useState(window.innerWidth <= 767);
  const [formData,   setFormData]   = useState(INIT);
  const [errors,     setErrors]     = useState({});
  const [submitted,  setSubmitted]  = useState(false);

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

  const handleToggle = () => {
    if (isMobile) document.body.classList.toggle("mob");
    else {
      setCollapsed((c) => !c);
      document.body.classList.toggle("col");
    }
  };

  const closeMobile = () => document.body.classList.remove("mob");

  /* ── Validation ── */
  const validate = (data) => {
    const e = {};

    if (!data.planName.trim())
      e.planName = "Plan name is required.";
    else if (data.planName.trim().length < 3)
      e.planName = "Plan name must be at least 3 characters.";
    else if (data.planName.trim().length > 60)
      e.planName = "Plan name must not exceed 60 characters.";

    if (!data.price)
      e.price = "Price is required.";
    else if (Number(data.price) <= 0)
      e.price = "Price must be greater than 0.";
    else if (Number(data.price) > 99999)
      e.price = "Price seems too high. Please check.";

    if (!data.duration)
      e.duration = "Please select a duration.";

    if (data.description.trim().length > 200)
      e.description = "Description must not exceed 200 characters.";

    if (!data.status)
      e.status = "Please select a status.";

    return e;
  };

  /* ── Field change ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    setFormData(next);
    if (submitted) setErrors(validate(next));
  };

  /* ── Submit ── */
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(formData);
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      toast.error("Please fix the highlighted errors before submitting.", "Validation Error");
      return;
    }

    console.log("Submitting plan:", formData);
    toast.success("Membership plan added successfully!", "Saved");

    setTimeout(() => {
      navigate("/Manage-Plan");
    }, 1500);
  };

  /* ── Reset ── */
  const handleReset = () => {
    setFormData(INIT);
    setErrors({});
    setSubmitted(false);
    toast.info("Form has been reset.", "Reset");
  };

  /* ── Field CSS helpers ── */
  const cls    = (f) => submitted ? `form-control ${errors[f] ? "is-invalid" : "is-valid"}` : "form-control";
  const selCls = (f) => submitted ? `form-select  ${errors[f] ? "is-invalid" : "is-valid"}` : "form-select";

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
              <h4>Add Membership Plan</h4>
              <p>Create and manage gym membership plans.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Add Plan
                </p>
              </div>
            </div>
          </div>

          {/* ── Card ── */}
          <div className="row g-3 mb-4">
            <div className="col-12">
              <div className="card shadow-sm">

                <div className="card-header bg-primary text-white">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      <h5 className="mb-0">
                        <i className="bi bi-card-checklist me-2"></i>
                        Plan Details
                      </h5>
                    </div>
                    <div className="col-md-6 text-md-end mt-2 mt-md-0">
                      <NavLink to="/Manage-Plan" className="btn btn-outline-light btn-sm">
                        <i className="bi bi-arrow-left me-1"></i>
                        Back to Manage
                      </NavLink>
                    </div>
                  </div>
                </div>

                <div className="card-body">
                  <form onSubmit={handleSubmit} noValidate>

                    <div className="row g-3">

                      {/* Plan Name */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Plan Name <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-journal-bookmark" style={{ color: "#10b981" }}></i>
                          </span>
                          <input
                            type="text"
                            className={cls("planName")}
                            name="planName"
                            placeholder="e.g. Gold Membership"
                            value={formData.planName}
                            onChange={handleChange}
                            maxLength={60}
                          />
                        </div>
                        {submitted && errors.planName && (
                          <div className="invalid-feedback d-block">{errors.planName}</div>
                        )}
                      </div>

                      {/* Price */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Price (₹) <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-currency-rupee" style={{ color: "#22c55e" }}></i>
                          </span>
                          <input
                            type="number"
                            className={cls("price")}
                            name="price"
                            placeholder="e.g. 1500"
                            min="0"
                            step="0.01"
                            value={formData.price}
                            onChange={handleChange}
                          />
                        </div>
                        {submitted && errors.price && (
                          <div className="invalid-feedback d-block">{errors.price}</div>
                        )}
                      </div>

                      {/* Duration */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Duration <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-clock-history" style={{ color: "#f59e0b" }}></i>
                          </span>
                          <select
                            className={selCls("duration")}
                            name="duration"
                            value={formData.duration}
                            onChange={handleChange}
                          >
                            <option value="">— Select Duration —</option>
                            <option value="1 Month">1 Month</option>
                            <option value="3 Months">3 Months</option>
                            <option value="6 Months">6 Months</option>
                            <option value="12 Months">12 Months</option>
                          </select>
                        </div>
                        {submitted && errors.duration && (
                          <div className="invalid-feedback d-block">{errors.duration}</div>
                        )}
                      </div>

                      {/* Status */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Status <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-toggle-on" style={{ color: "#3d5af1" }}></i>
                          </span>
                          <select
                            className={selCls("status")}
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                          >
                            <option value="">— Select Status —</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                        {submitted && errors.status && (
                          <div className="invalid-feedback d-block">{errors.status}</div>
                        )}
                      </div>

                      {/* Description (optional) */}
                      <div className="col-12">
                        <label className="form-label">
                          Description <span className="text-muted" style={{ fontSize: 12 }}>(optional)</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-card-text" style={{ color: "#8b5cf6" }}></i>
                          </span>
                          <textarea
                            className={submitted && errors.description ? "form-control is-invalid" : "form-control"}
                            name="description"
                            rows={3}
                            placeholder="Brief description of the plan benefits..."
                            value={formData.description}
                            onChange={handleChange}
                            maxLength={200}
                          />
                        </div>
                        <small className="text-muted">{formData.description.length}/200</small>
                        {submitted && errors.description && (
                          <div className="invalid-feedback d-block">{errors.description}</div>
                        )}
                      </div>

                    </div>

                    {/* ── Actions ── */}
                    <hr className="my-3" />
                    <div className="d-flex flex-wrap gap-2 justify-content-end">
                      <button
                        type="button"
                        className="btn btn-outline-danger px-4"
                        onClick={() => navigate(-1)}
                      >
                        <i className="bi bi-x-circle me-2"></i>Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary px-4"
                        onClick={handleReset}
                      >
                        <i className="bi bi-arrow-clockwise me-2"></i>Reset
                      </button>
                      <button type="submit" className="btn btn-primary px-4">
                        <i className="bi bi-check-circle me-2"></i>Save Plan
                      </button>
                    </div>

                  </form>
                </div>

              </div>
            </div>
          </div>

        </main>

        <Footer />
      </div>
    </>
  );
}

export default AddPlan;