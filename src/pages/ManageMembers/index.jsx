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
  { id: "MEM-001", name: "Arjun Sharma",    phone: "9876543210", plan: "Monthly",   expiryDate: "15-03-2025", status: "Active",  trainer: "Rahul Verma"   },
  { id: "MEM-002", name: "Priya Mehta",     phone: "9845621370", plan: "Quarterly", expiryDate: "20-04-2025", status: "Active",  trainer: "Sneha Kapoor"  },
  { id: "MEM-003", name: "Rohan Das",       phone: "9712345678", plan: "Yearly",    expiryDate: "10-01-2025", status: "Expired", trainer: "Rahul Verma"   },
  { id: "MEM-004", name: "Anjali Nair",     phone: "9632587410", plan: "Monthly",   expiryDate: "05-03-2025", status: "Active",  trainer: "Amit Tiwari"   },
  { id: "MEM-005", name: "Vikram Singh",    phone: "9521478630", plan: "Quarterly", expiryDate: "18-02-2025", status: "Expired", trainer: "Sneha Kapoor"  },
  { id: "MEM-006", name: "Neha Joshi",      phone: "9874563210", plan: "Yearly",    expiryDate: "22-06-2025", status: "Active",  trainer: "Amit Tiwari"   },
  { id: "MEM-007", name: "Karan Malhotra",  phone: "9765432180", plan: "Monthly",   expiryDate: "30-03-2025", status: "Active",  trainer: "Rahul Verma"   },
  { id: "MEM-008", name: "Simran Kaur",     phone: "9654321870", plan: "Quarterly", expiryDate: "14-01-2025", status: "Expired", trainer: "Sneha Kapoor"  },
  { id: "MEM-009", name: "Deepak Yadav",    phone: "9543218760", plan: "Monthly",   expiryDate: "01-04-2025", status: "Active",  trainer: "Amit Tiwari"   },
  { id: "MEM-010", name: "Meera Pillai",    phone: "9432187650", plan: "Yearly",    expiryDate: "25-07-2025", status: "Active",  trainer: "Rahul Verma"   },
];

/* ── Status badge ── */
const STATUS_CLASS = { Active: "badge bg-success", Expired: "badge bg-danger" };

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

function ManageMembers() {
  const tableRef  = useRef(null);
  const dtRef     = useRef(null);
  const navigate  = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [records,   setRecords]   = useState(SEED);
  const [confirm,   setConfirm]   = useState({ show: false, id: null, name: "" });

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

  /* ── Sync DataTable whenever records change ── */
  useEffect(() => {
    const dt = dtRef.current;
    const $  = window.$;
    if (!dt || !$) return;

    dt.clear();
    records.forEach((r, idx) => {
      const statusBadge =
        r.status === "Active"
          ? `<span class="badge bg-success">${r.status}</span>`
          : `<span class="badge bg-danger">${r.status}</span>`;

      dt.row.add([
        idx + 1,
        `<span class="text-muted" style="font-size:12px">${r.id}</span>`,
        `<strong>${r.name}</strong>`,
        r.phone,
        r.plan,
        r.expiryDate,
        statusBadge,
        r.trainer,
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
        toast.info(`Viewing <strong>${name}</strong> <small>(${id})</small>`, "View Record");
        // navigate(`/View-Members/${id}`);
      } else if (action === "edit") {
        toast.info(`Opening editor for <strong>${name}</strong>`, "Edit Record");
        navigate(`/Edit-Members/${id}`);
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
              <h4>Members Management</h4>
              <p>View, edit, and manage all registered gym Members.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Manage Members
                </p>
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
                        <i className="bi bi-people me-2"></i>
                        Manage Members
                        <span className="badge bg-light text-dark ms-2" style={{ fontSize: 12 }}>
                          {records.length} records
                        </span>
                      </div>
                    </div>
                    <div className="col-md-6 text-md-end mt-2 mt-md-0">
                      <NavLink to="/Add-Members" className="btn btn-golden">
                        <i className="bi bi-plus-circle me-1"></i>Add Members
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
                        <th>Member ID</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Plan</th>
                        <th>Expiry Date</th>
                        <th>Status</th>
                        <th>Trainer</th>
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

export default ManageMembers;