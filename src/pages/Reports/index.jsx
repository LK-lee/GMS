import { useEffect, useState, useRef } from "react";
import { NavLink } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/Reports.css";

/* ══════════════════════════════════════════
   TOASTR
══════════════════════════════════════════ */
const toast = {
  _c: { positionClass:"toast-top-right", timeOut:3500, extendedTimeOut:1000, closeButton:true, progressBar:true, newestOnTop:true, target:"body" },
  _f(t,m,ti){ if(!window.toastr)return; window.toastr.options=this._c; window.toastr[t](m,ti); },
  success(m,ti="Success"){ this._f("success",m,ti); },
  info   (m,ti="Info")   { this._f("info",   m,ti); },
  warning(m,ti="Warning"){ this._f("warning",m,ti); },
};

/* ══════════════════════════════════════════
   TAB CONFIG
══════════════════════════════════════════ */
const TABS = [
  { id:"member",     label:"Member Report",         icon:"bi-people-fill",         color:"#2563eb" },
  { id:"attendance", label:"Attendance Report",     icon:"bi-calendar-check-fill", color:"#16a34a" },
  { id:"income",     label:"Income Report",         icon:"bi-graph-up-arrow",      color:"#0891b2" },
  { id:"expense",    label:"Expense Report",        icon:"bi-graph-down-arrow",    color:"#dc2626" },
  { id:"profit",     label:"Profit Report",         icon:"bi-cash-coin",           color:"#d97706" },
  { id:"equipment",  label:"Equipment Maintenance", icon:"bi-tools",               color:"#7c3aed" },
];

/* ══════════════════════════════════════════
   DUMMY DATA
══════════════════════════════════════════ */
const MEMBERS = [
  { id:"MEM-001", name:"Arjun Sharma",   phone:"9876543210", plan:"Monthly",   join:"01-Jan-2024", status:"Active",   fee:1200,  trainer:"Rahul Verma",  photo:"https://i.pravatar.cc/150?img=11" },
  { id:"MEM-002", name:"Priya Mehta",    phone:"9845621370", plan:"Quarterly", join:"05-Feb-2024", status:"Active",   fee:3200,  trainer:"Sneha Kapoor", photo:"https://i.pravatar.cc/150?img=5"  },
  { id:"MEM-003", name:"Rohan Das",      phone:"9712345678", plan:"Yearly",    join:"10-Mar-2024", status:"Active",   fee:12000, trainer:"Rahul Verma",  photo:"https://i.pravatar.cc/150?img=12" },
  { id:"MEM-004", name:"Anjali Nair",    phone:"9632587410", plan:"Monthly",   join:"15-Mar-2024", status:"Inactive", fee:1200,  trainer:"Amit Tiwari",  photo:"https://i.pravatar.cc/150?img=9"  },
  { id:"MEM-005", name:"Vikram Singh",   phone:"9521478630", plan:"Quarterly", join:"20-Apr-2024", status:"Active",   fee:3200,  trainer:"Sneha Kapoor", photo:"https://i.pravatar.cc/150?img=14" },
  { id:"MEM-006", name:"Neha Joshi",     phone:"9874563210", plan:"Yearly",    join:"25-Apr-2024", status:"Active",   fee:12000, trainer:"Amit Tiwari",  photo:"https://i.pravatar.cc/150?img=6"  },
  { id:"MEM-007", name:"Karan Malhotra", phone:"9765432180", plan:"Monthly",   join:"02-May-2024", status:"Active",   fee:1200,  trainer:"Rahul Verma",  photo:"https://i.pravatar.cc/150?img=15" },
  { id:"MEM-008", name:"Simran Kaur",    phone:"9654321870", plan:"Quarterly", join:"10-May-2024", status:"Expired",  fee:3200,  trainer:"Sneha Kapoor", photo:"https://i.pravatar.cc/150?img=7"  },
  { id:"MEM-009", name:"Deepak Yadav",   phone:"9543218760", plan:"Monthly",   join:"18-Jun-2024", status:"Active",   fee:1200,  trainer:"Amit Tiwari",  photo:"https://i.pravatar.cc/150?img=13" },
  { id:"MEM-010", name:"Meera Pillai",   phone:"9432187650", plan:"Yearly",    join:"22-Jun-2024", status:"Active",   fee:12000, trainer:"Rahul Verma",  photo:"https://i.pravatar.cc/150?img=8"  },
];

const ATTENDANCE = [
  { date:"01-Feb-2025", day:"Saturday",  present:8,  absent:2  },
  { date:"02-Feb-2025", day:"Sunday",    present:6,  absent:4  },
  { date:"03-Feb-2025", day:"Monday",    present:9,  absent:1  },
  { date:"04-Feb-2025", day:"Tuesday",   present:10, absent:0  },
  { date:"05-Feb-2025", day:"Wednesday", present:7,  absent:3  },
  { date:"06-Feb-2025", day:"Thursday",  present:8,  absent:2  },
  { date:"07-Feb-2025", day:"Friday",    present:9,  absent:1  },
  { date:"08-Feb-2025", day:"Saturday",  present:5,  absent:5  },
  { date:"09-Feb-2025", day:"Sunday",    present:4,  absent:6  },
  { date:"10-Feb-2025", day:"Monday",    present:9,  absent:1  },
  { date:"11-Feb-2025", day:"Tuesday",   present:10, absent:0  },
  { date:"12-Feb-2025", day:"Wednesday", present:8,  absent:2  },
];

