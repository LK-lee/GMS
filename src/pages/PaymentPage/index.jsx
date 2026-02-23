import { useEffect, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import "../../assets/css/PaymentPage.css";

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

/* ── Members ── */
const ALL_MEMBERS = [
  { id: "MEM-001", name: "Arjun Sharma",   phone: "9876543210", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=11", due: 1200  },
  { id: "MEM-002", name: "Priya Mehta",    phone: "9845621370", plan: "Quarterly", photo: "https://i.pravatar.cc/150?img=5",  due: 3200  },
  { id: "MEM-003", name: "Rohan Das",      phone: "9712345678", plan: "Yearly",    photo: "https://i.pravatar.cc/150?img=12", due: 12000 },
  { id: "MEM-004", name: "Anjali Nair",    phone: "9632587410", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=9",  due: 1200  },
  { id: "MEM-005", name: "Vikram Singh",   phone: "9521478630", plan: "Quarterly", photo: "https://i.pravatar.cc/150?img=14", due: 3200  },
  { id: "MEM-006", name: "Neha Joshi",     phone: "9874563210", plan: "Yearly",    photo: "https://i.pravatar.cc/150?img=6",  due: 12000 },
  { id: "MEM-007", name: "Karan Malhotra", phone: "9765432180", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=15", due: 1200  },
  { id: "MEM-008", name: "Simran Kaur",    phone: "9654321870", plan: "Quarterly", photo: "https://i.pravatar.cc/150?img=7",  due: 3200  },
  { id: "MEM-009", name: "Deepak Yadav",   phone: "9543218760", plan: "Monthly",   photo: "https://i.pravatar.cc/150?img=13", due: 1200  },
  { id: "MEM-010", name: "Meera Pillai",   phone: "9432187650", plan: "Yearly",    photo: "https://i.pravatar.cc/150?img=8",  due: 12000 },
];

const PAYMENT_MODES = [
  { value: "Cash",         label: "Cash",          icon: "bi-cash-coin"           },
  { value: "UPI",          label: "UPI",            icon: "bi-lightning-charge-fill"},
  { value: "Card",         label: "Debit / Credit Card", icon: "bi-credit-card-fill"   },
  { value: "Net Banking",  label: "Net Banking",    icon: "bi-bank"                },
  { value: "Cheque",       label: "Cheque",         icon: "bi-journal-text"        },
];

const PLAN_COLORS = {
  Monthly:   { cls: "pentry-plan--monthly",   label: "Monthly"   },
  Quarterly: { cls: "pentry-plan--quarterly", label: "Quarterly" },
  Yearly:    { cls: "pentry-plan--yearly",    label: "Yearly"    },
};

const todayISO = () => new Date().toISOString().split("T")[0];

const genReceiptId = () =>
  "PAY-" + Date.now().toString().slice(-6);

/* ════════════════════════════
   MAIN COMPONENT
════════════════════════════ */
function PaymentPage() {
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [isMobile,  setIsMobile]  = useState(window.innerWidth <= 767);

  /* ── Form state ── */
  const [memberSearch,   setMemberSearch]   = useState("");
  const [memberDropdown, setMemberDropdown] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [amount,         setAmount]         = useState("");
  const [paymentMode,    setPaymentMode]    = useState("");
  const [paymentDate,    setPaymentDate]    = useState(todayISO());
  const [notes,          setNotes]          = useState("");
  const [submitting,     setSubmitting]     = useState(false);
  const [submitted,      setSubmitted]      = useState(false);

  /* ── Errors ── */
  const [errors, setErrors] = useState({});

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

  /* ── Member search filter ── */
  const filteredMembers = memberSearch.trim()
    ? ALL_MEMBERS.filter(
        m =>
          m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
          m.id.toLowerCase().includes(memberSearch.toLowerCase())   ||
          m.phone.includes(memberSearch)
      )
    : ALL_MEMBERS;

  /* ── Select member ── */
  const selectMember = (m) => {
    setSelectedMember(m);
    setMemberSearch(m.name);
    setMemberDropdown(false);
    setAmount(String(m.due));
    setErrors(e => ({ ...e, member: undefined }));
  };

  /* ── Clear member ── */
  const clearMember = () => {
    setSelectedMember(null);
    setMemberSearch("");
    setAmount("");
    setErrors(e => ({ ...e, member: undefined }));
  };

  /* ── Close dropdown outside ── */
  useEffect(() => {
    const h = (e) => {
      if (!e.target.closest(".pentry-member-wrap")) setMemberDropdown(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  /* ── Validate ── */
  const validate = () => {
    const e = {};
    if (!selectedMember)        e.member      = "Please select a member.";
    if (!amount || isNaN(amount) || Number(amount) <= 0)
                                e.amount      = "Enter a valid amount.";
    if (!paymentMode)           e.paymentMode = "Please select a payment mode.";
    if (!paymentDate)           e.paymentDate = "Please select a payment date.";
    return e;
  };

  /* ── Submit ── */
  const handleSave = useCallback(() => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      toast.error("Please fix the errors before saving.", "Validation Error");
      return;
    }
    setErrors({});
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success(
        `Payment of <strong>₹${Number(amount).toLocaleString("en-IN")}</strong> recorded for <strong>${selectedMember.name}</strong>.`,
        "Payment Saved"
      );
    }, 1200);
  }, [selectedMember, amount, paymentMode, paymentDate, notes]);

  /* ── Reset ── */
  const handleReset = () => {
    setSelectedMember(null);
    setMemberSearch("");
    setAmount("");
    setPaymentMode("");
    setPaymentDate(todayISO());
    setNotes("");
    setErrors({});
    setSubmitted(false);
  };

  const receiptId = submitted ? genReceiptId() : null;

  return (
    <>
      {isMobile && <div id="ov" onClick={closeMobile}></div>}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div id="layout">
        <Navbar onToggleSidebar={handleToggle} />

        <main id="main-content" className="pentry-page">

          {/* Breadcrumb */}
          <div className="pgh">
            <div className="pgw">
              <h4>Payment Entry</h4>
              <p>Record and manage member payment transactions.</p>
            </div>
            <div className="pgst">
              <div className="psb hmd">
                <p className="psl">
                  <NavLink to="/">Dashboard</NavLink> {" > "}{" "}
                  <NavLink to="/Payments">Payments</NavLink> {" > "} New Entry
                </p>
              </div>
            </div>
          </div>

          <div className="pentry-layout">

            {/* ════════════════════
                LEFT — FORM CARD
            ════════════════════ */}
            <div className="pentry-form-card">

              {/* Card hero header */}
              <div className="pentry-card-header">
                <div className="pentry-card-header-icon">
                  <i className="bi bi-receipt-cutoff"></i>
                </div>
                <div>
                  <h5 className="pentry-card-title">New Payment Entry</h5>
                  <p className="pentry-card-sub">Fill in the details to record a payment</p>
                </div>
              </div>

              <div className="pentry-form-body">

                {/* ── 1. Select Member ── */}
                <div className={`pentry-field ${errors.member ? "pentry-field--error" : ""}`}>
                  <label className="pentry-label">
                    <i className="bi bi-person-fill"></i> Select Member
                    <span className="pentry-required">*</span>
                  </label>

                  <div className="pentry-member-wrap">
                    {/* Selected member pill */}
                    {selectedMember ? (
                      <div className="pentry-selected-member">
                        <img src={selectedMember.photo} alt={selectedMember.name} className="pentry-selected-thumb" />
                        <div className="pentry-selected-info">
                          <span className="pentry-selected-name">{selectedMember.name}</span>
                          <span className="pentry-selected-meta">
                            <i className="bi bi-hash"></i>{selectedMember.id}
                            &nbsp;·&nbsp;
                            <span className={`pentry-plan-badge ${PLAN_COLORS[selectedMember.plan]?.cls}`}>
                              {selectedMember.plan}
                            </span>
                          </span>
                        </div>
                        <button className="pentry-clear-btn" onClick={clearMember} title="Change member">
                          <i className="bi bi-x-lg"></i>
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="pentry-input-wrap">
                          <i className="bi bi-search pentry-input-icon"></i>
                          <input
                            type="text"
                            className="pentry-input"
                            placeholder="Search by name, ID or phone…"
                            value={memberSearch}
                            onChange={e => { setMemberSearch(e.target.value); setMemberDropdown(true); }}
                            onFocus={() => setMemberDropdown(true)}
                            autoComplete="off"
                          />
                          {memberSearch && (
                            <button className="pentry-input-clear" onClick={() => setMemberSearch("")}>
                              <i className="bi bi-x"></i>
                            </button>
                          )}
                        </div>

                        {memberDropdown && (
                          <div className="pentry-member-dropdown">
                            {filteredMembers.length === 0 ? (
                              <div className="pentry-dropdown-empty">
                                <i className="bi bi-person-x"></i> No members found
                              </div>
                            ) : (
                              filteredMembers.map(m => (
                                <div
                                  className="pentry-dropdown-item"
                                  key={m.id}
                                  onClick={() => selectMember(m)}
                                >
                                  <img src={m.photo} alt={m.name} className="pentry-dropdown-thumb" />
                                  <div className="pentry-dropdown-info">
                                    <span className="pentry-dropdown-name">{m.name}</span>
                                    <span className="pentry-dropdown-sub">
                                      <i className="bi bi-hash"></i>{m.id} &nbsp;·&nbsp;
                                      <i className="bi bi-telephone-fill"></i> {m.phone}
                                    </span>
                                  </div>
                                  <div className="pentry-dropdown-right">
                                    <span className={`pentry-plan-badge ${PLAN_COLORS[m.plan]?.cls}`}>{m.plan}</span>
                                    <span className="pentry-dropdown-due">₹{m.due.toLocaleString("en-IN")}</span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  {errors.member && <span className="pentry-error-msg"><i className="bi bi-exclamation-circle-fill"></i> {errors.member}</span>}
                </div>

                {/* ── 2 cols: Amount + Payment Mode ── */}
                <div className="pentry-row-2">

                  {/* Amount */}
                  <div className={`pentry-field ${errors.amount ? "pentry-field--error" : ""}`}>
                    <label className="pentry-label">
                      <i className="bi bi-currency-rupee"></i> Amount
                      <span className="pentry-required">*</span>
                    </label>
                    <div className="pentry-input-wrap pentry-input-wrap--amount">
                      <span className="pentry-rupee-prefix">₹</span>
                      <input
                        type="number"
                        className="pentry-input pentry-input--amount"
                        placeholder="0.00"
                        value={amount}
                        min="1"
                        onChange={e => { setAmount(e.target.value); setErrors(er => ({ ...er, amount: undefined })); }}
                      />
                    </div>
                    {errors.amount && <span className="pentry-error-msg"><i className="bi bi-exclamation-circle-fill"></i> {errors.amount}</span>}
                  </div>

                  {/* Payment Date */}
                  <div className={`pentry-field ${errors.paymentDate ? "pentry-field--error" : ""}`}>
                    <label className="pentry-label">
                      <i className="bi bi-calendar3"></i> Payment Date
                      <span className="pentry-required">*</span>
                    </label>
                    <div className="pentry-input-wrap">
                      <i className="bi bi-calendar-event pentry-input-icon"></i>
                      <input
                        type="date"
                        className="pentry-input"
                        value={paymentDate}
                        max={todayISO()}
                        onChange={e => { setPaymentDate(e.target.value); setErrors(er => ({ ...er, paymentDate: undefined })); }}
                      />
                    </div>
                    {errors.paymentDate && <span className="pentry-error-msg"><i className="bi bi-exclamation-circle-fill"></i> {errors.paymentDate}</span>}
                  </div>

                </div>

                {/* ── Payment Mode ── */}
                <div className={`pentry-field ${errors.paymentMode ? "pentry-field--error" : ""}`}>
                  <label className="pentry-label">
                    <i className="bi bi-wallet2"></i> Payment Mode
                    <span className="pentry-required">*</span>
                  </label>
                  <div className="pentry-mode-grid">
                    {PAYMENT_MODES.map(m => (
                      <button
                        key={m.value}
                        type="button"
                        className={`pentry-mode-btn ${paymentMode === m.value ? "pentry-mode-btn--active" : ""}`}
                        onClick={() => { setPaymentMode(m.value); setErrors(er => ({ ...er, paymentMode: undefined })); }}
                      >
                        <i className={`bi ${m.icon}`}></i>
                        <span>{m.label}</span>
                        {paymentMode === m.value && (
                          <span className="pentry-mode-check">
                            <i className="bi bi-check-lg"></i>
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  {errors.paymentMode && <span className="pentry-error-msg"><i className="bi bi-exclamation-circle-fill"></i> {errors.paymentMode}</span>}
                </div>

                {/* ── Notes ── */}
                <div className="pentry-field">
                  <label className="pentry-label">
                    <i className="bi bi-chat-left-text-fill"></i> Notes
                    <span className="pentry-optional">(optional)</span>
                  </label>
                  <textarea
                    className="pentry-textarea"
                    placeholder="Add any remarks or additional details…"
                    rows={3}
                    maxLength={200}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                  />
                  <span className="pentry-char-count">{notes.length} / 200</span>
                </div>

                {/* ── Action Buttons ── */}
                <div className="pentry-actions">
                  <button className="pentry-btn-reset" onClick={handleReset}>
                    <i className="bi bi-arrow-counterclockwise"></i> Reset
                  </button>
                  <button
                    className={`pentry-btn-save ${submitting ? "pentry-btn-save--loading" : ""} ${submitted ? "pentry-btn-save--done" : ""}`}
                    onClick={handleSave}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <><span className="pentry-spinner"></span> Saving…</>
                    ) : submitted ? (
                      <><i className="bi bi-check-lg"></i> Payment Saved!</>
                    ) : (
                      <><i className="bi bi-floppy-fill"></i> Save Payment</>
                    )}
                  </button>
                </div>

              </div>
            </div>

            {/* ════════════════════
                RIGHT — SUMMARY
            ════════════════════ */}
            <div className="pentry-summary-col">

              {/* Payment Summary Card */}
              <div className="pentry-summary-card">
                <div className="pentry-summary-header">
                  <i className="bi bi-clipboard2-data-fill"></i>
                  <span>Payment Summary</span>
                </div>

                <div className="pentry-summary-body">

                  {/* Member preview */}
                  {selectedMember ? (
                    <div className="pentry-summary-member">
                      <img src={selectedMember.photo} alt={selectedMember.name} className="pentry-summary-thumb" />
                      <div className="pentry-summary-member-info">
                        <span className="pentry-summary-member-name">{selectedMember.name}</span>
                        <span className="pentry-summary-member-id"><i className="bi bi-hash"></i>{selectedMember.id}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pentry-summary-placeholder">
                      <i className="bi bi-person-circle"></i>
                      <span>No member selected</span>
                    </div>
                  )}

                  <div className="pentry-summary-divider"></div>

                  {/* Summary rows */}
                  <div className="pentry-summary-rows">
                    <div className="pentry-summary-row">
                      <span className="pentry-summary-key"><i className="bi bi-journal-bookmark-fill"></i> Plan</span>
                      <span className="pentry-summary-val">
                        {selectedMember
                          ? <span className={`pentry-plan-badge ${PLAN_COLORS[selectedMember.plan]?.cls}`}>{selectedMember.plan}</span>
                          : "—"}
                      </span>
                    </div>
                    <div className="pentry-summary-row">
                      <span className="pentry-summary-key"><i className="bi bi-wallet2"></i> Mode</span>
                      <span className="pentry-summary-val">
                        {paymentMode
                          ? <><i className={`bi ${PAYMENT_MODES.find(m => m.value === paymentMode)?.icon}`}></i> {paymentMode}</>
                          : "—"}
                      </span>
                    </div>
                    <div className="pentry-summary-row">
                      <span className="pentry-summary-key"><i className="bi bi-calendar3"></i> Date</span>
                      <span className="pentry-summary-val">
                        {paymentDate
                          ? (() => { const [y,m,d] = paymentDate.split("-"); return `${d}-${m}-${y}`; })()
                          : "—"}
                      </span>
                    </div>
                    {notes && (
                      <div className="pentry-summary-row pentry-summary-row--note">
                        <span className="pentry-summary-key"><i className="bi bi-chat-left-text-fill"></i> Note</span>
                        <span className="pentry-summary-val pentry-summary-note-val">{notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="pentry-summary-divider"></div>

                  {/* Amount big display */}
                  <div className="pentry-summary-amount-wrap">
                    <span className="pentry-summary-amount-label">Total Amount</span>
                    <span className="pentry-summary-amount-val">
                      ₹{amount && !isNaN(amount) && Number(amount) > 0
                        ? Number(amount).toLocaleString("en-IN")
                        : "0"}
                    </span>
                  </div>

                  {/* Receipt ID after save */}
                  {submitted && (
                    <div className="pentry-receipt-banner">
                      <div className="pentry-receipt-icon"><i className="bi bi-patch-check-fill"></i></div>
                      <div className="pentry-receipt-info">
                        <span className="pentry-receipt-label">Receipt ID</span>
                        <span className="pentry-receipt-id">{receiptId}</span>
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Quick Tips */}
              <div className="pentry-tips-card">
                <div className="pentry-tips-header">
                  <i className="bi bi-lightbulb-fill"></i> Quick Tips
                </div>
                <ul className="pentry-tips-list">
                  <li><i className="bi bi-check-circle-fill"></i> Select the member first — amount auto-fills based on their plan.</li>
                  <li><i className="bi bi-check-circle-fill"></i> You can edit the amount if a partial payment is made.</li>
                  <li><i className="bi bi-check-circle-fill"></i> Choose the correct payment mode for accurate records.</li>
                  <li><i className="bi bi-check-circle-fill"></i> Add a note for any special cases or discounts.</li>
                </ul>
              </div>

            </div>

          </div>

        </main>
        <Footer />
      </div>
    </>
  );
}

export default PaymentPage;