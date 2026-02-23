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
  category:    "",
  description: "",
  amount:      "",
  date:        "",
};

function AddExpense() {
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

    if (!data.category)
      e.category = "Please select a category.";

    if (data.description.trim().length > 200)
      e.description = "Description must not exceed 200 characters.";

    if (!data.amount)
      e.amount = "Amount is required.";
    else if (Number(data.amount) <= 0)
      e.amount = "Amount must be greater than 0.";
    else if (Number(data.amount) > 9999999)
      e.amount = "Amount seems too high. Please check.";

    if (!data.date)
      e.date = "Date is required.";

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

    console.log("Submitting Expense:", formData);
    toast.success("Expense added successfully!", "Saved");

    setTimeout(() => {
      navigate("/ManageExpense");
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
              <h4>Add Expense</h4>
              <p>Record and manage gym expenses.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Add Expense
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
                        <i className="bi bi-receipt me-2"></i>
                        Expense Details
                      </h5>
                    </div>
                    <div className="col-md-6 text-md-end mt-2 mt-md-0">
                      <NavLink to="/ManageExpense" className="btn btn-outline-light btn-sm">
                        <i className="bi bi-arrow-left me-1"></i>
                        Back to Manage
                      </NavLink>
                    </div>
                  </div>
                </div>

                <div className="card-body">
                  <form onSubmit={handleSubmit} noValidate>

                    <div className="row g-3">

                      {/* Expense Category */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Expense Category <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-tag" style={{ color: "#10b981" }}></i>
                          </span>
                          <select
                            className={selCls("category")}
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                          >
                            <option value="">— Select Category —</option>
                            <option value="Equipment">Equipment</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Salaries">Salaries</option>
                            <option value="Rent">Rent</option>
                            <option value="Supplements">Supplements</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Cleaning">Cleaning</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        {submitted && errors.category && (
                          <div className="invalid-feedback d-block">{errors.category}</div>
                        )}
                      </div>

                      {/* Amount */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Amount (₹) <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-currency-rupee" style={{ color: "#22c55e" }}></i>
                          </span>
                          <input
                            type="number"
                            className={cls("amount")}
                            name="amount"
                            placeholder="e.g. 5000"
                            min="0"
                            step="0.01"
                            value={formData.amount}
                            onChange={handleChange}
                          />
                        </div>
                        {submitted && errors.amount && (
                          <div className="invalid-feedback d-block">{errors.amount}</div>
                        )}
                      </div>

                      {/* Date */}
                      <div className="col-md-6">
                        <label className="form-label">
                          Date <span className="required-star">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-calendar-event" style={{ color: "#f59e0b" }}></i>
                          </span>
                          <input
                            type="date"
                            className={cls("date")}
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                          />
                        </div>
                        {submitted && errors.date && (
                          <div className="invalid-feedback d-block">{errors.date}</div>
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
                            placeholder="Brief description of the expense..."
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
                        <i className="bi bi-check-circle me-2"></i>Save Expense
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

export default AddExpense;