const INCOME = [
  { id:"PAY-001", member:"Arjun Sharma",   date:"03-Feb-2025", plan:"Monthly",   mode:"UPI",         amount:1200  },
  { id:"PAY-002", member:"Priya Mehta",    date:"05-Feb-2025", plan:"Quarterly", mode:"Card",        amount:3200  },
  { id:"PAY-003", member:"Rohan Das",      date:"07-Feb-2025", plan:"Yearly",    mode:"Net Banking", amount:12000 },
  { id:"PAY-004", member:"Vikram Singh",   date:"08-Feb-2025", plan:"Quarterly", mode:"Cash",        amount:3200  },
  { id:"PAY-005", member:"Neha Joshi",     date:"10-Feb-2025", plan:"Yearly",    mode:"UPI",         amount:12000 },
  { id:"PAY-006", member:"Karan Malhotra", date:"12-Feb-2025", plan:"Monthly",   mode:"Cash",        amount:1200  },
  { id:"PAY-007", member:"Deepak Yadav",   date:"14-Feb-2025", plan:"Monthly",   mode:"UPI",         amount:1200  },
  { id:"PAY-008", member:"Meera Pillai",   date:"15-Feb-2025", plan:"Yearly",    mode:"Card",        amount:12000 },
  { id:"PAY-009", member:"Simran Kaur",    date:"18-Feb-2025", plan:"Quarterly", mode:"Cash",        amount:3200  },
  { id:"PAY-010", member:"Anjali Nair",    date:"20-Feb-2025", plan:"Monthly",   mode:"UPI",         amount:1200  },
];

const EXPENSES = [
  { id:"EXP-001", category:"Electricity",    desc:"Monthly electricity bill",       date:"02-Feb-2025", amount:4500,  status:"Paid"    },
  { id:"EXP-002", category:"Rent",           desc:"Gym premises rent",              date:"01-Feb-2025", amount:25000, status:"Paid"    },
  { id:"EXP-003", category:"Trainer Salary", desc:"Rahul Verma — Feb salary",       date:"05-Feb-2025", amount:18000, status:"Paid"    },
  { id:"EXP-004", category:"Trainer Salary", desc:"Sneha Kapoor — Feb salary",      date:"05-Feb-2025", amount:16000, status:"Paid"    },
  { id:"EXP-005", category:"Trainer Salary", desc:"Amit Tiwari — Feb salary",       date:"05-Feb-2025", amount:15000, status:"Paid"    },
  { id:"EXP-006", category:"Equipment",      desc:"Treadmill belt replacement",     date:"08-Feb-2025", amount:3200,  status:"Paid"    },
  { id:"EXP-007", category:"Housekeeping",   desc:"Cleaning & sanitation supplies", date:"10-Feb-2025", amount:1800,  status:"Paid"    },
  { id:"EXP-008", category:"Internet",       desc:"Broadband monthly bill",         date:"12-Feb-2025", amount:999,   status:"Pending" },
  { id:"EXP-009", category:"Marketing",      desc:"Social media ads — Feb",         date:"14-Feb-2025", amount:2500,  status:"Paid"    },
  { id:"EXP-010", category:"Miscellaneous",  desc:"First-aid kit restocking",       date:"16-Feb-2025", amount:800,   status:"Paid"    },
];

const PROFIT_RAW = [
  { month:"Aug 2024", income:42000, expense:68499 },
  { month:"Sep 2024", income:55000, expense:68499 },
  { month:"Oct 2024", income:61200, expense:68499 },
  { month:"Nov 2024", income:68400, expense:68499 },
  { month:"Dec 2024", income:74800, expense:70200 },
  { month:"Jan 2025", income:82000, expense:70200 },
  { month:"Feb 2025", income:50600, expense:87799 },
];
const PROFIT = PROFIT_RAW.map(d => ({ ...d, profit: d.income - d.expense }));

const EQUIPMENT = [
  { id:"EQ-001", name:"Treadmill #1",      cat:"Cardio",       lastSvc:"10-Jan-2025", nextSvc:"10-Apr-2025", status:"Good",     cost:1500 },
  { id:"EQ-002", name:"Treadmill #2",      cat:"Cardio",       lastSvc:"05-Jan-2025", nextSvc:"05-Apr-2025", status:"Good",     cost:1500 },
  { id:"EQ-003", name:"Cross Trainer",     cat:"Cardio",       lastSvc:"15-Dec-2024", nextSvc:"15-Mar-2025", status:"Due Soon", cost:2000 },
  { id:"EQ-004", name:"Leg Press Machine", cat:"Strength",     lastSvc:"20-Nov-2024", nextSvc:"20-Feb-2025", status:"Overdue",  cost:2500 },
  { id:"EQ-005", name:"Chest Press",       cat:"Strength",     lastSvc:"18-Jan-2025", nextSvc:"18-Apr-2025", status:"Good",     cost:800  },
  { id:"EQ-006", name:"Cable Crossover",   cat:"Strength",     lastSvc:"12-Jan-2025", nextSvc:"12-Apr-2025", status:"Good",     cost:1200 },
  { id:"EQ-007", name:"Spin Bike #1",      cat:"Cardio",       lastSvc:"01-Dec-2024", nextSvc:"01-Mar-2025", status:"Overdue",  cost:1800 },
  { id:"EQ-008", name:"Dumbbells Set",     cat:"Free Weights", lastSvc:"10-Feb-2025", nextSvc:"10-May-2025", status:"Good",     cost:500  },
  { id:"EQ-009", name:"Rowing Machine",    cat:"Cardio",       lastSvc:"22-Jan-2025", nextSvc:"22-Apr-2025", status:"Good",     cost:1600 },
  { id:"EQ-010", name:"Pull-up Station",   cat:"Strength",     lastSvc:"08-Feb-2025", nextSvc:"08-May-2025", status:"Good",     cost:400  },
];

