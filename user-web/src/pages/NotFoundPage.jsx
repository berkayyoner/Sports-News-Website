import { Link } from "react-router-dom";
import useT from "../i18n/useT";
import "./NotFoundPage.css";

/** Shown for URLs that match no route. */
function NotFoundPage() {
  const t = useT();

  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <h1 className="not-found-title">{t("notFound.title")}</h1>
        <p className="not-found-message">{t("notFound.message")}</p>
        <Link to="/" className="not-found-home-link">
          {t("notFound.back")}
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
