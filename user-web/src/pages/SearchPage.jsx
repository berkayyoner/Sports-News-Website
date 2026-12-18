import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import Pagination from "../components/Pagination/Pagination";
import "./SearchResultsPage.css";

const PAGE_SIZE = 10;

// Search results for ?q=, or all news when there is no query.
function SearchPage() {
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") || "").trim();
  // the address counts pages from 1
  const currentPage = Math.max(parseInt(params.get("page"), 10) || 1, 1) - 1;

  const paging = `lang=${lang}&page=${currentPage}&size=${PAGE_SIZE}`;
  const { data, error } = useFetch(
    query ? `/api/news/search?q=${encodeURIComponent(query)}&${paging}` : `/api/news?${paging}`
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [query, currentPage]);

  const handlePageChange = (newPage) => {
    const next = { page: newPage + 1 };
    if (query) next.q = query;
    setParams(next);
  };

  const results = data ? data.items : [];
  const loading = !data && !error;
  const pageTitle = query ? `${t("search.results")}: ${query}` : t("search.allNews");

  return (
    <div className="search-results-page">
      <div className="search-results-container">
        {loading ? (
          // Loading state
          <div className="search-results-state">
            <div className="search-results-spinner"></div>
            <p className="search-results-message">{t("common.loading")}</p>
          </div>
        ) : error ? (
          // Error state
          <div className="search-results-state search-results-error">
            <h1 className="search-results-title">{pageTitle}</h1>
            <p className="search-results-message search-results-error-text">
              {t(`errors.${error}`)}
            </p>
            <Link to="/" className="search-results-home-link">
              {t("notFound.back")}
            </Link>
          </div>
        ) : data.totalItems === 0 ? (
          // Empty results state
          <div className="search-results-state">
            <h1 className="search-results-title">{pageTitle}</h1>
            <p className="search-results-message">{t("search.empty")}</p>
            <Link to="/" className="search-results-home-link">
              {t("notFound.back")}
            </Link>
          </div>
        ) : (
          <>
            <div className="search-results-header">
              <div className="search-results-title-section">
                <h1 className="search-results-title">{pageTitle}</h1>
                <p className="search-results-count">
                  {data.totalItems} {t("search.count")}
                </p>
              </div>
            </div>

            <div className="search-results-list">
              {results.map((newsItem) => (
                <Link
                  key={newsItem.id}
                  to={`/news/${newsItem.id}`}
                  className="search-result-card"
                >
                  {newsItem.imageUrl && (
                    <div className="result-card-image">
                      <img src={fileUrl(newsItem.imageUrl)} alt={newsItem.title} loading="lazy" />
                    </div>
                  )}
                  <div className="result-card-content">
                    <h2 className="result-card-title">{newsItem.title}</h2>
                    <p className="result-card-excerpt">{newsItem.summary}</p>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={data.totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default SearchPage;
