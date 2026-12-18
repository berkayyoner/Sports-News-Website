import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import formatDate from "../i18n/formatDate";
import Comments from "../components/Comments";
import BrandLogo from "../components/BrandLogo/BrandLogo";
import "./NewsDetailPage.css";

// Round picture and name of the writer, the logo when there is no photo.
function WriterByline({ id, name }) {
  const { data: writer } = useFetch(`/api/writers/${id}`);
  return (
    <Link to={`/writers/${id}`} className="news-detail-writer">
      <span className="news-detail-writer-avatar">
        {writer?.photoUrl ? (
          <img src={fileUrl(writer.photoUrl)} alt="" className="news-detail-writer-avatar-img" />
        ) : (
          <BrandLogo size="small" />
        )}
      </span>
      <span className="news-detail-writer-name">{name}</span>
    </Link>
  );
}

function NewsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const t = useT();
  const lang = useSelector((s) => s.settings.lang);
  const { data: news, error } = useFetch(`/api/news/${id}?lang=${lang}`);

  if (!news && !error) {
    return (
      <div className="news-detail-page">
        <div className="news-detail-state">
          <div className="news-detail-spinner"></div>
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="news-detail-page">
        <div className="news-detail-state">
          <p className="news-detail-error-text">{t("newsDetail.error")}</p>
          <p className="news-detail-error-detail">{t(`errors.${error}`)}</p>
          <button className="news-detail-back-button" onClick={() => navigate("/")}>
            {t("notFound.back")}
          </button>
        </div>
      </div>
    );
  }

  const texts = news.content.split(/\n+/).filter(Boolean);

  return (
    <div className="news-detail-page">
      <div className="news-detail-content">
        {/* Title */}
        <div className="news-detail-header">
          <div className="news-detail-header-top">
            <div className="news-detail-header-main">
              <h1 className="news-detail-title">{news.title}</h1>
              {news.publishedAt && (
                <p className="news-detail-date">
                  {news.writerId && (
                    <>
                      <WriterByline id={news.writerId} name={news.writerName} />
                      <span className="news-detail-byline-separator" aria-hidden="true">-</span>
                    </>
                  )}
                  <span>{formatDate(news.publishedAt, lang)}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Paragraphs: the picture and the text of the news */}
        <section className="news-detail-paragraphs">
          <div className="news-detail-paragraph">
            {news.imageUrl && (
              <img
                src={fileUrl(news.imageUrl)}
                alt={news.title}
                className="news-detail-paragraph-image"
              />
            )}
            <div className="news-detail-paragraph-text">
              {news.summary && <p><strong>{news.summary}</strong></p>}
              {texts.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        <Comments newsId={news.id} />
      </div>
    </div>
  );
}

export default NewsPage;
