import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import ResumeReviewer from "./ResumeReviewer";
import { createInterviewPractice } from "./interviewPractice";
import "./PlacementAssistant.css";

const prepTracks = [
  {
    title: "Aptitude & assessment",
    description: "Build a steady approach to timed online assessments.",
    topics: ["Quantitative aptitude", "Logical reasoning", "Verbal communication"]
  },
  {
    title: "Technical interviews",
    description: "Refresh the core concepts commonly covered in engineering interviews.",
    topics: ["Data structures and algorithms", "Projects and design decisions", "Role-specific fundamentals"]
  },
  {
    title: "HR & communication",
    description: "Prepare concise, authentic examples from your own experience.",
    topics: ["Tell me about yourself", "Strengths and growth areas", "Teamwork and problem solving"]
  }
];

function formatDate(value) {
  if (!value) return "Date unavailable";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  const monthName = date.toLocaleString(undefined, { month: "short" });
  return `${date.getDate()} ${monthName}, ${year}`;
}

function formatDateRange(opportunity) {
  return `${formatDate(opportunity.startDate)} – ${formatDate(opportunity.endDate)}`;
}

function getOpportunityStatus(opportunity) {
  if (opportunity.status === "closed") return "closed";
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  if (opportunity.endDate && opportunity.endDate < todayKey) return "closed";
  if (opportunity.startDate && opportunity.startDate > todayKey) return "upcoming";
  return opportunity.status === "active" ? "active" : "closed";
}

