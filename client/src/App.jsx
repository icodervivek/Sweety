import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api.js";
import { DatePicker } from "./DatePicker.jsx";
import { ReadingForm } from "./ReadingForm.jsx";
import "./styles.css";

function today() {
  return new Date().toISOString().slice(0, 10);
}
function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}
function Logo({ compact = false }) {
  return (
    <div className={`logo ${compact ? "compact" : ""}`}>
      <span>✦</span>
      {!compact && <b>Sweety</b>}
    </div>
  );
}
function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3600);
    return () => clearTimeout(timer);
  }, [toast, onClose]);
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <span className="toast-mark">{toast.type === "error" ? "!" : "✓"}</span>
      <div>
        <b>{toast.title}</b>
        {toast.message && <p>{toast.message}</p>}
      </div>
      <button onClick={onClose} aria-label="Close notification">
        ×
      </button>
    </div>
  );
}
function validateAuthForm(mode, form) {
  if (mode === "register" && !form.name.trim())
    return "Please enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
    return "Please enter a valid email address.";
  if (form.password.length < 8)
    return "Password must be at least 8 characters.";
  return "";
}
function PasswordField({ value, onChange, mode }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-field">
      <input
        required
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        type={visible ? "text" : "password"}
        minLength="8"
        value={value}
        onChange={onChange}
        placeholder="8+ characters"
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        <span aria-hidden="true">{visible ? "◉" : "◌"}</span>
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
function LandingAuthScreen({ onAuthenticated, showToast, onOpenAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const validationError = validateAuthForm(mode, form);
    if (validationError) {
      setError(validationError);
      showToast({
        type: "error",
        title: "Check your details",
        message: validationError,
      });
      setSaving(false);
      return;
    }
    try {
      const result = await apiRequest(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (mode === "register") {
        setMode("login");
        setError("Account created. Please log in.");
        showToast({
          type: "success",
          title: "Account created",
          message: "You can now log in to Sweety.",
        });
      } else {
        localStorage.setItem("sweety_token", result.token);
        showToast({
          type: "success",
          title: "Welcome back",
          message: "Your glucose record is ready.",
        });
        onAuthenticated(result.user);
      }
    } catch (requestError) {
      setError(requestError.message);
      showToast({
        type: "error",
        title: "Login failed",
        message: requestError.message,
      });
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <Logo />
        <div className="landing-nav-links">
          <a href="#why-sweety">Why Sweety</a>
          <a href="#how-it-works">How it works</a>
          <a href="#privacy">Privacy</a>
        </div>
        <a
          className="landing-nav-login"
          href="#account"
          onClick={(event) => {
            event.preventDefault();
            onOpenAuth();
          }}
        >
          Log in <span>↗</span>
        </a>
      </nav>
      <div className="landing-layout">
        <section className="landing-story">
          <div className="landing-hero" id="why-sweety">
            <span className="eyebrow-pill">
              <i /> A calmer way to care for your numbers
            </span>
            <h1>
              Your daily glucose record, <em>made clear.</em>
            </h1>
            <p className="landing-lede">
              Sweety turns small daily check-ins into a simple picture you can
              understand, return to, and share with confidence.
            </p>
            <div className="landing-actions">
              <a
                className="button button-dark"
                href="#account"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenAuth();
                }}
              >
                Start your record <span>→</span>
              </a>
              <a className="text-link" href="#how-it-works">
                See how it works <span>↓</span>
              </a>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars">
                <span>J</span>
                <span>M</span>
                <span>A</span>
              </div>
              <p>
                <b>Built for consistency.</b>
                <br />
                Four gentle check-ins, one clear view.
              </p>
            </div>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="graphic-orbit orbit-a" />
            <div className="graphic-orbit orbit-b" />
            <div className="graphic-card">
              <div className="graphic-card-head">
                <span>Today’s rhythm</span>
                <b>Dec 22</b>
              </div>
              <div className="graphic-reading">
                <strong>110</strong>
                <span>
                  mg/dl<em>in range</em>
                </span>
              </div>
              <svg viewBox="0 0 360 120" preserveAspectRatio="none">
                <path
                  className="graphic-grid-line"
                  d="M0 28H360M0 60H360M0 92H360"
                />
                <path
                  className="graphic-line"
                  d="M0 83 C28 79 40 56 67 66 S105 82 133 55 S163 26 191 49 S222 79 248 63 S288 38 311 49 S342 27 360 16"
                />
                <circle cx="191" cy="49" r="5" />
                <circle cx="360" cy="16" r="5" />
              </svg>
              <div className="graphic-labels">
                <span>Morning</span>
                <span>After lunch</span>
                <span>Evening</span>
              </div>
            </div>
            <div className="graphic-status">
              <span>✓</span>
              <div>
                <b>3 readings logged</b>
                <small>Your day is taking shape</small>
              </div>
            </div>
          </div>
          <div className="landing-preview">
            <div className="preview-heading">
              <div>
                <span className="overline">A calmer dashboard</span>
                <h2>Know your day at a glance.</h2>
              </div>

              <span className="preview-av">Today · Dec 22</span>
            </div>
            <div className="preview-stats">
              <div>
                <span>Daily average</span>
                <b>
                  110 <small>mg/dl</small>
                </b>
                <i>↗ 4.2%</i>
              </div>
              <div>
                <span>Readings logged</span>
                <b>
                  3 <small>/ 4</small>
                </b>
                <div className="preview-progress">
                  <i />
                </div>
              </div>
              <div>
                <span>Daily range</span>
                <b>92–128</b>
                <em>Looking steady</em>
              </div>
            </div>
            <div className="preview-line">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="landing-features">
            <div className="section-intro">
              <span className="overline">Designed for real life</span>
              <h2>Less admin. More awareness.</h2>
            </div>
            <div className="feature-grid">
              <article>
                <span className="feature-icon mint-icon">◷</span>
                <h3>Four moments, made simple</h3>
                <p>
                  Morning, breakfast, lunch, and dinner slots keep your record
                  easy to follow.
                </p>
              </article>
              <article>
                <span className="feature-icon peach-icon">✦</span>
                <h3>See patterns, not noise</h3>
                <p>
                  Daily, monthly, and month-to-date summaries give your numbers
                  context.
                </p>
              </article>
              <article>
                <span className="feature-icon lavender-icon">⌁</span>
                <h3>Your record stays yours</h3>
                <p>
                  A private account keeps every reading scoped to your own
                  health journey.
                </p>
              </article>
              <article>
                <span className="feature-icon sky-icon">↗</span>
                <h3>Ready when you are</h3>
                <p>
                  A gentle, low-friction routine that fits around the rest of
                  your day.
                </p>
              </article>
            </div>
          </div>
          <div className="landing-steps" id="how-it-works">
            <div className="section-intro">
              <span className="overline">A small ritual</span>
              <h2>Four steps to a clearer day.</h2>
            </div>
            <div className="steps-grid">
              <div>
                <b>01</b>
                <h3>Log a reading</h3>
                <p>
                  Add a value in seconds, with the moment and date already
                  organized.
                </p>
              </div>
              <div>
                <b>02</b>
                <h3>Build the picture</h3>
                <p>
                  Your dashboard turns separate check-ins into useful daily
                  context.
                </p>
              </div>
              <div>
                <b>03</b>
                <h3>Notice what matters</h3>
                <p>
                  Use trends to have more informed conversations with your care
                  team.
                </p>
              </div>
              <div>
                <b>04</b>
                <h3>Keep moving forward</h3>
                <p>
                  Return each day and build a record that gets more useful over
                  time.
                </p>
              </div>
            </div>
          </div>
          <footer className="landing-footer" id="privacy">
            <span>✦ Sweety</span>
            <p>Made for steadier, more informed days.</p>
            <span>Private by design · 2026</span>
          </footer>
        </section>
        <section className="landing-account" id="account">
          <div className="account-card">
            <div className="account-top">
              <span className="account-kicker">Your private space</span>
              <span className="secure-badge">● Secure</span>
            </div>
            <div className="auth-intro">
              <h2>
                {mode === "login" ? "Welcome back." : "Begin your record."}
              </h2>
              <p>
                {mode === "login"
                  ? "Log in to continue your daily check-in."
                  : "Create an account and make your readings work for you."}
              </p>
            </div>
            <div className="auth-tabs">
              <button
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Log in
              </button>
              <button
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                Create account
              </button>
            </div>
            <form className="auth-form" onSubmit={submit} noValidate>
              {mode === "register" && (
                <label>
                  Your name
                  <input
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jane Doe"
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  required
                  autoComplete="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Password
                <PasswordField
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  mode={mode}
                />
              </label>
              {error && (
                <p
                  className={error.startsWith("Account") ? "success" : "error"}
                  role="alert"
                >
                  {error}
                </p>
              )}
              <button
                className="button button-dark full-width"
                disabled={saving}
              >
                {saving
                  ? "Please wait..."
                  : mode === "login"
                    ? "Continue to Sweety →"
                    : "Create my account →"}
              </button>
            </form>
            <p className="fine-print">
              By continuing, you agree to keep your health record private and
              secure.
            </p>
          </div>
          <div className="account-note">
            <span>✦</span>
            <p>
              <b>A softer way to stay consistent.</b>
              <br />
              No judgment, just a clearer record of your day.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
function ConfirmModal({ reading, onCancel, onConfirm, busy }) {
  if (!reading) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onCancel}>
      <section
        className="confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="confirm-icon">!</div>
        <div>
          <span className="overline">Remove reading</span>
          <h2 id="delete-title">Delete this reading?</h2>
          <p>
            This will remove the <b>{reading.slotLabel}</b> reading of{" "}
            <b>{reading.value} mg/dl</b>. This action cannot be undone.
          </p>
        </div>
        <div className="confirm-actions">
          <button
            className="button button-quiet"
            onClick={onCancel}
            disabled={busy}
          >
            Keep it
          </button>
          <button
            className="button button-danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Deleting..." : "Delete reading"}
          </button>
        </div>
      </section>
    </div>
  );
}

function AuthScreen({ onAuthenticated, showToast, onBack }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const validationError = validateAuthForm(mode, form);
    if (validationError) {
      setError(validationError);
      showToast({
        type: "error",
        title: "Check your details",
        message: validationError,
      });
      setSaving(false);
      return;
    }
    try {
      const result = await apiRequest(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (mode === "register") {
        setMode("login");
        setError("Account created. Please log in.");
        showToast({
          type: "success",
          title: "Account created",
          message: "You can now log in to Sweety.",
        });
      } else {
        localStorage.setItem("sweety_token", result.token);
        showToast({
          type: "success",
          title: "Welcome back",
          message: "Your glucose record is ready.",
        });
        onAuthenticated(result.user);
      }
    } catch (requestError) {
      setError(requestError.message);
      showToast({
        type: "error",
        title: "Login failed",
        message: requestError.message,
      });
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-top">
          <button
            className="auth-home-logo"
            onClick={onBack}
            aria-label="Return to Sweety homepage"
          >
            <Logo />
          </button>
          <span className="status-dot">Private & secure</span>
        </div>
        <div className="auth-copy">
          <span className="overline">Your health, in focus</span>
          <h1>
            Make sense of
            <br />
            <em>every reading.</em>
          </h1>
          <p>
            A gentle, simple space to track your glucose and understand your
            day.
          </p>
        </div>
        <div className="visual-card">
          <div className="visual-card-head">
            <span>Today’s average</span>
            <span className="sparkle">✦</span>
          </div>
          <strong>
            118 <small>mg/dl</small>
          </strong>
          <div className="mini-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <span className="visual-note">Your record, beautifully clear.</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-panel-inner">
          <button className="auth-back" onClick={onBack}>
            ← Back to home
          </button>
          <div className="mobile-logo">
            <Logo />
          </div>
          <div className="auth-intro">
            <span className="overline">Welcome to Sweety</span>
            <h2>
              {mode === "login" ? "Good to see you." : "Start your record."}
            </h2>
            <p>
              {mode === "login"
                ? "Log in to continue your daily check-in."
                : "Create an account and make your readings work for you."}
            </p>
          </div>
          <div className="auth-tabs">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Log in
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Create account
            </button>
          </div>
          <form className="auth-form" onSubmit={submit} noValidate>
            {mode === "register" && (
              <label>
                Your name
                <input
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jane Doe"
                />
              </label>
            )}
            <label>
              Email address
              <input
                required
                autoComplete="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <PasswordField
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                mode={mode}
              />
            </label>
            {error && (
              <p
                className={error.startsWith("Account") ? "success" : "error"}
                role="alert"
              >
                {error}
              </p>
            )}
            <button className="button button-dark full-width" disabled={saving}>
              {saving
                ? "Please wait..."
                : mode === "login"
                  ? "Continue to Sweety →"
                  : "Create my account →"}
            </button>
          </form>
          <p className="fine-print">
            By continuing, you agree to keep your health record private and
            secure.
          </p>
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value, suffix, tone = "" }) {
  return (
    <div className={`stat-card ${tone}`}>
      <span>{label}</span>
      <strong>
        {value ?? "—"}
        {value !== null && value !== undefined && suffix && (
          <small>{suffix}</small>
        )}
      </strong>
    </div>
  );
}
function ReportCard({ title, report, range }) {
  const summary = report?.summary;
  return (
    <section className="report-card">
      <div className="report-head">
        <div>
          <span className="overline">Summary</span>
          <h3>{title}</h3>
        </div>
        <span className="range-label">{range}</span>
      </div>
      <div className="report-metrics">
        <div>
          <span>Highest</span>
          <b>
            {summary?.highest ?? "—"}
            {summary?.highest != null && " mg/dl"}
          </b>
        </div>
        <div>
          <span>Lowest</span>
          <b>
            {summary?.lowest ?? "—"}
            {summary?.lowest != null && " mg/dl"}
          </b>
        </div>
        <div>
          <span>Average</span>
          <b>
            {summary?.average ?? "—"}
            {summary?.average != null && " mg/dl"}
          </b>
        </div>
      </div>
      {summary?.empty || !summary ? (
        <p className="empty-state">
          {summary ? "No readings in this range yet." : "Loading report..."}
        </p>
      ) : (
        <p className="report-footnote">
          {summary.count} reading{summary.count === 1 ? "" : "s"} in this range
        </p>
      )}
    </section>
  );
}
function GlucoseChart({ report }) {
  const data = report?.readings || [];
  const [activePointId, setActivePointId] = useState(null);
  useEffect(() => {
    if (activePointId == null) return undefined;
    const dismissTooltip = (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".chart-point-hit-area"))
        return;
      setActivePointId(null);
    };
    document.addEventListener("pointerdown", dismissTooltip);
    return () => document.removeEventListener("pointerdown", dismissTooltip);
  }, [activePointId]);
  if (!data.length)
    return (
      <section className="chart-card">
        <div className="chart-head">
          <div>
            <span className="overline">Insights</span>
            <h2>Glucose trend</h2>
          </div>
          <span className="chart-period">Month to date</span>
        </div>
        <div className="chart-empty">
          No readings in this period yet. Add readings to see your trend.
        </div>
      </section>
    );
  const values = data.map((reading) => reading.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const min = Math.max(0, rawMin - 10);
  const max = rawMax + 10;
  const width = 760;
  const height = 250;
  const left = 48;
  const right = 18;
  const top = 20;
  const bottom = 42;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const points = data.map((reading, index) => ({
    ...reading,
    x:
      data.length === 1
        ? left + chartWidth / 2
        : left + (index / (data.length - 1)) * chartWidth,
    y: top + ((max - reading.value) / (max - min || 1)) * chartHeight,
  }));
  const path = points
    .map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`)
    .join(" ");
  const dateGroups = data.reduce((groups, reading, index) => {
    const dateKey = reading.date.slice(0, 10);
    const current = groups[groups.length - 1];
    if (current?.dateKey === dateKey) {
      current.end = index;
    } else {
      groups.push({ dateKey, start: index, end: index });
    }
    return groups;
  }, []);
  const dateLabels = dateGroups.map((group) => ({
    dateKey: group.dateKey,
    x: (points[group.start].x + points[group.end].x) / 2,
    label: formatDate(group.dateKey).replace(/, \d{4}$/, ""),
  }));
  const grid = [0, 0.5, 1].map((ratio) => ({
    y: top + ratio * chartHeight,
    value: Math.round(max - ratio * (max - min)),
  }));
  const activePoint = points.find((point) => point.id === activePointId);
  const tooltipWidth = 190;
  const tooltipHeight = 52;
  const tooltipX = activePoint
    ? Math.min(
        Math.max(activePoint.x - tooltipWidth / 2, 4),
        width - tooltipWidth - 4,
      )
    : 0;
  const tooltipY = activePoint
    ? activePoint.y > tooltipHeight + 18
      ? activePoint.y - tooltipHeight - 12
      : activePoint.y + 12
    : 0;
  const togglePoint = (point) => {
    setActivePointId((current) => (current === point.id ? null : point.id));
  };
  return (
    <section className="chart-card">
      <div className="chart-head">
        <div>
          <span className="overline">Insights</span>
          <h2>Glucose trend</h2>
          <p>See how your readings move across the selected month.</p>
        </div>
        <span className="chart-period">Month to date</span>
      </div>
      <div className="chart-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Glucose readings trend chart"
        >
          <defs>
            <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#79ad87" stopOpacity=".26" />
              <stop offset="100%" stopColor="#79ad87" stopOpacity="0" />
            </linearGradient>
          </defs>
          {grid.map((line) => (
            <g key={line.y}>
              <line
                x1={left}
                x2={width - right}
                y1={line.y}
                y2={line.y}
                className="chart-grid-line"
              />
              <text x="0" y={line.y + 4} className="chart-axis-label">
                {line.value}
              </text>
            </g>
          ))}
          <path
            d={`${path} L ${points[points.length - 1].x} ${top + chartHeight} L ${points[0].x} ${top + chartHeight} Z`}
            fill="url(#chart-fill)"
          />
          <path d={path} className="chart-line" fill="none" />
          {points.map((point) => (
            <g key={point.id}>
              <circle
                cx={point.x}
                cy={point.y}
                r="5"
                className="chart-point-halo"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="3.5"
                className="chart-point"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="12"
                className="chart-point-hit-area"
                role="button"
                tabIndex="0"
                aria-label={`${point.value} mg/dl on ${formatDate(point.date)}${point.slotLabel ? `, ${point.slotLabel}` : ""}`}
                onClick={() => togglePoint(point)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    togglePoint(point);
                  }
                }}
              />
            </g>
          ))}
          {activePoint && (
            <g className="chart-tooltip" pointerEvents="none">
              <rect
                x={tooltipX}
                y={tooltipY}
                width={tooltipWidth}
                height={tooltipHeight}
                rx="10"
                className="chart-tooltip-bg"
              />
              <text
                x={tooltipX + 12}
                y={tooltipY + 19}
                className="chart-tooltip-title"
              >
                {formatDate(activePoint.date)}
              </text>
              <text
                x={tooltipX + 12}
                y={tooltipY + 39}
                className="chart-tooltip-value"
              >
                {activePoint.value} mg/dl
                {activePoint.slotLabel ? ` · ${activePoint.slotLabel}` : ""}
              </text>
            </g>
          )}
          {dateLabels.map((date) => (
            <text
              key={date.dateKey}
              x={date.x}
              y={height - 12}
              textAnchor="middle"
              className="chart-date-label"
            >
              {date.label}
            </text>
          ))}
        </svg>
      </div>
      <div className="chart-legend">
        <span>
          <i /> Glucose value (mg/dl)
        </span>
        <span>
          {data.length} data point{data.length === 1 ? "" : "s"}
        </span>
      </div>
    </section>
  );
}

function Dashboard({ user, onLogout, showToast }) {
  const [selectedDate, setSelectedDate] = useState(today());
  const [readings, setReadings] = useState([]);
  const [reports, setReports] = useState({});
  const [loggedDates, setLoggedDates] = useState([]);
  const [editing, setEditing] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const ranges = useMemo(
    () => ({
      daily: formatDate(selectedDate),
      monthToDate: `${selectedDate.slice(0, 7)}-01 – ${selectedDate}`,
      monthly: "Previous month",
    }),
    [selectedDate],
  );
  const isSelectedToday = selectedDate === today();
  const dailyTitle = isSelectedToday ? "Today" : formatDate(selectedDate);
  const dailyContext = isSelectedToday
    ? "today"
    : `on ${formatDate(selectedDate)}`;
  async function refresh() {
    try {
      setError("");
      const [list, daily, monthToDate, monthly] = await Promise.all([
        apiRequest(`/readings?from=${selectedDate}&to=${selectedDate}`),
        apiRequest(`/reports/daily?date=${selectedDate}`),
        apiRequest(`/reports/month-to-date?date=${selectedDate}`),
        apiRequest(`/reports/monthly?date=${selectedDate}`),
      ]);
      setReadings(list.readings);
      setReports({ daily, monthToDate, monthly });
    } catch (requestError) {
      setError(requestError.message);
    }
  }
  useEffect(() => {
    refresh();
  }, [selectedDate]);
  useEffect(() => {
    const start = new Date();
    start.setFullYear(start.getFullYear() - 1, 0, 1);
    apiRequest(
      `/readings?from=${start.toISOString().slice(0, 10)}&to=${today()}`,
    )
      .then((result) =>
        setLoggedDates([
          ...new Set(result.readings.map((reading) => reading.date)),
        ]),
      )
      .catch(() => {});
  }, []);
  async function deleteReading() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await apiRequest(`/readings/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await refresh();
      showToast({
        type: "success",
        title: "Reading deleted",
        message: "The reading was removed from your daily log.",
      });
    } catch (e) {
      setError(e.message);
      showToast({
        type: "error",
        title: "Could not delete reading",
        message: e.message,
      });
    } finally {
      setDeleteBusy(false);
    }
  }
  function logout() {
    showToast({
      type: "success",
      title: "Signed out",
      message: "Your session has been safely closed.",
    });
    localStorage.removeItem("sweety_token");
    onLogout();
  }
  function goToSection(section) {
    setActiveSection(section);
    document
      .getElementById(section)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function openCreateForm() {
    setEditing(null);
    setIsFormOpen(true);
  }
  function openEditForm(reading) {
    setEditing(reading);
    setIsFormOpen(true);
  }
  function closeForm() {
    setEditing(null);
    setIsFormOpen(false);
  }
  const dailySummary = reports.daily?.summary;
  const reportLoading = !dailySummary;
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-label">Workspace</div>
        <nav>
          <button
            className={`nav-item ${activeSection === "overview" ? "active" : ""}`}
            onClick={() => goToSection("overview")}
          >
            <span>◈</span>Overview
          </button>
          <button
            className={`nav-item ${activeSection === "history" ? "active" : ""}`}
            onClick={() => goToSection("history")}
          >
            <span>◷</span>Reading history
          </button>
          <button
            className={`nav-item ${activeSection === "insights" ? "active" : ""}`}
            onClick={() => goToSection("insights")}
          >
            <span>⌁</span>Insights
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="tip-card">
            <span className="tip-icon">✦</span>
            <b>Small steps add up.</b>
            <p>Consistency is more useful than perfection.</p>
          </div>
          <div className="profile">
            <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
            <div>
              <b>{user.name}</b>
              <span>{user.email}</span>
            </div>
            <button onClick={logout} aria-label="Log out">
              ↗
            </button>
          </div>
        </div>
      </aside>
      <section className="main-content">
        <header className="topbar">
          <div>
            <span className="mobile-only">
              <Logo compact />
            </span>
            <span className="breadcrumb">
              Overview <i>/</i> Daily record
            </span>
          </div>
          <div className="topbar-actions">
            <DatePicker
              value={selectedDate}
              onChange={setSelectedDate}
              markedDates={loggedDates}
            />
          </div>
        </header>
        <div className="content-wrap">
          <div id="overview" className="welcome-row">
            <div>
              <span className="overline">{formatDate(selectedDate)}</span>
              <h1>
                Good morning, {user.name.split(" ")[0]}{" "}
                <span className="wave">✦</span>
              </h1>
              <p>Here’s a calm look at your glucose record.</p>
            </div>
            <button className="button button-dark" onClick={openCreateForm}>
              ＋ Add reading
            </button>
          </div>
          {error && (
            <p className="error banner" role="alert">
              {error}
            </p>
          )}
          <section className="hero-summary">
            <div>
              <span className="overline light">Daily overview</span>
              <h2>
                {reportLoading
                  ? "Loading your day."
                  : dailySummary.empty
                    ? "A fresh day starts here."
                    : "You’re building a clear picture."}
              </h2>
              <p>
                {reportLoading
                  ? "Gathering your latest readings."
                  : dailySummary.empty
                    ? "Add your first reading to see your daily rhythm."
                    : `You have ${dailySummary.count} reading${dailySummary.count === 1 ? "" : "s"} recorded for this day.`}
              </p>
            </div>
            <div className="hero-number">
              <span>Daily average</span>
              <strong>
                {dailySummary?.average ?? "—"}
                <small>{dailySummary?.average != null && " mg/dl"}</small>
              </strong>
            </div>
            <div className="hero-orb">✦</div>
          </section>
          <div className="stat-grid">
            <StatCard
              label={`Highest ${dailyContext}`}
              value={dailySummary?.highest}
              suffix="mg/dl"
              tone="peach"
            />
            <StatCard
              label={`Lowest ${dailyContext}`}
              value={dailySummary?.lowest}
              suffix="mg/dl"
              tone="mint"
            />
            <StatCard
              label="Readings logged"
              value={dailySummary?.count ?? 0}
              suffix="/ 4"
              tone="lavender"
            />
            <StatCard
              label="Month to date"
              value={reports.monthToDate?.summary?.count ?? 0}
              suffix="readings"
              tone="sand"
            />
          </div>
          <div id="history" className="primary-grid">
            <section className="panel readings-panel">
              <div className="panel-head">
                <div>
                  <span className="overline">Daily log</span>
                  <h2>Readings for {formatDate(selectedDate)}</h2>
                </div>
                <span className="count-badge">{readings.length} / 4</span>
              </div>
              {readings.length === 0 ? (
                <div className="empty-box">
                  <span>✧</span>
                  <b>No readings yet</b>
                  <p>Your day is waiting for its first entry.</p>
                </div>
              ) : (
                <div className="reading-table">
                  <div className="table-header">
                    <span>Time slot</span>
                    <span>Glucose</span>
                    <span>Recorded</span>
                    <span />
                  </div>
                  {readings.map((reading) => (
                    <div className="reading-row" key={reading.id}>
                      <div className="slot-cell">
                        <span className="slot-dot" />
                        <b>{reading.slotLabel}</b>
                      </div>
                      <strong>
                        {reading.value} <small>mg/dl</small>
                      </strong>
                      <span className="muted-cell">
                        {new Date(reading.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <div className="row-actions">
                        <button onClick={() => openEditForm(reading)}>
                          Edit
                        </button>
                        <button
                          className="danger-link"
                          onClick={() => setDeleteTarget(reading)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          <div id="insights" className="reports-heading">
            <div>
              <span className="overline">Your trends</span>
              <h2>Reports at a glance</h2>
            </div>
            <span className="muted-cell">Updated just now</span>
          </div>
          <div className="report-grid">
            <ReportCard
              title={dailyTitle}
              report={reports.daily}
              range={ranges.daily}
            />
            <ReportCard
              title="Month to date"
              report={reports.monthToDate}
              range={ranges.monthToDate}
            />
            <ReportCard
              title="Previous month"
              report={reports.monthly}
              range={ranges.monthly}
            />
          </div>
          <GlucoseChart report={reports.monthToDate} />
          {reports.daily?.readings?.length > 0 && (
            <section className="panel details-panel">
              <div className="panel-head">
                <div>
                  <span className="overline">Details</span>
                  <h2>
                    {isSelectedToday
                      ? "Today’s readings"
                      : `Readings for ${formatDate(selectedDate)}`}
                  </h2>
                </div>
              </div>
              <div className="detail-grid">
                {reports.daily.readings.map((reading) => (
                  <div className="detail-card" key={reading.id}>
                    <span>{reading.slotLabel}</span>
                    <b>
                      {reading.value} <small>mg/dl</small>
                    </b>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
      {isFormOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={closeForm}
        >
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reading-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="overline">Daily entry</span>
                <h2 id="reading-modal-title">
                  {editing ? "Edit reading" : "Add a reading"}
                </h2>
                <p>{formatDate(selectedDate)} · Keep your record up to date.</p>
              </div>
              <button
                className="modal-close"
                onClick={closeForm}
                aria-label="Close reading form"
              >
                ×
              </button>
            </div>
            <ReadingForm
              date={selectedDate}
              editing={editing}
              markedDates={loggedDates}
              onCancel={closeForm}
              onSaved={(savedDate) => {
                if (savedDate)
                  setLoggedDates((dates) =>
                    dates.includes(savedDate) ? dates : [...dates, savedDate],
                  );
                const wasEditing = Boolean(editing);
                closeForm();
                refresh();
                showToast({
                  type: "success",
                  title: wasEditing ? "Reading updated" : "Reading added",
                  message: wasEditing
                    ? "Your change has been saved."
                    : "Your new reading is in today’s log.",
                });
              }}
            />
          </section>
        </div>
      )}
      <ConfirmModal
        reading={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deleteReading}
        busy={deleteBusy}
      />
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [toast, setToast] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const showToast = (nextToast) => setToast({ ...nextToast, id: Date.now() });
  useEffect(() => {
    const token = localStorage.getItem("sweety_token");
    if (!token) {
      setCheckingSession(false);
      return;
    }
    apiRequest("/auth/me")
      .then((result) => setUser(result.user))
      .catch(() => localStorage.removeItem("sweety_token"))
      .finally(() => setCheckingSession(false));
  }, []);
  if (checkingSession)
    return (
      <div className="session-loading">
        <Logo />
        <span>Restoring your secure session...</span>
      </div>
    );
  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      {user ? (
        <Dashboard
          user={user}
          onLogout={() => setUser(null)}
          showToast={showToast}
        />
      ) : showAuth ? (
        <AuthScreen
          onAuthenticated={setUser}
          showToast={showToast}
          onBack={() => setShowAuth(false)}
        />
      ) : (
        <LandingAuthScreen
          onAuthenticated={setUser}
          showToast={showToast}
          onOpenAuth={() => setShowAuth(true)}
        />
      )}
    </>
  );
}
