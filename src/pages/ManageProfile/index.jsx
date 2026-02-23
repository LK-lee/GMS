import { useEffect, useRef, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/ManageProfile.css";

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
  warning(msg, title = "Warning") { this._fire("warning", msg, title); },
  info(msg, title = "Info")       { this._fire("info",    msg, title); },
};

/* ── Dummy Profile Data ── */
const PROFILE = {
  id: "MEM-001",
  name: "Arjun Sharma",
  phone: "9876543210",
  email: "arjun.sharma@email.com",
  gender: "Male",
  dob: "15-08-1995",
  address: "12, MG Road, Bangalore - 560001",
  emergencyContact: "9876501234",
  photo: "https://i.pravatar.cc/150?img=11",
  medicalNotes: "Mild knee pain. Avoid heavy squats.",
  plan: "Yearly",
  startDate: "01-01-2025",
  expiryDate: "01-01-2026",
  trainer: "Rahul Verma",
  status: "Active",
  remainingDays: 317,
  joinedSince: "3 Years",
  totalVisits: 284,
  streak: 12,
};

/* ── Dummy Attendance Data ── */
const ATTENDANCE = [
  { date: "01-02-2025", day: "Saturday",  checkIn: "06:30 AM", checkOut: "08:00 AM", duration: "1h 30m", status: "Present" },
  { date: "03-02-2025", day: "Monday",    checkIn: "07:00 AM", checkOut: "08:30 AM", duration: "1h 30m", status: "Present" },
  { date: "04-02-2025", day: "Tuesday",   checkIn: "—",        checkOut: "—",        duration: "—",      status: "Absent"  },
  { date: "05-02-2025", day: "Wednesday", checkIn: "06:45 AM", checkOut: "08:15 AM", duration: "1h 30m", status: "Present" },
  { date: "06-02-2025", day: "Thursday",  checkIn: "07:10 AM", checkOut: "08:40 AM", duration: "1h 30m", status: "Present" },
  { date: "07-02-2025", day: "Friday",    checkIn: "—",        checkOut: "—",        duration: "—",      status: "Absent"  },
  { date: "08-02-2025", day: "Saturday",  checkIn: "06:30 AM", checkOut: "08:00 AM", duration: "1h 30m", status: "Present" },
  { date: "10-02-2025", day: "Monday",    checkIn: "07:00 AM", checkOut: "08:30 AM", duration: "1h 30m", status: "Present" },
  { date: "11-02-2025", day: "Tuesday",   checkIn: "06:55 AM", checkOut: "08:20 AM", duration: "1h 25m", status: "Present" },
  { date: "12-02-2025", day: "Wednesday", checkIn: "—",        checkOut: "—",        duration: "—",      status: "Absent"  },
];

/* ── Dummy Payment Data ── */
const PAYMENTS = [
  { id: "PAY-001", date: "01-01-2025", plan: "Yearly",      amount: "₹12,000", mode: "UPI",  status: "Paid"     },
  { id: "PAY-002", date: "01-01-2024", plan: "Yearly",      amount: "₹10,500", mode: "Card", status: "Paid"     },
  { id: "PAY-003", date: "01-07-2023", plan: "Half-Yearly", amount: "₹5,500",  mode: "Cash", status: "Paid"     },
  { id: "PAY-004", date: "01-01-2023", plan: "Monthly",     amount: "₹1,200",  mode: "UPI",  status: "Paid"     },
  { id: "PAY-005", date: "01-12-2022", plan: "Monthly",     amount: "₹1,200",  mode: "Cash", status: "Refunded" },
];

/* ── Dummy Progress / Weight Data ── */
const PROGRESS = [
  { date: "01-01-2025", weight: 82.5, bmi: 26.1, note: "Starting weight"     },
  { date: "15-01-2025", weight: 81.8, bmi: 25.9, note: "Good progress"       },
  { date: "01-02-2025", weight: 80.5, bmi: 25.5, note: "Consistent workouts" },
  { date: "15-02-2025", weight: 79.9, bmi: 25.3, note: "Diet improved"       },
  { date: "01-03-2025", weight: 78.7, bmi: 24.9, note: "On track"            },
  { date: "15-03-2025", weight: 77.5, bmi: 24.5, note: "Target approaching"  },
];

