import { useEffect, useRef, useState, useCallback } from "react";
import { NavLink } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/StaffAttendance.css";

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

/* ── Staff Seed Data ── */
const ALL_STAFF = [
  { id: "STF-001", name: "Rahul Verma",    role: "Personal Trainer",   department: "Fitness",      phone: "9823456701", photo: "https://i.pravatar.cc/150?img=33", shift: "Morning" },
  { id: "STF-002", name: "Sneha Kapoor",   role: "Personal Trainer",   department: "Fitness",      phone: "9812345670", photo: "https://i.pravatar.cc/150?img=5",  shift: "Evening" },
  { id: "STF-003", name: "Amit Tiwari",    role: "Personal Trainer",   department: "Fitness",      phone: "9834567012", photo: "https://i.pravatar.cc/150?img=12", shift: "Morning" },
  { id: "STF-004", name: "Pooja Sharma",   role: "Receptionist",       department: "Admin",        phone: "9845678901", photo: "https://i.pravatar.cc/150?img=9",  shift: "Morning" },
  { id: "STF-005", name: "Kiran Mehta",    role: "Yoga Instructor",    department: "Wellness",     phone: "9856789012", photo: "https://i.pravatar.cc/150?img=6",  shift: "Morning" },
  { id: "STF-006", name: "Arjun Nair",     role: "Gym Supervisor",     department: "Operations",   phone: "9867890123", photo: "https://i.pravatar.cc/150?img=14", shift: "Full Day" },
  { id: "STF-007", name: "Divya Reddy",    role: "Nutritionist",       department: "Wellness",     phone: "9878901234", photo: "https://i.pravatar.cc/150?img=7",  shift: "Evening" },
  { id: "STF-008", name: "Rohit Joshi",    role: "Cardio Trainer",     department: "Fitness",      phone: "9889012345", photo: "https://i.pravatar.cc/150?img=15", shift: "Morning" },
  { id: "STF-009", name: "Meena Pillai",   role: "Zumba Instructor",   department: "Wellness",     phone: "9890123456", photo: "https://i.pravatar.cc/150?img=8",  shift: "Evening" },
  { id: "STF-010", name: "Vikas Yadav",    role: "Maintenance Staff",  department: "Operations",   phone: "9801234567", photo: "https://i.pravatar.cc/150?img=13", shift: "Full Day" },
];

/* ── Helpers ── */
const todayISO = () => new Date().toISOString().split("T")[0];
const isoToDisplay = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
};
const nowTime = () =>
  new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

const DEPT_COLORS = {
  Fitness:    "dept--fitness",
  Admin:      "dept--admin",
  Wellness:   "dept--wellness",
  Operations: "dept--operations",
};

const SHIFT_COLORS = {
  Morning:  "shift--morning",
  Evening:  "shift--evening",
  "Full Day": "shift--fullday",
};