function OpportunityCard({ opportunity, expanded, onToggle, onPrepare, onReviewResume }) {
  const status = getOpportunityStatus(opportunity);
  const statusLabel = status === "active" ? "OPEN" : status === "upcoming" ? "UPCOMING" : "CLOSED";
  const pi360Url = "https://pi360.net/mietjammu/";

  return (
    <article className="placement-opportunity-card">
      <div className="placement-company-mark" aria-hidden="true">
        {opportunity.companyName?.slice(0, 1) || "C"}
      </div>
      <div className="placement-opportunity-content">
        <div className="placement-opportunity-topline">
          <div>
            <p className="placement-company-sector">{opportunity.opportunityType}</p>
            <h3>{opportunity.role}</h3>
            <p className="placement-company-name">{opportunity.companyName}</p>
          </div>
          <span className={`placement-status placement-status-${status}`}>
            {statusLabel}
          </span>
        </div>

        <div className="placement-opportunity-facts">
          <span>{formatDateRange(opportunity)}</span>
        </div>

        {expanded && (
          <div className="placement-opportunity-details">
            <div>
              <span className="placement-fact-label">Listing dates</span>
              <p>{formatDateRange(opportunity)}</p>
            </div>
            <p className="placement-detail-note">
              Eligibility requirements and recruitment stages were not visible in the screenshots provided.
            </p>
          </div>
        )}

        <div className="placement-card-actions">
          <button type="button" className="placement-text-button" onClick={onToggle}>
            {expanded ? "Hide details" : "View details"}
          </button>
          <a
            className="placement-external-link"
            href={pi360Url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply for ${opportunity.role} at ${opportunity.companyName} on PI360`}
          >
            {status === "closed" ? "View on PI360" : "Apply on PI360"} <span aria-hidden="true">↗</span>
          </a>
          <button type="button" className="placement-primary-button" onClick={onPrepare}>
            Prepare for interview
          </button>
          <button type="button" className="placement-secondary-button" onClick={onReviewResume}>
            Review resume
          </button>
        </div>
      </div>
    </article>
  );
}

function PracticeQuestions({ title, description, questions, answerLabel, emptyMessage }) {
  return (
    <section className="placement-question-section">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      {questions.length > 0 ? (
        <ol className="placement-question-list">
          {questions.map((question) => (
            <li key={question.excerpt || question.prompt}>
              {question.topic && <span className="placement-question-topic">{question.topic}</span>}
              {question.excerpt && (
                <blockquote className="placement-question-excerpt">{question.excerpt}</blockquote>
              )}
              <p className="placement-question-prompt">{question.prompt}</p>
              <details className="placement-question-answer">
                <summary>
                  <span className="placement-answer-show">Show {answerLabel}</span>
                  <span className="placement-answer-hide">Hide {answerLabel}</span>
                </summary>
                <p>{question.answer}</p>
              </details>
            </li>
          ))}
        </ol>
      ) : (
        <p className="placement-empty-copy">{emptyMessage}</p>
      )}
    </section>
  );
}

export default function PlacementAssistant({ apiUrl, onUnauthorized }) {
  const [opportunities, setOpportunities] = useState([]);
  const [sourceNote, setSourceNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState("All types");
  const [expandedId, setExpandedId] = useState(null);
  const [resumeTargetId, setResumeTargetId] = useState("");
  const [prepOpportunityId, setPrepOpportunityId] = useState("");
  const [prepDescription, setPrepDescription] = useState("");
  const [prepConfirmedOfficial, setPrepConfirmedOfficial] = useState(false);
  const [practiceSet, setPracticeSet] = useState(null);
  const [prepError, setPrepError] = useState("");
  const [practiceSeed, setPracticeSeed] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const token = localStorage.getItem("token");

    if (!token) {
      onUnauthorized();
      return () => controller.abort();
    }

    async function loadOpportunities() {
      try {
        const response = await axios.get(`${apiUrl}/api/placements`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        });
        setOpportunities(response.data.opportunities || []);
        setSourceNote(response.data.notice || "");
      } catch (requestError) {
        if (axios.isCancel(requestError)) return;
        if (requestError.response?.status === 401) {
          onUnauthorized();
          return;
        }
        setError(requestError.response?.data?.error || "Unable to load placement opportunities.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadOpportunities();
    return () => controller.abort();
  }, [apiUrl, onUnauthorized]);

  const activeOpportunities = useMemo(
    () => opportunities.filter((item) => getOpportunityStatus(item) === "active"),
    [opportunities]
  );
  const upcomingOpportunities = useMemo(
    () => opportunities
      .filter((item) => getOpportunityStatus(item) === "upcoming")
      .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [opportunities]
  );
  const latestOpportunities = useMemo(
    () => [...opportunities].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 3),
    [opportunities]
  );
  const featuredOpportunities = useMemo(
    () => activeOpportunities.slice(0, 2),
    [activeOpportunities]
  );
  const opportunityTypes = useMemo(
    () => ["All types", ...new Set(opportunities.map((item) => item.opportunityType).filter(Boolean))],
    [opportunities]
  );
  const filteredOpportunities = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...opportunities].filter((item) => {
      const matchesType = sectorFilter === "All types" || item.opportunityType === sectorFilter;
      const matchesQuery = !query || [
        item.companyName,
        item.role,
        item.opportunityType,
        getOpportunityStatus(item)
      ].some((value) => value?.toLowerCase().includes(query));
      return matchesType && matchesQuery;
    }).sort((a, b) => b.startDate.localeCompare(a.startDate));
  }, [opportunities, search, sectorFilter]);

  function showOpportunities() {
    setActiveSection("opportunities");
  }

  function showInterviewPrep(opportunityId = "") {
    setActiveSection("prep");
    if (opportunityId) {
      setPrepOpportunityId(opportunityId);
      setPrepDescription("");
      setPrepConfirmedOfficial(false);
      setPracticeSet(null);
      setPrepError("");
    }
  }

  function showResumeReviewer(opportunityId = "") {
    setResumeTargetId(opportunityId);
    setActiveSection("resume");
  }

  function generatePracticeSet(event) {
    event.preventDefault();
    setPrepError("");
    setPracticeSet(null);

    const opportunity = opportunities.find((item) => item.id === prepOpportunityId);
    if (!opportunity) {
      setPrepError("Choose the company and role you are preparing for.");
      return;
    }
    if (prepDescription.trim().length < 50) {
      setPrepError("Paste the official job description (at least 50 characters) to create role-specific practice.");
      return;
    }
    if (!prepConfirmedOfficial) {
      setPrepError("Confirm that the text is from an official company or PI360 posting.");
      return;
    }

    const nextSeed = practiceSeed + 1;
    setPracticeSeed(nextSeed);
    setPracticeSet(createInterviewPractice(
      opportunity,
      prepDescription.trim(),
      (Date.now() ^ (nextSeed * 2654435761)) >>> 0
    ));
  }

  return (
    <section className="placement-page">
      <div className="placement-page-header">
        <div>
          <p className="placement-eyebrow">CAREER CENTER</p>
          <h1>Placement &amp; Career Assistant</h1>
          <p className="placement-page-intro">Explore campus opportunities and get ready for your next interview.</p>
        </div>
        <div className="placement-header-actions">
          <button
            type="button"
            className={`placement-tab-button ${activeSection === "overview" ? "active" : ""}`}
            onClick={() => setActiveSection("overview")}
          >
            Overview
          </button>
          <button
            type="button"
            className={`placement-tab-button ${activeSection === "opportunities" ? "active" : ""}`}
            onClick={showOpportunities}
          >
            Opportunities
          </button>
          <button
            type="button"
            className={`placement-tab-button ${activeSection === "prep" ? "active" : ""}`}
            onClick={showInterviewPrep}
          >
            Interview prep
          </button>
          <button
            type="button"
            className={`placement-tab-button ${activeSection === "resume" ? "active" : ""}`}
            onClick={() => showResumeReviewer()}
          >
            Resume review
          </button>
        </div>
      </div>

      {sourceNote && (
        <div className="placement-sample-notice" role="note">
          <span aria-hidden="true">i</span>
          <p>{sourceNote}</p>
        </div>
      )}

      {error && <div className="placement-error" role="alert">{error}</div>}

      {loading ? (
        <div className="placement-loading" role="status">Loading placement opportunities...</div>
      ) : activeSection === "overview" ? (
        <div className="placement-dashboard">
          <div className="placement-stat-grid">
            <article className="placement-stat-card">
              <span className="placement-stat-icon">▦</span>
              <p>Total companies</p>
              <strong>{new Set(opportunities.map((item) => item.companyName)).size}</strong>
              <span>Across listed roles</span>
            </article>
            <article className="placement-stat-card">
              <span className="placement-stat-icon">↗</span>
              <p>Active opportunities</p>
              <strong>{activeOpportunities.length}</strong>
              <span>Currently accepting applications</span>
            </article>
            <article className="placement-stat-card">
              <span className="placement-stat-icon">◷</span>
              <p>Upcoming drives</p>
              <strong>{upcomingOpportunities.length}</strong>
              <span>Dates listed by placement office</span>
            </article>
          </div>

          <div className="placement-dashboard-grid">
            <section className="placement-panel placement-recommendations">
              <div className="placement-section-heading">
                <div>
                  <p className="placement-eyebrow">A GOOD PLACE TO START</p>
                  <h2>Open opportunities</h2>
                </div>
                <button type="button" className="placement-text-button" onClick={showOpportunities}>View all</button>
              </div>
              {featuredOpportunities.length ? featuredOpportunities.map((item) => (
                <div className="placement-recommended-row" key={item.id}>
                  <div className="placement-company-mark small" aria-hidden="true">{item.companyName?.slice(0, 1) || "C"}</div>
                  <div className="placement-recommended-copy">
                    <strong>{item.role}</strong>
                    <span>{item.companyName} · {item.opportunityType}</span>
                    <small>{formatDateRange(item)}</small>
                  </div>
                  <button
                    type="button"
                    className="placement-icon-button"
                    aria-label={`View ${item.role} details`}
                    onClick={() => {
                      setExpandedId(item.id);
                      showOpportunities();
                    }}
                  >
                    →
                  </button>
                </div>
              )) : (
                <p className="placement-empty-copy">There are no currently open listings in the screenshots provided.</p>
              )}
            </section>

            <section className="placement-panel placement-notices-panel">
              <div className="placement-section-heading">
                <div>
                  <p className="placement-eyebrow">STAY IN THE LOOP</p>
                  <h2>Latest opportunities</h2>
                </div>
                <button type="button" className="placement-text-button" onClick={showOpportunities}>All listings</button>
              </div>
              {latestOpportunities.length ? latestOpportunities.map((item) => (
                <article className="placement-notice-row" key={item.id}>
                  <span className="placement-notice-dot" aria-hidden="true" />
                  <div>
                    <strong>{item.companyName}</strong>
                    <p>{item.role} · {item.opportunityType}</p>
                    <small>{formatDateRange(item)} · {getOpportunityStatus(item).toUpperCase()}</small>
                  </div>
                </article>
              )) : (
                <p className="placement-empty-copy">No listings are available.</p>
              )}
            </section>
          </div>

          <section className="placement-panel placement-upcoming-panel">
            <div className="placement-section-heading">
              <div>
                <p className="placement-eyebrow">PLAN AHEAD</p>
                <h2>Upcoming placement drives</h2>
              </div>
              <button type="button" className="placement-text-button" onClick={showOpportunities}>Explore opportunities</button>
            </div>
            {upcomingOpportunities.length ? (
              <div className="placement-drive-list">
                {upcomingOpportunities.slice(0, 4).map((item) => (
                  <div className="placement-drive-row" key={item.id}>
                    <div className="placement-drive-date">
                      <strong>{formatDate(item.startDate).split(" ")[0]}</strong>
                      <span>{formatDate(item.startDate).split(" ")[1].replace(",", "")}</span>
                    </div>
                    <div className="placement-drive-copy">
                      <strong>{item.companyName}</strong>
                      <span>{item.role} · {item.opportunityType}</span>
                    </div>
                    <span className="placement-drive-full-date">{formatDateRange(item)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="placement-empty-copy">Upcoming drives will appear here when the placement office posts them.</p>
            )}
          </section>

          <button type="button" className="placement-prep-banner" onClick={showInterviewPrep}>
            <span className="placement-prep-symbol" aria-hidden="true">✦</span>
            <span>
              <strong>Make interview prep part of your plan</strong>
              <small>Explore focused practice tracks, topics, and a simple preparation checklist.</small>
            </span>
            <span className="placement-prep-arrow" aria-hidden="true">→</span>
          </button>

          <button type="button" className="placement-resume-banner" onClick={() => showResumeReviewer()}>
            <span className="placement-prep-symbol" aria-hidden="true">▤</span>
            <span>
              <strong>See how your resume reads for a role</strong>
              <small>Compare resume keywords with an official job description, privately in your browser.</small>
            </span>
            <span className="placement-prep-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      ) : activeSection === "opportunities" ? (
        <div className="placement-opportunities-page">
          <div className="placement-listing-heading">
            <div>
              <p className="placement-eyebrow">COMPANIES &amp; ROLES</p>
              <h2>Explore opportunities</h2>
              <p>Browse PI360 listings by company, role, opportunity type, and date range.</p>
            </div>
            <div className="placement-listing-heading-actions">
              <a
                className="placement-external-link"
                href="https://pi360.net/mietjammu/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Apply on PI360 <span aria-hidden="true">↗</span>
              </a>
              <span className="placement-result-count">{filteredOpportunities.length} {filteredOpportunities.length === 1 ? "role" : "roles"}</span>
            </div>
          </div>
          <div className="placement-filters">
            <label className="placement-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search companies, roles, status..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className="placement-sector-select">
              <span className="sr-only">Filter by opportunity type</span>
              <select value={sectorFilter} onChange={(event) => setSectorFilter(event.target.value)}>
                {opportunityTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
          </div>
          {filteredOpportunities.length ? (
            <div className="placement-opportunity-list">
              {filteredOpportunities.map((item) => (
                <OpportunityCard
                  key={item.id}
                  opportunity={item}
                  expanded={expandedId === item.id}
                  onToggle={() => setExpandedId((current) => current === item.id ? null : item.id)}
                  onPrepare={() => showInterviewPrep(item.id)}
                  onReviewResume={() => showResumeReviewer(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="placement-empty-state">
              <span aria-hidden="true">⌕</span>
              <h3>No matching opportunities</h3>
              <p>Try a different search or opportunity type.</p>
              <button type="button" className="placement-text-button" onClick={() => { setSearch(""); setSectorFilter("All types"); }}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      ) : activeSection === "prep" ? (
        <div className="placement-prep-page">
          <div className="placement-listing-heading">
            <div>
              <p className="placement-eyebrow">PRACTICE WITH PURPOSE</p>
              <h2>Interview preparation</h2>
              <p>Practice answering interview questions and compare your responses with sample answers.</p>
            </div>
          </div>
          <section className="placement-panel placement-question-generator">
            <div className="placement-section-heading">
              <div>
                <p className="placement-eyebrow">ROLE-SPECIFIC PRACTICE</p>
                <h2>Build a practice set from a job description</h2>
              </div>
            </div>
            <p className="placement-generator-intro">
              Paste the official posting for technical and HR questions based on the role, plus general aptitude practice.
            </p>
            <form className="placement-generator-form" onSubmit={generatePracticeSet}>
              <label className="placement-generator-field">
                <span>Company and role</span>
                <select
                  value={prepOpportunityId}
                  onChange={(event) => {
                    setPrepOpportunityId(event.target.value);
                    setPracticeSet(null);
                    setPrepError("");
                  }}
                >
                  <option value="">Choose a PI360 opportunity</option>
                  {opportunities.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.companyName} — {item.role}
                    </option>
                  ))}
                </select>
              </label>
              <label className="placement-generator-field">
                <span>Official job description</span>
                <textarea
                  value={prepDescription}
                  onChange={(event) => {
                    setPrepDescription(event.target.value);
                    setPracticeSet(null);
                    setPrepError("");
                  }}
                  placeholder="Paste the official role requirements and responsibilities here."
                  rows={7}
                  maxLength={12000}
                />
              </label>
              <label className="placement-source-confirm">
                <input
                  type="checkbox"
                  checked={prepConfirmedOfficial}
                  onChange={(event) => {
                    setPrepConfirmedOfficial(event.target.checked);
                    setPracticeSet(null);
                    setPrepError("");
                  }}
                />
                <span>I confirm this text comes from an official company or PI360 job posting.</span>
              </label>
              <p className="placement-generator-privacy">
                Your pasted text stays in this browser.
              </p>
              {prepError && <p className="placement-generator-error" role="alert">{prepError}</p>}
              <button type="submit" className="placement-primary-button placement-generate-button">
                {practiceSet ? "Generate another practice set" : "Generate questions and answers"}
              </button>
            </form>

            <p className="sr-only" role="status">
              {practiceSet && `Practice set ${practiceSeed} ready. ${practiceSet.aptitude.length + practiceSet.technical.length + practiceSet.hr.length} questions and answers.`}
            </p>
            {practiceSet && (
              <div className="placement-generated-questions" key={practiceSeed}>
                <div className="placement-generated-heading">
                  <p className="placement-eyebrow">PRACTICE SET</p>
                  <h3>{practiceSet.company} · {practiceSet.role}</h3>
                  <p>Try each question aloud before opening its answer.</p>
                </div>
                <PracticeQuestions
                  title="Aptitude"
                  description="General placement practice with worked solutions."
                  questions={practiceSet.aptitude}
                  answerLabel="solution"
                />
                <PracticeQuestions
                  title="Technical"
                  description="Questions based on skills and responsibilities recognized in the posting."
                  questions={practiceSet.technical}
                  answerLabel="sample answer"
                  emptyMessage="No supported technical skills or responsibilities were detected. Try pasting the full requirements and responsibilities from the posting."
                />
                <PracticeQuestions
                  title="HR & communication"
                  description="Adapt the sample answers with details from your own experience."
                  questions={practiceSet.hr}
                  answerLabel="sample answer"
                />
              </div>
            )}
          </section>
          <div className="placement-prep-grid">
            {prepTracks.map((track, index) => (
              <article className="placement-prep-card" key={track.title}>
                <span className="placement-prep-card-number">0{index + 1}</span>
                <h3>{track.title}</h3>
                <p>{track.description}</p>
                <ul>{track.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
              </article>
            ))}
          </div>
          <section className="placement-panel placement-checklist-panel">
            <div className="placement-section-heading">
              <div>
                <p className="placement-eyebrow">BEFORE THE DRIVE</p>
                <h2>Your interview checklist</h2>
              </div>
            </div>
            <ul className="placement-checklist">
              <li><span>01</span> Read the job description and confirm the eligibility criteria.</li>
              <li><span>02</span> Prepare a clear walkthrough of one or two relevant projects.</li>
              <li><span>03</span> Practise explaining your approach out loud, not just the final answer.</li>
              <li><span>04</span> Check the drive schedule and follow the placement office instructions.</li>
            </ul>
          </section>
          <button type="button" className="placement-resume-banner" onClick={() => showResumeReviewer()}>
            <span className="placement-prep-symbol" aria-hidden="true">▤</span>
            <span>
              <strong>Review your resume for a specific opportunity</strong>
              <small>Use an official job description for a role-specific keyword comparison.</small>
            </span>
            <span className="placement-prep-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <ResumeReviewer
          opportunities={opportunities}
          initialOpportunityId={resumeTargetId}
        />
      )}
    </section>
  );
}
