import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";

function Sidebar({ collapsed, setCollapsed }) {
  const [openMenu, setOpenMenu] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 767);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 767;
      setIsMobile(mobile);
      if (!mobile) document.body.classList.remove("mob");
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleToggle = () => {
    if (isMobile) {
      document.body.classList.toggle("mob");
    } else {
      setCollapsed(!collapsed);
      document.body.classList.toggle("col");
      setOpenMenu(null);
    }
  };

  const closeMobile = () => document.body.classList.remove("mob");

  const toggleSubMenu = (menu) => {
    if (collapsed && !isMobile) return;
    setOpenMenu(openMenu === menu ? null : menu);
  };

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}

      <aside id="sb" className={collapsed ? "collapsed" : ""}>

        {/* ── Logo ── */}
        <div className="s-brand">
          <div className="s-logo">
            <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <rect x="1"  y="11" width="6"  height="18" rx="2"   fill="#3d5af1" />
              <rect x="7"  y="14" width="4"  height="12" rx="1.5" fill="#3d5af1" opacity="0.75" />
              <rect x="11" y="18" width="18" height="4"  rx="2"   fill="#3d5af1" opacity="0.55" />
              <rect x="29" y="14" width="4"  height="12" rx="1.5" fill="#3d5af1" opacity="0.75" />
              <rect x="33" y="11" width="6"  height="18" rx="2"   fill="#3d5af1" />
            </svg>
          </div>
          <span className="s-name">GMS</span>
        </div>

        <div className="s-body">

          {/* ── MAIN ── */}
          <div className="s-sec">Main</div>
          <ul>
            <li>
              <NavLink to="/Home" className="nav-link">
                <i className="bi bi-speedometer2 ni" style={{ color: "#3d5af1" }}></i>
                <span className="nl">Dashboard</span>
              </NavLink>
            </li>
          </ul>

          {/* ── MANAGEMENT ── */}
          <div className="s-sec">Management</div>
          <ul>
            <li>
              <NavLink to="/ManageMembers" className="nav-link">
                <i className="bi bi-people-fill ni" style={{ color: "#6366f1" }}></i>
                <span className="nl">Members</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/ManageProfile" className="nav-link">
                <i className="bi bi-person-vcard-fill ni" style={{ color: "#8b5cf6" }}></i>
                <span className="nl">Member Profile</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/ManageStaff" className="nav-link">
                <i className="bi bi-person-workspace ni" style={{ color: "#0ea5e9" }}></i>
                <span className="nl">Staff</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/StaffProfile" className="nav-link">
                <i className="bi bi-person-badge-fill ni" style={{ color: "#14b8a6" }}></i>
                <span className="nl">Staff Profile</span>
              </NavLink>
            </li>
          </ul>

          {/* ── ATTENDANCE ── */}
          <div className="s-sec">Attendance</div>
          <ul>
            <li>
              <NavLink to="/MemberAttendance" className="nav-link">
                <i className="bi bi-calendar-check-fill ni" style={{ color: "#f43f5e" }}></i>
                <span className="nl">Member Attendance</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/StaffAttendance" className="nav-link">
                <i className="bi bi-calendar2-event-fill ni" style={{ color: "#ef4444" }}></i>
                <span className="nl">Staff Attendance</span>
              </NavLink>
            </li>
          </ul>

          {/* ── FINANCE ── */}
          <div className="s-sec">Finance</div>
          <ul>
            <li>
              <NavLink to="/Manage-Plan" className="nav-link">
                <i className="bi bi-card-list ni" style={{ color: "#10b981" }}></i>
                <span className="nl">Plan</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/PaymentPage" className="nav-link">
                <i className="bi bi-cash-coin ni" style={{ color: "#22c55e" }}></i>
                <span className="nl">Payment</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/ManageExpense" className="nav-link">
                <i className="bi bi-wallet2 ni" style={{ color: "#f97316" }}></i>
                <span className="nl">Expenses</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/ManagePayments" className="nav-link">
                <i className="bi bi-wallet2 ni" style={{ color: "#f97316" }}></i>
                <span className="nl">Manage Payments</span>
              </NavLink>
            </li>
          </ul>

          {/* ── FACILITY ── */}
          <div className="s-sec">Facility</div>
          <ul>
            <li>
              <NavLink to="/Equipment" className="nav-link">
                <i className="bi bi-bicycle ni" style={{ color: "#f59e0b" }}></i>
                <span className="nl">Equipment</span>
              </NavLink>
            </li>
          </ul>

          {/* ── REPORTS ── */}
          <div className="s-sec">Reports</div>
          <ul>
            <li>
              <NavLink to="/Reports" className="nav-link">
                <i className="bi bi-bar-chart-line-fill ni" style={{ color: "#a855f7" }}></i>
                <span className="nl">Reports</span>
              </NavLink>
            </li>
          </ul>

        </div>
      </aside>

      <button style={{ display: "none" }} onClick={handleToggle}>Toggle</button>
    </>
  );
}

export default Sidebar;