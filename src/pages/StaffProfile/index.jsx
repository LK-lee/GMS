import { useEffect, useRef, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/StaffProfile.css";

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
  error(msg, title = "Error") { this._fire("error", msg, title); },
  warning(msg, title = "Warning") { this._fire("warning", msg, title); },
  info(msg, title = "Info") { this._fire("info", msg, title); },
};

/* ── Dummy Staff Data ── */
const Staff = {
  id: "STF-007",
  name: "Rahul Verma",
  phone: "9823456701",
  email: "rahul.verma@gymmail.com",
  gender: "Male",
  dob: "22-03-1990",
  address: "45, Linking Road, Mumbai - 400054",
  emergencyContact: "9823401234",
  photo: "https://i.pravatar.cc/150?img=33",
  role: "Personal Trainer",
  department: "Fitness",
  joiningDate: "10-06-2021",
  employmentType: "Full-Time",
  status: "Active",
  experience: "4 Years",
  totalSessions: 1240,
  rating: "4.8 / 5",
  assignedMembers: 18,
};

/* ── Dummy Attendance Data ── */
const ATTENDANCE = [
  { date: "01-02-2025", day: "Saturday", checkIn: "06:00 AM", checkOut: "02:00 PM", duration: "8h 00m", status: "Present" },
  { date: "03-02-2025", day: "Monday", checkIn: "06:15 AM", checkOut: "02:15 PM", duration: "8h 00m", status: "Present" },
  { date: "04-02-2025", day: "Tuesday", checkIn: "—", checkOut: "—", duration: "—", status: "Absent" },
  { date: "05-02-2025", day: "Wednesday", checkIn: "06:05 AM", checkOut: "02:10 PM", duration: "8h 05m", status: "Present" },
  { date: "06-02-2025", day: "Thursday", checkIn: "06:30 AM", checkOut: "02:30 PM", duration: "8h 00m", status: "Present" },
  { date: "07-02-2025", day: "Friday", checkIn: "—", checkOut: "—", duration: "—", status: "Absent" },
  { date: "08-02-2025", day: "Saturday", checkIn: "06:00 AM", checkOut: "02:00 PM", duration: "8h 00m", status: "Present" },
  { date: "10-02-2025", day: "Monday", checkIn: "06:20 AM", checkOut: "02:20 PM", duration: "8h 00m", status: "Present" },
  { date: "11-02-2025", day: "Tuesday", checkIn: "06:10 AM", checkOut: "02:15 PM", duration: "8h 05m", status: "Present" },
  { date: "12-02-2025", day: "Wednesday", checkIn: "—", checkOut: "—", duration: "—", status: "On Leave" },
];

/* ── Dummy Salary History Data ── */
const SALARY = [
  { id: "SAL-001", month: "January 2025", basic: "₹35,000", hra: "₹7,000", bonus: "₹5,000", deductions: "₹2,100", net: "₹44,900", status: "Paid", date: "31-01-2025" },
  { id: "SAL-002", month: "December 2024", basic: "₹35,000", hra: "₹7,000", bonus: "₹8,000", deductions: "₹2,100", net: "₹47,900", status: "Paid", date: "31-12-2024" },
  { id: "SAL-003", month: "November 2024", basic: "₹35,000", hra: "₹7,000", bonus: "₹3,000", deductions: "₹2,100", net: "₹42,900", status: "Paid", date: "30-11-2024" },
  { id: "SAL-004", month: "October 2024", basic: "₹32,000", hra: "₹6,400", bonus: "₹2,000", deductions: "₹1,920", net: "₹38,480", status: "Paid", date: "31-10-2024" },
  { id: "SAL-005", month: "September 2024", basic: "₹32,000", hra: "₹6,400", bonus: "₹0", deductions: "₹1,920", net: "₹36,480", status: "Paid", date: "30-09-2024" },
  { id: "SAL-006", month: "February 2025", basic: "₹35,000", hra: "₹7,000", bonus: "₹5,000", deductions: "₹2,100", net: "₹44,900", status: "Pending", date: "—" },
];