/* ══════════════════════════════
   MAIN COMPONENT
══════════════════════════════ */
function StaffAttendance() {
  const [collapsed,    setCollapsed]    = useState(false);
  const [isMobile,     setIsMobile]     = useState(window.innerWidth <= 767);
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [attendance,   setAttendance]   = useState(() =>
    Object.fromEntries(ALL_STAFF.map(s => [s.id, "Present"]))
  );
  const [notes,        setNotes]        = useState(() =>
    Object.fromEntries(ALL_STAFF.map(s => [s.id, ""]))
  );
  const [saved,        setSaved]        = useState(false);
  const [filterDept,   setFilterDept]   = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQ,      setSearchQ]      = useState("");

  /* ── Resize ── */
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

  /* ── Toggle attendance status ── */
  const cycleStatus = (id) => {
    setSaved(false);
    setAttendance(prev => {
      const cur = prev[id];
      const next = cur === "Present" ? "Absent" : cur === "Absent" ? "On Leave" : "Present";
      return { ...prev, [id]: next };
    });
  };

  /* ── Mark All ── */
  const markAll = (status) => {
    setSaved(false);
    setAttendance(Object.fromEntries(ALL_STAFF.map(s => [s.id, status])));
  };

  /* ── Save ── */
  const handleSave = () => {
    const presentCount = Object.values(attendance).filter(v => v === "Present").length;
    const absentCount  = Object.values(attendance).filter(v => v === "Absent").length;
    const leaveCount   = Object.values(attendance).filter(v => v === "On Leave").length;
    setSaved(true);
    toast.success(
      `Attendance saved for <strong>${isoToDisplay(selectedDate)}</strong>.<br/>
       ✅ Present: ${presentCount} &nbsp; ❌ Absent: ${absentCount} &nbsp; 🌙 On Leave: ${leaveCount}`,
      "Saved Successfully"
    );
  };

  /* ── Filtered staff ── */
  const filteredStaff = ALL_STAFF.filter(s => {
    const matchDept   = filterDept   === "All" || s.department === filterDept;
    const matchStatus = filterStatus === "All" || attendance[s.id] === filterStatus;
    const matchSearch = !searchQ.trim() ||
      s.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQ.toLowerCase()) ||
      s.role.toLowerCase().includes(searchQ.toLowerCase());
    return matchDept && matchStatus && matchSearch;
  });

  /* ── Stats ── */
  const presentCount = Object.values(attendance).filter(v => v === "Present").length;
  const absentCount   = Object.values(attendance).filter(v => v === "Absent").length;
  const leaveCount    = Object.values(attendance).filter(v => v === "On Leave").length;
  const attendanceRate= Math.round((presentCount / ALL_STAFF.length) * 100);

  const departments = ["All", ...new Set(ALL_STAFF.map(s => s.department))];

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content" className="satt-page">

          {/* Breadcrumb */}
          <div className="pgh">
            <div className="pgw">
              <h4>Staff Attendance</h4>
              <p>Mark and manage daily staff attendance records.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Staff Attendance
                </p>
              </div>
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div className="satt-stats-row">
            <div className="satt-stat-card satt-stat-card--blue">
              <div className="satt-stat-icon"><i className="bi bi-people-fill"></i></div>
              <div className="satt-stat-body">
                <span className="satt-stat-val">{ALL_STAFF.length}</span>
                <span className="satt-stat-label">Total Staff</span>
                <span className="satt-stat-sub">All departments</span>
              </div>
            </div>
            <div className="satt-stat-card satt-stat-card--green">
              <div className="satt-stat-icon"><i className="bi bi-check-circle-fill"></i></div>
              <div className="satt-stat-body">
                <span className="satt-stat-val">{presentCount}</span>
                <span className="satt-stat-label">Present</span>
                <span className="satt-stat-sub">{isoToDisplay(selectedDate)}</span>
              </div>
            </div>
            <div className="satt-stat-card satt-stat-card--red">
              <div className="satt-stat-icon"><i className="bi bi-x-circle-fill"></i></div>
              <div className="satt-stat-body">
                <span className="satt-stat-val">{absentCount}</span>
                <span className="satt-stat-label">Absent</span>
                <span className="satt-stat-sub">{leaveCount} on leave</span>
              </div>
            </div>
            <div className="satt-stat-card satt-stat-card--orange">
              <div className="satt-stat-icon"><i className="bi bi-bar-chart-fill"></i></div>
              <div className="satt-stat-body">
                <span className="satt-stat-val">{attendanceRate}%</span>
                <span className="satt-stat-label">Attendance Rate</span>
                <div className="satt-mini-bar-wrap">
                  <div className="satt-mini-bar-track">
                    <div className="satt-mini-bar-fill" style={{ width: `${attendanceRate}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Main Card ── */}
          <div className="satt-card">

            {/* Card Header */}
            <div className="satt-card-header">
              <div className="satt-card-header-left">
                <div className="satt-card-title">
                  <i className="bi bi-clipboard2-check-fill"></i>
                  Staff Attendance Sheet
                </div>
                <span className="satt-record-count">{filteredStaff.length} of {ALL_STAFF.length} staff</span>
              </div>

              {/* Date Picker */}
              <div className="satt-date-group">
                <label className="satt-label"><i className="bi bi-calendar3"></i> Select Date</label>
                <div className="satt-date-box">
                  <i className="bi bi-calendar-event satt-date-icon"></i>
                  <input
                    type="date"
                    className="satt-date-input"
                    value={selectedDate}
                    max={todayISO()}
                    onChange={e => { setSelectedDate(e.target.value); setSaved(false); }}
                  />
                </div>
              </div>
            </div>

            {/* ── Toolbar ── */}
            <div className="satt-toolbar">

              {/* Search */}
              <div className="satt-search-box">
                <i className="bi bi-search satt-search-icon"></i>
                <input
                  type="text"
                  className="satt-search-input"
                  placeholder="Search staff by name, ID or role…"
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                />
                {searchQ && (
                  <button className="satt-search-clear" onClick={() => setSearchQ("")}>
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>

              {/* Department Filter */}
              <div className="satt-filter-group">
                <label className="satt-label"><i className="bi bi-building"></i> Department</label>
                <select
                  className="satt-select"
                  value={filterDept}
                  onChange={e => setFilterDept(e.target.value)}
                >
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="satt-filter-group">
                <label className="satt-label"><i className="bi bi-funnel"></i> Status</label>
                <select
                  className="satt-select"
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                >
                  <option value="All">All</option>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

              {/* Quick Mark All */}
              <div className="satt-filter-group">
                <label className="satt-label"><i className="bi bi-lightning-fill"></i> Quick Mark</label>
                <div className="satt-quick-btns">
                  <button className="satt-quick-btn satt-quick-btn--present" onClick={() => markAll("Present")}>
                    <i className="bi bi-check-all"></i> All Present
                  </button>
                  <button className="satt-quick-btn satt-quick-btn--absent" onClick={() => markAll("Absent")}>
                    <i className="bi bi-x-lg"></i> All Absent
                  </button>
                </div>
              </div>

            </div>

            {/* ── Staff List ── */}
            <div className="satt-list">
              {filteredStaff.length === 0 && (
                <div className="satt-empty">
                  <i className="bi bi-person-x"></i>
                  <span>No staff match your filters.</span>
                </div>
              )}

              {filteredStaff.map((s, idx) => {
                const status = attendance[s.id];
                return (
                  <div
                    className={`satt-row satt-row--${
                      status === "Present" ? "present" :
                      status === "Absent"  ? "absent"  : "leave"
                    }`}
                    key={s.id}
                  >
                    {/* Serial */}
                    <span className="satt-sno">{idx + 1}</span>

                    {/* Avatar + Info */}
                    <div className="satt-member">
                      <div className="satt-avatar-wrap">
                        <img src={s.photo} alt={s.name} className="satt-avatar" />
                        <span className={`satt-avatar-status satt-avatar-status--${
                          status === "Present" ? "green" :
                          status === "Absent"  ? "red"   : "yellow"
                        }`}></span>
                      </div>
                      <div className="satt-member-info">
                        <span className="satt-member-name">{s.name}</span>
                        <span className="satt-member-role">{s.role}</span>
                        <span className="satt-member-id"><i className="bi bi-hash"></i>{s.id.replace("STF-", "")}</span>
                      </div>
                    </div>

                    {/* Department */}
                    <span className={`satt-dept-chip ${DEPT_COLORS[s.department]}`}>
                      <i className="bi bi-building"></i> {s.department}
                    </span>

                    {/* Shift */}
                    <span className={`satt-shift-chip ${SHIFT_COLORS[s.shift]}`}>
                      <i className="bi bi-clock"></i> {s.shift}
                    </span>

                    {/* Phone */}
                    <span className="satt-phone">
                      <i className="bi bi-telephone-fill"></i> {s.phone}
                    </span>

                    {/* Note input */}
                    <div className="satt-note-wrap">
                      <input
                        type="text"
                        className="satt-note-input"
                        placeholder="Add note…"
                        value={notes[s.id]}
                        onChange={e => {
                          setSaved(false);
                          setNotes(prev => ({ ...prev, [s.id]: e.target.value }));
                        }}
                        maxLength={60}
                      />
                    </div>

                    {/* Toggle Button */}
                    <div className="satt-toggle-group">
                      <button
                        className={`satt-toggle-btn ${
                          status === "Present" ? "satt-toggle-btn--present" :
                          status === "Absent"  ? "satt-toggle-btn--absent"  : "satt-toggle-btn--leave"
                        }`}
                        onClick={() => cycleStatus(s.id)}
                        title="Click to cycle: Present → Absent → On Leave"
                      >
                        <i className={`bi ${
                          status === "Present" ? "bi-check-circle-fill" :
                          status === "Absent"  ? "bi-x-circle-fill"     : "bi-moon-fill"
                        }`}></i>
                        <span>{status}</span>
                        <i className="bi bi-chevron-right satt-cycle-icon"></i>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* ── Card Footer / Save ── */}
            <div className="satt-card-footer">
              <div className="satt-footer-summary">
                <span className="satt-footer-chip satt-footer-chip--green">
                  <i className="bi bi-check-circle-fill"></i> {presentCount} Present
                </span>
                <span className="satt-footer-chip satt-footer-chip--red">
                  <i className="bi bi-x-circle-fill"></i> {absentCount} Absent
                </span>
                <span className="satt-footer-chip satt-footer-chip--yellow">
                  <i className="bi bi-moon-fill"></i> {leaveCount} On Leave
                </span>
              </div>
              <button
                className={`satt-save-btn ${saved ? "satt-save-btn--saved" : ""}`}
                onClick={handleSave}
              >
                {saved ? (
                  <><i className="bi bi-check-lg"></i> Saved!</>
                ) : (
                  <><i className="bi bi-floppy-fill"></i> Save Attendance</>
                )}
              </button>
            </div>

          </div>

        </main>
        <Footer />
      </div>
    </>
  );
}

export default StaffAttendance;