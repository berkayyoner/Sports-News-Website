import { useSelector } from "react-redux";
import useFetch from "../../api/useFetch";
import { fileUrl } from "../../api/client";
import useT from "../../i18n/useT";
import formatDate from "../../i18n/formatDate";
import "./ClosestMatchBox.css";

/**
 * Closest or currently running match: team logos, team names, date, hour,
 * competition and stadium. Kickoff comes as Istanbul time without a zone
 * ("2026-12-22T20:00:00"), so the hour is shown as written.
 */
function ClosestMatchBox() {
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);
  const { data, loading } = useFetch("/api/matches/next");

  // 204 comes back as an empty string
  const match = data && typeof data === "object" ? data : null;
  const live = match ? new Date(match.kickoff) <= new Date() : false;
  const title = t(live ? "matches.live" : "matches.next");

  if (loading) {
    return (
      <div className="closest-match-box">
        <h3 className="closest-match-title">{t("matches.next")}</h3>
      </div>
    );
  }

  return (
    <div className="closest-match-box">
      <h3 className="closest-match-title">{title}</h3>

      {!match ? (
        <p className="closest-match-empty">{t("matches.none")}</p>
      ) : (
        <>
          <div className="closest-match-teams">
            <div className="closest-match-team">
              {match.homeTeam.logoUrl ? (
                <img
                  src={fileUrl(match.homeTeam.logoUrl)}
                  alt={match.homeTeam.name}
                  className="closest-match-logo"
                />
              ) : (
                <div className="closest-match-logo closest-match-logo-placeholder" />
              )}
              <span className="closest-match-team-name">{match.homeTeam.name}</span>
            </div>

            <span className="closest-match-vs">{t("matches.vs")}</span>

            <div className="closest-match-team">
              {match.awayTeam.logoUrl ? (
                <img
                  src={fileUrl(match.awayTeam.logoUrl)}
                  alt={match.awayTeam.name}
                  className="closest-match-logo"
                />
              ) : (
                <div className="closest-match-logo closest-match-logo-placeholder" />
              )}
              <span className="closest-match-team-name">{match.awayTeam.name}</span>
            </div>
          </div>

          <div className="closest-match-datetime">
            <span className="closest-match-date">
              {formatDate(`${match.kickoff.slice(0, 10)}T00:00`, lang, {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </span>
            <span className="closest-match-hour">{match.kickoff.slice(11, 16)}</span>
          </div>

          <div className="closest-match-league">{match.competition}</div>
          <div className="closest-match-stadium">{match.stadium}</div>
        </>
      )}
    </div>
  );
}

export default ClosestMatchBox;
