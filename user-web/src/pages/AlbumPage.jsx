import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { fileUrl } from "../api/client";
import useFetch from "../api/useFetch";
import useT from "../i18n/useT";
import FullscreenImage from "../components/FullscreenImage";
import "./GalleryPage.css";

// One album: its pictures as a grid, a click opens the lightbox.
function AlbumPage() {
  const t = useT();
  const { id } = useParams();
  const navigate = useNavigate();
  const lang = useSelector((s) => s.settings.lang);
  const { data: album, error } = useFetch(`/api/albums/${id}?lang=${lang}`);

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const closeLightbox = () => {
    setLightboxIndex(null);
    setIsFullscreenOpen(false);
  };

  return (
    <div className="gallery-page">
      <div className="gallery-container">
        {error ? (
          <p className="gallery-error-text">{t(`errors.${error}`)}</p>
        ) : !album ? (
          <div className="gallery-loading">{t("common.loading")}</div>
        ) : (
          <>
            <h1 className="gallery-heading">{album.title}</h1>

            {album.pictures.length === 0 ? (
              <p className="gallery-empty-text">{t("gallery.emptyAlbum")}</p>
            ) : (
              <div className="gallery-grid">
                {album.pictures.map((url, index) => (
                  <div
                    key={url}
                    className="gallery-album-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => setLightboxIndex(index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setLightboxIndex(index);
                    }}
                  >
                    <img
                      src={fileUrl(url)}
                      alt={`${album.title} ${index + 1}`}
                      className="gallery-album-image"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <div className="gallery-load-more-container">
          <button
            type="button"
            className="gallery-load-more-button"
            onClick={() => navigate("/gallery")}
          >
            {t("gallery.back")}
          </button>
        </div>
      </div>

      {album && lightboxIndex !== null && (
        <div className="gallery-lightbox-backdrop" onClick={closeLightbox}>
          <div className="gallery-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="gallery-lightbox-close" onClick={closeLightbox} aria-label={t("gallery.close")}>
              ×
            </button>
            <h2 className="gallery-lightbox-title">{album.title}</h2>
            <div
              className="gallery-lightbox-main"
              role="button"
              tabIndex={0}
              aria-label={t("gallery.fullscreenOpen")}
              title={t("gallery.zoomHint")}
              onClick={() => setIsFullscreenOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsFullscreenOpen(true);
                }
              }}
            >
              <img src={fileUrl(album.pictures[lightboxIndex])} alt={album.title} />
            </div>
            {album.pictures.length > 1 && (
              <div className="gallery-lightbox-thumbnails">
                {album.pictures.map((url, index) => (
                  <img
                    key={url}
                    src={fileUrl(url)}
                    alt=""
                    className={`gallery-lightbox-thumbnail${index === lightboxIndex ? " active" : ""}`}
                    onClick={() => setLightboxIndex(index)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {album && lightboxIndex !== null && isFullscreenOpen && (
        <FullscreenImage
          src={fileUrl(album.pictures[lightboxIndex])}
          alt={album.title}
          onClose={() => setIsFullscreenOpen(false)}
        />
      )}
    </div>
  );
}

export default AlbumPage;
