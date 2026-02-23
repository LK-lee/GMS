import { useEffect, useRef, useState, useCallback } from "react";
import { NavLink } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/datatable.css";
import "../../assets/css/MemberAttendance.css";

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

/* ── All Members ── */
const ALL_MEMBERS = [
  { id: "MEM-001", name: "Arjun Sharma",   phone: "9876543210", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=11", trainer: "Rahul Verma"  },
  { id: "MEM-002", name: "Priya Mehta",    phone: "9845621370", plan: "Quarterly", photo: "https://i.pravatar.cc/150?img=5",  trainer: "Sneha Kapoor" },
  { id: "MEM-003", name: "Rohan Das",      phone: "9712345678", plan: "Yearly",    photo: "https://i.pravatar.cc/150?img=12", trainer: "Rahul Verma"  },
  { id: "MEM-004", name: "Anjali Nair",    phone: "9632587410", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=9",  trainer: "Amit Tiwari"  },
  { id: "MEM-005", name: "Vikram Singh",   phone: "9521478630", plan: "Quarterly", photo: "https://i.pravatar.cc/150?img=14", trainer: "Sneha Kapoor" },
  { id: "MEM-006", name: "Neha Joshi",     phone: "9874563210", plan: "Yearly",    photo: "https://i.pravatar.cc/150?img=6",  trainer: "Amit Tiwari"  },
  { id: "MEM-007", name: "Karan Malhotra", phone: "9765432180", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=15", trainer: "Rahul Verma"  },
  { id: "MEM-008", name: "Simran Kaur",    phone: "9654321870", plan: "Quarterly", photo: "https://i.pravatar.cc/150?img=7",  trainer: "Sneha Kapoor" },
  { id: "MEM-009", name: "Deepak Yadav",   phone: "9543218760", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=13", trainer: "Amit Tiwari"  },
  { id: "MEM-010", name: "Meera Pillai",   phone: "9432187650", plan: "Yearly",    photo: "https://i.pravatar.cc/150?img=8",  trainer: "Rahul Verma"  },
];

/* ── Date helpers ── */
const todayStr = () => {
  const d = new Date();
  return d.toLocaleDateString("en-GB").replace(/\//g, "-");
};

const nowTime = () =>
  new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

/* ── Pre-seeded attendance map: memberId -> checkInTime ── */
const SEED_PRESENT = {
  "MEM-001": "06:30 AM",
  "MEM-004": "07:00 AM",
  "MEM-006": "06:45 AM",
  "MEM-010": "07:15 AM",
};

function MemberAttendance() {
  const tableRef = useRef(null);
  const dtRef    = useRef(null);

  const [collapsed,    setCollapsed]    = useState(false);
  const [isMobile,     setIsMobile]     = useState(window.innerWidth <= 767);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [filterPlan,   setFilterPlan]   = useState("All");
  const [filterTrainer,setFilterTrainer]= useState("All");
  const [searchQuery,  setSearchQuery]  = useState("");

  /* attendanceMap: { memberId: checkInTime | null } */
  const [attendanceMap, setAttendanceMap] = useState(() => {
    const map = {};
    ALL_MEMBERS.forEach(m => {
      map[m.id] = SEED_PRESENT[m.id] || null;
    });
    return map;
  });

  const isToday = selectedDate === todayStr();

  /* ── Save state ── */
  const [isSaving,  setIsSaving]  = useState(false);
  const [savedMap,  setSavedMap]  = useState(null); // snapshot of last saved
  const hasUnsaved = savedMap === null ||
    JSON.stringify(savedMap) !== JSON.stringify(attendanceMap);

  /* ── Save Attendance ── */
  const saveAttendance = useCallback(() => {
    setIsSaving(true);
    // Simulate API call — replace with your real save logic here
    setTimeout(() => {
      setSavedMap({ ...attendanceMap });
      setIsSaving(false);
      const presentCount = Object.values(attendanceMap).filter(Boolean).length;
      toast.success(
        `Attendance saved — <strong>${presentCount} present</strong>, <strong>${ALL_MEMBERS.length - presentCount} absent</strong> for ${selectedDate}.`,
        "Saved Successfully"
      );
    }, 900);
  }, [attendanceMap, selectedDate]);

  /* ── Derived stats ── */
  const totalMembers   = ALL_MEMBERS.length;
  const totalPresent   = Object.values(attendanceMap).filter(Boolean).length;
  const totalAbsent    = totalMembers - totalPresent;
  const attendanceRate = Math.round((totalPresent / totalMembers) * 100);

  /* ── Filtered members for sheet ── */
  const trainers = [...new Set(ALL_MEMBERS.map(m => m.trainer))];
  const filteredMembers = ALL_MEMBERS.filter(m => {
    const matchPlan    = filterPlan    === "All" || m.plan    === filterPlan;
    const matchTrainer = filterTrainer === "All" || m.trainer === filterTrainer;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch  = !q || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) || m.phone.includes(q);
    return matchPlan && matchTrainer && matchSearch;
  });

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

  /* ── Toggle single member attendance ── */
  const toggleAttendance = useCallback((memberId, memberName) => {
    setAttendanceMap(prev => {
      const wasPresent = !!prev[memberId];
      const updated = { ...prev, [memberId]: wasPresent ? null : nowTime() };
      if (wasPresent) {
        toast.info(`<strong>${memberName}</strong> marked absent.`, "Attendance Updated");
      } else {
        toast.success(`<strong>${memberName}</strong> marked present at ${updated[memberId]}`, "Marked Present");
      }
      return updated;
    });
  }, []);

  /* ── Mark All Present ── */
  const markAllPresent = useCallback(() => {
    setAttendanceMap(prev => {
      const updated = { ...prev };
      ALL_MEMBERS.forEach(m => {
        if (!updated[m.id]) updated[m.id] = nowTime();
      });
      return updated;
    });
    toast.success("All members marked present!", "Bulk Update");
  }, []);

  /* ── Mark All Absent ── */
  const markAllAbsent = useCallback(() => {
    setAttendanceMap({});
    ALL_MEMBERS.forEach(m => {
      setAttendanceMap(prev => ({ ...prev, [m.id]: null }));
    });
    setAttendanceMap(() => {
      const map = {};
      ALL_MEMBERS.forEach(m => { map[m.id] = null; });
      return map;
    });
    toast.info("All members marked absent.", "Bulk Update");
  }, []);

  /* ── Init DataTable ── */
  useEffect(() => {
    const $ = window.$;
    if (!$ || !$.fn.dataTable) return;
    dtRef.current = $(tableRef.current).DataTable({
      responsive: true,
      pageLength: 10,
      lengthMenu: [5, 10, 25, 50],
      dom: "lfrtip",
      order: [[1, "asc"]],
      language: {
        lengthMenu:   "Show _MENU_ entries",
        search:       "Search:",
        info:         "Showing _START_ to _END_ of _TOTAL_ entries",
        infoEmpty:    "No entries to show",
        infoFiltered: "(filtered from _MAX_ total)",
        paginate: { first: "First", last: "Last", next: "Next", previous: "Previous" },
      },
      columnDefs: [
        { orderable: false, targets: [0, 8] },
      ],
    });
    return () => { if (dtRef.current) { dtRef.current.destroy(); dtRef.current = null; } };
  }, []);

  /* ── Sync DataTable rows ── */
  useEffect(() => {
    const dt = dtRef.current;
    const $  = window.$;
    if (!dt || !$) return;
    dt.clear();
    filteredMembers.forEach((m) => {
      const isPresent = !!attendanceMap[m.id];
      const checkInTime = attendanceMap[m.id] || "—";
      const planColor = {
        Monthly: "att-plan--monthly", Quarterly: "att-plan--quarterly", Yearly: "att-plan--yearly",
      }[m.plan] || "";

      dt.row.add([
        /* 0 — Toggle checkbox */
        `<label class="att-toggle-wrap" title="${isPresent ? 'Mark Absent' : 'Mark Present'}">
          <input type="checkbox" class="att-toggle-cb" data-id="${m.id}" data-name="${m.name}" ${isPresent ? "checked" : ""} />
          <span class="att-toggle-slider"></span>
        </label>`,
        /* 1 — Member ID */
        `<span class="att-member-id"><i class="bi bi-hash"></i>${m.id.replace("MEM-", "")}</span>`,
        /* 2 — Name + Photo */
        `<div class="att-member-cell">
          <img src="${m.photo}" alt="${m.name}" class="att-thumb" />
          <strong>${m.name}</strong>
        </div>`,
        /* 3 — Phone */
        m.phone,
        /* 4 — Plan */
        `<span class="att-plan-chip ${planColor}">${m.plan}</span>`,
        /* 5 — Trainer */
        m.trainer,
        /* 6 — Check-In Time */
        isPresent
          ? `<span class="att-checkin-chip"><i class="bi bi-clock-fill"></i>${checkInTime}</span>`
          : `<span class="att-absent-time">—</span>`,
        /* 7 — Status */
        isPresent
          ? `<span class="badge bg-success att-present-badge"><span class="att-dot"></span>Present</span>`
          : `<span class="badge att-absent-badge"><span class="att-dot-absent"></span>Absent</span>`,
        /* 8 — Actions: individual quick toggle button */
        `<button class="att-quick-btn ${isPresent ? 'att-quick-btn--absent' : 'att-quick-btn--present'}"
           data-id="${m.id}" data-name="${m.name}">
          <i class="bi ${isPresent ? 'bi-x-circle' : 'bi-check-circle'}"></i>
          ${isPresent ? 'Mark Absent' : 'Mark Present'}
        </button>`,
      ]);
    });
    dt.draw(false);
  }, [attendanceMap, filteredMembers]);

  /* ── Delegated click for both checkbox and quick-btn ── */
  useEffect(() => {
    const tbody = tableRef.current?.querySelector("tbody");
    if (!tbody) return;
    const handler = (e) => {
      /* Quick button — handle and stop so the label/checkbox doesn't also fire */
      const btn = e.target.closest(".att-quick-btn");
      if (btn) {
        e.stopPropagation();
        const id   = btn.dataset.id;
        const name = btn.dataset.name;
        if (id) toggleAttendance(id, name);
        return;
      }
      /* Toggle checkbox — only fire when the checkbox itself (or its slider) is clicked,
         not when bubbled up from something else */
      const label = e.target.closest(".att-toggle-wrap");
      if (label) {
        e.stopPropagation();
        const cb = label.querySelector(".att-toggle-cb");
        if (cb) toggleAttendance(cb.dataset.id, cb.dataset.name);
      }
    };
    /* Use capture=false; the checkbox "change" would double-fire with "click",
       so we listen only on "change" for the checkbox and "click" for the button */
    tbody.addEventListener("click", handler);
    return () => tbody.removeEventListener("click", handler);
  }, [toggleAttendance]);

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content" className="att-page">

          {/* Breadcrumb */}
          <div className="pgh">
            <div className="pgw">
              <h4>Member Attendance</h4>
              <p>Mark, track and manage daily gym attendance.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Member Attendance
                </p>
              </div>
            </div>
          </div>

          {/* ── Top Controls Row ── */}
          <div className="att-controls-row">

            {/* Search */}
            <div className="att-search-wrap">
              <label className="att-control-label">
                <i className="bi bi-search"></i> Search Member
              </label>
              <div className="att-search-box">
                <i className="bi bi-person-search att-search-icon"></i>
                <input
                  type="text"
                  className="att-search-input"
                  placeholder="Search by name, ID or phone…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  autoComplete="off"
                />
                {searchQuery && (
                  <button className="att-search-clear" onClick={() => setSearchQuery("")}>
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            </div>

            {/* Plan Filter */}
            <div className="att-filter-wrap">
              <label className="att-control-label">
                <i className="bi bi-funnel"></i> Plan
              </label>
              <select
                className="att-select-input"
                value={filterPlan}
                onChange={e => setFilterPlan(e.target.value)}
              >
                <option value="All">All Plans</option>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>

            {/* Trainer Filter */}
            <div className="att-filter-wrap">
              <label className="att-control-label">
                <i className="bi bi-person-badge"></i> Trainer
              </label>
              <select
                className="att-select-input"
                value={filterTrainer}
                onChange={e => setFilterTrainer(e.target.value)}
              >
                <option value="All">All Trainers</option>
                {trainers.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Date Picker */}
            <div className="att-date-wrap">
              <label className="att-control-label">
                <i className="bi bi-calendar3"></i> Date
              </label>
              <div className="att-date-box">
                <i className="bi bi-calendar-event att-date-icon"></i>
                <input
                  type="date"
                  className="att-date-input"
                  value={selectedDate.split("-").reverse().join("-")}
                  onChange={e => {
                    const [y, mo, d] = e.target.value.split("-");
                    setSelectedDate(`${d}-${mo}-${y}`);
                  }}
                />
              </div>
              {!isToday && (
                <button className="att-today-btn" onClick={() => setSelectedDate(todayStr())}>
                  <i className="bi bi-arrow-counterclockwise"></i> Today
                </button>
              )}
            </div>

          </div>

          {/* ══ STAT CARDS ══ */}
          <div className="att-stats-row">

            <div className="att-stat-card att-stat-card--blue">
              <div className="att-stat-icon-wrap att-stat-icon-wrap--blue">
                <i className="bi bi-people-fill"></i>
              </div>
              <div className="att-stat-body">
                <span className="att-stat-val">{totalMembers}</span>
                <span className="att-stat-label">Total Members</span>
                <span className="att-stat-sub">All registered</span>
              </div>
              <div className="att-stat-ring att-stat-ring--blue">
                <span>{totalMembers}</span>
              </div>
            </div>

            <div className="att-stat-card att-stat-card--green">
              <div className="att-stat-icon-wrap att-stat-icon-wrap--green">
                <i className="bi bi-check-circle-fill"></i>
              </div>
              <div className="att-stat-body">
                <span className="att-stat-val">{totalPresent}</span>
                <span className="att-stat-label">Total Present</span>
                <span className="att-stat-sub">{selectedDate}</span>
              </div>
              <div className="att-stat-pill att-stat-pill--green">
                <i className="bi bi-arrow-up-short"></i>
                {attendanceRate}%
              </div>
            </div>

            <div className="att-stat-card att-stat-card--red">
              <div className="att-stat-icon-wrap att-stat-icon-wrap--red">
                <i className="bi bi-x-circle-fill"></i>
              </div>
              <div className="att-stat-body">
                <span className="att-stat-val">{totalAbsent}</span>
                <span className="att-stat-label">Total Absent</span>
                <span className="att-stat-sub">{selectedDate}</span>
              </div>
              <div className="att-stat-pill att-stat-pill--red">
                <i className="bi bi-arrow-down-short"></i>
                {100 - attendanceRate}%
              </div>
            </div>

            <div className="att-stat-card att-stat-card--orange">
              <div className="att-stat-icon-wrap att-stat-icon-wrap--orange">
                <i className="bi bi-bar-chart-line-fill"></i>
              </div>
              <div className="att-stat-body">
                <span className="att-stat-val">{attendanceRate}%</span>
                <span className="att-stat-label">Attendance Rate</span>
                <div className="att-rate-bar-wrap">
                  <div className="att-rate-track">
                    <div className="att-rate-fill" style={{ width: `${attendanceRate}%` }}></div>
                  </div>
                  <span className="att-rate-text">{totalPresent} of {totalMembers}</span>
                </div>
              </div>
            </div>

          </div>

          {/* ── Attendance Sheet Table ── */}
          <div className="row g-3 mb-4">
            <div className="col-12">
              <div className="card datatable-card">

                <div className="card-header">
                  <div className="row align-items-center">
                    <div className="col-md-7">
                      <div className="card-title">
                        <i className="bi bi-clipboard2-check me-2"></i>
                        {isToday ? "Today's" : selectedDate} Attendance Sheet
                        <span className="badge bg-light text-dark ms-2" style={{ fontSize: 12 }}>
                          {totalPresent} present
                        </span>
                      </div>
                    </div>
                    <div className="col-md-5 text-md-end mt-2 mt-md-0 d-flex align-items-center justify-content-md-end gap-2 flex-wrap">
                      {isToday && (
                        <span className="att-live-badge">
                          <span className="att-live-dot"></span> Live
                        </span>
                      )}
                      {hasUnsaved && !isSaving && (
                        <span className="att-unsaved-badge">
                          <i className="bi bi-circle-fill"></i> Unsaved
                        </span>
                      )}
                      <button className="btn att-bulk-btn att-bulk-btn--present" onClick={markAllPresent}>
                        <i className="bi bi-check-all me-1"></i> All Present
                      </button>
                      <button className="btn att-bulk-btn att-bulk-btn--absent" onClick={markAllAbsent}>
                        <i className="bi bi-x-square me-1"></i> All Absent
                      </button>
                      <button
                        className={`btn att-save-btn${isSaving ? " att-save-btn--saving" : ""}${!hasUnsaved && !isSaving ? " att-save-btn--saved" : ""}`}
                        onClick={saveAttendance}
                        disabled={isSaving || !hasUnsaved}
                      >
                        {isSaving ? (
                          <><span className="att-save-spinner"></span> Saving…</>
                        ) : !hasUnsaved ? (
                          <><i className="bi bi-check-lg me-1"></i> Saved</>
                        ) : (
                          <><i className="bi bi-floppy me-1"></i> Save Attendance</>
                        )}
                      </button>
                      <button
                        className="btn btn-golden"
                        onClick={() => toast.info(`Exporting attendance for ${selectedDate}…`, "Export")}
                      >
                        <i className="bi bi-download me-1"></i> Export
                      </button>
                    </div>
                  </div>
                </div>

                <div className="card-body">
                  <table
                    ref={tableRef}
                    className="table table-striped table-hover table-datatable w-100"
                  >
                    <thead>
                      <tr>
                        <th>Mark</th>
                        <th>Member ID</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Plan</th>
                        <th>Trainer</th>
                        <th>Check-In Time</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody />
                  </table>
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

export default MemberAttendance;