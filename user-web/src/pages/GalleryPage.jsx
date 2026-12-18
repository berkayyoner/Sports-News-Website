import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import useFetch from "../api/useFetch";
import { fileUrl } from "../api/client";
import useT from "../i18n/useT";
import Pagination from "../components/Pagination/Pagination";
import "./GalleryPage.css";

const PAGE_SIZE = 12;

// Photo albums, filtered by category with ?category=slug.
function GalleryPage() {
  const t = useT();
  const navigate = useNavigate();
  const lang = useSelector((s) => s.settings.lang);
  const [params, setParams] = useSearchParams();
  const selectedCategory = params.get("category") || "";
  const page = Math.max(parseInt(params.get("page"), 10) || 1, 1) - 1;

  const categories = useFetch(`/api/categories?lang=${lang}`);
  const { data, error } = useFetch(
    `/api/albums?lang=${lang}&page=${page}&size=${PAGE_SIZE}${selectedCategory ? `&category=${selectedCategory}` : ""}`
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedCategory, page]);

  const albums = data ? data.items : [];
  const loading = !data && !error;
  const categoryList = categories.data || [];

  const pick = (slug) => setParams(slug ? { category: slug } : {});

  const goTo = (newPage) => {
    const next = { page: newPage + 1 };
    if (selectedCategory) next.category = selectedCategory;
    setParams(next);
  };

  const openAlbum = (album) => navigate(`/gallery/${album.id}`);

  return (
    <div className="gallery-page">
      <div className="gallery-container">
        <h1 className="gallery-heading">{t("gallery.title")}</h1>

        {categoryList.length > 0 && (
          <div className="home-category-tabs">
            <button
              type="button"
              className={`home-category-tab${selectedCategory === "" ? " active" : ""}`}
              onClick={() => pick("")}
            >
              {t("home.all")}
            </button>
            {categoryList.map((category) => (
              <button
                key={category.slug}
                type="button"
                className={`home-category-tab${selectedCategory === category.slug ? " active" : ""}`}
                onClick={() => pick(category.slug)}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {error && <p className="gallery-error-text">{t(`errors.${error}`)}</p>}

        {loading ? (
          <div className="gallery-loading">{t("common.loading")}</div>
        ) : albums.length === 0 ? (
          <p className="gallery-empty-text">{t("gallery.empty")}</p>
        ) : (
          <>
            <div className="gallery-grid">
              {albums.map((album) => (
                <div
                  key={album.id}
                  className="gallery-album-card"
                  role="link"
                  tabIndex={0}
                  onClick={() => openAlbum(album)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") openAlbum(album);
                  }}
                >
                  {album.coverUrl && (
                    <img
                      src={fileUrl(album.coverUrl)}
                      alt={album.title}
                      className="gallery-album-image"
                      loading="lazy"
                    />
                  )}
                  <h3 className="gallery-album-title">{album.title}</h3>
                </div>
              ))}
            </div>

            <Pagination currentPage={page} totalPages={data.totalPages} onPageChange={goTo} />
          </>
        )}
      </div>
    </div>
  );
}

export default GalleryPage;
