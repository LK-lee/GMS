import { useEffect, useRef, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/datatable.css";

/* ── Toastr helper ── */
const toast = {
  _cfg: {
    positionClass: "toast-top-right", timeOut: 3500, extendedTimeOut: 1000,
    closeButton: true, progressBar: true, newestOnTop: true, target: "body",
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

/* ── Dummy Payment Data ── */
const SEED = [
  { id: "PAY-001", name: "Arjun Sharma",   date: "01-Feb-2025", plan: "Monthly",   amount: "₹1,200", mode: "UPI",         status: "Paid"    },
  { id: "PAY-002", name: "Priya Mehta",    date: "03-Feb-2025", plan: "Quarterly", amount: "₹3,200", mode: "Card",        status: "Paid"    },
  { id: "PAY-003", name: "Rohan Das",      date: "05-Feb-2025", plan: "Yearly",    amount: "₹12,000",mode: "Net Banking", status: "Paid"    },
  { id: "PAY-004", name: "Anjali Nair",    date: "07-Feb-2025", plan: "Monthly",   amount: "₹1,200", mode: "Cash",        status: "Pending" },
  { id: "PAY-005", name: "Vikram Singh",   date: "08-Feb-2025", plan: "Quarterly", amount: "₹3,200", mode: "UPI",         status: "Paid"    },
  { id: "PAY-006", name: "Neha Joshi",     date: "10-Feb-2025", plan: "Yearly",    amount: "₹12,000",mode: "Card",        status: "Paid"    },
  { id: "PAY-007", name: "Karan Malhotra", date: "12-Feb-2025", plan: "Monthly",   amount: "₹1,200", mode: "Cash",        status: "Paid"    },
  { id: "PAY-008", name: "Simran Kaur",    date: "14-Feb-2025", plan: "Quarterly", amount: "₹3,200", mode: "UPI",         status: "Pending" },
  { id: "PAY-009", name: "Deepak Yadav",   date: "16-Feb-2025", plan: "Monthly",   amount: "₹1,200", mode: "Net Banking", status: "Paid"    },
  { id: "PAY-010", name: "Meera Pillai",   date: "18-Feb-2025", plan: "Yearly",    amount: "₹12,000",mode: "Card",        status: "Paid"    },
  { id: "PAY-011", name: "Ravi Kumar",     date: "19-Feb-2025", plan: "Monthly",   amount: "₹1,200", mode: "UPI",         status: "Failed"  },
  { id: "PAY-012", name: "Sneha Kapoor",   date: "20-Feb-2025", plan: "Quarterly", amount: "₹3,200", mode: "Cash",        status: "Paid"    },
];

/* ── Payment Mode Icon ── */
const MODE_ICON = {
  Cash:          "bi-cash-coin",
  UPI:           "bi-lightning-charge-fill",
  Card:          "bi-credit-card-fill",
  "Net Banking": "bi-bank",
  Cheque:        "bi-journal-text",
};

/* ── Status Badge HTML ── */
function statusBadgeHtml(status) {
  const map = {
    Paid:    `<span class="badge" style="background:#dcfce7;color:#16a34a;border:1px solid #bbf7d0;font-size:11px;font-weight:700;padding:4px 10px;border-radius:100px;">
                <span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:#16a34a;margin-right:4px;vertical-align:middle;"></span>Paid</span>`,
    Pending: `<span class="badge" style="background:#fffbeb;color:#d97706;border:1px solid #fde68a;font-size:11px;font-weight:700;padding:4px 10px;border-radius:100px;">
                <span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:#d97706;margin-right:4px;vertical-align:middle;"></span>Pending</span>`,
    Failed:  `<span class="badge" style="background:#fef2f2;color:#dc2626;border:1px solid #fecaca;font-size:11px;font-weight:700;padding:4px 10px;border-radius:100px;">
                <span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:#dc2626;margin-right:4px;vertical-align:middle;"></span>Failed</span>`,
  };
  return map[status] || `<span class="badge bg-secondary">${status}</span>`;
}

/* ── Mode Chip HTML ── */
function modeChipHtml(mode) {
  const icon = MODE_ICON[mode] || "bi-cash";
  return `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 10px;background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe;border-radius:5px;font-size:12px;font-weight:600;white-space:nowrap;">
    <i class="bi ${icon}" style="font-size:11px;"></i>${mode}
  </span>`;
}

/* ── Confirm Modal ── */
function ConfirmModal({ show, name, onConfirm, onCancel }) {
  if (!show) return null;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:9999, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div className="card shadow-lg" style={{ width:420, borderRadius:12, overflow:"hidden" }}>
        <div className="card-header bg-danger text-white d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill fs-5"></i>
          <span className="fw-bold">Confirm Delete</span>
        </div>
        <div className="card-body py-4 px-4">
          <p className="mb-0" style={{ fontSize:15 }}>
            Are you sure you want to delete payment by <strong>{name}</strong>?<br />
            <span className="text-muted" style={{ fontSize:13 }}>This action cannot be undone.</span>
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

/* ════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════ */
function ManagePayments() {
  const tableRef = useRef(null);
  const dtRef    = useRef(null);
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [records,   setRecords]   = useState(SEED);
  const [confirm,   setConfirm]   = useState({ show:false, id:null, name:"" });

  /* ── Resize ── */
  useEffect(() => {
    const onResize = () => {
      const mob = window.innerWidth <= 767;
      setIsMobile(mob);
      if (!mob) document.body.classList.remove("mob");
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleToggle = () => {
    if (isMobile) document.body.classList.toggle("mob");
    else { setCollapsed(c => !c); document.body.classList.toggle("col"); }
  };
  const closeMobile = () => document.body.classList.remove("mob");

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
        lengthMenu:   "Show _MENU_ entries",
        search:       "Search:",
        info:         "Showing _START_ to _END_ of _TOTAL_ entries",
        infoEmpty:    "No entries to show",
        infoFiltered: "(filtered from _MAX_ total)",
        paginate:     { first:"First", last:"Last", next:"Next", previous:"Previous" },
      },
      columnDefs: [{ orderable: false, targets: -1 }],
    });
    return () => {
      if (dtRef.current) { dtRef.current.destroy(); dtRef.current = null; }
    };
  }, []);

  /* ── Sync rows whenever records change ── */
  useEffect(() => {
    const dt = dtRef.current;
    if (!dt) return;
    dt.clear();
    records.forEach((r, idx) => {
      dt.row.add([
        idx + 1,
        /* Name */
        `<strong>${r.name}</strong>`,
        /* Payment ID chip */
        `<span style="font-family:monospace;font-size:12px;background:#f3f4f6;color:#6b7280;padding:2px 8px;border-radius:4px;border:1px solid #e5e7eb;">${r.id}</span>`,
        /* Date */
        `<span style="font-family:monospace;font-size:12px;background:#f9fafb;color:#6b7280;padding:2px 8px;border-radius:4px;border:1px solid #e5e7eb;">${r.date}</span>`,
        /* Plan */
        (() => {
          const cls = { Monthly:"background:#eff6ff;color:#2563eb;border-color:#bfdbfe", Quarterly:"background:#fff7ed;color:#ea580c;border-color:#fed7aa", Yearly:"background:#f5f3ff;color:#7c3aed;border-color:#ddd6fe" }[r.plan] || "background:#f3f4f6;color:#374151;border-color:#e5e7eb";
          return `<span style="display:inline-block;padding:2px 10px;border-radius:5px;font-size:12px;font-weight:700;border:1px solid;${cls}">${r.plan}</span>`;
        })(),
        /* Amount */
        `<span style="font-family:monospace;font-size:13px;font-weight:700;color:#16a34a;">${r.amount}</span>`,
        /* Mode */
        modeChipHtml(r.mode),
        /* Status */
        statusBadgeHtml(r.status),
        /* Actions */
        `<div class="action-group" data-id="${r.id}" data-name="${r.name}">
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
  }, [records]);

  /* ── Delegated click handler ── */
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
      if (action === "view")   { toast.info(`Viewing payment by <strong>${name}</strong>`, "View"); navigate(`/AddPayments`); }
      if (action === "edit")   { toast.info(`Editing payment by <strong>${name}</strong>`, "Edit"); navigate(`/AddPayments`); }
      if (action === "delete") { setConfirm({ show:true, id, name }); }
    };
    const tbody = tableRef.current.querySelector("tbody");
    tbody.addEventListener("click", handler);
    return () => tbody.removeEventListener("click", handler);
  }, [navigate]);

  /* ── Delete confirmed ── */
  const handleDeleteConfirm = useCallback(() => {
    const { id, name } = confirm;
    setRecords(prev => prev.filter(r => r.id !== id));
    setConfirm({ show:false, id:null, name:"" });
    toast.success(`Payment by <strong>${name}</strong> has been deleted.`, "Deleted");
  }, [confirm]);

  /* ── Summary counts ── */
  const paid    = records.filter(r => r.status === "Paid").length;
  const pending = records.filter(r => r.status === "Pending").length;
  const failed  = records.filter(r => r.status === "Failed").length;

  return (
    <>
      <ConfirmModal
        show={confirm.show}
        name={confirm.name}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirm({ show:false, id:null, name:"" })}
      />

      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />
        <main id="main-content">

          {/* ── Breadcrumb ── */}
          <div className="pgh">
            <div className="pgw">
              <h4>Payment Management</h4>
              <p>View, edit, and manage all member payment records.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink>{" > "}Manage Payments
                </p>
              </div>
            </div>
          </div>

          {/* ── Summary Cards ── */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="card h-100" style={{ borderLeft:"4px solid #2563eb", borderRadius:10 }}>
                <div className="card-body py-3 px-3">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width:40, height:40, borderRadius:10, background:"#eff6ff", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <i className="bi bi-receipt" style={{ color:"#2563eb", fontSize:18 }}></i>
                    </div>
                    <div>
                      <div style={{ fontSize:22, fontWeight:800, lineHeight:1.1, color:"#111" }}>{records.length}</div>
                      <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", color:"#6b7280", letterSpacing:".04em" }}>Total Payments</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card h-100" style={{ borderLeft:"4px solid #16a34a", borderRadius:10 }}>
                <div className="card-body py-3 px-3">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width:40, height:40, borderRadius:10, background:"#f0fdf4", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <i className="bi bi-check-circle-fill" style={{ color:"#16a34a", fontSize:18 }}></i>
                    </div>
                    <div>
                      <div style={{ fontSize:22, fontWeight:800, lineHeight:1.1, color:"#111" }}>{paid}</div>
                      <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", color:"#6b7280", letterSpacing:".04em" }}>Paid</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card h-100" style={{ borderLeft:"4px solid #d97706", borderRadius:10 }}>
                <div className="card-body py-3 px-3">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width:40, height:40, borderRadius:10, background:"#fffbeb", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <i className="bi bi-clock-fill" style={{ color:"#d97706", fontSize:18 }}></i>
                    </div>
                    <div>
                      <div style={{ fontSize:22, fontWeight:800, lineHeight:1.1, color:"#111" }}>{pending}</div>
                      <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", color:"#6b7280", letterSpacing:".04em" }}>Pending</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card h-100" style={{ borderLeft:"4px solid #dc2626", borderRadius:10 }}>
                <div className="card-body py-3 px-3">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width:40, height:40, borderRadius:10, background:"#fef2f2", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <i className="bi bi-x-circle-fill" style={{ color:"#dc2626", fontSize:18 }}></i>
                    </div>
                    <div>
                      <div style={{ fontSize:22, fontWeight:800, lineHeight:1.1, color:"#111" }}>{failed}</div>
                      <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", color:"#6b7280", letterSpacing:".04em" }}>Failed</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── DataTable Card ── */}
          <div className="row g-3 mb-4">
            <div className="col-12">
              <div className="card datatable-card">
                <div className="card-header">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      <div className="card-title">
                        <i className="bi bi-cash-coin me-2"></i>
                        Payment Records
                        <span className="badge bg-light text-dark ms-2" style={{ fontSize:12 }}>
                          {records.length} records
                        </span>
                      </div>
                    </div>
                    <div className="col-md-6 text-md-end mt-2 mt-md-0 d-none">
                      <NavLink to="/PaymentPage" className="btn btn-golden" >
                        <i className="bi bi-plus-circle me-1"></i>Add Payment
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
                        <th>#</th>
                        <th>Name</th>
                        <th>Payment ID</th>
                        <th>Date</th>
                        <th>Plan</th>
                        <th>Amount</th>
                        <th>Mode</th>
                        <th>Status</th>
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

export default ManagePayments;