/* ── Dummy Assigned Members Data (Trainers) ── */
const ASSIGNED_MEMBERS = [
  { id: "MEM-011", name: "Arjun Sharma", photo: "https://i.pravatar.cc/150?img=11", plan: "Yearly", goal: "Weight Loss", sessions: 48, progress: 72, status: "Active", since: "01-01-2025" },
  { id: "MEM-023", name: "Priya Mehta", photo: "https://i.pravatar.cc/150?img=5", plan: "Half-Yearly", goal: "Muscle Gain", sessions: 36, progress: 55, status: "Active", since: "01-08-2024" },
  { id: "MEM-034", name: "Karan Patel", photo: "https://i.pravatar.cc/150?img=12", plan: "Monthly", goal: "Endurance", sessions: 12, progress: 40, status: "Active", since: "01-02-2025" },
  { id: "MEM-045", name: "Sneha Iyer", photo: "https://i.pravatar.cc/150?img=9", plan: "Yearly", goal: "Flexibility", sessions: 60, progress: 85, status: "Active", since: "15-06-2024" },
  { id: "MEM-058", name: "Vikram Nair", photo: "https://i.pravatar.cc/150?img=14", plan: "Quarterly", goal: "Weight Loss", sessions: 24, progress: 63, status: "Active", since: "01-11-2024" },
  { id: "MEM-062", name: "Divya Reddy", photo: "https://i.pravatar.cc/150?img=6", plan: "Monthly", goal: "General Fitness", sessions: 8, progress: 30, status: "Inactive", since: "01-02-2025" },
  { id: "MEM-074", name: "Rohit Joshi", photo: "https://i.pravatar.cc/150?img=15", plan: "Yearly", goal: "Muscle Gain", sessions: 52, progress: 78, status: "Active", since: "10-03-2024" },
  { id: "MEM-089", name: "Ananya Singh", photo: "https://i.pravatar.cc/150?img=7", plan: "Half-Yearly", goal: "Weight Loss", sessions: 30, progress: 60, status: "Active", since: "01-09-2024" },
];

/* ══════════════════════════════
   STAT CARD COMPONENT
══════════════════════════════ */
function StatCard({ icon, label, value, accent, sublabel }) {
  return (
    <div className={`manage-Staff__stat-card manage-Staff__stat-card--${accent}`}>
      <div className="manage-Staff__stat-icon">
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="manage-Staff__stat-body">
        <span className="manage-Staff__stat-value">{value}</span>
        <span className="manage-Staff__stat-label">{label}</span>
        {sublabel && <span className="manage-Staff__stat-sublabel">{sublabel}</span>}
      </div>
    </div>
  );
}

/* ══════════════════════════════
   SECTION HEADER COMPONENT
══════════════════════════════ */
function SectionHeader({ icon, title, accent = "blue", action }) {
  return (
    <div className={`manage-Staff__section-header manage-Staff__section-header--${accent}`}>
      <div className="manage-Staff__section-title">
        <span className="manage-Staff__section-icon">
          <i className={`bi ${icon}`}></i>
        </span>
        <h6>{title}</h6>
      </div>
      {action && <div className="manage-Staff__section-action">{action}</div>}
    </div>
  );
}