/* ══════════════════════════════════════════
   DATATABLES HOOK
   — Pass a unique tableId so multiple tables
     can coexist; destroy on unmount only.
══════════════════════════════════════════ */
function useDataTable(ref, active) {
  useEffect(() => {
    if (!active) return;
    const $ = window.$;
    if (!$ || !$.fn.dataTable || !ref.current) return;
    // Destroy if already initialized to avoid double-init
    if ($.fn.dataTable.isDataTable(ref.current)) {
      try { $(ref.current).DataTable().destroy(); } catch(e) {}
    }
    let dt = null;
    const tid = setTimeout(() => {
      if (!ref.current) return;
      try {
        dt = $(ref.current).DataTable({
          responsive: true,
          pageLength: 10,
          lengthMenu: [5, 10, 25, 50],
          dom: "lfrtip",
          language: {
            lengthMenu:   "Show _MENU_ entries",
            search:       "Search:",
            info:         "Showing _START_ to _END_ of _TOTAL_ entries",
            infoEmpty:    "No entries to show",
            infoFiltered: "(filtered from _MAX_ total)",
            paginate: { first:"«", last:"»", next:"›", previous:"‹" },
          },
        });
      } catch(e) { console.warn("DataTable init error:", e); }
    }, 150);
    return () => {
      clearTimeout(tid);
      try { if (dt) dt.destroy(); } catch(e) {}
    };
  }, [active]); // re-run only when this tab becomes active
}

/* ══════════════════════════════════════════
   CHARTS  (pure SVG, no library)
══════════════════════════════════════════ */

