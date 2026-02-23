import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

function Navbar({ onToggleSidebar }) {
  const [dark, setDark] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const navigate = useNavigate();

  // Dark Mode Toggle
  const handleDarkMode = () => {
    const newMode = !dark;
    setDark(newMode);
    document.body.classList.toggle("dark-mode", newMode);
  };

  // Fullscreen Toggle
  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    } 
  };

  const handleChange = () => {
  navigate("/Settings");
};
{/* <button onClick={handleChange}>Go to Settings</button> */}

  // Handle logout
  const handleLogout = () => {
    navigate('/');
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header id="tb" className="navbar-header">
        {/* Hamburger */}
        <button
          id="hbg"
          onClick={onToggleSidebar}
          title="Toggle sidebar"
          className="btn btn-link icon-btn"
        >
          <i className="bi bi-list"></i>
        </button>

        {/* Search */}
        <div className="srch input-group">
          <span className="input-group-text bg-transparent border-0">
            <i className="bi bi-search si"></i>
          </span>
          <input
            type="text"
            className="form-control border-0"
            placeholder="Search for anything..."
          />
        </div>

        {/* Right cluster */}
        <div className="tbr d-flex align-items-center gap-1">

          {/* Language Selector */}
          {/* <button className="btn btn-link icon-btn lang-btn" title="Language">
            🇬🇧 <span className="lang-label">EN</span>
          </button> */}

          {/* Dark Mode */}
          {/* <button className="btn btn-link icon-btn" title="Dark mode" onClick={handleDarkMode}>
            <i className={`bi ${dark ? "bi-sun" : "bi-moon-stars"}`}></i>
          </button> */}

          <div className="divider-v"></div>

          {/* Messages */}
          {/* <button className="btn btn-link icon-btn position-relative" title="Messages">
            <i className="bi bi-envelope"></i>
            <span className="badge-dot badge-danger">3</span>
          </button> */}

          {/* Notifications with Dropdown */}
          <div className="position-relative" ref={notificationRef}>
            <button
              className="btn btn-link icon-btn position-relative"
              title="Notifications"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              <i className="bi bi-bell"></i>
              <span className="badge-pulse"></span>
            </button>

            {/* Notification Dropdown */}
            {notificationsOpen && (
              <div className="dropdown-panel notif-panel">
                <div className="panel-header">
                  <div>
                    <h6 className="panel-title">Notifications</h6>
                    <p className="panel-subtitle">You have 3 unread alerts</p>
                  </div>
                  <span className="count-badge count-success">3 New</span>
                </div>

                <div className="notif-list">
                  {/* Memberships Expiring */}
                  <div className="notif-item">
                    <div className="notif-icon icon-warning">
                      <i className="bi bi-clock-history"></i>
                    </div>
                    <div className="notif-body">
                      <div className="notif-top">
                        <span className="notif-title">Memberships Expiring</span>
                        <span className="count-badge count-warning">5</span>
                      </div>
                      <p className="notif-desc">5 memberships expiring in 3 days</p>
                      <span className="notif-time"><i className="bi bi-clock me-1"></i>2 hours ago</span>
                    </div>
                  </div>

                  {/* Equipment Maintenance */}
                  <div className="notif-item">
                    <div className="notif-icon icon-primary">
                      <i className="bi bi-tools"></i>
                    </div>
                    <div className="notif-body">
                      <div className="notif-top">
                        <span className="notif-title">Equipment Maintenance</span>
                        <span className="count-badge count-primary">3</span>
                      </div>
                      <p className="notif-desc">3 equipments need maintenance today</p>
                      <span className="notif-time"><i className="bi bi-clock me-1"></i>5 hours ago</span>
                    </div>
                  </div>

                  {/* Pending Payments */}
                  <div className="notif-item">
                    <div className="notif-icon icon-danger">
                      <i className="bi bi-credit-card"></i>
                    </div>
                    <div className="notif-body">
                      <div className="notif-top">
                        <span className="notif-title">Pending Payments</span>
                        <span className="count-badge count-danger">12</span>
                      </div>
                      <p className="notif-desc">12 pending payments to collect</p>
                      <span className="notif-time"><i className="bi bi-clock me-1"></i>1 day ago</span>
                    </div>
                  </div>
                </div>

                <div className="panel-footer">
                  <button className="view-all-btn">
                    View All Notifications <i className="bi bi-arrow-right ms-1"></i>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Fullscreen */}
          <button className="btn btn-link icon-btn" title="Fullscreen" onClick={handleFullscreen}>
            <i className="bi bi-fullscreen"></i>
          </button>

          {/* More Options */}
          {/* <button className="btn btn-link icon-btn" title="More options">
            <i className="bi bi-three-dots-vertical"></i>
          </button> */}

          {/* Settings */}
          <button className="btn btn-link icon-btn" title="Settings"  onClick={handleChange}>
            <i className="bi bi-gear"></i>
          </button>

          <div className="divider-v"></div>

          {/* Profile Dropdown */}
          <div className="position-relative" ref={profileRef}>
            <button
              className="profile-btn"
              onClick={() => setProfileOpen(!profileOpen)}
              title="Account"
            >
              <div className="avatar-circle">JD</div>
              <div className="profile-info">
                <span className="profile-name">Jane Doe</span>
                <span className="profile-role">Administrator</span>
              </div>
              <i className={`bi bi-chevron-${profileOpen ? "up" : "down"} chevron-icon`}></i>
            </button>

            {profileOpen && (
              <div className="dropdown-panel profile-panel">
                <div className="panel-header profile-header">
                  <div className="avatar-circle avatar-lg">JD</div>
                  <div>
                    <div className="fw-bold fs-6">Jane Doe</div>
                    <div className="small text-secondary">Administrator</div>
                    <div className="online-badge"><span className="dot-green"></span> Online</div>
                  </div>
                </div>

                <div className="profile-menu">
                  <button className="menu-item">
                    <span className="menu-icon"><i className="bi bi-person"></i></span>
                    My Profile
                    <i className="bi bi-chevron-right ms-auto text-secondary" style={{ fontSize: "11px" }}></i>
                  </button>
                  <button className="menu-item">
                    <span className="menu-icon"><i className="bi bi-wallet2"></i></span>
                    My Wallet
                    <i className="bi bi-chevron-right ms-auto text-secondary" style={{ fontSize: "11px" }}></i>
                  </button>
                  <button className="menu-item">
                    <span className="menu-icon"><i className="bi bi-gear"></i></span>
                    Settings
                    <i className="bi bi-chevron-right ms-auto text-secondary" style={{ fontSize: "11px" }}></i>
                  </button>
                  <button className="menu-item">
                    <span className="menu-icon"><i className="bi bi-question-circle"></i></span>
                    Help & Support
                    <i className="bi bi-chevron-right ms-auto text-secondary" style={{ fontSize: "11px" }}></i>
                  </button>
                </div>

                <div className="panel-footer">
                  <button className="logout-btn" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;