/* ══════════════════════════════
   TAB: OVERVIEW
══════════════════════════════ */
function OverviewTab({ p }) {
  const personalFields = [
    { icon: "bi-telephone-fill", label: "Phone", value: p.phone },
    { icon: "bi-envelope-fill", label: "Email", value: p.email },
    { icon: "bi-gender-ambiguous", label: "Gender", value: p.gender },
    { icon: "bi-calendar-event-fill", label: "Date of Birth", value: p.dob },
    { icon: "bi-geo-alt-fill", label: "Address", value: p.address },
    { icon: "bi-telephone-plus-fill", label: "Emergency Contact", value: p.emergencyContact },
  ];

  const employmentFields = [
    { icon: "bi-briefcase-fill", label: "Role", value: p.role },
    { icon: "bi-building-fill", label: "Department", value: p.department },
    { icon: "bi-calendar-check-fill", label: "Joining Date", value: p.joiningDate },
    { icon: "bi-person-workspace", label: "Employment Type", value: p.employmentType },
  ];

  return (
    <div className="manage-Staff__overview">

      {/* Top Stats */}
      <div className="manage-Staff__stats-row">
        <StatCard icon="bi-star-fill" label="Member Rating" value={p.rating} accent="orange" sublabel="Avg. feedback score" />
        <StatCard icon="bi-people-fill" label="Assigned Members" value={p.assignedMembers} accent="blue" sublabel="Currently active" />
        <StatCard icon="bi-clipboard2-check-fill" label="Total Sessions" value={p.totalSessions} accent="green" sublabel="Sessions conducted" />
        <StatCard icon="bi-award-fill" label="Experience" value={p.experience} accent="purple" sublabel="In fitness industry" />
      </div>

      {/* Main Panels */}
      <div className="manage-Staff__panels">

        {/* Personal Details */}
        <div className="manage-Staff__panel">
          <SectionHeader icon="bi-person-lines-fill" title="Personal Details" accent="blue" />
          <div className="manage-Staff__panel-body">
            <div className="manage-Staff__member-hero">
              <div className="manage-Staff__avatar-wrap">
                <img src={p.photo} alt={p.name} className="manage-Staff__avatar" />
                <span className="manage-Staff__avatar-status"></span>
              </div>
              <div className="manage-Staff__member-info">
                <h4 className="manage-Staff__member-name">{p.name}</h4>
                <span className="manage-Staff__member-id">
                  <i className="bi bi-hash"></i>{p.id}
                </span>
              </div>
            </div>

            <div className="manage-Staff__fields">
              {personalFields.map(({ icon, label, value }) => (
                <div className="manage-Staff__field-row" key={label}>
                  <span className="manage-Staff__field-label">
                    <i className={`bi ${icon}`}></i> {label}
                  </span>
                  <span className="manage-Staff__field-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="manage-Staff__panel-col">

          {/* Employment Details */}
          <div className="manage-Staff__panel">
            <SectionHeader icon="bi-briefcase-fill" title="Employment Details" accent="green" />
            <div className="manage-Staff__panel-body">
              <div className="manage-Staff__fields">
                {employmentFields.map(({ icon, label, value }) => (
                  <div className="manage-Staff__field-row" key={label}>
                    <span className="manage-Staff__field-label">
                      <i className={`bi ${icon}`}></i> {label}
                    </span>
                    <span className="manage-Staff__field-value">{value}</span>
                  </div>
                ))}
                <div className="manage-Staff__field-row">
                  <span className="manage-Staff__field-label">
                    <i className="bi bi-toggle2-on"></i> Status
                  </span>
                  <span className={`manage-Staff__badge manage-Staff__badge--${p.status === "Active" ? "active" : "inactive"}`}>
                    <span className="manage-Staff__badge-dot"></span>
                    {p.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Performance */}
          <div className="manage-Staff__panel">
            <SectionHeader icon="bi-graph-up" title="Performance Summary" accent="orange" />
            <div className="manage-Staff__panel-body">
              <div className="manage-Staff__perf-list">
                <div className="manage-Staff__perf-row">
                  <span className="manage-Staff__perf-label"><i className="bi bi-emoji-smile-fill"></i> Member Satisfaction</span>
                  <div className="manage-Staff__perf-bar-wrap">
                    <div className="manage-Staff__perf-track">
                      <div className="manage-Staff__perf-fill manage-Staff__perf-fill--green" style={{ width: "96%" }}></div>
                    </div>
                    <span className="manage-Staff__perf-pct">96%</span>
                  </div>
                </div>
                <div className="manage-Staff__perf-row">
                  <span className="manage-Staff__perf-label"><i className="bi bi-calendar2-check-fill"></i> Attendance Rate</span>
                  <div className="manage-Staff__perf-bar-wrap">
                    <div className="manage-Staff__perf-track">
                      <div className="manage-Staff__perf-fill manage-Staff__perf-fill--blue" style={{ width: "91%" }}></div>
                    </div>
                    <span className="manage-Staff__perf-pct">91%</span>
                  </div>
                </div>
                <div className="manage-Staff__perf-row">
                  <span className="manage-Staff__perf-label"><i className="bi bi-stopwatch-fill"></i> Session Completion</span>
                  <div className="manage-Staff__perf-bar-wrap">
                    <div className="manage-Staff__perf-track">
                      <div className="manage-Staff__perf-fill manage-Staff__perf-fill--orange" style={{ width: "88%" }}></div>
                    </div>
                    <span className="manage-Staff__perf-pct">88%</span>
                  </div>
                </div>
                <div className="manage-Staff__perf-row">
                  <span className="manage-Staff__perf-label"><i className="bi bi-person-check-fill"></i> Member Retention</span>
                  <div className="manage-Staff__perf-bar-wrap">
                    <div className="manage-Staff__perf-track">
                      <div className="manage-Staff__perf-fill manage-Staff__perf-fill--purple" style={{ width: "82%" }}></div>
                    </div>
                    <span className="manage-Staff__perf-pct">82%</span>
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
  const absent = ATTENDANCE.filter(a => a.status === "Absent").length;
  const onLeave = ATTENDANCE.filter(a => a.status === "On Leave").length;
  const rate = Math.round((present / ATTENDANCE.length) * 100);

  const summaryCards = [
    { label: "Working Days", value: ATTENDANCE.length, accent: "blue", icon: "bi-calendar2-week-fill" },
    { label: "Present", value: present, accent: "green", icon: "bi-check-circle-fill" },
    { label: "Absent", value: absent, accent: "red", icon: "bi-x-circle-fill" },
    { label: "Attendance Rate", value: `${rate}%`, accent: "orange", icon: "bi-bar-chart-line-fill" },
  ];

  const statusColor = { "Present": "present", "Absent": "absent", "On Leave": "leave" };

  return (
    <div className="manage-Staff__attendance">

      {/* Summary Row */}
      <div className="manage-Staff__attendance-summary">
        {summaryCards.map(c => (
          <div className={`manage-Staff__att-card manage-Staff__att-card--${c.accent}`} key={c.label}>
            <div className="manage-Staff__att-card-icon">
              <i className={`bi ${c.icon}`}></i>
            </div>
            <div className="manage-Staff__att-card-body">
              <span className="manage-Staff__att-card-value">{c.value}</span>
              <span className="manage-Staff__att-card-label">{c.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Visual Attendance blocks */}
      <div className="manage-Staff__panel">
        <SectionHeader icon="bi-calendar3" title="February 2025 — Attendance Overview" accent="blue" />
        <div className="manage-Staff__panel-body">
          <div className="manage-Staff__att-visual">
            {ATTENDANCE.map((a, i) => (
              <div
                key={i}
                className={`manage-Staff__att-block manage-Staff__att-block--${statusColor[a.status] || "absent"}`}
                title={`${a.date} — ${a.status}`}
              >
                <span className="manage-Staff__att-block-day">{a.day.slice(0, 3)}</span>
                <span className="manage-Staff__att-block-date">{a.date.slice(0, 5)}</span>
                <i className={`bi ${a.status === "Present" ? "bi-check-lg" : a.status === "On Leave" ? "bi-moon-fill" : "bi-x-lg"}`}></i>
              </div>
            ))}
          </div>
          <div className="manage-Staff__att-legend">
            <span className="manage-Staff__att-legend-item"><span className="manage-Staff__att-legend-dot manage-Staff__att-legend-dot--present"></span>Present</span>
            <span className="manage-Staff__att-legend-item"><span className="manage-Staff__att-legend-dot manage-Staff__att-legend-dot--absent"></span>Absent</span>
            <span className="manage-Staff__att-legend-item"><span className="manage-Staff__att-legend-dot manage-Staff__att-legend-dot--leave"></span>On Leave</span>
          </div>
        </div>
      </div>

      {/* Attendance Log Table */}
      <div className="manage-Staff__panel">
        <SectionHeader icon="bi-table" title="Detailed Attendance Log" accent="blue" />
        <div className="manage-Staff__table-wrap">
          <table className="manage-Staff__table">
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
                <tr key={i} className={a.status !== "Present" ? "manage-Staff__table-row--absent" : ""}>
                  <td><span className="manage-Staff__row-num">{i + 1}</span></td>
                  <td><span className="manage-Staff__date-pill">{a.date}</span></td>
                  <td>{a.day}</td>
                  <td><span className={a.checkIn !== "—" ? "manage-Staff__time-chip" : "manage-Staff__time-dash"}>{a.checkIn}</span></td>
                  <td><span className={a.checkOut !== "—" ? "manage-Staff__time-chip" : "manage-Staff__time-dash"}>{a.checkOut}</span></td>
                  <td>{a.duration}</td>
                  <td>
                    <span className={`manage-Staff__badge manage-Staff__badge--${a.status === "Present" ? "active" :
                      a.status === "On Leave" ? "warning" : "inactive"
                      }`}>
                      <span className="manage-Staff__badge-dot"></span>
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
   TAB: SALARY HISTORY
══════════════════════════════ */
function SalaryTab() {
  const totalPaid = SALARY
    .filter(s => s.status === "Paid")
    .reduce((sum, s) => sum + parseInt(s.net.replace(/[₹,]/g, "")), 0);

  return (
    <div className="manage-Staff__payments">

      {/* Total Banner */}
      <div className="manage-Staff__payment-banner">
        <div className="manage-Staff__payment-banner-left">
          <div className="manage-Staff__payment-banner-icon">
            <i className="bi bi-cash-stack"></i>
          </div>
          <div>
            <p className="manage-Staff__payment-banner-label">Total Salary Disbursed</p>
            <h2 className="manage-Staff__payment-banner-amount">₹{totalPaid.toLocaleString("en-IN")}</h2>
          </div>
        </div>
        <div className="manage-Staff__payment-banner-right">
          <div className="manage-Staff__payment-stat">
            <span className="manage-Staff__payment-stat-num">{SALARY.filter(s => s.status === "Paid").length}</span>
            <span className="manage-Staff__payment-stat-label">Paid</span>
          </div>
          <div className="manage-Staff__payment-divider"></div>
          <div className="manage-Staff__payment-stat">
            <span className="manage-Staff__payment-stat-num">{SALARY.filter(s => s.status === "Pending").length}</span>
            <span className="manage-Staff__payment-stat-label">Pending</span>
          </div>
        </div>
      </div>

      {/* Salary History Table */}
      <div className="manage-Staff__panel">
        <SectionHeader icon="bi-receipt" title="Salary History" accent="blue" />
        <div className="manage-Staff__table-wrap">
          <table className="manage-Staff__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Salary ID</th>
                <th>Month</th>
                <th>Basic Pay</th>
                <th>HRA</th>
                <th>Bonus</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Payment Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {SALARY.map((s, i) => (
                <tr key={s.id}>
                  <td><span className="manage-Staff__row-num">{i + 1}</span></td>
                  <td>
                    <span className="manage-Staff__payment-id">
                      <i className="bi bi-hash"></i>{s.id.replace("SAL-", "")}
                    </span>
                  </td>
                  <td>
                    <span className="manage-Staff__plan-chip">
                      <i className="bi bi-calendar3"></i> {s.month}
                    </span>
                  </td>
                  <td><span className="manage-Staff__salary-cell">{s.basic}</span></td>
                  <td><span className="manage-Staff__salary-cell">{s.hra}</span></td>
                  <td>
                    <span className={`manage-Staff__mode-chip ${s.bonus === "₹0" ? "manage-Staff__mode-chip--grey" : "manage-Staff__mode-chip--green"}`}>
                      <i className="bi bi-gift-fill"></i> {s.bonus}
                    </span>
                  </td>
                  <td><span className="manage-Staff__deduction-cell">{s.deductions}</span></td>
                  <td><strong className="manage-Staff__amount">{s.net}</strong></td>
                  <td><span className="manage-Staff__date-pill">{s.date}</span></td>
                  <td>
                    <span className={`manage-Staff__badge manage-Staff__badge--${s.status === "Paid" ? "active" : "warning"}`}>
                      <span className="manage-Staff__badge-dot"></span>
                      {s.status}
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
   TAB: ASSIGNED MEMBERS
══════════════════════════════ */
function AssignedMembersTab() {
  const active = ASSIGNED_MEMBERS.filter(m => m.status === "Active").length;
  const inactive = ASSIGNED_MEMBERS.filter(m => m.status === "Inactive").length;
  const avgProgress = Math.round(
    ASSIGNED_MEMBERS.reduce((sum, m) => sum + m.progress, 0) / ASSIGNED_MEMBERS.length
  );

  const summaryCards = [
    { label: "Total Assigned", value: ASSIGNED_MEMBERS.length, accent: "blue", icon: "bi-people-fill" },
    { label: "Active Members", value: active, accent: "green", icon: "bi-person-check-fill" },
    { label: "Inactive Members", value: inactive, accent: "red", icon: "bi-person-x-fill" },
    { label: "Avg. Progress", value: `${avgProgress}%`, accent: "orange", icon: "bi-graph-up-arrow" },
  ];

  return (
    <div className="manage-Staff__attendance">

      {/* Summary Row */}
      <div className="manage-Staff__attendance-summary">
        {summaryCards.map(c => (
          <div className={`manage-Staff__att-card manage-Staff__att-card--${c.accent}`} key={c.label}>
            <div className="manage-Staff__att-card-icon">
              <i className={`bi ${c.icon}`}></i>
            </div>
            <div className="manage-Staff__att-card-body">
              <span className="manage-Staff__att-card-value">{c.value}</span>
              <span className="manage-Staff__att-card-label">{c.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Assigned Members Table */}
      <div className="manage-Staff__panel">
        <SectionHeader icon="bi-people-fill" title="Assigned Member List" accent="blue"
          action={
            <button className="manage-Staff__upload-btn">
              <i className="bi bi-person-plus-fill"></i> Assign Member
            </button>
          }
        />
        <div className="manage-Staff__table-wrap">
          <table className="manage-Staff__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Member</th>
                <th>Member ID</th>
                <th>Plan</th>
                <th>Fitness Goal</th>
                <th>Sessions Done</th>
                <th>Progress</th>
                <th>Assigned Since</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {ASSIGNED_MEMBERS.map((m, i) => (
                <tr key={m.id}>
                  <td><span className="manage-Staff__row-num">{i + 1}</span></td>
                  <td>
                    <div className="manage-Staff__member-cell">
                      <img src={m.photo} alt={m.name} className="manage-Staff__member-thumb" />
                      <span className="manage-Staff__member-cell-name">{m.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="manage-Staff__payment-id">
                      <i className="bi bi-hash"></i>{m.id.replace("MEM-", "")}
                    </span>
                  </td>
                  <td>
                    <span className="manage-Staff__plan-chip">
                      <i className="bi bi-journal-bookmark-fill"></i> {m.plan}
                    </span>
                  </td>
                  <td>
                    <span className="manage-Staff__goal-chip">
                      <i className="bi bi-bullseye"></i> {m.goal}
                    </span>
                  </td>
                  <td>
                    <strong className="manage-Staff__sessions-val">{m.sessions}</strong>
                  </td>
                  <td>
                    <div className="manage-Staff__progress-cell">
                      <div className="manage-Staff__mini-track">
                        <div
                          className={`manage-Staff__mini-fill ${m.progress >= 70 ? "manage-Staff__mini-fill--high" : m.progress >= 40 ? "manage-Staff__mini-fill--mid" : "manage-Staff__mini-fill--low"}`}
                          style={{ width: `${m.progress}%` }}
                        ></div>
                      </div>
                      <span className="manage-Staff__mini-pct">{m.progress}%</span>
                    </div>
                  </td>
                  <td><span className="manage-Staff__date-pill">{m.since}</span></td>
                  <td>
                    <span className={`manage-Staff__badge manage-Staff__badge--${m.status === "Active" ? "active" : "inactive"}`}>
                      <span className="manage-Staff__badge-dot"></span>
                      {m.status}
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
   MAIN COMPONENT
══════════════════════════════ */
function StaffProfile() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 767);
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
    { key: "overview", label: "Overview", icon: "bi-person-circle" },
    { key: "attendance", label: "Attendance", icon: "bi-calendar2-check" },
    { key: "salary", label: "Salary History", icon: "bi-cash-coin" },
    { key: "assignedMembers", label: "Assigned Members", icon: "bi-people-fill" },
  ];

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content" className="manage-Staff">

          {/* Breadcrumb */}
          <div className="pgh">
            <div className="pgw">
              <h4>Staff Profile </h4>
              <p>View, edit, and manage all registered gym staff.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Staff Profile
                </p>
              </div>
            </div>
          </div>

          {/* Staff Hero Header */}
          <div className="manage-Staff__hero">
            <div className="manage-Staff__hero-bg"></div>
            <div className="manage-Staff__hero-content">
              <div className="manage-Staff__hero-left">
                <div className="manage-Staff__hero-avatar-wrap">
                  <img src={Staff.photo} alt={Staff.name} className="manage-Staff__hero-avatar" />
                  <span className="manage-Staff__hero-status-dot"></span>
                </div>
                <div className="manage-Staff__hero-info">
                  <div className="manage-Staff__hero-name-row">
                    <h3 className="manage-Staff__hero-name">{Staff.name}</h3>
                    <span className="manage-Staff__badge manage-Staff__badge--active">
                      <span className="manage-Staff__badge-dot"></span>
                      {Staff.status}
                    </span>
                  </div>
                  <div className="manage-Staff__hero-meta">
                    <span><i className="bi bi-hash"></i>{Staff.id}</span>
                    <span className="manage-Staff__hero-sep">·</span>
                    <span><i className="bi bi-briefcase-fill"></i>{Staff.role}</span>
                    <span className="manage-Staff__hero-sep">·</span>
                    <span><i className="bi bi-building-fill"></i>{Staff.department}</span>
                  </div>
                </div>
              </div>
              <div className="manage-Staff__hero-right">
                <NavLink to="/ManageStaff" className="manage-Staff__btn manage-Staff__btn--ghost">
                  <i className="bi bi-arrow-left"></i> Back to Staff
                </NavLink>
                <NavLink to="/Add-Staff" className="manage-profile__btn manage-profile__btn--ghost">
                  <i className="bi bi-plus-circle-fill"></i> Edit Staff
                </NavLink>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="manage-Staff__tabs">
              {TABS.map(t => (
                <button
                  key={t.key}
                  className={`manage-Staff__tab ${activeTab === t.key ? "manage-Staff__tab--active" : ""}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  <i className={`bi ${t.icon}`}></i>
                  <span>{t.label}</span>
                  {activeTab === t.key && <span className="manage-Staff__tab-indicator"></span>}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="manage-Staff__content">
            {activeTab === "overview" && <OverviewTab p={Staff} />}
            {activeTab === "attendance" && <AttendanceTab />}
            {activeTab === "salary" && <SalaryTab />}
            {activeTab === "assignedMembers" && <AssignedMembersTab />}
          </div>

        </main>
        <Footer />
      </div>
    </>
  );
}

export default StaffProfile;