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

/* ── Plan durations (months) ── */
const PLAN_DURATION = { Monthly: 1, Quarterly: 3, "Half-Yearly": 6, Yearly: 12 };

/* ── Initial form state ── */
const INIT = {
  fullName: "", phone: "", email: "", gender: "", dob: "",
  address: "", emergencyContact: "", photo: null, medicalNotes: "",
  plan: "", startDate: "", expiryDate: "", trainer: "",
  amount: "", paymentMode: "", paymentDate: "",
};

function AddMembers() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [form,      setForm]      = useState(INIT);
  const [errors,    setErrors]    = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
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

  /* ── Auto-fill Expiry Date when Plan + Start Date are set ── */
  useEffect(() => {
    if (form.plan && form.startDate && PLAN_DURATION[form.plan]) {
      const start  = new Date(form.startDate);
      start.setMonth(start.getMonth() + PLAN_DURATION[form.plan]);
      const expiry = start.toISOString().split("T")[0];
      setForm(prev => ({ ...prev, expiryDate: expiry }));
    } else {
      setForm(prev => ({ ...prev, expiryDate: "" }));
    }
  }, [form.plan, form.startDate]);

  /* ── Sidebar helpers ── */
  const handleToggle = () => {
    if (isMobile) document.body.classList.toggle("mob");
    else { setCollapsed(c => !c); document.body.classList.toggle("col"); }
  };
  const closeMobile = () => document.body.classList.remove("mob");

  /* ── Validation ── */
  const validate = (data) => {
    const e = {};

    // Personal
    if (!data.fullName.trim())                    e.fullName = "Full name is required.";
    else if (data.fullName.trim().length < 3)     e.fullName = "Name must be at least 3 characters.";

    if (!data.phone.trim())                       e.phone = "Phone number is required.";
    else if (!/^\d{10}$/.test(data.phone.trim())) e.phone = "Enter a valid 10-digit phone number.";

    if (!data.email.trim())                       e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "Enter a valid email address.";

    if (!data.gender)                             e.gender = "Please select a gender.";
    if (!data.dob)                                e.dob    = "Date of birth is required.";
    if (!data.address.trim())                     e.address = "Address is required.";

    if (!data.emergencyContact.trim())                       e.emergencyContact = "Emergency contact is required.";
    else if (!/^\d{10}$/.test(data.emergencyContact.trim())) e.emergencyContact = "Enter a valid 10-digit number.";

    // Membership
    if (!data.plan)                               e.plan      = "Please select a membership plan.";
    if (!data.startDate)                          e.startDate = "Start date is required.";
    if (!data.trainer)                            e.trainer   = "Please assign a trainer.";

    // Payment
    if (!data.amount)                             e.amount      = "Amount is required.";
    else if (Number(data.amount) <= 0)            e.amount      = "Amount must be a positive number.";
    if (!data.paymentMode)                        e.paymentMode = "Please select a payment mode.";
    if (!data.paymentDate)                        e.paymentDate = "Payment date is required.";

    return e;
  };

  /* ── Field change ── */
  const handleChange = (e) => {
    const { id, value, files } = e.target;

    if (id === "photo" && files && files[0]) {
      setPhotoPreview(URL.createObjectURL(files[0]));
      const next = { ...form, photo: files[0] };
      setForm(next);
      if (submitted) setErrors(validate(next));
      return;
    }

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
    toast.success("Member added successfully!", "Saved");
    setForm(INIT);
    setPhotoPreview(null);
    setSubmitted(false);
    setErrors({});
  };

  /* ── Reset ── */
  const handleReset = () => {
    setForm(INIT);
    setErrors({});
    setSubmitted(false);
    setPhotoPreview(null);
    toast.info("Form has been reset.", "Reset");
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
              <h4>Add Members</h4>
              <p>Manage and register new gym Members.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Add Members
                </p>
              </div>
            </div>
          </div>

          {/* ── Card ── */}
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-person-plus me-2"></i>
                Member Registration Form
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
                        placeholder="e.g. Arjun Sharma" minLength={3} maxLength={80}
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

                {/* Row 2: Email · Gender */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="email" className="form-label">
                      Email <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                      <input
                        type="email" className={cls("email")} id="email"
                        value={form.email} onChange={handleChange}
                        placeholder="e.g. arjun@email.com"
                      />
                    </div>
                    {submitted && errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="gender" className="form-label">
                      Gender <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-gender-ambiguous"></i></span>
                      <select className={selCls("gender")} id="gender" value={form.gender} onChange={handleChange}>
                        <option value="">— Select gender —</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    {submitted && errors.gender && <div className="invalid-feedback d-block">{errors.gender}</div>}
                  </div>
                </div>

                {/* Row 3: DOB · Emergency Contact */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="dob" className="form-label">
                      Date of Birth <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-calendar-event"></i></span>
                      <input
                        type="date" className={cls("dob")} id="dob"
                        value={form.dob} onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    {submitted && errors.dob && <div className="invalid-feedback d-block">{errors.dob}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="emergencyContact" className="form-label">
                      Emergency Contact <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-telephone-plus"></i></span>
                      <input
                        type="tel" className={cls("emergencyContact")} id="emergencyContact"
                        value={form.emergencyContact} onChange={handleChange}
                        placeholder="10-digit number" maxLength={10}
                      />
                    </div>
                    {submitted && errors.emergencyContact && <div className="invalid-feedback d-block">{errors.emergencyContact}</div>}
                  </div>
                </div>

                {/* Row 4: Address */}
                <div className="mb-3">
                  <label htmlFor="address" className="form-label">
                    Address <span className="required-star">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-geo-alt"></i></span>
                    <input
                      type="text" className={cls("address")} id="address"
                      value={form.address} onChange={handleChange}
                      placeholder="e.g. 12, MG Road, Bangalore - 560001"
                    />
                  </div>
                  {submitted && errors.address && <div className="invalid-feedback d-block">{errors.address}</div>}
                </div>

                {/* Row 5: Photo Upload · Medical Notes */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label htmlFor="photo" className="form-label">Photo Upload</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-image"></i></span>
                      <input
                        type="file" className="form-control" id="photo"
                        accept="image/*" onChange={handleChange}
                      />
                    </div>
                    {photoPreview && (
                      <img
                        src={photoPreview} alt="Preview"
                        className="mt-2 rounded border"
                        style={{ width: 80, height: 80, objectFit: "cover" }}
                      />
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="medicalNotes" className="form-label">Medical Notes</label>
                    <textarea
                      className="form-control" id="medicalNotes" rows={3}
                      value={form.medicalNotes} onChange={handleChange}
                      placeholder="Any allergies, injuries, or health conditions..."
                      maxLength={300}
                    />
                    <small className="text-muted">{form.medicalNotes.length}/300</small>
                  </div>
                </div>

                {/* ════════════════════════════════
                    B. MEMBERSHIP DETAILS
                ════════════════════════════════ */}
                <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">
                  <i className="bi bi-card-checklist me-2"></i>B. Membership Details
                </h6>

                {/* Row 1: Plan · Trainer */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="plan" className="form-label">
                      Membership Plan <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-journal-bookmark"></i></span>
                      <select className={selCls("plan")} id="plan" value={form.plan} onChange={handleChange}>
                        <option value="">— Select plan —</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Half-Yearly">Half-Yearly</option>
                        <option value="Yearly">Yearly</option>
                      </select>
                    </div>
                    {submitted && errors.plan && <div className="invalid-feedback d-block">{errors.plan}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="trainer" className="form-label">
                      Assign Trainer <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-person-badge"></i></span>
                      <select className={selCls("trainer")} id="trainer" value={form.trainer} onChange={handleChange}>
                        <option value="">— Select trainer —</option>
                        <option value="Rahul Verma">Rahul Verma</option>
                        <option value="Sneha Kapoor">Sneha Kapoor</option>
                        <option value="Amit Tiwari">Amit Tiwari</option>
                        <option value="Pooja Rao">Pooja Rao</option>
                      </select>
                    </div>
                    {submitted && errors.trainer && <div className="invalid-feedback d-block">{errors.trainer}</div>}
                  </div>
                </div>

                {/* Row 2: Start Date · Expiry Date (auto) */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label htmlFor="startDate" className="form-label">
                      Start Date <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-calendar-check"></i></span>
                      <input
                        type="date" className={cls("startDate")} id="startDate"
                        value={form.startDate} onChange={handleChange}
                      />
                    </div>
                    {submitted && errors.startDate && <div className="invalid-feedback d-block">{errors.startDate}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="expiryDate" className="form-label">
                      Expiry Date <span className="text-muted" style={{ fontSize: 12 }}>(auto-filled)</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-calendar-x"></i></span>
                      <input
                        type="date" className="form-control bg-light" id="expiryDate"
                        value={form.expiryDate} readOnly
                        placeholder="Select plan & start date"
                      />
                    </div>
                  </div>
                </div>

                {/* ════════════════════════════════
                    C. PAYMENT SECTION
                ════════════════════════════════ */}
                <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">
                  <i className="bi bi-credit-card me-2"></i>C. Payment Section
                </h6>

                {/* Row 1: Amount · Payment Mode */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="amount" className="form-label">
                      Amount (₹) <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-currency-rupee"></i></span>
                      <input
                        type="number" className={cls("amount")} id="amount"
                        value={form.amount} onChange={handleChange}
                        placeholder="0.00" min={0} step="0.01"
                      />
                    </div>
                    {submitted && errors.amount && <div className="invalid-feedback d-block">{errors.amount}</div>}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="paymentMode" className="form-label">
                      Payment Mode <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-wallet2"></i></span>
                      <select className={selCls("paymentMode")} id="paymentMode" value={form.paymentMode} onChange={handleChange}>
                        <option value="">— Select mode —</option>
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>
                    {submitted && errors.paymentMode && <div className="invalid-feedback d-block">{errors.paymentMode}</div>}
                  </div>
                </div>

                {/* Row 2: Payment Date */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label htmlFor="paymentDate" className="form-label">
                      Payment Date <span className="required-star">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-calendar-event"></i></span>
                      <input
                        type="date" className={cls("paymentDate")} id="paymentDate"
                        value={form.paymentDate} onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    {submitted && errors.paymentDate && <div className="invalid-feedback d-block">{errors.paymentDate}</div>}
                  </div>
                </div>

                {/* ── Actions ── */}
                <hr className="my-3" />
                <div className="d-flex flex-wrap gap-2 justify-content-end">
                  <button type="button" className="btn btn-outline-danger px-4" onClick={() => navigate(-1)}>
                    <i className="bi bi-x-circle me-2"></i>Cancel
                  </button>
                  <button type="button" className="btn btn-secondary px-4" onClick={handleReset}>
                    <i className="bi bi-arrow-clockwise me-2"></i>Reset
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

export default AddMembers;