/* ── Dummy Progress Photos ── */
const PROGRESS_PHOTOS = [
  { date: "01-01-2025", label: "Before",  src: "https://i.pravatar.cc/150?img=21" },
  { date: "01-02-2025", label: "Month 1", src: "https://i.pravatar.cc/150?img=22" },
  { date: "01-03-2025", label: "Month 2", src: "https://i.pravatar.cc/150?img=23" },
];

/* ══════════════════════════════
   STAT CARD COMPONENT
══════════════════════════════ */
function StatCard({ icon, label, value, accent, sublabel }) {
  return (
    <div className={`manage-profile__stat-card manage-profile__stat-card--${accent}`}>
      <div className="manage-profile__stat-icon">
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="manage-profile__stat-body">
        <span className="manage-profile__stat-value">{value}</span>
        <span className="manage-profile__stat-label">{label}</span>
        {sublabel && <span className="manage-profile__stat-sublabel">{sublabel}</span>}
      </div>
    </div>
  );
}

/* ══════════════════════════════
   SECTION HEADER COMPONENT
══════════════════════════════ */
function SectionHeader({ icon, title, accent = "blue", action }) {
  return (
    <div className={`manage-profile__section-header manage-profile__section-header--${accent}`}>
      <div className="manage-profile__section-title">
        <span className="manage-profile__section-icon">
          <i className={`bi ${icon}`}></i>
        </span>
        <h6>{title}</h6>
      </div>
      {action && <div className="manage-profile__section-action">{action}</div>}
    </div>
  );
}

