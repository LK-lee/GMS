import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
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
  error(msg, title = "Error")     { this._fire("error",   msg, title); },
  info(msg, title = "Info")       { this._fire("info",    msg, title); },
};

/* ── Seed: Membership Plans ── */
const PLANS_SEED = [
  { id: 1, name: "Monthly",   duration: "1 Month",   price: 999,  status: "Active"   },
  { id: 2, name: "Quarterly", duration: "3 Months",  price: 2699, status: "Active"   },
  { id: 3, name: "Half-Yearly",duration: "6 Months", price: 4999, status: "Active"   },
  { id: 4, name: "Yearly",    duration: "12 Months", price: 8999, status: "Inactive" },
];

/* ── Seed: Role Permissions ── */
const ROLES_SEED = [
  { role: "Admin",   manageMembers: true,  manageExpenses: true,  viewReports: true,  manageSettings: true  },
  { role: "Trainer", manageMembers: true,  manageExpenses: false, viewReports: false, manageSettings: false },
  { role: "Staff",   manageMembers: false, manageExpenses: true,  viewReports: true,  manageSettings: false },
];

const PERM_KEYS = ["manageMembers", "manageExpenses", "viewReports", "manageSettings"];
const PERM_LABELS = {
  manageMembers:   "Manage Members",
  manageExpenses:  "Manage Expenses",
  viewReports:     "View Reports",
  manageSettings:  "Manage Settings",
};

/* ── Tab list ── */
const TABS = [
  { key: "gym",           label: "Gym Details",     icon: "bi-building"          },
  { key: "plans",         label: "Membership Plans",icon: "bi-card-checklist"    },
  { key: "permissions",   label: "Role Permissions", icon: "bi-shield-lock"      },
  { key: "notifications", label: "Notifications",    icon: "bi-bell"             },
];

