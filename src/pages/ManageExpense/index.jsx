import { useEffect, useRef, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/datatable.css";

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

/* ── Seed data ── */
const SEED = [
  { id: "EXP-001", category: "Equipment",    amount: 15000, date: "05-01-2025", description: "Treadmill maintenance and parts replacement"       },
  { id: "EXP-002", category: "Utilities",    amount: 8200,  date: "10-01-2025", description: "Electricity bill for January"                       },
  { id: "EXP-003", category: "Salaries",     amount: 45000, date: "31-01-2025", description: "Monthly salary payout for all trainers"             },
  { id: "EXP-004", category: "Rent",         amount: 30000, date: "01-02-2025", description: "Monthly gym premises rent"                          },
  { id: "EXP-005", category: "Supplements",  amount: 5500,  date: "08-02-2025", description: "Protein shakes and nutrition stock for café counter" },
  { id: "EXP-006", category: "Marketing",    amount: 3200,  date: "12-02-2025", description: "Social media ads and flyer printing"                },
  { id: "EXP-007", category: "Equipment",    amount: 22000, date: "18-02-2025", description: "New set of dumbbells and weight plates"              },
  { id: "EXP-008", category: "Utilities",    amount: 7800,  date: "10-03-2025", description: "Water and internet bills for March"                  },
  { id: "EXP-009", category: "Cleaning",     amount: 2100,  date: "15-03-2025", description: "Monthly housekeeping and sanitisation supplies"      },
  { id: "EXP-010", category: "Salaries",     amount: 45000, date: "31-03-2025", description: "Monthly salary payout for all trainers"             },
];

/* ── Category badge colours ── */
const CATEGORY_COLORS = {
  Equipment:   "badge bg-primary",
  Utilities:   "badge bg-info text-dark",
  Salaries:    "badge bg-warning text-dark",
  Rent:        "badge bg-secondary",
  Supplements: "badge bg-success",
  Marketing:   "badge bg-danger",
  Cleaning:    "badge bg-dark",
};

/* ── Unique categories for filter ── */
const ALL_CATEGORIES = ["All", ...Array.from(new Set(SEED.map(r => r.category)))];

/* ── Confirm Modal (pure Bootstrap JS-free) ── */
function ConfirmModal({ show, name, onConfirm, onCancel }) {
  if (!show) return null;
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,0,0,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      <div className="card shadow-lg" style={{ width: 420, borderRadius: 12, overflow: "hidden" }}>
        <div className="card-header bg-danger text-white d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill fs-5"></i>
          <span className="fw-bold">Confirm Delete</span>
        </div>
        <div className="card-body py-4 px-4">
          <p className="mb-0" style={{ fontSize: 15 }}>
            Are you sure you want to delete <strong>{name}</strong>?<br />
            <span className="text-muted" style={{ fontSize: 13 }}>This action cannot be undone.</span>
          </p>
        </div>
        <div className="card-footer bg-white border-top-0 d-flex justify-content-end gap-2 pb-3 px-4">
          <button className="btn btn-outline-secondary px-4" onClick={onCancel}>
            <i className="bi bi-x-circle me-1"></i>Cancel
          </button>
          <button className="btn btn-danger px-4" onClick={onConfirm}>
            <i className="bi bi-trash me-1"></i>Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function ManageExpense() {
  const tableRef  = useRef(null);
  const dtRef     = useRef(null);
  const navigate  = useNavigate();

  const [collapsed,       setCollapsed]       = useState(false);
  const [isMobile,        setIsMobile]        = useState(window.innerWidth <= 767);
  const [records,         setRecords]         = useState(SEED);
  const [confirm,         setConfirm]         = useState({ show: false, id: null, name: "" });
  const [categoryFilter,  setCategoryFilter]  = useState("All");
  const [dateFrom,        setDateFrom]        = useState("");
  const [dateTo,          setDateTo]          = useState("");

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

  /* ── Parse "DD-MM-YYYY" → Date ── */
  const parseDate = (str) => {
    const [d, m, y] = str.split("-");
    return new Date(`${y}-${m}-${d}`);
  };

  /* ── Filtered records ── */
  const filteredRecords = records.filter(r => {
    if (categoryFilter !== "All" && r.category !== categoryFilter) return false;
    if (dateFrom) {
      const from = new Date(dateFrom);
      if (parseDate(r.date) < from) return false;
    }
    if (dateTo) {
      const to = new Date(dateTo);
      if (parseDate(r.date) > to) return false;
    }
    return true;
  });

  /* ── Init DataTable once ── */
  useEffect(() => {
    const $ = window.$;
    if (!$ || !$.fn.dataTable) return;

    dtRef.current = $(tableRef.current).DataTable({
      responsive: true,
      pageLength: 10,
      lengthMenu: [5, 10, 25, 50],
      dom: "lfrtip",
      order: [[0, "asc"]],
      language: {
        lengthMenu: "Show _MENU_ entries",
        search: "Search:",
        info: "Showing _START_ to _END_ of _TOTAL_ entries",
        infoEmpty: "No entries to show",
        infoFiltered: "(filtered from _MAX_ total)",
        paginate: { first: "First", last: "Last", next: "Next", previous: "Previous" },
      },
      columnDefs: [{ orderable: false, targets: -1 }],
    });

    return () => {
      if (dtRef.current) { dtRef.current.destroy(); dtRef.current = null; }
    };
  }, []);

  /* ── Sync DataTable whenever filteredRecords change ── */
  useEffect(() => {
    const dt = dtRef.current;
    const $  = window.$;
    if (!dt || !$) return;

    dt.clear();
    filteredRecords.forEach((r, idx) => {
      const badgeClass = CATEGORY_COLORS[r.category] || "badge bg-secondary";
      const categoryBadge = `<span class="${badgeClass}">${r.category}</span>`;
      const amountFormatted = `₹${r.amount.toLocaleString("en-IN")}`;

      dt.row.add([
        idx + 1,
        `<span class="text-muted" style="font-size:12px">${r.id}</span>`,
        categoryBadge,
        `<strong>${amountFormatted}</strong>`,
        r.date,
        `<span title="${r.description}" style="max-width:220px;display:inline-block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.description}</span>`,
        `<div class="action-group" data-id="${r.id}" data-name="${r.id}">
          <button class="action-btn view"   title="View"   data-action="view">
            <i class="bi bi-eye"></i>
          </button>
          <button class="action-btn edit"   title="Edit"   data-action="edit">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="action-btn delete" title="Delete" data-action="delete">
            <i class="bi bi-trash"></i>
          </button>
        </div>`,
      ]);
    });

    dt.draw(false);
  }, [filteredRecords]);

  /* ── Delegated click on DataTable body ── */
  useEffect(() => {
    const $ = window.$;
    if (!$ || !tableRef.current) return;

    const handler = (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;

      const group  = btn.closest("[data-id]");
      const id     = group?.dataset.id;
      const name   = group?.dataset.name;
      const action = btn.dataset.action;

      if (!id) return;

      if (action === "view") {
        toast.info(`Viewing <strong>${name}</strong>`, "View Record");
        // navigate(`/View-Expense/${id}`);
      } else if (action === "edit") {
        toast.info(`Opening editor for <strong>${name}</strong>`, "Edit Record");
        navigate(`/Edit-Expense/${id}`);
      } else if (action === "delete") {
        setConfirm({ show: true, id, name });
      }
    };

    const tbody = tableRef.current.querySelector("tbody");
    tbody.addEventListener("click", handler);
    return () => tbody.removeEventListener("click", handler);
  }, [navigate]);

  /* ── Delete confirmed ── */
  const handleDeleteConfirm = useCallback(() => {
    const { id, name } = confirm;
    setRecords(prev => prev.filter(r => r.id !== id));
    setConfirm({ show: false, id: null, name: "" });
    toast.success(`<strong>${name}</strong> has been deleted.`, "Deleted");
  }, [confirm]);

  const handleDeleteCancel = () => setConfirm({ show: false, id: null, name: "" });

  /* ── Total of filtered ── */
  const totalAmount = filteredRecords.reduce((sum, r) => sum + r.amount, 0);

  return (
    <>
      <ConfirmModal
        show={confirm.show}
        name={confirm.name}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content">

          {/* Breadcrumb */}
          <div className="pgh">
            <div className="pgw">
              <h4>Expense Management</h4>
              <p>View, edit, and manage all gym expenses.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Manage Expense
                </p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="row g-3 mb-3">
            <div className="col-12">
              <div className="card">
                <div className="card-body py-3">
                  <div className="row g-2 align-items-end">
                    {/* Category Filter */}
                    <div className="col-md-3">
                      <label className="form-label mb-1" style={{ fontSize: 13 }}>
                        <i className="bi bi-tag me-1"></i>Category
                      </label>
                      <select
                        className="form-select form-select-sm"
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value)}
                      >
                        {ALL_CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    {/* Date From */}
                    <div className="col-md-3">
                      <label className="form-label mb-1" style={{ fontSize: 13 }}>
                        <i className="bi bi-calendar-event me-1"></i>Date From
                      </label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={dateFrom}
                        onChange={e => setDateFrom(e.target.value)}
                      />
                    </div>

                    {/* Date To */}
                    <div className="col-md-3">
                      <label className="form-label mb-1" style={{ fontSize: 13 }}>
                        <i className="bi bi-calendar-check me-1"></i>Date To
                      </label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={dateTo}
                        onChange={e => setDateTo(e.target.value)}
                      />
                    </div>

                    {/* Reset */}
                    <div className="col-md-3">
                      <button
                        className="btn btn-outline-secondary btn-sm w-100"
                        onClick={() => { setCategoryFilter("All"); setDateFrom(""); setDateTo(""); }}
                      >
                        <i className="bi bi-arrow-counterclockwise me-1"></i>Reset Filters
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DataTable Card */}
          <div className="row g-3 mb-4">
            <div className="col-12">
              <div className="card datatable-card">

                <div className="card-header">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      <div className="card-title">
                        <i className="bi bi-receipt me-2"></i>
                        Manage Expenses
                        <span className="badge bg-light text-dark ms-2" style={{ fontSize: 12 }}>
                          {filteredRecords.length} records
                        </span>
                        <span className="badge bg-warning text-dark ms-2" style={{ fontSize: 12 }}>
                          Total: ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                    <div className="col-md-6 text-md-end mt-2 mt-md-0">
                      <NavLink to="/Add-Expense" className="btn btn-golden">
                        <i className="bi bi-plus-circle me-1"></i>Add Expense
                      </NavLink>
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
                        <th>S.No</th>
                        <th>Expense ID</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Actions</th>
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

export default ManageExpense;