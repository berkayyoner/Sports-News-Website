import { Link } from "react-router-dom";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import BrandLogo from "../components/BrandLogo/BrandLogo";
import "./WritersPage.css";

function WritersPage() {
  const t = useT();
  const { data, error } = useFetch("/api/writers");
  const writers = data || [];
  const loading = !data && !error;

  return (
    <div className="content-page writers-page">
      <div className="content-wrapper">
        <h1 className="content-title">{t("writers.title")}</h1>

        {loading ? (
          <div className="writers-state">
            <p className="writers-message">{t("common.loading")}</p>
          </div>
        ) : error ? (
          <div className="writers-state">
            <p className="writers-message">{t(`errors.${error}`)}</p>
          </div>
        ) : writers.length === 0 ? (
          <div className="writers-state">
            <p className="writers-message">{t("writers.empty")}</p>
          </div>
        ) : (
          <div className="writers-list">
            {writers.map((writer) => (
              <Link key={writer.id} to={`/writers/${writer.id}`} className="writer-card">
                <div className={`writer-avatar${writer.photoUrl ? "" : " writer-avatar-logo"}`}>
                  {writer.photoUrl ? (
                    <img src={fileUrl(writer.photoUrl)} alt={writer.name} />
                  ) : (
                    <BrandLogo size="small" />
                  )}
                </div>
                <div className="writer-info">
                  <p className="writer-fullname">{writer.name}</p>
                  {writer.bio && <p className="writer-last-news">{writer.bio}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default WritersPage;
