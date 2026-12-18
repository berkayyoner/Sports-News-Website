import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import formatRelativeTime from "../i18n/formatRelativeTime";
import SectionHeader from "../components/SectionHeader";
import PinnedNewsSlider from "../components/PinnedNewsSlider";
import ClosestMatchBox from "../components/ClosestMatchBox";
import CalendarWidget from "../components/CalendarWidget";
import ClockIcon from "../components/Icons/ClockIcon";
import ArrowRightIcon from "../components/Icons/ArrowRightIcon";
import "./HomePage.css";

// Six cards for tablet (3 columns) and phone (2 columns); desktop shows only the
// first four, which HomePage.css hides with CSS.
const LATEST_NEWS_CARD_LIMIT = 6;

function HomePage() {
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);

  // "" = "ALL"
  const [selectedCategory, setSelectedCategory] = useState("");

  const pinned = useFetch(`/api/news/pinned?lang=${lang}`);
  const categories = useFetch(`/api/categories?lang=${lang}`);
  const latest = useFetch(
    selectedCategory
      ? `/api/news?lang=${lang}&category=${selectedCategory}&size=${LATEST_NEWS_CARD_LIMIT}`
      : `/api/news/latest?lang=${lang}&limit=${LATEST_NEWS_CARD_LIMIT}`
  );

  const pinnedNews = pinned.data || [];
  // the category list is paged, the latest list is a plain array
  const latestNews = latest.data?.items ?? latest.data ?? [];
  const categoryList = categories.data || [];
  const latestLoading = latest.loading;

  const getCoverImage = (newsItem) => fileUrl(newsItem.imageUrl);
  const getNewsDisplayTitle = (newsItem) => newsItem.title;
  const getExcerpt = (newsItem) => newsItem.summary || "";

  const error = pinned.error || latest.error;
  const loading = !error && (!pinned.data || !latest.data || (!categories.data && !categories.error));

  if (loading) {
    return (
      <div className="home-page">
        <div className="home-state">
          <div className="home-spinner"></div>
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-page">
        <div className="home-state">
          <p className="home-error-text">{t("home.error")}</p>
          <p className="home-error-detail">{t(`errors.${error}`)}</p>
        </div>
      </div>
    );
  }

  const hasPinnedNews = pinnedNews.length > 0;
  const justNowLabel = t("home.justNow");

  // Grid placement (desktop columns, mobile single column) lives in HomePage.css.
  return (
    <div className="home-page">
      {/* The home page design has no visible title; this h1 gives crawlers and screen readers the page heading. */}
      <h1 className="visually-hidden">Sports News</h1>
      <div className={`home-layout${hasPinnedNews ? "" : " home-layout--no-hero"}`}>
        {hasPinnedNews && (
          <div className="home-hero-area">
            <PinnedNewsSlider
              items={pinnedNews}
              getImage={getCoverImage}
              getTitle={getNewsDisplayTitle}
              getExcerpt={getExcerpt}
            />
          </div>
        )}

        {/* Month calendar on top, closest/ongoing match box underneath. */}
        <div className="home-cal-area">
          <div className="home-cal-month">
            <CalendarWidget />
          </div>
          <div className="home-cal-match">
            <ClosestMatchBox />
          </div>
        </div>

        {/* Latest news: category tabs (default "ALL") directly under the
            section header, then the cards. */}
        <section className="home-news-area home-news-section">
          <SectionHeader
            title={t("home.latestHeading")}
            linkTo="/search"
            linkLabel={t("home.allNewsLink")}
          />

          {categoryList.length > 0 && (
            <div className="home-news-tabs">
              <button
                type="button"
                className={`home-news-tab${selectedCategory === "" ? " active" : ""}`}
                onClick={() => setSelectedCategory("")}
              >
                {t("home.all")}
              </button>
              {categoryList.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  className={`home-news-tab${selectedCategory === category.slug ? " active" : ""}`}
                  onClick={() => setSelectedCategory(category.slug)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          )}

          {/* A category switch keeps the existing list rendered under a subtle
              dim while the filtered list loads, instead of unmounting it. */}
          {latestNews.length === 0 && latestLoading ? (
            <div className="home-news-loading">{t("common.loading")}</div>
          ) : latestNews.length === 0 ? (
            <p className="home-no-news-text">{t("home.empty")}</p>
          ) : (
            <div className={`home-news-grid${latestLoading ? " home-news-grid-loading" : ""}`}>
              {latestNews.slice(0, LATEST_NEWS_CARD_LIMIT).map((newsItem) => {
                const title = getNewsDisplayTitle(newsItem);
                const image = getCoverImage(newsItem);
                const categoryName = newsItem.category ? newsItem.category.name : "-";
                const relativeTime = formatRelativeTime(newsItem.publishedAt, lang, justNowLabel);
                return (
                  <Link key={newsItem.id} to={`/news/${newsItem.id}`} className="home-news-card">
                    <div className="home-news-card-media">
                      {image && (
                        <img src={image} alt={title} className="home-news-card-image" loading="lazy" />
                      )}
                      <div className="home-news-card-shade" aria-hidden="true" />
                      {categoryName !== "-" && (
                        <span className="home-news-card-chip">{categoryName}</span>
                      )}
                      <h3 className="home-news-card-title">{title}</h3>
                    </div>
                    <div className="home-news-card-footer">
                      <span className="home-news-card-time">
                        <ClockIcon className="home-news-card-clock" />
                        {relativeTime}
                      </span>
                      <span className="home-news-card-arrow" aria-hidden="true">
                        <ArrowRightIcon />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default HomePage;