/* ══════════════════════════════
   TAB: OVERVIEW
══════════════════════════════ */
function OverviewTab({ p }) {
  const daysUsed = 365 - p.remainingDays;
  const daysPercent = Math.min(100, Math.round((daysUsed / 365) * 100));

  const personalFields = [
    { icon: "bi-telephone-fill",       label: "Phone",             value: p.phone },
    { icon: "bi-envelope-fill",        label: "Email",             value: p.email },
    { icon: "bi-gender-ambiguous",     label: "Gender",            value: p.gender },
    { icon: "bi-calendar-event-fill",  label: "Date of Birth",     value: p.dob },
    { icon: "bi-geo-alt-fill",         label: "Address",           value: p.address },
    { icon: "bi-telephone-plus-fill",  label: "Emergency Contact", value: p.emergencyContact },
    { icon: "bi-clipboard2-pulse-fill","label": "Medical Notes",   value: p.medicalNotes },
  ];

  const membershipFields = [
    { icon: "bi-journal-bookmark-fill", label: "Plan",        value: p.plan },
    { icon: "bi-calendar-check-fill",   label: "Start Date",  value: p.startDate },
    { icon: "bi-calendar-x-fill",       label: "Expiry Date", value: p.expiryDate },
    { icon: "bi-person-badge-fill",     label: "Trainer",     value: p.trainer },
  ];

  return (
    <div className="manage-profile__overview">

      {/* Top Stats */}
      <div className="manage-profile__stats-row">
        <StatCard icon="bi-lightning-charge-fill" label="Current Streak"  value={`${p.streak} Days`}   accent="orange" sublabel="Keep it up!" />
        <StatCard icon="bi-door-open-fill"         label="Total Visits"    value={p.totalVisits}         accent="blue"   sublabel="All time" />
        <StatCard icon="bi-hourglass-split"        label="Days Left"       value={p.remainingDays}       accent="green"  sublabel="In current plan" />
        <StatCard icon="bi-award-fill"             label="Member Since"    value={p.joinedSince}         accent="purple" sublabel="Loyal member" />
      </div>

      {/* Main Panels */}
      <div className="manage-profile__panels">

        {/* Personal Details */}
        <div className="manage-profile__panel">
          <SectionHeader icon="bi-person-lines-fill" title="Personal Details" accent="blue" />
          <div className="manage-profile__panel-body">
            <div className="manage-profile__member-hero">
              <div className="manage-profile__avatar-wrap">
                <img src={p.photo} alt={p.name} className="manage-profile__avatar" />
                <span className="manage-profile__avatar-status"></span>
              </div>
              <div className="manage-profile__member-info">
                <h4 className="manage-profile__member-name">{p.name}</h4>
                <span className="manage-profile__member-id">
                  <i className="bi bi-hash"></i>{p.id}
                </span>
              </div>
            </div>

            <div className="manage-profile__fields">
              {personalFields.map(({ icon, label, value }) => (
                <div className="manage-profile__field-row" key={label}>
                  <span className="manage-profile__field-label">
                    <i className={`bi ${icon}`}></i> {label}
                  </span>
                  <span className="manage-profile__field-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="manage-profile__panel-col">

          {/* Membership Status */}
          <div className="manage-profile__panel">
            <SectionHeader icon="bi-card-checklist" title="Membership Status" accent="green" />
            <div className="manage-profile__panel-body">
              <div className="manage-profile__fields">
                {membershipFields.map(({ icon, label, value }) => (
                  <div className="manage-profile__field-row" key={label}>
                    <span className="manage-profile__field-label">
                      <i className={`bi ${icon}`}></i> {label}
                    </span>
                    <span className="manage-profile__field-value">{value}</span>
                  </div>
                ))}
                <div className="manage-profile__field-row">
                  <span className="manage-profile__field-label">
                    <i className="bi bi-toggle2-on"></i> Status
                  </span>
                  <span className={`manage-profile__badge manage-profile__badge--${p.status === "Active" ? "active" : "inactive"}`}>
                    <span className="manage-profile__badge-dot"></span>
                    {p.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Membership Remaining */}
          <div className="manage-profile__panel">
            <SectionHeader icon="bi-hourglass-split" title="Membership Remaining" accent="orange" />
            <div className="manage-profile__panel-body manage-profile__panel-body--centered">
              <div className="manage-profile__countdown">
                <div className="manage-profile__countdown-ring">
                  <svg viewBox="0 0 120 120" className="manage-profile__ring-svg">
                    <circle cx="60" cy="60" r="50" className="manage-profile__ring-bg" />
                    <circle
                      cx="60" cy="60" r="50"
                      className="manage-profile__ring-fill"
                      strokeDasharray={`${Math.PI * 100}`}
                      strokeDashoffset={`${Math.PI * 100 * (daysPercent / 100)}`}
                    />
                  </svg>
                  <div className="manage-profile__ring-label">
                    <span className="manage-profile__ring-days">{p.remainingDays}</span>
                    <span className="manage-profile__ring-unit">days left</span>
                  </div>
                </div>
              </div>
              <div className="manage-profile__progress-info">
                <div className="manage-profile__progress-bar-wrap">
                  <div className="manage-profile__progress-track">
                    <div
                      className="manage-profile__progress-fill"
                      style={{ width: `${daysPercent}%` }}
                    ></div>
                  </div>
                  <div className="manage-profile__progress-labels">
                    <span>{daysUsed} days used</span>
                    <span>{daysPercent}%</span>
                    <span>365 total</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════
   TAB: ATTENDANCE
══════════════════════════════ */
function AttendanceTab() {
  const present = ATTENDANCE.filter(a => a.status === "Present").length;
  const absent  = ATTENDANCE.filter(a => a.status === "Absent").length;
  const rate    = Math.round((present / ATTENDANCE.length) * 100);

  const summaryCards = [
    { label: "Total Sessions",  value: ATTENDANCE.length, accent: "blue",   icon: "bi-calendar2-week-fill"  },
    { label: "Present",         value: present,           accent: "green",  icon: "bi-check-circle-fill"    },
    { label: "Absent",          value: absent,            accent: "red",    icon: "bi-x-circle-fill"        },
    { label: "Attendance Rate", value: `${rate}%`,        accent: "orange", icon: "bi-bar-chart-line-fill"  },
  ];

  return (
    <div className="manage-profile__attendance">

      {/* Summary Row */}
      <div className="manage-profile__attendance-summary">
        {summaryCards.map(c => (
          <div className={`manage-profile__att-card manage-profile__att-card--${c.accent}`} key={c.label}>
            <div className="manage-profile__att-card-icon">
              <i className={`bi ${c.icon}`}></i>
            </div>
            <div className="manage-profile__att-card-body">
              <span className="manage-profile__att-card-value">{c.value}</span>
              <span className="manage-profile__att-card-label">{c.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Visual Attendance Heatmap-style week blocks */}
      <div className="manage-profile__panel">
        <SectionHeader icon="bi-calendar3" title="February 2025 — Attendance Overview" accent="blue" />
        <div className="manage-profile__panel-body">
          <div className="manage-profile__att-visual">
            {ATTENDANCE.map((a, i) => (
              <div
                key={i}
                className={`manage-profile__att-block manage-profile__att-block--${a.status === "Present" ? "present" : "absent"}`}
                title={`${a.date} — ${a.status}`}
              >
                <span className="manage-profile__att-block-day">{a.day.slice(0, 3)}</span>
                <span className="manage-profile__att-block-date">{a.date.slice(0, 5)}</span>
                <i className={`bi ${a.status === "Present" ? "bi-check-lg" : "bi-x-lg"}`}></i>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Attendance Log Table */}
      <div className="manage-profile__panel">
        <SectionHeader icon="bi-table" title="Detailed Attendance Log" accent="blue" />
        <div className="manage-profile__table-wrap">
          <table className="manage-profile__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Date</th>
                <th>Day</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {ATTENDANCE.map((a, i) => (
                <tr key={i} className={a.status === "Absent" ? "manage-profile__table-row--absent" : ""}>
                  <td><span className="manage-profile__row-num">{i + 1}</span></td>
                  <td><span className="manage-profile__date-pill">{a.date}</span></td>
                  <td>{a.day}</td>
                  <td><span className={a.checkIn !== "—" ? "manage-profile__time-chip" : "manage-profile__time-dash"}>{a.checkIn}</span></td>
                  <td><span className={a.checkOut !== "—" ? "manage-profile__time-chip" : "manage-profile__time-dash"}>{a.checkOut}</span></td>
                  <td>{a.duration}</td>
                  <td>
                    <span className={`manage-profile__badge manage-profile__badge--${a.status === "Present" ? "active" : "inactive"}`}>
                      <span className="manage-profile__badge-dot"></span>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════
   TAB: PAYMENTS
══════════════════════════════ */
function PaymentsTab() {
  const total = PAYMENTS
    .filter(p => p.status === "Paid")
    .reduce((sum, p) => sum + parseInt(p.amount.replace(/[₹,]/g, "")), 0);

  const modeIcon = { UPI: "bi-lightning-charge-fill", Card: "bi-credit-card-fill", Cash: "bi-cash-coin" };
  const modeAccent = { UPI: "blue", Card: "purple", Cash: "green" };

  return (
    <div className="manage-profile__payments">

      {/* Total Banner */}
      <div className="manage-profile__payment-banner">
        <div className="manage-profile__payment-banner-left">
          <div className="manage-profile__payment-banner-icon">
            <i className="bi bi-wallet2"></i>
          </div>
          <div>
            <p className="manage-profile__payment-banner-label">Total Amount Paid</p>
            <h2 className="manage-profile__payment-banner-amount">₹{total.toLocaleString("en-IN")}</h2>
          </div>
        </div>
        <div className="manage-profile__payment-banner-right">
          <div className="manage-profile__payment-stat">
            <span className="manage-profile__payment-stat-num">{PAYMENTS.filter(p => p.status === "Paid").length}</span>
            <span className="manage-profile__payment-stat-label">Paid</span>
          </div>
          <div className="manage-profile__payment-divider"></div>
          <div className="manage-profile__payment-stat">
            <span className="manage-profile__payment-stat-num">{PAYMENTS.filter(p => p.status === "Refunded").length}</span>
            <span className="manage-profile__payment-stat-label">Refunded</span>
          </div>
        </div>
      </div>

      {/* Payment History Table */}
      <div className="manage-profile__panel">
        <SectionHeader icon="bi-receipt" title="Payment History" accent="blue" />
        <div className="manage-profile__table-wrap">
          <table className="manage-profile__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Payment ID</th>
                <th>Date</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {PAYMENTS.map((p, i) => (
                <tr key={p.id}>
                  <td><span className="manage-profile__row-num">{i + 1}</span></td>
                  <td>
                    <span className="manage-profile__payment-id">
                      <i className="bi bi-hash"></i>{p.id.replace("PAY-", "")}
                    </span>
                  </td>
                  <td><span className="manage-profile__date-pill">{p.date}</span></td>
                  <td>
                    <span className="manage-profile__plan-chip">
                      <i className="bi bi-journal-bookmark-fill"></i> {p.plan}
                    </span>
                  </td>
                  <td><strong className="manage-profile__amount">{p.amount}</strong></td>
                  <td>
                    <span className={`manage-profile__mode-chip manage-profile__mode-chip--${modeAccent[p.mode]}`}>
                      <i className={`bi ${modeIcon[p.mode]}`}></i> {p.mode}
                    </span>
                  </td>
                  <td>
                    <span className={`manage-profile__badge manage-profile__badge--${p.status === "Paid" ? "active" : "warning"}`}>
                      <span className="manage-profile__badge-dot"></span>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════
   TAB: PROGRESS
══════════════════════════════ */
function ProgressTab() {
  const [uploadedPhotos, setUploadedPhotos] = useState(PROGRESS_PHOTOS);
  const [modalPhoto, setModalPhoto]         = useState(null);
  const fileRef = useRef(null);

  const max   = Math.max(...PROGRESS.map(p => p.weight));
  const min   = Math.min(...PROGRESS.map(p => p.weight));
  const range = max - min || 1;

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const src   = URL.createObjectURL(file);
    const today = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");
    setUploadedPhotos(prev => [...prev, { date: today, label: `Upload ${prev.length - 2}`, src }]);
    toast.success("Progress photo uploaded!", "Uploaded");
    e.target.value = "";
  };

  const handleRemove = (e, index) => {
    e.stopPropagation();
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
    toast.info("Photo removed.", "Removed");
  };

  const handleZoom = (e, photo) => {
    e.stopPropagation();
    setModalPhoto(photo);
  };

  const closeModal = () => setModalPhoto(null);

  const lost = (PROGRESS[0].weight - PROGRESS[PROGRESS.length - 1].weight).toFixed(1);

  return (
    <div className="manage-profile__progress">

      {/* Lightbox Modal */}
      {modalPhoto && (
        <div className="manage-profile__modal-backdrop" onClick={closeModal}>
          <div className="manage-profile__modal" onClick={e => e.stopPropagation()}>
            <button className="manage-profile__modal-close" onClick={closeModal}>
              <i className="bi bi-x-lg"></i>
            </button>
            <img src={modalPhoto.src} alt={modalPhoto.label} className="manage-profile__modal-img" />
            <div className="manage-profile__modal-meta">
              <span className="manage-profile__modal-label">{modalPhoto.label}</span>
              <span className="manage-profile__modal-date">{modalPhoto.date}</span>
            </div>
          </div>
        </div>
      )}

      {/* Progress Summary */}
      <div className="manage-profile__progress-summary">
        <div className="manage-profile__progress-kpi manage-profile__progress-kpi--start">
          <span className="manage-profile__kpi-label">Start Weight</span>
          <span className="manage-profile__kpi-val">{PROGRESS[0].weight} <small>kg</small></span>
        </div>
        <div className="manage-profile__progress-arrow">
          <div className="manage-profile__progress-arrow-track">
            <div className="manage-profile__progress-arrow-fill" style={{ width: "76%" }}></div>
          </div>
          <span className="manage-profile__progress-lost">↓ {lost} kg lost</span>
        </div>
        <div className="manage-profile__progress-kpi manage-profile__progress-kpi--current">
          <span className="manage-profile__kpi-label">Current Weight</span>
          <span className="manage-profile__kpi-val">{PROGRESS[PROGRESS.length - 1].weight} <small>kg</small></span>
        </div>
      </div>

      {/* Weight Chart */}
      <div className="manage-profile__panel">
        <SectionHeader icon="bi-graph-down-arrow" title="Weight Tracking (kg)" accent="blue" />
        <div className="manage-profile__panel-body">
          <div className="manage-profile__chart">
            {PROGRESS.map((p, i) => {
              const heightPct = 20 + Math.round(((p.weight - min) / range) * 70);
              return (
                <div key={i} className="manage-profile__chart-col">
                  <div className="manage-profile__chart-bar-wrap">
                    <span className="manage-profile__chart-val">{p.weight}</span>
                    <div
                      className="manage-profile__chart-bar"
                      style={{ height: `${heightPct}%` }}
                      title={`${p.date}: ${p.weight}kg — ${p.note}`}
                    >
                      <div className="manage-profile__chart-bar-glow"></div>
                    </div>
                  </div>
                  <span className="manage-profile__chart-label">{p.date.slice(0, 5)}</span>
                </div>
              );
            })}
          </div>

          {/* Weight Table */}
          <div className="manage-profile__table-wrap" style={{ marginTop: "1.5rem" }}>
            <table className="manage-profile__table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight (kg)</th>
                  <th>BMI</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {PROGRESS.map((p, i) => (
                  <tr key={i}>
                    <td><span className="manage-profile__date-pill">{p.date}</span></td>
                    <td><strong className="manage-profile__weight-val">{p.weight}</strong></td>
                    <td>
                      <span className={`manage-profile__bmi-chip manage-profile__bmi-chip--${p.bmi < 25 ? "normal" : "over"}`}>
                        {p.bmi}
                      </span>
                    </td>
                    <td className="manage-profile__table-note">{p.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Progress Photos */}
      <div className="manage-profile__panel">
        <SectionHeader
          icon="bi-images"
          title="Progress Photos"
          accent="green"
          action={
            <button className="manage-profile__upload-btn" onClick={() => fileRef.current?.click()}>
              <i className="bi bi-cloud-upload"></i> Upload Photo
            </button>
          }
        />
        <input ref={fileRef} type="file" accept="image/*" className="d-none" onChange={handleUpload} />
        <div className="manage-profile__panel-body">
          <div className="manage-profile__photos-grid">
            {uploadedPhotos.map((ph, i) => (
              <div className="manage-profile__photo-card" key={i}>
                {/* Remove Button */}
                <button
                  className="manage-profile__photo-remove"
                  onClick={(e) => handleRemove(e, i)}
                  title="Remove photo"
                >
                  <i className="bi bi-x"></i>
                </button>

                <div className="manage-profile__photo-img-wrap">
                  <img src={ph.src} alt={ph.label} className="manage-profile__photo-img" />
                  {/* Zoom Overlay — only magnifier triggers modal */}
                  <div className="manage-profile__photo-overlay">
                    <button
                      className="manage-profile__photo-zoom-btn"
                      onClick={(e) => handleZoom(e, ph)}
                      title="View full size"
                    >
                      <i className="bi bi-zoom-in"></i>
                    </button>
                  </div>
                </div>
                <div className="manage-profile__photo-meta">
                  <span className="manage-profile__photo-label">{ph.label}</span>
                  <span className="manage-profile__photo-date">{ph.date}</span>
                </div>
              </div>
            ))}
            <div className="manage-profile__photo-upload" onClick={() => fileRef.current?.click()}>
              <i className="bi bi-plus-circle"></i>
              <span>Add Photo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════
   MAIN COMPONENT
══════════════════════════════ */
function ManageProfile() {
  const navigate  = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [activeTab, setActiveTab] = useState("overview");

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

  const TABS = [
    { key: "overview",   label: "Overview",   icon: "bi-person-circle"   },
    { key: "attendance", label: "Attendance", icon: "bi-calendar2-check" },
    { key: "payments",   label: "Payments",   icon: "bi-credit-card"     },
    { key: "progress",   label: "Progress",   icon: "bi-graph-up-arrow"  },
  ];

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content" className="manage-profile">

          {/* Breadcrumb */}
          <div className="pgh">
            <div className="pgw">
              <h4> Member Profile </h4>
              <p>View, edit, and manage all registered gym Profiles.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Manage Profile
                </p>
              </div>
            </div>
          </div>

          {/* Profile Hero Header */}
          <div className="manage-profile__hero">
            <div className="manage-profile__hero-bg"></div>
            <div className="manage-profile__hero-content">
              <div className="manage-profile__hero-left">
                <div className="manage-profile__hero-avatar-wrap">
                  <img src={PROFILE.photo} alt={PROFILE.name} className="manage-profile__hero-avatar" />
                  <span className="manage-profile__hero-status-dot"></span>
                </div>
                <div className="manage-profile__hero-info">
                  <div className="manage-profile__hero-name-row">
                    <h3 className="manage-profile__hero-name">{PROFILE.name}</h3>
                    <span className="manage-profile__badge manage-profile__badge--active">
                      <span className="manage-profile__badge-dot"></span>
                      {PROFILE.status}
                    </span>
                  </div>
                  <div className="manage-profile__hero-meta">
                    <span><i className="bi bi-hash"></i>{PROFILE.id}</span>
                    <span className="manage-profile__hero-sep">·</span>
                    <span><i className="bi bi-journal-bookmark-fill"></i>{PROFILE.plan} Plan</span>
                    <span className="manage-profile__hero-sep">·</span>
                    <span><i className="bi bi-person-badge-fill"></i>{PROFILE.trainer}</span>
                  </div>
                </div>
              </div>
              <div className="manage-profile__hero-right">
                <NavLink to="/ManageMembers" className="manage-profile__btn manage-profile__btn--ghost">
                  <i className="bi bi-arrow-left"></i> Back to Members
                </NavLink>
                
                <NavLink to="/Add-Members" className="manage-profile__btn manage-profile__btn--ghost">
                  <i className="bi bi-plus-circle-fill"></i> Edit Member
                </NavLink>
                {/* <button className="manage-profile__btn manage-profile__btn--primary">
                  <i className="bi bi-pencil-fill"></i> Edit Profile
                </button> */}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="manage-profile__tabs">
              {TABS.map(t => (
                <button
                  key={t.key}
                  className={`manage-profile__tab ${activeTab === t.key ? "manage-profile__tab--active" : ""}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  <i className={`bi ${t.icon}`}></i>
                  <span>{t.label}</span>
                  {activeTab === t.key && <span className="manage-profile__tab-indicator"></span>}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="manage-profile__content">
            {activeTab === "overview"   && <OverviewTab   p={PROFILE} />}
            {activeTab === "attendance" && <AttendanceTab />}
            {activeTab === "payments"   && <PaymentsTab   />}
            {activeTab === "progress"   && <ProgressTab   />}
          </div>

        </main>
        <Footer />
      </div>
    </>
  );
}

export default ManageProfile;