/* Grouped or single bar chart */
function BarChart({ data, xKey, bars, height = 180, rupee = true }) {
  if (!data || !data.length) return null;
  const maxV  = Math.max(...data.flatMap(d => bars.map(b => Math.abs(d[b.key] || 0))), 1);
  const colW  = 64;
  const W     = data.length * colW;
  const bw    = bars.length === 1 ? 28 : Math.max(10, Math.floor(26 / bars.length));
  const gap   = 3;

  return (
    <div className="rpt-chart-scroll">
      <svg viewBox={`0 0 ${W} ${height + 30}`} className="rpt-chart-svg">
        {[0.25, 0.5, 0.75, 1].map(f => (
          <line key={f} x1="2" y1={height - f * (height - 14)}
            x2={W - 2} y2={height - f * (height - 14)} stroke="#eef0f3" strokeWidth="1" />
        ))}
        {data.map((d, i) => {
          const midX = i * colW + colW / 2;
          const groupW = bars.length * (bw + gap) - gap;
          return (
            <g key={i}>
              {bars.map((b, bi) => {
                const val  = d[b.key] || 0;
                const bh   = Math.max(3, (Math.abs(val) / maxV) * (height - 14));
                const bx   = midX - groupW / 2 + bi * (bw + gap);
                const by   = val < 0 ? height / 2 : height - bh;
                return (
                  <rect key={bi} x={bx} y={by} width={bw} height={bh}
                    fill={val < 0 ? "#dc2626" : b.color} rx="3" opacity="0.85">
                    <title>{`${d[xKey]} — ${b.label}: ${rupee?"₹":""}${Math.abs(val).toLocaleString("en-IN")}`}</title>
                  </rect>
                );
              })}
              <text x={midX} y={height + 20} textAnchor="middle" fontSize="8" fill="#b0b8c4">
                {String(d[xKey]).slice(0, 7)}
              </text>
            </g>
          );
        })}
      </svg>
      {bars.length > 1 && (
        <div className="rpt-legend">
          {bars.map(b => (
            <span key={b.key} className="rpt-leg-item">
              <span className="rpt-leg-dot" style={{ background: b.color }} />{b.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* Line chart */
function LineChart({ data, xKey, lines }) {
  if (!data || data.length < 2) return null;
  const H   = 170, PAD = 36;
  const W   = Math.max(460, data.length * 90);
  const stp = (W - PAD * 2) / (data.length - 1);
  const all = data.flatMap(d => lines.map(l => d[l.key] || 0));
  const maxV = Math.max(...all, 1);
  const minV = Math.min(...all, 0);
  const rng  = maxV - minV || 1;
  const py   = v => H - PAD - ((v - minV) / rng) * (H - PAD * 2);

  return (
    <div className="rpt-chart-scroll">
      <svg viewBox={`0 0 ${W} ${H + 26}`} className="rpt-chart-svg">
        {[0, 0.25, 0.5, 0.75, 1].map(f => (
          <line key={f} x1={PAD} y1={H - PAD - f * (H - PAD * 2)}
            x2={W - PAD} y2={H - PAD - f * (H - PAD * 2)} stroke="#eef0f3" strokeWidth="1" />
        ))}
        {py(0) < H && <line x1={PAD} y1={py(0)} x2={W - PAD} y2={py(0)}
          stroke="#e5e7eb" strokeWidth="1.5" strokeDasharray="5,3" />}
        {lines.map(l => {
          const pts  = data.map((d, i) => ({ x: PAD + i * stp, y: py(d[l.key] || 0) }));
          const line = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
          const area = `${pts[0].x},${py(0)} ${line} ${pts[pts.length-1].x},${py(0)}`;
          return (
            <g key={l.key}>
              <polygon points={area} fill={l.color} opacity="0.07" />
              <polyline points={line} fill="none" stroke={l.color}
                strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="4.5" fill={l.color} stroke="#fff" strokeWidth="2">
                  <title>{`${data[i][xKey]} — ${l.label}: ₹${(data[i][l.key]||0).toLocaleString("en-IN")}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
        {data.map((d, i) => (
          <text key={i} x={PAD + i * stp} y={H + 18}
            textAnchor="middle" fontSize="8" fill="#b0b8c4">{String(d[xKey]).slice(0, 8)}</text>
        ))}
      </svg>
      <div className="rpt-legend">
        {lines.map(l => (
          <span key={l.key} className="rpt-leg-item">
            <span className="rpt-leg-dot" style={{ background: l.color }} />{l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Donut chart */
function DonutChart({ segments, centerLabel }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const R = 44, cx = 60, cy = 60, IR = 26;
  let ang = -90;
  const paths = segments.map(seg => {
    if (seg.value === 0) return { ...seg, d: "" };
    const sweep = (seg.value / total) * 360;
    const r2d   = a => (a * Math.PI) / 180;
    const x1 = cx + R * Math.cos(r2d(ang));
    const y1 = cy + R * Math.sin(r2d(ang));
    ang += sweep;
    const x2 = cx + R * Math.cos(r2d(ang));
    const y2 = cy + R * Math.sin(r2d(ang));
    return { ...seg, d: `M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R},0,${sweep>180?1:0},1,${x2.toFixed(1)},${y2.toFixed(1)} Z` };
  });

  return (
    <div className="rpt-donut-wrap">
      <svg viewBox="0 0 120 120" width="120" height="120" style={{ flexShrink:0 }}>
        {paths.filter(p => p.d).map((p, i) => (
          <path key={i} d={p.d} fill={p.color} opacity="0.9">
            <title>{`${p.label}: ${p.value} (${Math.round((p.value/total)*100)}%)`}</title>
          </path>
        ))}
        <circle cx={cx} cy={cy} r={IR} fill="#fff" />
        <text x={cx} y={cy - 4}  textAnchor="middle" fontSize="13" fontWeight="800" fill="#111">{total}</text>
        <text x={cx} y={cy + 9}  textAnchor="middle" fontSize="7"  fill="#9ca3af">{centerLabel}</text>
      </svg>
      <div className="rpt-donut-legend">
        {segments.map((s, i) => (
          <div key={i} className="rpt-donut-row">
            <span className="rpt-leg-dot" style={{ background: s.color }} />
            <span className="rpt-dl-lbl">{s.label}</span>
            <span className="rpt-dl-val">{s.value}</span>
            <span className="rpt-dl-pct">{Math.round((s.value/total)*100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   SHARED UI ATOMS
══════════════════════════════════════════ */
const PLAN_CLS = { Monthly:"rpt-plan--m", Quarterly:"rpt-plan--q", Yearly:"rpt-plan--y" };
const STAT_CLS = {
  Active:"rpt-sb--active", Inactive:"rpt-sb--inactive", Expired:"rpt-sb--expired",
  Paid:"rpt-sb--active",   Pending:"rpt-sb--pending",
  Good:"rpt-sb--active",   "Due Soon":"rpt-sb--warning",  Overdue:"rpt-sb--expired",
  Profit:"rpt-sb--active", Loss:"rpt-sb--expired",
};
const MODE_ICO = { Cash:"bi-cash-coin", UPI:"bi-lightning-charge-fill", Card:"bi-credit-card-fill", "Net Banking":"bi-bank", Cheque:"bi-journal-text" };

const PlanBadge   = ({ v })     => <span className={`rpt-plan-chip ${PLAN_CLS[v]||""}`}>{v}</span>;
const StatBadge   = ({ v })     => <span className={`rpt-stat-badge ${STAT_CLS[v]||""}`}><i className="rpt-sdot" />{v}</span>;
const IdChip      = ({ v })     => <span className="rpt-id-chip">{v}</span>;
const DateChip    = ({ v })     => <span className="rpt-date-chip">{v}</span>;
const ModeChip    = ({ v })     => <span className="rpt-mode-chip"><i className={`bi ${MODE_ICO[v]||"bi-cash"}`}></i> {v}</span>;
const CatChip     = ({ v })     => <span className="rpt-cat-chip">{v}</span>;
const NumPill     = ({ v, g })  => <span className={`rpt-num-pill ${g?"rpt-np--g":"rpt-np--r"}`}>{v}</span>;

function AmtCell({ v, type }) {
  const color = type==="income" ? "rpt-amt--inc" : type==="expense" ? "rpt-amt--exp" : "";
  const sign  = type==="profit" ? (v >= 0 ? "+" : "−") : "";
  return <span className={`rpt-amt ${color}`}>{sign}₹{Math.abs(v).toLocaleString("en-IN")}</span>;
}

function SummaryPill({ icon, value, label, color }) {
  const cls = { blue:"rpt-pill--b", green:"rpt-pill--g", red:"rpt-pill--r",
                orange:"rpt-pill--o", yellow:"rpt-pill--y", cyan:"rpt-pill--c" };
  return (
    <div className={`rpt-sum-pill ${cls[color]||"rpt-pill--b"}`}>
      <i className={`bi ${icon}`} />
      <div>
        <span className="rpt-pv">{value}</span>
        <span className="rpt-pl">{label}</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   LAYOUT HELPERS
══════════════════════════════════════════ */
const Strip = ({ children }) => <div className="rpt-strip">{children}</div>;

const ChartGrid = ({ cols1, children }) =>
  <div className={`rpt-chart-grid${cols1 ? " rpt-cg--1" : ""}`}>{children}</div>;

const ChartCard = ({ title, icon, children }) => (
  <div className="rpt-chart-card">
    <div className="rpt-ct-title"><i className={`bi ${icon}`} />{title}</div>
    {children}
  </div>
);

/* ══════════════════════════════════════════
   PANEL 1 — MEMBER REPORT
══════════════════════════════════════════ */
function PanelMember({ active }) {
  const tRef = useRef(null);
  useDataTable(tRef, active);

  const planC = MEMBERS.reduce((a,m) => ({ ...a, [m.plan]:(a[m.plan]||0)+1 }), {});
  const stC   = MEMBERS.reduce((a,m) => ({ ...a, [m.status]:(a[m.status]||0)+1 }), {});

  return (
    <div className={`rpt-panel${active ? " rpt-panel--active" : ""}`}>
      <Strip>
        <SummaryPill icon="bi-people-fill"        value={MEMBERS.length}    label="Total Members" color="blue"   />
        <SummaryPill icon="bi-check-circle-fill"  value={stC.Active||0}     label="Active"        color="green"  />
        <SummaryPill icon="bi-pause-circle-fill"  value={stC.Inactive||0}   label="Inactive"      color="orange" />
        <SummaryPill icon="bi-x-circle-fill"      value={stC.Expired||0}    label="Expired"       color="red"    />
      </Strip>

      <ChartGrid>
        <ChartCard title="Members by Plan" icon="bi-pie-chart-fill">
          <DonutChart centerLabel="Members" segments={[
            { label:"Monthly",   value:planC.Monthly||0,   color:"#2563eb" },
            { label:"Quarterly", value:planC.Quarterly||0, color:"#ea580c" },
            { label:"Yearly",    value:planC.Yearly||0,    color:"#7c3aed" },
          ]} />
        </ChartCard>
        <ChartCard title="Members by Status" icon="bi-person-lines-fill">
          <DonutChart centerLabel="Members" segments={[
            { label:"Active",   value:stC.Active||0,   color:"#16a34a" },
            { label:"Inactive", value:stC.Inactive||0, color:"#6b7280" },
            { label:"Expired",  value:stC.Expired||0,  color:"#dc2626" },
          ]} />
        </ChartCard>
      </ChartGrid>

      <div className="table-responsive">
        <table ref={tRef} className="table table-striped table-hover table-datatable w-100">
          <thead><tr>
            <th>S.No</th><th>Member ID</th><th>Name</th><th>Phone</th>
            <th>Plan</th><th>Trainer</th><th>Join Date</th><th>Fee (₹)</th><th>Status</th>
          </tr></thead>
          <tbody>
            {MEMBERS.map((m, i) => (
              <tr key={m.id}>
                <td>{i+1}</td>
                <td><IdChip v={m.id} /></td>
                <td>
                  <div className="rpt-name-cell">
                    <img src={m.photo} className="rpt-avatar" alt=""
                      onError={e => { e.target.style.display="none"; }} />
                    <strong>{m.name}</strong>
                  </div>
                </td>
                <td>{m.phone}</td>
                <td><PlanBadge v={m.plan} /></td>
                <td>{m.trainer}</td>
                <td><DateChip v={m.join} /></td>
                <td><AmtCell v={m.fee} /></td>
                <td><StatBadge v={m.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PANEL 2 — ATTENDANCE REPORT
══════════════════════════════════════════ */
function PanelAttendance({ active }) {
  const tRef  = useRef(null);
  useDataTable(tRef, active);
  const totP  = ATTENDANCE.reduce((s,d) => s + d.present, 0);
  const totA  = ATTENDANCE.reduce((s,d) => s + d.absent,  0);
  const avgR  = Math.round(ATTENDANCE.reduce((s,d) => s + (d.present / (d.present + d.absent || 1)) * 100, 0) / ATTENDANCE.length);

  return (
    <div className={`rpt-panel${active ? " rpt-panel--active" : ""}`}>
      <Strip>
        <SummaryPill icon="bi-calendar3"          value={ATTENDANCE.length} label="Days Recorded" color="blue"   />
        <SummaryPill icon="bi-check-circle-fill"  value={totP}              label="Total Present"  color="green"  />
        <SummaryPill icon="bi-x-circle-fill"      value={totA}              label="Total Absent"   color="red"    />
        <SummaryPill icon="bi-bar-chart-fill"     value={`${avgR}%`}        label="Avg Rate"       color="orange" />
      </Strip>

      <ChartGrid cols1>
        <ChartCard title="Daily Attendance — Feb 2025" icon="bi-bar-chart-fill">
          <BarChart rupee={false} height={190}
            data={ATTENDANCE.map(d => ({ lbl: d.date.slice(0,5), present: d.present, absent: d.absent }))}
            xKey="lbl"
            bars={[
              { key:"present", label:"Present", color:"#16a34a" },
              { key:"absent",  label:"Absent",  color:"#dc2626" },
            ]}
          />
        </ChartCard>
      </ChartGrid>

      <div className="table-responsive">
        <table ref={tRef} className="table table-striped table-hover table-datatable w-100">
          <thead><tr>
            <th>S.No</th><th>Date</th><th>Day</th><th>Present</th><th>Absent</th><th>Total</th><th>Attendance Rate</th>
          </tr></thead>
          <tbody>
            {ATTENDANCE.map((d, i) => {
              const rate  = Math.round((d.present / (d.present + d.absent || 1)) * 100);
              const color = rate >= 80 ? "#16a34a" : rate >= 60 ? "#d97706" : "#dc2626";
              return (
                <tr key={d.date}>
                  <td>{i+1}</td>
                  <td><DateChip v={d.date} /></td>
                  <td>{d.day}</td>
                  <td><NumPill v={d.present} g /></td>
                  <td><NumPill v={d.absent} /></td>
                  <td><strong>10</strong></td>
                  <td>
                    <div className="rpt-rate-row">
                      <div className="rpt-rate-track">
                        <div className="rpt-rate-fill" style={{ width:`${rate}%`, background:color }} />
                      </div>
                      <span className="rpt-rate-lbl" style={{ color }}>{rate}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PANEL 3 — INCOME REPORT
══════════════════════════════════════════ */
function PanelIncome({ active }) {
  const tRef   = useRef(null);
  useDataTable(tRef, active);
  const total   = INCOME.reduce((s,d) => s + d.amount, 0);
  const highest = Math.max(...INCOME.map(d => d.amount));
  const avg     = Math.round(total / INCOME.length);
  const modeD   = INCOME.reduce((a,d) => ({ ...a, [d.mode]:(a[d.mode]||0)+d.amount }), {});
  const planD   = INCOME.reduce((a,d) => ({ ...a, [d.plan]:(a[d.plan]||0)+d.amount }), {});

  return (
    <div className={`rpt-panel${active ? " rpt-panel--active" : ""}`}>
      <Strip>
        <SummaryPill icon="bi-currency-rupee"  value={`₹${total.toLocaleString("en-IN")}`}   label="Total Income"    color="green"  />
        <SummaryPill icon="bi-receipt"         value={INCOME.length}                          label="Transactions"    color="blue"   />
        <SummaryPill icon="bi-arrow-up-circle" value={`₹${highest.toLocaleString("en-IN")}`} label="Highest Payment" color="cyan"   />
        <SummaryPill icon="bi-calculator"      value={`₹${avg.toLocaleString("en-IN")}`}     label="Avg Payment"     color="orange" />
      </Strip>

      <ChartGrid>
        <ChartCard title="Income by Payment Mode" icon="bi-wallet2">
          <BarChart data={Object.entries(modeD).map(([mode,amt])=>({mode,amt}))} xKey="mode"
            bars={[{ key:"amt", label:"Income", color:"#0891b2" }]} />
        </ChartCard>
        <ChartCard title="Income by Plan" icon="bi-pie-chart-fill">
          <DonutChart centerLabel="Income" segments={[
            { label:"Monthly",   value:planD.Monthly||0,   color:"#2563eb" },
            { label:"Quarterly", value:planD.Quarterly||0, color:"#ea580c" },
            { label:"Yearly",    value:planD.Yearly||0,    color:"#7c3aed" },
          ]} />
        </ChartCard>
      </ChartGrid>

      <div className="table-responsive">
        <table ref={tRef} className="table table-striped table-hover table-datatable w-100">
          <thead><tr>
            <th>S.No</th><th>Receipt ID</th><th>Member</th><th>Date</th>
            <th>Plan</th><th>Payment Mode</th><th>Amount (₹)</th>
          </tr></thead>
          <tbody>
            {INCOME.map((d, i) => (
              <tr key={d.id}>
                <td>{i+1}</td>
                <td><IdChip v={d.id} /></td>
                <td><strong>{d.member}</strong></td>
                <td><DateChip v={d.date} /></td>
                <td><PlanBadge v={d.plan} /></td>
                <td><ModeChip v={d.mode} /></td>
                <td><AmtCell v={d.amount} type="income" /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="rpt-total-row">
              <td colSpan={6}><strong>Total Income</strong></td>
              <td><AmtCell v={total} type="income" /></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PANEL 4 — EXPENSE REPORT
══════════════════════════════════════════ */
function PanelExpense({ active }) {
  const tRef   = useRef(null);
  useDataTable(tRef, active);
  const total   = EXPENSES.reduce((s,d) => s + d.amount, 0);
  const paid    = EXPENSES.filter(d => d.status==="Paid").reduce((s,d) => s+d.amount, 0);
  const pending = EXPENSES.filter(d => d.status==="Pending").length;
  const catD    = EXPENSES.reduce((a,d) => ({ ...a, [d.category]:(a[d.category]||0)+d.amount }), {});
  const CAT_C   = ["#dc2626","#ea580c","#d97706","#16a34a","#2563eb","#7c3aed","#0891b2","#be123c"];

  return (
    <div className={`rpt-panel${active ? " rpt-panel--active" : ""}`}>
      <Strip>
        <SummaryPill icon="bi-currency-rupee"       value={`₹${total.toLocaleString("en-IN")}`} label="Total Expense" color="red"    />
        <SummaryPill icon="bi-check-circle-fill"    value={`₹${paid.toLocaleString("en-IN")}`}  label="Paid Amount"   color="green"  />
        <SummaryPill icon="bi-list-check"           value={EXPENSES.length}                      label="Total Entries" color="blue"   />
        <SummaryPill icon="bi-exclamation-triangle" value={pending}                              label="Pending"       color="yellow" />
      </Strip>

      <ChartGrid>
        <ChartCard title="Expense by Category" icon="bi-pie-chart-fill">
          <DonutChart centerLabel="Expense" segments={
            Object.entries(catD).map(([cat,amt],i) => ({ label:cat, value:amt, color:CAT_C[i%CAT_C.length] }))
          } />
        </ChartCard>
        <ChartCard title="Amount by Category" icon="bi-bar-chart-fill">
          <BarChart data={Object.entries(catD).map(([cat,amt])=>({ cat:cat.split(" ")[0], amt }))} xKey="cat"
            bars={[{ key:"amt", label:"Amount", color:"#dc2626" }]} />
        </ChartCard>
      </ChartGrid>

      <div className="table-responsive">
        <table ref={tRef} className="table table-striped table-hover table-datatable w-100">
          <thead><tr>
            <th>S.No</th><th>Expense ID</th><th>Category</th><th>Description</th>
            <th>Date</th><th>Amount (₹)</th><th>Status</th>
          </tr></thead>
          <tbody>
            {EXPENSES.map((d, i) => (
              <tr key={d.id}>
                <td>{i+1}</td>
                <td><IdChip v={d.id} /></td>
                <td><CatChip v={d.category} /></td>
                <td>{d.desc}</td>
                <td><DateChip v={d.date} /></td>
                <td><AmtCell v={d.amount} type="expense" /></td>
                <td><StatBadge v={d.status} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="rpt-total-row">
              <td colSpan={5}><strong>Total Expense</strong></td>
              <td><AmtCell v={total} type="expense" /></td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PANEL 5 — PROFIT REPORT
══════════════════════════════════════════ */
function PanelProfit({ active }) {
  const tRef = useRef(null);
  useDataTable(tRef, active);
  const totI  = PROFIT.reduce((s,d) => s + d.income,  0);
  const totE  = PROFIT.reduce((s,d) => s + d.expense, 0);
  const totP  = totI - totE;
  const pMo   = PROFIT.filter(d => d.profit >= 0).length;

  return (
    <div className={`rpt-panel${active ? " rpt-panel--active" : ""}`}>
      <Strip>
        <SummaryPill icon="bi-graph-up-arrow"   value={`₹${totI.toLocaleString("en-IN")}`}                             label="Total Income"  color="blue"  />
        <SummaryPill icon="bi-graph-down-arrow" value={`₹${totE.toLocaleString("en-IN")}`}                             label="Total Expense" color="red"   />
        <SummaryPill icon="bi-cash-coin"        value={`${totP<0?"−":""}₹${Math.abs(totP).toLocaleString("en-IN")}`}  label="Net Profit"    color={totP>=0?"green":"red"} />
        <SummaryPill icon="bi-calendar-check"   value={`${pMo}/${PROFIT.length}`}                                      label="Profit Months" color="orange" />
      </Strip>

      <ChartGrid cols1>
        <ChartCard title="Monthly Income vs Expense vs Profit" icon="bi-graph-up">
          <LineChart data={PROFIT} xKey="month" lines={[
            { key:"income",  label:"Income",  color:"#2563eb" },
            { key:"expense", label:"Expense", color:"#dc2626" },
            { key:"profit",  label:"Profit",  color:"#16a34a" },
          ]} />
        </ChartCard>
      </ChartGrid>

      <div className="table-responsive">
        <table ref={tRef} className="table table-striped table-hover table-datatable w-100">
          <thead><tr>
            <th>S.No</th><th>Month</th><th>Income (₹)</th><th>Expense (₹)</th>
            <th>Net Profit / Loss (₹)</th><th>Status</th>
          </tr></thead>
          <tbody>
            {PROFIT.map((d, i) => (
              <tr key={d.month}>
                <td>{i+1}</td>
                <td><strong>{d.month}</strong></td>
                <td><AmtCell v={d.income}  type="income"  /></td>
                <td><AmtCell v={d.expense} type="expense" /></td>
                <td><AmtCell v={d.profit}  type="profit"  /></td>
                <td><StatBadge v={d.profit >= 0 ? "Profit" : "Loss"} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="rpt-total-row">
              <td colSpan={2}><strong>Total</strong></td>
              <td><AmtCell v={totI} type="income"  /></td>
              <td><AmtCell v={totE} type="expense" /></td>
              <td><AmtCell v={totP} type="profit"  /></td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PANEL 6 — EQUIPMENT MAINTENANCE
══════════════════════════════════════════ */
function PanelEquipment({ active }) {
  const tRef  = useRef(null);
  useDataTable(tRef, active);
  const good    = EQUIPMENT.filter(e => e.status==="Good").length;
  const due     = EQUIPMENT.filter(e => e.status==="Due Soon").length;
  const over    = EQUIPMENT.filter(e => e.status==="Overdue").length;
  const totCost = EQUIPMENT.reduce((s,e) => s + e.cost, 0);
  const catD    = EQUIPMENT.reduce((a,e) => ({ ...a, [e.cat]:(a[e.cat]||0)+1 }), {});

  return (
    <div className={`rpt-panel${active ? " rpt-panel--active" : ""}`}>
      <Strip>
        <SummaryPill icon="bi-check-circle-fill"    value={good}                                     label="Good Condition"  color="green"  />
        <SummaryPill icon="bi-clock-fill"           value={due}                                      label="Due Soon"        color="yellow" />
        <SummaryPill icon="bi-exclamation-triangle" value={over}                                     label="Overdue"         color="red"    />
        <SummaryPill icon="bi-currency-rupee"       value={`₹${totCost.toLocaleString("en-IN")}`}   label="Total Svc Cost"  color="blue"   />
      </Strip>

      <ChartGrid>
        <ChartCard title="Equipment by Service Status" icon="bi-pie-chart-fill">
          <DonutChart centerLabel="Equipment" segments={[
            { label:"Good",     value:good, color:"#16a34a" },
            { label:"Due Soon", value:due,  color:"#d97706" },
            { label:"Overdue",  value:over, color:"#dc2626" },
          ]} />
        </ChartCard>
        <ChartCard title="Equipment by Category" icon="bi-tools">
          <DonutChart centerLabel="Equipment" segments={
            Object.entries(catD).map(([cat,cnt],i) => ({
              label:cat, value:cnt,
              color:["#2563eb","#ea580c","#7c3aed","#0891b2"][i%4],
            }))
          } />
        </ChartCard>
      </ChartGrid>

      <div className="table-responsive">
        <table ref={tRef} className="table table-striped table-hover table-datatable w-100">
          <thead><tr>
            <th>S.No</th><th>Equip. ID</th><th>Name</th><th>Category</th>
            <th>Last Service</th><th>Next Service</th><th>Svc Cost (₹)</th><th>Status</th>
          </tr></thead>
          <tbody>
            {EQUIPMENT.map((e, i) => (
              <tr key={e.id}>
                <td>{i+1}</td>
                <td><IdChip v={e.id} /></td>
                <td><strong>{e.name}</strong></td>
                <td><CatChip v={e.cat} /></td>
                <td><DateChip v={e.lastSvc} /></td>
                <td><DateChip v={e.nextSvc} /></td>
                <td><AmtCell v={e.cost} /></td>
                <td><StatBadge v={e.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN REPORTS PAGE
   — All 6 panels always rendered in the DOM.
     The active one is shown via CSS (display:block),
     others are hidden (display:none via .rpt-panel).
     This eliminates all mount/unmount DataTable issues.
══════════════════════════════════════════ */
export default function Reports() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);
  const [activeTab, setActiveTab] = useState("member");
  const [dateFrom,  setDateFrom]  = useState("2025-02-01");
  const [dateTo,    setDateTo]    = useState("2025-02-28");

  useEffect(() => {
    const onResize = () => {
      const mob = window.innerWidth <= 767;
      setIsMobile(mob);
      if (!mob) document.body.classList.remove("mob");
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const toggleSidebar = () => {
    if (isMobile) document.body.classList.toggle("mob");
    else { setCollapsed(c => !c); document.body.classList.toggle("col"); }
  };

  const handleExport = (type) => {
    const tab = TABS.find(t => t.id === activeTab);
    toast.info(`Exporting <strong>${tab?.label}</strong> as <strong>${type.toUpperCase()}</strong>…`, `Export ${type}`);
  };

  const curTab  = TABS.find(t => t.id === activeTab);
  const fmtDate = iso => iso ? iso.split("-").reverse().join("-") : "";

  return (
    <>
      {isMobile && <div id="ov" onClick={() => document.body.classList.remove("mob")} />}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div id="layout">
        <Navbar onToggleSidebar={toggleSidebar} />
        <main id="main-content" className="rpt-page">

          {/* ── Breadcrumb ── */}
          <div className="pgh">
            <div className="pgw">
              <h4>Reports</h4>
              <p>View, filter and export detailed gym reports.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl"><NavLink to="/">Dashboard</NavLink>{" > "}Reports</p>
              </div>
            </div>
          </div>

          {/* ── Tab Buttons ── */}
          <div className="rpt-tabs-wrap">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`rpt-tab-btn${activeTab === tab.id ? " rpt-tab--on" : ""}`}
                style={activeTab === tab.id
                  ? { backgroundColor: tab.color, borderColor: tab.color, color: "#fff" }
                  : {}}
                onClick={() => setActiveTab(tab.id)}
              >
                <i className={`bi ${tab.icon}`} />
                <span className="rpt-tab-label">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* ── Report Card ── */}
          <div className="card datatable-card rpt-main-card">

            {/* Card Header */}
            <div className="card-header rpt-card-header">
              <div className="rpt-hdr-left">
                <div className="rpt-hdr-icon"
                  style={{ background: curTab?.color + "18", color: curTab?.color }}>
                  <i className={`bi ${curTab?.icon}`} />
                </div>
                <div>
                  <div className="card-title" style={{ marginBottom: 2 }}>{curTab?.label}</div>
                  <div className="rpt-card-sub">{fmtDate(dateFrom)} — {fmtDate(dateTo)}</div>
                </div>
              </div>

              <div className="rpt-hdr-right">
                <div className="rpt-daterange">
                  <div className="rpt-dr-field">
                    <label>FROM</label>
                    <input type="date" className="rpt-dr-inp" value={dateFrom}
                      onChange={e => setDateFrom(e.target.value)} />
                  </div>
                  <span className="rpt-dr-sep">→</span>
                  <div className="rpt-dr-field">
                    <label>TO</label>
                    <input type="date" className="rpt-dr-inp" value={dateTo}
                      onChange={e => setDateTo(e.target.value)} />
                  </div>
                </div>
                <button className="btn rpt-btn-pdf"
                  onClick={() => handleExport("PDF")}>
                  <i className="bi bi-file-earmark-pdf-fill" /> Export PDF
                </button>
                <button className="btn rpt-btn-excel"
                  onClick={() => handleExport("Excel")}>
                  <i className="bi bi-file-earmark-excel-fill" /> Export Excel
                </button>
              </div>
            </div>

            {/* Card Body — ALL panels always in DOM, CSS shows/hides */}
            <div className="card-body rpt-card-body">
              <PanelMember     active={activeTab === "member"}     />
              <PanelAttendance active={activeTab === "attendance"} />
              <PanelIncome     active={activeTab === "income"}     />
              <PanelExpense    active={activeTab === "expense"}    />
              <PanelProfit     active={activeTab === "profit"}     />
              <PanelEquipment  active={activeTab === "equipment"}  />
            </div>

          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}