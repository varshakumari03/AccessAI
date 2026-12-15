
import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertCircle, ArrowUpRight, CheckCircle2,
  ChevronRight, CircleHelp, ExternalLink, Eye, FileSearch,
  Gauge, History, LoaderCircle, ScanLine, ShieldCheck,
  Sparkles, Type, WandSparkles, RefreshCw, Globe,
  TrendingUp, Clock3, MousePointer2
} from "lucide-react";
import "./styles.css";

// Production backend URL
const API = "https://accessai-backend-r1q2.onrender.com/api";

const impactClass = (impact) => `impact ${impact || "moderate"}`;

function scoreLabel(score = 0) {
  if (score >= 90) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 40) return "Needs improvement";
  return "Critical";
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  return new Date(value).toLocaleString();
}

export default function App() {
  const [url, setUrl] = useState("https://example.com");
  const [loading, setLoading] = useState(false);
  const [scan, setScan] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const [selected, setSelected] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [fontSize, setFontSize] = useState(16);
  const [highContrast, setHighContrast] = useState(false);

  const [beforeScanId, setBeforeScanId] = useState("");
  const [afterScanId, setAfterScanId] = useState("");

  async function loadHistory() {
    try {
      const response = await fetch(`${API}/scans`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load scan history");
      }

      setHistory(data.scans || []);
    } catch (err) {
      console.error("History error:", err);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function runScan(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setScan(null);
    setSelected(null);
    setRecommendation(null);

    try {
      const response = await fetch(`${API}/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Scan failed");
      }

      setScan(data);
      setSelected(data.issues?.[0] || null);
      await loadHistory();
    } catch (err) {
      setError(
        err.message || "Could not connect to the API. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function explainIssue(issue) {
    setSelected(issue);
    setRecommendation(null);
    setAiLoading(true);

    try {
      const response = await fetch(`${API}/recommendation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issue,
          pageUrl: scan?.url
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Recommendation failed");
      }

      setRecommendation(data);
    } catch (err) {
      setRecommendation({
        provider: "AI guidance unavailable",
        explanation: err.message,
        fix: "Check the backend and try again.",
        example: ""
      });
    } finally {
      setAiLoading(false);
    }
  }

  const issueCount = scan?.summary?.affectedElements ?? 0;

  const grouped = useMemo(() => {
    const counts = {
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0
    };

    scan?.issues?.forEach((issue) => {
      const impact = issue.impact || "moderate";
      counts[impact] = (counts[impact] || 0) + (issue.count || 0);
    });

    return counts;
  }, [scan]);

  useEffect(() => {
    if (history.length < 2) return;

    const sorted = [...history].sort(
      (a, b) =>
        new Date(b.scannedAt || b.createdAt) -
        new Date(a.scannedAt || a.createdAt)
    );

    const latest = sorted[0];

    const previous = sorted.find(
      (item) => item._id !== latest._id && item.url === latest.url
    );

    if (previous) {
      setBeforeScanId((current) => current || previous._id);
      setAfterScanId((current) => current || latest._id);
    }
  }, [history]);

  const comparison = useMemo(() => {
    const before = history.find((item) => item._id === beforeScanId);
    const after = history.find((item) => item._id === afterScanId);

    if (!before || !after || before._id === after._id) return null;
    if (before.url !== after.url) return null;

    const getCounts = (issues = []) => {
      const counts = {};

      issues.forEach((issue) => {
        if (!issue.id) return;
        counts[issue.id] =
          (counts[issue.id] || 0) + (Number(issue.count) || 0);
      });

      return counts;
    };

    const oldCounts = getCounts(before.issues);
    const newCounts = getCounts(after.issues);

    const ids = new Set([
      ...Object.keys(oldCounts),
      ...Object.keys(newCounts)
    ]);

    let resolvedRules = 0;
    let partiallyResolvedRules = 0;
    let newRules = 0;
    let unchangedRules = 0;
    let reducedElements = 0;
    let increasedElements = 0;

    ids.forEach((id) => {
      const oldCount = oldCounts[id] || 0;
      const newCount = newCounts[id] || 0;

      if (oldCount > 0 && newCount === 0) {
        resolvedRules++;
      } else if (
        oldCount > 0 &&
        newCount > 0 &&
        newCount < oldCount
      ) {
        partiallyResolvedRules++;
      } else if (oldCount === 0 && newCount > 0) {
        newRules++;
      } else if (oldCount === newCount && oldCount > 0) {
        unchangedRules++;
      }

      reducedElements += Math.max(0, oldCount - newCount);
      increasedElements += Math.max(0, newCount - oldCount);
    });

    const beforeScore = Number(before.score) || 0;
    const afterScore = Number(after.score) || 0;
    const scoreDifference = afterScore - beforeScore;

    const scoreChangePercentage = beforeScore > 0
      ? Number(((scoreDifference / beforeScore) * 100).toFixed(1))
      : null;

    const remaining = Object.values(newCounts).reduce(
      (total, count) => total + count,
      0
    );

    return {
      before,
      after,
      beforeScore,
      afterScore,
      scoreDifference,
      scoreChangePercentage,
      resolvedRules,
      partiallyResolvedRules,
      newRules,
      unchangedRules,
      reducedElements,
      increasedElements,
      remaining
    };
  }, [history, beforeScanId, afterScanId]);

  return (
    <div
      className={`app ${highContrast ? "high-contrast" : ""}`}
      style={{ "--preview-font": `${fontSize}px` }}
    >
      <aside className="sidebar">
        <a className="brand" href="#top">
          <div className="brand-icon"><Eye size={23} /></div>
          <div className="brand-copy">
            <strong>AccessAI</strong>
            <small>ACCESSIBILITY INTELLIGENCE</small>
          </div>
        </a>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation" aria-label="Main navigation">
          <a className="nav-item active" href="#top">
            <ScanLine size={18} /> Website auditor
          </a>
          <a className="nav-item" href="#results">
            <Activity size={18} /> Scan results
          </a>
          <a className="nav-item" href="#comparison">
            <TrendingUp size={18} /> Comparison
          </a>
          <a className="nav-item" href="#history">
            <History size={18} /> Scan history
          </a>
        </nav>

        <div className="sidebar-spacer" />

        <div className="help-card">
          <div className="help-icon"><ShieldCheck size={19} /></div>
          <strong>Make the web inclusive</strong>
          <p>
            Small improvements can make digital experiences better for everyone.
          </p>
          <a
            href="https://www.w3.org/WAI/standards-guidelines/wcag/"
            target="_blank"
            rel="noreferrer"
          >
            Explore WCAG <ArrowUpRight size={14} />
          </a>
        </div>

        <div className="workspace-profile">
          <div className="profile-avatar">A</div>
          <div>
            <strong>AccessAI Workspace</strong>
            <small>Accessibility Audit Platform</small>
          </div>
        </div>
      </aside>

      <main className="main" id="top">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>Website auditor</strong>
          </div>

          <div className="topbar-status">
            <span className="status-dot" />
            Scanner ready
            <span className="version-pill">MVP · v1.0</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} /> AI-POWERED ACCESSIBILITY PLATFORM
              </div>

              <h1>
                Make the web accessible <span>to everyone.</span>
              </h1>

              <p>
                Discover accessibility barriers, understand their impact,
                and get practical AI-powered guidance to improve your website.
              </p>
            </div>

            <div className="welcome-art" aria-hidden="true">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-icon"><ShieldCheck size={43} /></div>
              <Sparkles className="art-spark spark-one" size={20} />
              <Eye className="art-spark spark-two" size={22} />
            </div>
          </section>

          <section className="scan-card">
            <div className="scan-card-heading">
              <div className="scan-heading-icon"><Globe size={21} /></div>
              <div>
                <span className="mini-label">START A NEW AUDIT</span>
                <h2>Scan your website</h2>
                <p>
                  Enter a public website URL to run an automated accessibility check.
                </p>
              </div>
            </div>

            <form className="scan-form" onSubmit={runScan}>
              <label className="url-input">
                <Globe size={18} />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  required
                  aria-label="Website URL"
                />
              </label>

              <button
                className="primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="spin" size={18} />
                    Scanning website
                  </>
                ) : (
                  <>
                    <ScanLine size={18} />
                    Start scan
                    <ArrowUpRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="scan-footnote">
              <ShieldCheck size={15} />
              Only scan websites you own or have permission to test. Public pages only.
            </div>

            {error && (
              <div className="error" role="alert">
                <AlertCircle size={17} /> {error}
              </div>
            )}
          </section>

          {loading && (
            <div className="loading-panel">
              <div className="loading-icon">
                <LoaderCircle className="spin" size={25} />
              </div>
              <div>
                <strong>Analyzing your website</strong>
                <p>
                  Loading the page and checking accessibility rules.
                  This may take a little while.
                </p>
              </div>
            </div>
          )}

          {scan && (
            <section id="results" className="results-section">
              <div className="section-heading-row">
                <div>
                  <div className="eyebrow">YOUR AUDIT REPORT</div>
                  <h2>{scan.pageTitle || "Website scan results"}</h2>
                  <p className="muted">
                    <Globe size={14} /> {scan.url}
                  </p>
                </div>

                <span className="complete-pill">
                  <CheckCircle2 size={15} /> Scan completed
                </span>
              </div>

              <div className="metrics-grid">
                <article className="metric-card score-metric">
                  <div className="metric-top">
                    <span>Accessibility score</span>
                    <Gauge size={18} />
                  </div>

                  <div className="score-line">
                    <strong>{scan.score ?? 0}</strong>
                    <span>/100</span>
                  </div>

                  <div className="progress">
                    <i
                      style={{
                        width: `${Math.max(0, Math.min(100, scan.score || 0))}%`
                      }}
                    />
                  </div>

                  <small>{scoreLabel(scan.score)} · Project estimate</small>
                </article>

                <article className="metric-card">
                  <div className="metric-top">
                    <span>Affected elements</span>
                    <AlertCircle size={18} />
                  </div>
                  <strong className="metric-number">{issueCount}</strong>
                  <small>
                    {scan.summary?.violationTypes ?? 0} violation rule types
                  </small>
                </article>

                <article className="metric-card">
                  <div className="metric-top">
                    <span>Rules passed</span>
                    <CheckCircle2 size={18} />
                  </div>
                  <strong className="metric-number">
                    {scan.summary?.passes ?? 0}
                  </strong>
                  <small>Automated checks passed</small>
                </article>

                <article className="metric-card">
                  <div className="metric-top">
                    <span>Manual review</span>
                    <Eye size={18} />
                  </div>
                  <strong className="metric-number">
                    {scan.summary?.incomplete ?? 0}
                  </strong>
                  <small>Checks needing human review</small>
                </article>
              </div>

              <div className="severity-card">
                <div className="severity-heading">
                  <strong>Issue severity overview</strong>
                  <span>By affected element count</span>
                </div>

                <div className="impact-strip">
                  {Object.entries(grouped).map(([key, value]) => (
                    <div className="severity-item" key={key}>
                      <span className={`impact-dot ${key}`} />
                      <span className="severity-name">{key}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="content-grid">
                <section className="panel issues-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Detected accessibility issues</h3>
                      <p>
                        Select an issue to explore its details and suggested fixes.
                      </p>
                    </div>
                    <span className="count-badge">
                      {scan.issues?.length || 0} rules
                    </span>
                  </div>

                  {!scan.issues?.length ? (
                    <div className="empty">
                      <CheckCircle2 size={32} />
                      <strong>No automated violations found</strong>
                      <p>Manual accessibility testing is still recommended.</p>
                    </div>
                  ) : (
                    <div className="issue-list">
                      {scan.issues.map((issue) => (
                        <button
                          type="button"
                          key={issue.id}
                          className={`issue-row ${
                            selected?.id === issue.id ? "selected" : ""
                          }`}
                          onClick={() => explainIssue(issue)}
                        >
                          <span className={`issue-symbol ${issue.impact || "moderate"}`}>
                            <AlertCircle size={17} />
                          </span>

                          <span className="issue-copy">
                            <strong>{issue.help || issue.id}</strong>
                            <small>
                              {issue.id} · {issue.count} affected elements
                            </small>
                          </span>

                          <span className={impactClass(issue.impact)}>
                            {issue.impact || "moderate"}
                          </span>

                          <ChevronRight size={17} className="issue-chevron" />
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="panel detail-panel">
                  <div className="panel-heading">
                    <div>
                      <h3><WandSparkles size={18} /> AI fix assistant</h3>
                      <p>
                        Understand the problem and learn how to address it.
                      </p>
                    </div>
                  </div>

                  {!selected ? (
                    <div className="empty compact">
                      <Sparkles size={29} />
                      <strong>Select an accessibility issue</strong>
                      <p>AI guidance will appear here.</p>
                    </div>
                  ) : (
                    <div className="detail-body">
                      <div className="selected-issue">
                        <span className={impactClass(selected.impact)}>
                          {selected.impact || "moderate"}
                        </span>

                        <h4>{selected.help}</h4>
                        <p>{selected.description}</p>

                        {selected.helpUrl && (
                          <a
                            href={selected.helpUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Read axe rule guidance <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>

                      {aiLoading ? (
                        <div className="ai-loading">
                          <LoaderCircle className="spin" size={19} />
                          Generating recommendation...
                        </div>
                      ) : recommendation ? (
                        <>
                          <div className="ai-label">
                            <Sparkles size={14} />
                            {recommendation.provider || "AI guidance"}
                          </div>

                          <div className="recommendation">
                            <strong>Why it matters</strong>
                            <p>{recommendation.explanation}</p>

                            <strong>Recommended fix</strong>
                            <p>{recommendation.fix}</p>

                            {recommendation.example && (
                              <>
                                <strong>Example</strong>
                                <pre>{recommendation.example}</pre>
                              </>
                            )}

                            {recommendation.verification && (
                              <>
                                <strong>How to verify</strong>
                                <p>{recommendation.verification}</p>
                              </>
                            )}

                            {recommendation.note && (
                              <small>{recommendation.note}</small>
                            )}
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="outline-btn full"
                          onClick={() => explainIssue(selected)}
                        >
                          <Sparkles size={16} />
                          Generate AI recommendation
                        </button>
                      )}

                      <div className="affected">
                        <strong>Example affected elements</strong>

                        {selected.nodes?.slice(0, 3).map((node, index) => (
                          <div className="node" key={index}>
                            <code>
                              {node.target?.join(", ") ||
                                "Element selector unavailable"}
                            </code>

                            <small>
                              {node.failureSummary
                                ?.replace(/\u001b\[[0-9;]*m/g, "")
                                .slice(0, 190)}
                            </small>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </div>

              <div className="disclaimer">
                <CircleHelp size={17} />
                <span>
                  <strong>Research note:</strong> This is a project-specific
                  estimate based on automated axe-core findings, not an
                  official WCAG conformance score. Automated testing cannot
                  identify every accessibility barrier.
                </span>
              </div>
            </section>
          )}

          <section className="comparison-section" id="comparison">
            <div className="section-heading-row">
              <div>
                <div className="eyebrow">MEASURE YOUR PROGRESS</div>
                <h2>Before vs After comparison</h2>
                <p className="section-description">
                  Compare two scans of the same website to track changes
                  after accessibility improvements.
                </p>
              </div>

              <div className="section-heading-icon">
                <TrendingUp size={24} />
              </div>
            </div>

            <div className="panel comparison-panel">
              <div className="comparison-selectors">
                <div>
                  <label htmlFor="before-scan">Before scan</label>
                  <select
                    id="before-scan"
                    value={beforeScanId}
                    onChange={(e) => setBeforeScanId(e.target.value)}
                  >
                    <option value="">Select first scan</option>
                    {history.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.pageTitle || item.url} — {item.score}/100 —{" "}
                        {formatDate(item.scannedAt || item.createdAt)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="after-scan">After scan</label>
                  <select
                    id="after-scan"
                    value={afterScanId}
                    onChange={(e) => setAfterScanId(e.target.value)}
                  >
                    <option value="">Select second scan</option>
                    {history.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.pageTitle || item.url} — {item.score}/100 —{" "}
                        {formatDate(item.scannedAt || item.createdAt)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!comparison ? (
                <div className="comparison-empty">
                  <div className="empty-icon"><FileSearch size={25} /></div>
                  <strong>
                    Select two different scans of the same website
                  </strong>
                  <p>
                    Run the same website scan again after applying fixes,
                    then select both scans here.
                  </p>

                  {beforeScanId &&
                    afterScanId &&
                    beforeScanId !== afterScanId &&
                    history.find((item) => item._id === beforeScanId)?.url !==
                      history.find((item) => item._id === afterScanId)?.url && (
                      <small className="comparison-warning">
                        Please select scans with matching website URLs.
                      </small>
                    )}
                </div>
              ) : (
                <>
                  <div className="comparison-site">
                    <span>Comparing website</span>
                    <strong>{comparison.after.url}</strong>
                  </div>

                  <div className="comparison-metrics">
                    <div className="comparison-metric">
                      <span>Before score</span>
                      <strong>
                        {comparison.beforeScore}<small>/100</small>
                      </strong>
                    </div>

                    <div className="comparison-metric">
                      <span>After score</span>
                      <strong>
                        {comparison.afterScore}<small>/100</small>
                      </strong>
                    </div>

                    <div className="comparison-metric">
                      <span>Score change</span>
                      <strong
                        className={
                          comparison.scoreDifference > 0
                            ? "positive"
                            : comparison.scoreDifference < 0
                              ? "negative"
                              : ""
                        }
                      >
                        {comparison.scoreDifference > 0 ? "+" : ""}
                        {comparison.scoreDifference}
                        <small> pts</small>
                      </strong>
                    </div>

                    <div className="comparison-metric">
                      <span>Rules resolved</span>
                      <strong className="positive">
                        {comparison.resolvedRules}
                      </strong>
                    </div>
                  </div>

                  <div className="comparison-progress">
                    <div className="comparison-progress-heading">
                      <strong>Accessibility score comparison</strong>
                      <span>
                        {comparison.scoreChangePercentage === null
                          ? "Percentage unavailable"
                          : `${
                              comparison.scoreChangePercentage > 0 ? "+" : ""
                            }${comparison.scoreChangePercentage}% change`}
                      </span>
                    </div>

                    <div className="score-compare-row">
                      <span>Before</span>
                      <div className="compare-track">
                        <i
                          style={{ width: `${comparison.beforeScore}%` }}
                        />
                      </div>
                      <strong>{comparison.beforeScore}</strong>
                    </div>

                    <div className="score-compare-row">
                      <span>After</span>
                      <div className="compare-track after">
                        <i
                          style={{ width: `${comparison.afterScore}%` }}
                        />
                      </div>
                      <strong>{comparison.afterScore}</strong>
                    </div>
                  </div>

                  <div className="comparison-summary">
                    <div>
                      <CheckCircle2 size={17} />
                      <span>
                        Fully resolved rules:{" "}
                        <strong>{comparison.resolvedRules}</strong>
                      </span>
                    </div>

                    <div>
                      <Activity size={17} />
                      <span>
                        Partially resolved rules:{" "}
                        <strong>{comparison.partiallyResolvedRules}</strong>
                      </span>
                    </div>

                    <div>
                      <AlertCircle size={17} />
                      <span>
                        Newly introduced rules:{" "}
                        <strong>{comparison.newRules}</strong>
                      </span>
                    </div>

                    <div>
                      <CircleHelp size={17} />
                      <span>
                        Unchanged rules:{" "}
                        <strong>{comparison.unchangedRules}</strong>
                      </span>
                    </div>

                    <div>
                      <CheckCircle2 size={17} />
                      <span>
                        Affected elements reduced:{" "}
                        <strong>{comparison.reducedElements}</strong>
                      </span>
                    </div>

                    <div>
                      <AlertCircle size={17} />
                      <span>
                        Affected elements increased:{" "}
                        <strong>{comparison.increasedElements}</strong>
                      </span>
                    </div>

                    <div>
                      <AlertCircle size={17} />
                      <span>
                        Affected elements remaining:{" "}
                        <strong>{comparison.remaining}</strong>
                      </span>
                    </div>
                  </div>

                  <p className="comparison-note">
                    Comparison uses saved automated scan findings. A reduction
                    in violations does not by itself establish WCAG conformance.
                  </p>
                </>
              )}
            </div>
          </section>

          <section className="adaptive-section">
            <div className="section-heading-row">
              <div>
                <div className="eyebrow">INCLUSIVE EXPERIENCE</div>
                <h2>Adaptive accessibility preview</h2>
                <p className="section-description">
                  Experiment with readability settings and preview their visual effect.
                </p>
              </div>

              <div className="section-heading-icon">
                <Eye size={24} />
              </div>
            </div>

            <div className="adaptive-grid">
              <div className="panel controls-panel">
                <div className="control-heading">
                  <MousePointer2 size={18} /> Preview settings
                </div>

                <label className="control-label" htmlFor="font-range">
                  <Type size={17} />
                  Font size
                  <strong>{fontSize}px</strong>
                </label>

                <input
                  id="font-range"
                  type="range"
                  min="14"
                  max="24"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />

                <div className="range-labels">
                  <span>Smaller</span>
                  <span>Larger</span>
                </div>

                <div className="toggle-row">
                  <div>
                    <strong>High contrast preview</strong>
                    <small>Increase text and background contrast</small>
                  </div>

                  <button
                    type="button"
                    className={`toggle ${highContrast ? "on" : ""}`}
                    onClick={() =>
                      setHighContrast((value) => !value)
                    }
                    aria-pressed={highContrast}
                    aria-label="Toggle high contrast preview"
                  >
                    <i />
                  </button>
                </div>

                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setFontSize(16);
                    setHighContrast(false);
                  }}
                >
                  Reset settings
                </button>
              </div>

              <div className="preview-wrap">
                <div className="preview-label">
                  <Eye size={14} /> LIVE PREVIEW
                </div>

                <div className="preview-card">
                  <div className="preview-nav">
                    <strong>Sample site</strong>
                    <span>Home　 About　 Contact</span>
                  </div>

                  <div className="preview-content">
                    <span className="preview-tag">INCLUSIVE DESIGN</span>
                    <h3>Access for everyone</h3>
                    <p>
                      Good accessibility helps more people navigate,
                      understand, and interact with digital experiences.
                    </p>
                    <button type="button">Learn more</button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="history" className="panel history-panel">
            <div className="panel-heading">
              <div>
                <h3><History size={18} /> Recent scans</h3>
                <p>Your latest saved website audits.</p>
              </div>

              <button
                type="button"
                className="refresh-btn"
                onClick={loadHistory}
              >
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            {history.length ? (
              <div className="history-list">
                {history.map((item) => (
                  <div className="history-row" key={item._id}>
                    <div className="history-icon">
                      <Globe size={18} />
                    </div>

                    <div className="history-copy">
                      <strong>{item.pageTitle || item.url}</strong>
                      <small>
                        <Clock3 size={12} />
                        {formatDate(item.scannedAt || item.createdAt)}
                        {" · "}
                        {item.url}
                      </small>
                    </div>

                    <strong className="history-score">
                      {item.score}/100
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="history-empty">
                <History size={24} />
                <strong>No saved scans yet</strong>
                <p>
                  Run a scan and connect MongoDB to keep a persistent history.
                </p>
              </div>
            )}
          </section>

          <footer className="footer">
            <div>
              <strong>AccessAI</strong> · Built with React, Node.js, Express,
              MongoDB, Playwright and axe-core
            </div>
            <span>Research prototype · Not a certification tool</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
