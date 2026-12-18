import { useState } from "react";
import { useSelector } from "react-redux";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import formatDate from "../i18n/formatDate";
import ChevronIcon from "../components/Icons/ChevronIcon";
import "../components/ClosestMatchBox/ClosestMatchBox.css";
import "../components/CalendarWidget/CalendarWidget.css";
import "./EventsPage.css";

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function entryTitle(entry, t) {
  return `${entry.homeTeam.name} ${t("events.vs")} ${entry.awayTeam.name}`;
}

function entryExcerpt(entry) {
  return [entry.competition, entry.stadium].filter(Boolean).join(" — ");
}

function TeamBlock({ team }) {
  return (
    <div className="closest-match-team">
      {team.logoUrl ? (
        <img src={fileUrl(team.logoUrl)} alt={team.name} className="closest-match-logo" />
      ) : (
        <div className="closest-match-logo closest-match-logo-placeholder" />
      )}
      <span className="closest-match-team-name">{team.name}</span>
    </div>
  );
}

// Every match of one month, month switch in the header.
function EventsPage() {
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const key = monthKey(month);
  const { data, error } = useFetch(`/api/matches?month=${key}`);

  // the list may still belong to the previous month while the new one loads
  const entries = data ? data.filter((m) => m.kickoff.startsWith(key)) : [];
  const loading = !data && !error;

  const shift = (by) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
  const monthLabel = formatDate(month, lang, { month: "long", year: "numeric" });

  return (
    <div className="events-results-page">
      <div className="events-results-container">
        <div className="events-results-header">
          <h1 className="events-results-title">{t("events.title")}</h1>
          <div className="calendar-widget-header" style={{ marginTop: "1.5rem", marginBottom: 0 }}>
            <button
              type="button"
              className="calendar-nav-button"
              onClick={() => shift(-1)}
              aria-label={t("matches.prevMonth")}
            >
              <ChevronIcon direction="left" />
            </button>
            <h2 className="calendar-widget-month-label">{monthLabel}</h2>
            <button
              type="button"
              className="calendar-nav-button"
              onClick={() => shift(1)}
              aria-label={t("matches.nextMonth")}
            >
              <ChevronIcon direction="right" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="events-results-state">
            <div className="events-results-spinner"></div>
            <p className="events-results-message">{t("common.loading")}</p>
          </div>
        ) : error ? (
          <div className="events-results-state events-results-error">
            <p className="events-results-message events-results-error-text">{t(`errors.${error}`)}</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="events-results-state">
            <p className="events-results-message">{t("matches.none")}</p>
          </div>
        ) : (
          <div className="events-results-list">
            {entries.map((entry) => (
              <div key={entry.id} className="events-result-card">
                <div className="events-card-image events-card-match-fallback">
                  <div className="closest-match-teams">
                    <TeamBlock team={entry.homeTeam} />
                    <span className="closest-match-vs">{t("events.vs")}</span>
                    <TeamBlock team={entry.awayTeam} />
                  </div>
                </div>
                <div className="events-card-content">
                  <div className="events-card-meta">
                    <span className="events-card-type events-card-type-match">
                      {t("events.match")}
                    </span>
                    <span className="events-card-date">
                      {formatDate(`${entry.kickoff.slice(0, 10)}T00:00`, lang, {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                      {` · ${entry.kickoff.slice(11, 16)}`}
                    </span>
                  </div>
                  <h2 className="events-card-title">{entryTitle(entry, t)}</h2>
                  {entryExcerpt(entry) && (
                    <p className="events-card-excerpt">{entryExcerpt(entry)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EventsPage;
