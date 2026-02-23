import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/form.css";

/* ── Toastr helper (always top-right, above everything) ── */
const toast = {
  _cfg: {
    positionClass: "toast-top-right",
    timeOut: 4000,
    extendedTimeOut: 1000,
    closeButton: true,
    progressBar: true,
    newestOnTop: true,
    preventDuplicates: false,
    /* CRITICAL: escape the fixed container from any clipping parent */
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
  name: "", cost: "", weight: "", purchaseDate: "",
  description: "", status: "",
};

function AddEquipment() {
  const [collapsed, setCollapsed]   = useState(false);
  const [isMobile,  setIsMobile]    = useState(window.innerWidth <= 767);
  const [form,      setForm]        = useState(INIT);
  const [errors,    setErrors]      = useState({});
  const [submitted, setSubmitted]   = useState(false);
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
    if (isMobile) {
      document.body.classList.toggle("mob");
    } else {
      setCollapsed(c => !c);
      document.body.classList.toggle("col");
    }
  };
  const closeMobile = () => document.body.classList.remove("mob");

  /* ── Validation ── */
  const validate = (data) => {
    const e = {};
    if (!data.name.trim())               e.name = "Equipment name is required.";
    else if (data.name.trim().length < 3) e.name = "Name must be at least 3 characters.";

    if (!data.cost)                      e.cost = "Cost is required.";
    else if (Number(data.cost) <= 0)     e.cost = "Cost must be a positive number.";

    if (!data.weight)                    e.weight = "Weight is required.";
    else if (Number(data.weight) <= 0)   e.weight = "Weight must be a positive number.";

    if (!data.purchaseDate)              e.purchaseDate = "Date of purchase is required.";

    if (!data.description.trim())              e.description = "Description is required.";
    else if (data.description.trim().length < 20) e.description = "Description must be at least 20 characters.";

    if (!data.status)                    e.status = "Please select a status.";
    return e;
  };

  /* ── Field change ── */
  const handleChange = (e) => {
    const { id, value } = e.target;
    const next = { ...form, [id]: value };
    setForm(next);
    if (submitted) setErrors(validate(next));   // live re-validate after first submit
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

    // TODO: replace with real API call
    console.log("Submitting:", form);
    toast.success("Equipment added successfully!", "Saved");
    setForm(INIT);
    setSubmitted(false);
    setErrors({});
  };

  /* ── Reset ── */
  const handleReset = () => {
    setForm(INIT);
    setErrors({});
    setSubmitted(false);
    toast.info("Form has been reset.", "Reset");
  };

  /* ── Field CSS helper ── */
  const cls = (field) => {
    if (!submitted) return "form-control";
    return `form-control ${errors[field] ? "is-invalid" : "is-valid"}`;
  };
  const selCls = (field) => {
    if (!submitted) return "form-select";
    return `form-select ${errors[field] ? "is-invalid" : "is-valid"}`;
  };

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
              <h4>Add Equipment</h4>
              <p>Manage and register new gym equipment.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/Home">Dashboard</NavLink> {" > "} Add Equipment
                </p>
              </div>
            </div>
          </div>

          {/* ── Card ── */}
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-tools me-2"></i>
                Equipment Registration Form
              </h5>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit} noValidate>

                {/* ── Row 1: Name · Cost ── */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="name" className="form-label">
                      Equipment Name <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-box-seam"></i></span>
                      <input
                        type="text"
                        className={cls("name")}
                        id="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="e.g. Treadmill Pro X200"
                        minLength={3}
                        maxLength={50}
                      />
                    </div>
                    {submitted && errors.name && (
                      <div className="invalid-feedback d-block">{errors.name}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="cost" className="form-label">
                      Cost (USD) <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-currency-dollar"></i></span>
                      <input
                        type="number"
                        className={cls("cost")}
                        id="cost"
                        value={form.cost}
                        onChange={handleChange}
                        placeholder="0.00"
                        min={0}
                        step="0.01"
                      />
                    </div>
                    {submitted && errors.cost && (
                      <div className="invalid-feedback d-block">{errors.cost}</div>
                    )}
                  </div>
                </div>

                {/* ── Row 2: Weight · Purchase Date ── */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="weight" className="form-label">
                      Weight (kg) <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-speedometer2"></i></span>
                      <input
                        type="number"
                        className={cls("weight")}
                        id="weight"
                        value={form.weight}
                        onChange={handleChange}
                        placeholder="e.g. 75"
                        min={0}
                        step="0.1"
                      />
                    </div>
                    {submitted && errors.weight && (
                      <div className="invalid-feedback d-block">{errors.weight}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="purchaseDate" className="form-label">
                      Date of Purchase <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-calendar-event"></i></span>
                      <input
                        type="date"
                        className={cls("purchaseDate")}
                        id="purchaseDate"
                        value={form.purchaseDate}
                        onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    {submitted && errors.purchaseDate && (
                      <div className="invalid-feedback d-block">{errors.purchaseDate}</div>
                    )}
                  </div>
                </div>

                {/* ── Row 3: Description ── */}
                <div className="mb-3">
                  <label htmlFor="description" className="form-label">
                    Description <span className="required-star">*</span>
                  </label>
                  <textarea
                    className={cls("description")}
                    id="description"
                    rows={4}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Provide a detailed description of the equipment (min. 20 characters)..."
                    minLength={20}
                    maxLength={500}
                  />
                  <div className="d-flex justify-content-between mt-1">
                    {submitted && errors.description
                      ? <div className="invalid-feedback d-block">{errors.description}</div>
                      : <span />
                    }
                    <small className="text-muted ms-auto">
                      {form.description.length}/500
                    </small>
                  </div>
                </div>

                {/* ── Row 4: Status ── */}
                <div className="mb-4">
                  <label htmlFor="status" className="form-label">
                    Status <span className="required-star">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-toggle2-on"></i></span>
                    <select
                      className={selCls("status")}
                      id="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="">— Select status —</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Under Maintenance">Under Maintenance</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </div>
                  {submitted && errors.status && (
                    <div className="invalid-feedback d-block">{errors.status}</div>
                  )}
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
                    <i className="bi bi-check-circle me-2"></i>Submit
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

export default AddEquipment;