import React, { useState, useEffect } from "react";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/Home.css";

function Home() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [animated,  setAnimated]  = useState(false);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 767;
      setIsMobile(mobile);
      if (!mobile) document.body.classList.remove("mob");
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleToggle = () => {
    if (isMobile) document.body.classList.toggle("mob");
    else { setCollapsed(c => !c); document.body.classList.toggle("col"); }
  };
  const closeMobile = () => document.body.classList.remove("mob");

  /* ── Sparkline helper ── */
  function Sparkline({ data, up }) {
    const max = Math.max(...data), min = Math.min(...data);
    const range = max - min || 1;
    const W = 80, H = 32, P = 2;
    const pts = data.map((v, i) => {
      const x = P + (i / (data.length - 1)) * (W - P * 2);
      const y = H - P - ((v - min) / range) * (H - P * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const last = pts[pts.length - 1].split(",");
    const areaD = `M${pts[0]} L${pts.join(" L")} L${last[0]},${H} L${P},${H} Z`;
    const stroke = up ? "#34d399" : "#f87171";
    const fill   = up ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)";
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none">
        <path d={areaD} fill={fill} />
        <polyline points={pts.join(" ")} stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={last[0]} cy={last[1]} r="3" fill={stroke} />
      </svg>
    );
  }

  /* ── Stat Cards Data ── */
  const STAT_CARDS = [
    { label: "Total Members",    value: "1,284",    icon: "bi-people-fill",       accent: "blue",    trend: "+38",    up: true,  note: "vs last month",    spark: [40,55,48,62,70,65,80]  },
    { label: "Active Members",   value: "947",      icon: "bi-person-check-fill", accent: "emerald", trend: "+5.2%",  up: true,  note: "vs last month",    spark: [50,58,55,70,68,75,85]  },
    { label: "Expired Members",  value: "337",      icon: "bi-person-x-fill",     accent: "rose",    trend: "-12",    up: false, note: "vs last month",    spark: [80,70,75,65,60,55,50]  },
    { label: "Total Staff",      value: "24",       icon: "bi-person-badge-fill", accent: "amber",   trend: "+2",     up: true,  note: "new this month",   spark: [20,20,22,22,22,24,24]  },
    { label: "Total Equipment",  value: "86",       icon: "bi-bicycle",           accent: "violet",  trend: "+3",     up: true,  note: "added this month", spark: [60,65,70,72,80,83,86]  },
    { label: "Monthly Income",   value: "₹2,14,500",icon: "bi-wallet2",           accent: "blue",    trend: "+18.4%", up: true,  note: "vs last month",    spark: [100,120,110,140,160,170,200] },
    { label: "Monthly Expense",  value: "₹68,200",  icon: "bi-receipt-cutoff",    accent: "rose",    trend: "+4.1%",  up: false, note: "vs last month",    spark: [50,55,52,60,58,64,68]  },
    { label: "Net Profit",       value: "₹1,46,300",icon: "bi-graph-up-arrow",    accent: "emerald", trend: "+22.7%", up: true,  note: "vs last month",    spark: [60,80,75,100,110,130,146] },
  ];

  /* ── Recent Members ── */
  const RECENT_MEMBERS = [
    { id: "MEM-084", name: "Riya Patel",   plan: "Yearly",       trainer: "Rahul Verma", joined: "10-06-2025", status: "Active",  img: "11" },
    { id: "MEM-083", name: "Karan Mehta",  plan: "Half-Yearly",  trainer: "Sneha Iyer",  joined: "08-06-2025", status: "Active",  img: "12" },
    { id: "MEM-082", name: "Anjali Singh", plan: "Monthly",      trainer: "Amit Sharma", joined: "05-06-2025", status: "Active",  img: "26" },
    { id: "MEM-081", name: "Dev Nair",     plan: "Quarterly",    trainer: "Rahul Verma", joined: "01-06-2025", status: "Expired", img: "13" },
    { id: "MEM-080", name: "Meena Joshi",  plan: "Yearly",       trainer: "Sneha Iyer",  joined: "28-05-2025", status: "Active",  img: "32" },
  ];

  /* ── Recent Payments ── */
  const RECENT_PAYMENTS = [
    { id: "PAY-211", member: "Riya Patel",   amount: "₹12,000", mode: "UPI",  date: "10-06-2025", status: "Paid",    img: "11" },
    { id: "PAY-210", member: "Karan Mehta",  amount: "₹6,500",  mode: "Card", date: "08-06-2025", status: "Paid",    img: "12" },
    { id: "PAY-209", member: "Anjali Singh", amount: "₹1,200",  mode: "Cash", date: "05-06-2025", status: "Paid",    img: "26" },
    { id: "PAY-208", member: "Dev Nair",     amount: "₹3,800",  mode: "UPI",  date: "01-06-2025", status: "Pending", img: "13" },
    { id: "PAY-207", member: "Meena Joshi",  amount: "₹12,000", mode: "Card", date: "28-05-2025", status: "Paid",    img: "32" },
  ];

  /* ── Helpers ── */
  const planStyle = { Yearly: ["#ede9fe","#7c3aed"], "Half-Yearly": ["#fef3c7","#d97706"], Monthly: ["#dbeafe","#1d4ed8"], Quarterly: ["#dcfce7","#15803d"] };
  const modeMap   = { UPI: ["bi-lightning-charge-fill","#eff6ff","#2563eb"], Card: ["bi-credit-card-fill","#f5f3ff","#7c3aed"], Cash: ["bi-cash-coin","#f0fdf4","#16a34a"] };

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content" className="dashboard">

          {/* ── Page Header ── */}
          <div className="pgh">
            <div className="pgw">
              <h4>Hi, welcome back!</h4>
              <p>Gym management overview dashboard.</p>
            </div>
            <div className="pgst">
              <div className="psb">
                <span className="psl">Member Satisfaction</span>
                <div className="stars mt-1">
                  ★★★★<span style={{ opacity: 0.35 }}>★</span>&nbsp;<small>(2,341)</small>
                </div>
              </div>
              <div className="psb">
                <span className="psl">Total Check-ins Today</span>
                <div className="psv">184</div>
              </div>
              <div className="psb hmd">
                <span className="psl">Revenue This Month</span>
                <div className="psv">₹2,14,500</div>
              </div>
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div className="dashboard__grid">
            {STAT_CARDS.map((c, i) => (
              <div
                key={i}
                className={`dashboard__card dashboard__card--${c.accent} ${animated ? "dashboard__card--in" : ""}`}
                style={{ animationDelay: `${i * 55}ms` }}
              >
                <div className="dashboard__card-orb" />

                <div className="dashboard__card-header">
                  <span className="dashboard__card-label">{c.label}</span>
                  <span className="dashboard__card-icon">
                    <i className={`bi ${c.icon}`}></i>
                  </span>
                </div>

                <div className="dashboard__card-value">{c.value}</div>

                <div className="dashboard__card-footer">
                  <Sparkline data={c.spark} up={c.up} />
                  <div className="dashboard__card-stats">
                    <span className={`dashboard__trend dashboard__trend--${c.up ? "up" : "down"}`}>
                      <i className={`bi ${c.up ? "bi-arrow-up-short" : "bi-arrow-down-short"}`}></i>
                      {c.trend}
                    </span>
                    <span className="dashboard__card-note">{c.note}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Bottom Tables ── */}
          <div className="dashboard__bottom">

            {/* Recent Members */}
            <div className="dashboard__panel dashboard__panel--wide">
              <div className="dashboard__panel-head">
                <div className="dashboard__panel-title">
                  <span className="dashboard__panel-icon dashboard__panel-icon--blue">
                    <i className="bi bi-people-fill"></i>
                  </span>
                  Recent Members
                </div>
                <button className="dashboard__view-all">
                  View All <i className="bi bi-chevron-right"></i>
                </button>
              </div>

              <div className="dashboard__table-scroll">
                <table className="dashboard__table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Plan</th>
                      <th>Trainer</th>
                      <th>Joined</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_MEMBERS.map((m, i) => (
                      <tr
                        key={m.id}
                        className={animated ? "dashboard__tr--in" : ""}
                        style={{ animationDelay: `${i * 50 + 200}ms` }}
                      >
                        <td><span className="dashboard__id-chip">{m.id}</span></td>
                        <td>
                          <div className="dashboard__name-cell">
                            <img src={`https://i.pravatar.cc/40?img=${m.img}`} alt={m.name} className="dashboard__avatar" />
                            <span>{m.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="dashboard__plan-chip" style={{ background: (planStyle[m.plan] || ["#f3f4f6","#6b7280"])[0], color: (planStyle[m.plan] || ["#f3f4f6","#6b7280"])[1] }}>
                            {m.plan}
                          </span>
                        </td>
                        <td className="dashboard__muted">{m.trainer}</td>
                        <td className="dashboard__mono">{m.joined}</td>
                        <td>
                          <span className={`dashboard__badge dashboard__badge--${m.status === "Active" ? "active" : "expired"}`}>
                            <span className="dashboard__badge-dot" />
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Payments */}
            <div className="dashboard__panel dashboard__panel--narrow">
              <div className="dashboard__panel-head">
                <div className="dashboard__panel-title">
                  <span className="dashboard__panel-icon dashboard__panel-icon--emerald">
                    <i className="bi bi-receipt"></i>
                  </span>
                  Recent Payments
                </div>
                <button className="dashboard__view-all">
                  View All <i className="bi bi-chevron-right"></i>
                </button>
              </div>

              <div className="dashboard__payments">
                {RECENT_PAYMENTS.map((p, i) => (
                  <div
                    key={p.id}
                    className={`dashboard__payment-item ${animated ? "dashboard__payment-item--in" : ""}`}
                    style={{ animationDelay: `${i * 60 + 200}ms` }}
                  >
                    <div className="dashboard__payment-left">
                      <img src={`https://i.pravatar.cc/40?img=${p.img}`} alt={p.member} className="dashboard__avatar" />
                      <div className="dashboard__payment-info">
                        <span className="dashboard__payment-name">{p.member}</span>
                        <span className="dashboard__payment-date">{p.date}</span>
                      </div>
                    </div>
                    <div className="dashboard__payment-right">
                      <span className="dashboard__payment-amount">{p.amount}</span>
                      <div className="dashboard__payment-tags">
                        <span className="dashboard__mode-chip" style={{ background: modeMap[p.mode][1], color: modeMap[p.mode][2] }}>
                          <i className={`bi ${modeMap[p.mode][0]}`}></i>{p.mode}
                        </span>
                        <span className={`dashboard__badge dashboard__badge--${p.status === "Paid" ? "paid" : "pending"}`}>
                          <span className="dashboard__badge-dot" />{p.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </main>
        <Footer />
      </div>
    </>
  );
}

export default Home;