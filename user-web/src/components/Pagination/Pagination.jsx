import useT from "../../i18n/useT";
import "./Pagination.css";

function Pagination({ currentPage, totalPages, onPageChange }) {
  const t = useT();

  const handlePrevious = () => {
    if (currentPage > 0) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      onPageChange(currentPage + 1);
    }
  };

  if (totalPages <= 1) {
    return null; // Don't show pagination if only one page
  }

  return (
    <div className="pagination">
      <button
        className="pagination-btn pagination-prev"
        onClick={handlePrevious}
        disabled={currentPage === 0}
        aria-label={t("pager.previous")}
      >
        {t("pager.previous")}
      </button>

      <span className="pagination-info">
        {t("pager.pageInfo")
          .replace("{current}", currentPage + 1)
          .replace("{total}", totalPages)}
      </span>

      <button
        className="pagination-btn pagination-next"
        onClick={handleNext}
        disabled={currentPage === totalPages - 1}
        aria-label={t("pager.next")}
      >
        {t("pager.next")}
      </button>
    </div>
  );
}

export default Pagination;