/* ────────────────────────────────────────────
   Sub-section: Gym Details
──────────────────────────────────────────── */
function GymDetails() {
  const [form, setForm] = useState({
    gymName:  "FitZone Gym & Fitness",
    address:  "12, MG Road, Kakinada, Andhra Pradesh - 533001",
    gst:      "37ABCDE1234F1Z5",
    phone:    "9876543210",
    email:    "admin@fitzonegym.in",
    website:  "https://fitzonegym.in",
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors,    setErrors]    = useState({});

  const validate = (d) => {
    const e = {};
    if (!d.gymName.trim())  e.gymName  = "Gym name is required.";
    if (!d.address.trim())  e.address  = "Address is required.";
    if (!d.gst.trim())      e.gst      = "GST number is required.";
    else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(d.gst.trim()))
      e.gst = "Enter a valid GST number (e.g. 37ABCDE1234F1Z5).";
    if (!d.phone.trim())    e.phone    = "Phone is required.";
    if (!d.email.trim())    e.email    = "Email is required.";
    return e;
  };

  const handleChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (submitted) setErrors(validate(next));
  };

  const handleSave = () => {
    setSubmitted(true);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Please fix the highlighted errors.", "Validation Error");
      return;
    }
    toast.success("Gym details saved successfully!", "Saved");
  };

  const cls = (f) => submitted ? `form-control ${errors[f] ? "is-invalid" : "is-valid"}` : "form-control";

  return (
    <div className="row g-3">

      {/* Gym Name */}
      <div className="col-md-6">
        <label className="form-label fw-semibold">
          Gym Name <span className="text-danger">*</span>
        </label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-building" style={{ color: "#10b981" }}></i></span>
          <input type="text" name="gymName" className={cls("gymName")} value={form.gymName} onChange={handleChange} placeholder="e.g. FitZone Gym" />
        </div>
        {submitted && errors.gymName && <div className="invalid-feedback d-block">{errors.gymName}</div>}
      </div>

      {/* Phone */}
      <div className="col-md-6">
        <label className="form-label fw-semibold">
          Phone <span className="text-danger">*</span>
        </label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-telephone" style={{ color: "#3d5af1" }}></i></span>
          <input type="text" name="phone" className={cls("phone")} value={form.phone} onChange={handleChange} placeholder="9876543210" />
        </div>
        {submitted && errors.phone && <div className="invalid-feedback d-block">{errors.phone}</div>}
      </div>

      {/* Address */}
      <div className="col-12">
        <label className="form-label fw-semibold">
          Address <span className="text-danger">*</span>
        </label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-geo-alt" style={{ color: "#f59e0b" }}></i></span>
          <textarea name="address" className={cls("address")} rows={2} value={form.address} onChange={handleChange} placeholder="Full gym address..." />
        </div>
        {submitted && errors.address && <div className="invalid-feedback d-block">{errors.address}</div>}
      </div>

      {/* GST Number */}
      <div className="col-md-6">
        <label className="form-label fw-semibold">
          GST Number <span className="text-danger">*</span>
        </label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-file-earmark-text" style={{ color: "#8b5cf6" }}></i></span>
          <input type="text" name="gst" className={cls("gst")} value={form.gst} onChange={handleChange} placeholder="e.g. 37ABCDE1234F1Z5" maxLength={15} />
        </div>
        {submitted && errors.gst && <div className="invalid-feedback d-block">{errors.gst}</div>}
      </div>

      {/* Email */}
      <div className="col-md-6">
        <label className="form-label fw-semibold">
          Email <span className="text-danger">*</span>
        </label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-envelope" style={{ color: "#ef4444" }}></i></span>
          <input type="email" name="email" className={cls("email")} value={form.email} onChange={handleChange} placeholder="admin@gymname.in" />
        </div>
        {submitted && errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
      </div>

      {/* Website */}
      <div className="col-md-6">
        <label className="form-label fw-semibold">Website <span className="text-muted" style={{ fontSize: 12 }}>(optional)</span></label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-globe" style={{ color: "#06b6d4" }}></i></span>
          <input type="url" name="website" className="form-control" value={form.website} onChange={handleChange} placeholder="https://yourgym.in" />
        </div>
      </div>

      <div className="col-12">
        <hr className="my-1" />
        <div className="d-flex justify-content-end">
          <button className="btn btn-primary px-4" onClick={handleSave}>
            <i className="bi bi-check-circle me-2"></i>Save Gym Details
          </button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Sub-section: Membership Plans
──────────────────────────────────────────── */
function MembershipPlans() {
  const [plans,    setPlans]    = useState(PLANS_SEED);
  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState(null);
  const [form,     setForm]     = useState({ name: "", duration: "", price: "", status: "Active" });
  const [errors,   setErrors]   = useState({});
  const [submitted,setSubmitted]= useState(false);

  const validate = (d) => {
    const e = {};
    if (!d.name.trim())  e.name     = "Plan name is required.";
    if (!d.duration)     e.duration = "Duration is required.";
    if (!d.price)        e.price    = "Price is required.";
    else if (Number(d.price) <= 0) e.price = "Price must be greater than 0.";
    return e;
  };

  const handleChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (submitted) setErrors(validate(next));
  };

  const openAdd = () => {
    setForm({ name: "", duration: "", price: "", status: "Active" });
    setEditId(null); setErrors({}); setSubmitted(false); setShowForm(true);
  };

  const openEdit = (p) => {
    setForm({ name: p.name, duration: p.duration, price: String(p.price), status: p.status });
    setEditId(p.id); setErrors({}); setSubmitted(false); setShowForm(true);
  };

  const handleSave = () => {
    setSubmitted(true);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) { toast.error("Fix errors before saving.", "Validation Error"); return; }

    if (editId) {
      setPlans(prev => prev.map(p => p.id === editId ? { ...p, ...form, price: Number(form.price) } : p));
      toast.success("Plan updated successfully!", "Updated");
    } else {
      const newId = Math.max(...plans.map(p => p.id)) + 1;
      setPlans(prev => [...prev, { id: newId, ...form, price: Number(form.price) }]);
      toast.success("Plan added successfully!", "Added");
    }
    setShowForm(false);
  };

  const handleDelete = (id, name) => {
    setPlans(prev => prev.filter(p => p.id !== id));
    toast.success(`<strong>${name}</strong> plan deleted.`, "Deleted");
  };

  const cls    = (f) => submitted ? `form-control ${errors[f] ? "is-invalid" : "is-valid"}` : "form-control";
  const selCls = (f) => submitted ? `form-select ${errors[f] ? "is-invalid" : "is-valid"}` : "form-select";

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted" style={{ fontSize: 14 }}>
          {plans.length} plan{plans.length !== 1 ? "s" : ""} configured
        </span>
        <button className="btn btn-golden btn-sm" onClick={openAdd}>
          <i className="bi bi-plus-circle me-1"></i>Add Plan
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="card border-primary mb-3" style={{ borderWidth: 2 }}>
          <div className="card-header bg-primary text-white py-2">
            <i className={`bi ${editId ? "bi-pencil" : "bi-plus-circle"} me-2`}></i>
            {editId ? "Edit Plan" : "New Membership Plan"}
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Plan Name <span className="text-danger">*</span></label>
                <input type="text" name="name" className={cls("name")} value={form.name} onChange={handleChange} placeholder="e.g. Gold Membership" />
                {submitted && errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Duration <span className="text-danger">*</span></label>
                <select name="duration" className={selCls("duration")} value={form.duration} onChange={handleChange}>
                  <option value="">— Select —</option>
                  <option>1 Month</option>
                  <option>3 Months</option>
                  <option>6 Months</option>
                  <option>12 Months</option>
                </select>
                {submitted && errors.duration && <div className="invalid-feedback d-block">{errors.duration}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Price (₹) <span className="text-danger">*</span></label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-currency-rupee"></i></span>
                  <input type="number" name="price" className={cls("price")} value={form.price} onChange={handleChange} min="0" placeholder="e.g. 1499" />
                </div>
                {submitted && errors.price && <div className="invalid-feedback d-block">{errors.price}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Status</label>
                <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>
            <div className="d-flex gap-2 justify-content-end mt-3">
              <button className="btn btn-outline-secondary px-4" onClick={() => setShowForm(false)}>
                <i className="bi bi-x-circle me-1"></i>Cancel
              </button>
              <button className="btn btn-primary px-4" onClick={handleSave}>
                <i className="bi bi-check-circle me-1"></i>{editId ? "Update Plan" : "Save Plan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Plans Table */}
      <div className="table-responsive">
        <table className="table table-striped table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>#</th>
              <th>Plan Name</th>
              <th>Duration</th>
              <th>Price</th>
              <th>Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p, i) => (
              <tr key={p.id}>
                <td className="text-muted" style={{ fontSize: 13 }}>{i + 1}</td>
                <td><strong>{p.name}</strong></td>
                <td>{p.duration}</td>
                <td><strong>₹{p.price.toLocaleString("en-IN")}</strong></td>
                <td>
                  <span className={`badge ${p.status === "Active" ? "bg-success" : "bg-secondary"}`}>
                    {p.status}
                  </span>
                </td>
                <td className="text-center">
                  <div className="d-flex gap-2 justify-content-center">
                    <button className="btn btn-sm btn-outline-primary" title="Edit" onClick={() => openEdit(p)}>
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => handleDelete(p.id, p.name)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {plans.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted py-4">No plans found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Sub-section: Role Permissions
──────────────────────────────────────────── */
function RolePermissions() {
  const [roles, setRoles] = useState(ROLES_SEED);

  const toggle = (roleIdx, permKey) => {
    setRoles(prev => prev.map((r, i) =>
      i === roleIdx ? { ...r, [permKey]: !r[permKey] } : r
    ));
  };

  const handleSave = () => toast.success("Role permissions saved successfully!", "Saved");

  return (
    <div>
      <p className="text-muted mb-3" style={{ fontSize: 14 }}>
        Control what each role can access within the system. Changes apply immediately after saving.
      </p>
      <div className="table-responsive">
        <table className="table table-bordered align-middle text-center mb-3">
          <thead className="table-dark">
            <tr>
              <th className="text-start" style={{ minWidth: 130 }}>Role</th>
              {PERM_KEYS.map(k => (
                <th key={k} style={{ minWidth: 140 }}>{PERM_LABELS[k]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((r, rIdx) => (
              <tr key={r.role}>
                <td className="text-start fw-semibold">
                  <i className={`bi ${r.role === "Admin" ? "bi-shield-fill-check text-danger" : r.role === "Trainer" ? "bi-person-check text-primary" : "bi-person text-secondary"} me-2`}></i>
                  {r.role}
                </td>
                {PERM_KEYS.map(k => (
                  <td key={k}>
                    {r.role === "Admin"
                      ? <i className="bi bi-check-circle-fill text-success fs-5" title="Always enabled for Admin"></i>
                      : (
                        <div className="form-check form-switch d-flex justify-content-center mb-0">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            checked={r[k]}
                            onChange={() => toggle(rIdx, k)}
                            style={{ cursor: "pointer", width: "2.5em", height: "1.3em" }}
                          />
                        </div>
                      )
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-end">
        <button className="btn btn-primary px-4" onClick={handleSave}>
          <i className="bi bi-shield-check me-2"></i>Save Permissions
        </button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Sub-section: Notification Settings
──────────────────────────────────────────── */
function NotificationSettings() {
  const [settings, setSettings] = useState({
    membershipExpiry:  true,
    paymentReminder:   true,
    newMemberJoined:   false,
    dailySummary:      true,
    trainerAlert:      false,
    lowStockAlert:     false,
    emailNotify:       true,
    smsNotify:         false,
    pushNotify:        true,
    reminderDays:      "3",
  });

  const toggle = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const handleChange = (e) => setSettings(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = () => toast.success("Notification preferences saved!", "Saved");

  const SwitchRow = ({ label, desc, keyName, icon, color }) => (
    <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
      <div className="d-flex align-items-start gap-3">
        <div
          style={{
            width: 38, height: 38, borderRadius: 10,
            background: color + "22", display: "flex",
            alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}
        >
          <i className={`bi ${icon}`} style={{ color, fontSize: 17 }}></i>
        </div>
        <div>
          <div className="fw-semibold" style={{ fontSize: 14 }}>{label}</div>
          <div className="text-muted" style={{ fontSize: 12 }}>{desc}</div>
        </div>
      </div>
      <div className="form-check form-switch mb-0 ms-3">
        <input
          className="form-check-input"
          type="checkbox"
          role="switch"
          checked={settings[keyName]}
          onChange={() => toggle(keyName)}
          style={{ width: "2.8em", height: "1.4em", cursor: "pointer" }}
        />
      </div>
    </div>
  );

  return (
    <div className="row g-4">

      {/* Alert Triggers */}
      <div className="col-md-6">
        <div className="card h-100 border-0 shadow-sm">
          <div className="card-header bg-light border-bottom fw-bold" style={{ fontSize: 14 }}>
            <i className="bi bi-bell-fill text-warning me-2"></i>Alert Triggers
          </div>
          <div className="card-body px-3 py-2">
            <SwitchRow keyName="membershipExpiry"  icon="bi-clock-history"     color="#f59e0b" label="Membership Expiry Alert"   desc="Notify when a membership is about to expire" />
            <SwitchRow keyName="paymentReminder"   icon="bi-credit-card"       color="#3d5af1" label="Payment Reminder"          desc="Remind members of pending dues" />
            <SwitchRow keyName="newMemberJoined"   icon="bi-person-plus"       color="#10b981" label="New Member Joined"         desc="Alert when a new member registers" />
            <SwitchRow keyName="dailySummary"      icon="bi-bar-chart-line"    color="#8b5cf6" label="Daily Summary Report"      desc="Get a daily overview of gym activity" />
            <SwitchRow keyName="trainerAlert"      icon="bi-person-badge"      color="#ef4444" label="Trainer Assignment Alert"  desc="Notify on trainer reassignment" />
            <SwitchRow keyName="lowStockAlert"     icon="bi-box-seam"          color="#f97316" label="Low Stock Alert"           desc="Alert when supplement stock is low" />
          </div>
        </div>
      </div>

      {/* Notification Channels */}
      <div className="col-md-6">
        <div className="card border-0 shadow-sm mb-3">
          <div className="card-header bg-light border-bottom fw-bold" style={{ fontSize: 14 }}>
            <i className="bi bi-send-fill text-primary me-2"></i>Notification Channels
          </div>
          <div className="card-body px-3 py-2">
            <SwitchRow keyName="emailNotify" icon="bi-envelope-fill" color="#3d5af1" label="Email Notifications" desc="Send alerts to the registered email" />
            <SwitchRow keyName="smsNotify"   icon="bi-chat-dots-fill" color="#10b981" label="SMS Notifications"  desc="Send SMS to members' phone numbers" />
            <SwitchRow keyName="pushNotify"  icon="bi-phone-fill"    color="#8b5cf6" label="Push Notifications"  desc="Browser/app push notifications" />
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-light border-bottom fw-bold" style={{ fontSize: 14 }}>
            <i className="bi bi-sliders text-secondary me-2"></i>Reminder Settings
          </div>
          <div className="card-body">
            <label className="form-label fw-semibold" style={{ fontSize: 14 }}>
              Days before expiry to send reminder
            </label>
            <div className="input-group" style={{ maxWidth: 240 }}>
              <span className="input-group-text"><i className="bi bi-calendar-minus" style={{ color: "#f59e0b" }}></i></span>
              <select name="reminderDays" className="form-select" value={settings.reminderDays} onChange={handleChange}>
                <option value="1">1 Day before</option>
                <option value="3">3 Days before</option>
                <option value="5">5 Days before</option>
                <option value="7">7 Days before</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12">
        <hr className="my-1" />
        <div className="d-flex justify-content-end">
          <button className="btn btn-primary px-4" onClick={handleSave}>
            <i className="bi bi-check-circle me-2"></i>Save Notification Settings
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   Main Settings Page
════════════════════════════════════════════ */
function Settings() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [activeTab, setActiveTab] = useState("gym");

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
    else { setCollapsed(c => !c); document.body.classList.toggle("col"); }
  };

  const closeMobile = () => document.body.classList.remove("mob");

  const renderContent = () => {
    switch (activeTab) {
      case "gym":           return <GymDetails />;
      case "plans":         return <MembershipPlans />;
      case "permissions":   return <RolePermissions />;
      case "notifications": return <NotificationSettings />;
      default:              return null;
    }
  };

  const activeTab_ = TABS.find(t => t.key === activeTab);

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
              <h4>Settings</h4>
              <p>Configure gym details, plans, roles, and notifications.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Settings
                </p>
              </div>
            </div>
          </div>

          {/* ── Settings Layout ── */}
          <div className="row g-3 mb-4">

            {/* ── Left: Tab Navigation ── */}
            <div className="col-md-3">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-dark text-white py-3">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-gear-fill fs-5"></i>
                    <span className="fw-bold" style={{ fontSize: 15 }}>Settings Menu</span>
                  </div>
                </div>
                <div className="card-body p-2">
                  <div className="nav flex-column nav-pills gap-1">
                    {TABS.map(tab => (
                      <button
                        key={tab.key}
                        className={`nav-link text-start d-flex align-items-center gap-2 px-3 py-2 ${activeTab === tab.key ? "active" : "text-dark"}`}
                        style={{
                          borderRadius: 8,
                          fontWeight: activeTab === tab.key ? 600 : 400,
                          fontSize: 14,
                          border: "none",
                          background: activeTab === tab.key ? undefined : "transparent",
                          transition: "all 0.18s",
                        }}
                        onClick={() => setActiveTab(tab.key)}
                      >
                        <i className={`bi ${tab.icon} fs-6`}></i>
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Right: Content Panel ── */}
            <div className="col-md-9">
              <div className="card shadow-sm">
                <div className="card-header bg-primary text-white">
                  <div className="d-flex align-items-center gap-2">
                    <i className={`bi ${activeTab_?.icon} fs-5`}></i>
                    <span className="fw-bold" style={{ fontSize: 15 }}>{activeTab_?.label}</span>
                  </div>
                </div>
                <div className="card-body">
                  {renderContent()}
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

export default Settings;