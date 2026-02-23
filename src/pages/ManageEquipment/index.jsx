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
  { id: "EQP-101", name: "Treadmill",         category: "Cardio",     brand: "PowerMax",    purchaseDate: "15-01-2024", warrantyExpiry: "15-01-2026", condition: "Good"      },
  { id: "EQP-102", name: "Elliptical Trainer", category: "Cardio",     brand: "Precor",      purchaseDate: "20-03-2023", warrantyExpiry: "20-03-2025", condition: "Excellent" },
  { id: "EQP-103", name: "Bench Press",        category: "Strength",   brand: "Rogue",       purchaseDate: "10-06-2022", warrantyExpiry: "10-06-2024", condition: "Fair"      },
  { id: "EQP-104", name: "Dumbbell Set",       category: "Free Weight", brand: "Bowflex",    purchaseDate: "05-09-2023", warrantyExpiry: "05-09-2025", condition: "Excellent" },
  { id: "EQP-105", name: "Rowing Machine",     category: "Cardio",     brand: "Concept2",    purchaseDate: "18-11-2022", warrantyExpiry: "18-11-2024", condition: "Good"      },
  { id: "EQP-106", name: "Leg Press Machine",  category: "Strength",   brand: "LifeFitness", purchaseDate: "22-02-2024", warrantyExpiry: "22-02-2026", condition: "Excellent" },
  { id: "EQP-107", name: "Cable Crossover",    category: "Strength",   brand: "Technogym",   purchaseDate: "30-07-2023", warrantyExpiry: "30-07-2025", condition: "Good"      },
  { id: "EQP-108", name: "Stationary Bike",    category: "Cardio",     brand: "Schwinn",     purchaseDate: "14-04-2023", warrantyExpiry: "14-04-2025", condition: "Fair"      },
  { id: "EQP-109", name: "Pull-up Station",    category: "Bodyweight",  brand: "Cap Barbell", purchaseDate: "01-01-2023", warrantyExpiry: "01-01-2025", condition: "Good"      },
  { id: "EQP-110", name: "Smith Machine",      category: "Strength",   brand: "Marcy",       purchaseDate: "25-08-2022", warrantyExpiry: "25-08-2024", condition: "Fair"      },
];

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

function ManageEquipment() {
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
      const condBadge =
        r.condition === "Excellent" ? `<span class="badge bg-success">${r.condition}</span>`       :
        r.condition === "Good"      ? `<span class="badge bg-primary">${r.condition}</span>`       :
        r.condition === "Fair"      ? `<span class="badge bg-warning text-dark">${r.condition}</span>` :
                                      `<span class="badge bg-secondary">${r.condition}</span>`;

      dt.row.add([
        idx + 1,
        `<span class="text-muted" style="font-size:12px">${r.id}</span>`,
        `<strong>${r.name}</strong>`,
        r.category,
        r.brand,
        r.purchaseDate,
        r.warrantyExpiry,
        condBadge,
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
        // navigate(`/View-Equipment/${id}`);
      } else if (action === "edit") {
        toast.info(`Opening editor for <strong>${name}</strong>`, "Edit Record");
        navigate(`/Edit-Equipment/${id}`);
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
              <h4>Equipment Management</h4>
              <p>View, edit, and manage all registered gym equipment.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "} Manage Equipment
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
                        <i className="bi bi-tools me-2"></i>
                        Manage Equipment
                        <span className="badge bg-light text-dark ms-2" style={{ fontSize: 12 }}>
                          {records.length} records
                        </span>
                      </div>
                    </div>
                    <div className="col-md-6 text-md-end mt-2 mt-md-0">
                      <NavLink to="/Add-Equipment" className="btn btn-golden">
                        <i className="bi bi-plus-circle me-1"></i>Add Equipment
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
                        <th>Equipment ID</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Brand</th>
                        <th>Purchase Date</th>
                        <th>Warranty Expiry</th>
                        <th>Condition</th>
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

export default ManageEquipment;