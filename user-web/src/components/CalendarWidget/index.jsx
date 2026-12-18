import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import useFetch from "../../api/useFetch";
import useT from "../../i18n/useT";
import formatDate from "../../i18n/formatDate";
import ChevronIcon from "../Icons/ChevronIcon";
import "./CalendarWidget.css";

function monthKey(year, month) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/**
 * Month calendar grid, Monday first. Days with a match are highlighted and
 * show a popup with the date and the matches of that day on hover.
 */
function CalendarWidget() {
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth() + 1); // 1-12
  const key = monthKey(viewYear, viewMonth);
  const { data, loading } = useFetch(`/api/matches?month=${key}`);

  const entriesByDate = useMemo(() => {
    const grouped = {};
    (data || []).forEach((match) => {
      const date = match.kickoff.slice(0, 10);
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(match);
    });
    return grouped;
  }, [data]);

  const goToPrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const monthLabel = formatDate(new Date(viewYear, viewMonth - 1, 1), lang, {
    month: "long",
    year: "numeric",
  });

  // weekday names from the locale, starting with a known Monday
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => formatDate(new Date(2024, 0, 1 + i), lang, { weekday: "short" })),
    [lang]
  );

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }, []);

  // Monday-first, padded with leading blanks so the 1st lands under its weekday.
  const dayCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth - 1, 1);
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;

    const cells = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${key}-${String(day).padStart(2, "0")}`;
      cells.push({ day, dateStr, entries: entriesByDate[dateStr] || [], isToday: dateStr === todayStr });
    }
    return cells;
  }, [viewYear, viewMonth, key, entriesByDate, todayStr]);

  const formatEntrySummary = (match) => {
    const summary = `${match.homeTeam.name} - ${match.awayTeam.name}`;
    return `${match.kickoff.slice(11, 16)} - ${match.competition ? `${summary} (${match.competition})` : summary}`;
  };

  const formatTooltipHeader = (dateStr) =>
    formatDate(`${dateStr}T00:00`, lang, { day: "2-digit", month: "2-digit", year: "numeric", weekday: "long" });

  return (
    <div className="calendar-widget">
      <div className="calendar-widget-header">
        <button
          type="button"
          className="calendar-nav-button"
          onClick={goToPrevMonth}
          aria-label={t("matches.prevMonth")}
        >
          <ChevronIcon direction="left" />
        </button>
        <h3 className="calendar-widget-month-label">{monthLabel}</h3>
        <button
          type="button"
          className="calendar-nav-button"
          onClick={goToNextMonth}
          aria-label={t("matches.nextMonth")}
        >
          <ChevronIcon direction="right" />
        </button>
      </div>

      <div className="calendar-widget-weekdays">
        {weekdays.map((name) => (
          <div key={name} className="calendar-weekday">
            {name}
          </div>
        ))}
      </div>

      <div className="calendar-widget-grid">
        {!loading &&
          dayCells.map((cell, i) =>
            cell === null ? (
              <div key={`blank-${i}`} className="calendar-day calendar-day-blank" />
            ) : (
              <div
                key={cell.dateStr}
                className={`calendar-day${cell.entries.length > 0 ? " has-entries" : ""}${
                  cell.isToday ? " calendar-day-today" : ""
                }`}
              >
                <span className="calendar-day-number">{cell.day}</span>
                {cell.entries.length > 0 && (
                  <div className="calendar-day-tooltip">
                    <p className="calendar-day-tooltip-date">{formatTooltipHeader(cell.dateStr)}</p>
                    <ul className="calendar-day-tooltip-list">
                      {cell.entries.map((entry) => (
                        <li key={entry.id}>{formatEntrySummary(entry)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          )}
      </div>
    </div>
  );
}

export default CalendarWidget;
