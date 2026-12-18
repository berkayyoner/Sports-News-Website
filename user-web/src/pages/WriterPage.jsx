import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import BrandLogo from "../components/BrandLogo/BrandLogo";
import Pagination from "../components/Pagination/Pagination";
import "./ProfilePage.css";
import "./WriterProfilePage.css";

const PAGE_SIZE = 6;

// A writer and their columns, laid out like a profile page.
function WriterPage() {
  const t = useT();
  const { id } = useParams();
  const lang = useSelector((s) => s.settings.lang);
  const [params, setParams] = useSearchParams();
  const page = Math.max(parseInt(params.get("page"), 10) || 1, 1) - 1;

  const writer = useFetch(`/api/writers/${id}`);
  const columns = useFetch(`/api/news?lang=${lang}&writer=${id}&page=${page}&size=${PAGE_SIZE}`);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  if (writer.error) {
    return (
      <div className="profile-container">
        <div className="profile-error">
          <h2>{t(`errors.${writer.error}`)}</h2>
          <Link to="/writers">{t("writers.back")}</Link>
        </div>
      </div>
    );
  }

  if (!writer.data) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  const latestNews = columns.data ? columns.data.items : [];

  return (
    <div className="profile-container">
      <div className="profile-content">
        <div className="profile-header">
          <div className="profile-picture">
            {writer.data.photoUrl ? (
              <img src={fileUrl(writer.data.photoUrl)} alt={writer.data.name} className="profile-image" />
            ) : (
              <div className="profile-placeholder">
                <BrandLogo size="large" />
              </div>
            )}
          </div>

          <div className="profile-info">
            <h1 className="profile-name">{writer.data.name}</h1>
            {writer.data.bio && <p className="profile-meta">{writer.data.bio}</p>}
          </div>
        </div>

        <div className="profile-section">
          <h2>{t("writers.columns")}</h2>
          {columns.error ? (
            <p className="profile-meta">{t(`errors.${columns.error}`)}</p>
          ) : latestNews.length > 0 ? (
            <>
              <ul className="writer-last-news-list">
                {latestNews.map((item) => (
                  <li key={item.id}>
                    <Link to={`/news/${item.id}`} className="writer-last-news-card">
                      {item.imageUrl && (
                        <div className="writer-last-news-photo">
                          <img src={fileUrl(item.imageUrl)} alt="" />
                        </div>
                      )}
                      <p className="writer-last-news-title">{item.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination
                currentPage={page}
                totalPages={columns.data.totalPages}
                onPageChange={(p) => setParams({ page: p + 1 })}
              />
            </>
          ) : columns.data ? (
            <p className="profile-meta">{t("writers.noColumns")}</p>
          ) : (
            <p className="profile-meta">{t("common.loading")}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default WriterPage;
