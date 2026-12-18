import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import useT from "../../i18n/useT";
import ChevronIcon from "../Icons/ChevronIcon";
import ArrowRightIcon from "../Icons/ArrowRightIcon";
import "./PinnedNewsSlider.css";

const AUTO_ADVANCE_MS = 6000;
const SWIPE_THRESHOLD_PX = 40;
// The bottom strip shows this many titles at a time (one fixed window).
const STRIP_PAGE_SIZE = 4;

function PinnedNewsSlider({ items, getImage, getTitle, getExcerpt }) {
  const t = useT();
  const count = items ? items.length : 0;
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const touchStartRef = useRef(null);

  // Falls back to the first slide if the list shrinks (e.g. an item gets unpinned).
  const current = index < count ? index : 0;

  useEffect(() => {
    if (index >= count) {
      setIndex(0);
    }
  }, [index, count]);

  const goTo = useCallback(
    (nextIndex) => {
      if (count === 0) {
        return;
      }
      setIndex(((nextIndex % count) + count) % count);
    },
    [count]
  );

  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (count <= 1 || isPaused) {
      return undefined;
    }
    const timeoutId = setTimeout(() => goTo(current + 1), AUTO_ADVANCE_MS);
    return () => clearTimeout(timeoutId);
  }, [count, isPaused, current, goTo]);

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  };

  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch || count <= 1) {
      return;
    }
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy)) {
      return;
    }
    goTo(current + (dx < 0 ? 1 : -1));
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  if (!items || items.length === 0) {
    return null;
  }

  // The strip window is the page (group of four) that holds the active slide,
  // so it changes page only when the active slide leaves the current window.
  const stripPageStart = Math.floor(current / STRIP_PAGE_SIZE) * STRIP_PAGE_SIZE;
  const stripItems = items.slice(stripPageStart, stripPageStart + STRIP_PAGE_SIZE);
  // Empty filler cells keep the four cells equal-width on a short last page.
  const stripFillerCount = STRIP_PAGE_SIZE - stripItems.length;

  return (
    <div
      className="pinned-slider"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      <div className="pinned-slider-viewport">
        {items.map((item, i) => {
          const image = getImage(item);
          const title = getTitle(item);
          const excerpt = getExcerpt ? getExcerpt(item) : "";
          const isActive = i === current;
          return (
            <Link
              key={item.id}
              to={`/news/${item.id}`}
              className={`pinned-slider-slide${isActive ? " is-active" : ""}`}
              aria-hidden={isActive ? undefined : true}
              tabIndex={isActive ? undefined : -1}
            >
              {image ? (
                <img src={image} alt="" className="pinned-slider-image" />
              ) : (
                <div className="pinned-slider-image pinned-slider-image-placeholder" />
              )}
              <div className="pinned-slider-overlay" />
              <div className="pinned-slider-content">
                <span className="pinned-slider-kicker">{t("home.featuredKicker")}</span>
                <h3 className="pinned-slider-title">{title}</h3>
                {excerpt && <p className="pinned-slider-excerpt">{excerpt}</p>}
                <span className="pinned-slider-cta">
                  {t("home.readNews")}
                  <ArrowRightIcon className="pinned-slider-cta-icon" />
                </span>
              </div>
            </Link>
          );
        })}

        {count > 1 && (
          <div className="pinned-slider-controls">
            <button
              type="button"
              className="pinned-slider-arrow"
              onClick={() => goTo(current - 1)}
              aria-label={t("home.previous")}
            >
              <ChevronIcon direction="left" />
            </button>
            <button
              type="button"
              className="pinned-slider-arrow"
              onClick={() => goTo(current + 1)}
              aria-label={t("home.next")}
            >
              <ChevronIcon direction="right" />
            </button>
            <span className="pinned-slider-counter">
              {current + 1} / {count}
            </span>
          </div>
        )}

        {count > 1 && (
          <div className="pinned-slider-strip">
            <div className="pinned-slider-strip-list">
              {stripItems.map((item, offset) => {
                const i = stripPageStart + offset;
                const title = getTitle(item);
                const isActive = i === current;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`pinned-slider-strip-cell${isActive ? " is-active" : ""}`}
                    onClick={() => goTo(i)}
                    aria-current={isActive ? "true" : undefined}
                    title={title}
                  >
                    <span className="pinned-slider-strip-label">{title}</span>
                  </button>
                );
              })}
              {Array.from({ length: stripFillerCount }, (_, filler) => (
                <span
                  key={`filler-${filler}`}
                  className="pinned-slider-strip-cell pinned-slider-strip-cell--empty"
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PinnedNewsSlider;
