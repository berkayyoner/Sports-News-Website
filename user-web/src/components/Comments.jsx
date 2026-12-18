import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api, { fileUrl } from "../api/client";
import errorCode from "../api/errorCode";
import useFetch from "../api/useFetch";
import { logout } from "../store/authSlice";
import useT from "../i18n/useT";
import formatDate from "../i18n/formatDate";
import Pagination from "./Pagination/Pagination";
import AvatarIcon from "./Icons/AvatarIcon";
import ConfirmDialog from "./ConfirmDialog/ConfirmDialog";

const PAGE_SIZE = 10;
const TEXT_LIMIT = 1000;

// Comments of a news item, markup follows the news detail page styles.
function Comments({ newsId }) {
  const t = useT();
  const dispatch = useDispatch();
  const location = useLocation();
  const lang = useSelector((s) => s.settings.lang);
  const me = useSelector((s) => s.auth.user);
  const token = useSelector((s) => s.auth.token);
  const isLoading = Boolean(token) && !me;
  const [currentPage, setCurrentPage] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const url = `/api/news/${newsId}/comments`;
  const { data, error: loadError, reload } = useFetch(`${url}?page=${currentPage}&size=${PAGE_SIZE}`);
  const comments = data ? data.items : [];
  const totalPages = data ? data.totalPages : 0;
  const commentsLoading = !data && !loadError;

  async function run(request) {
    setCommentError(null);
    try {
      await request();
      return true;
    } catch (e) {
      const code = errorCode(e);
      if (code === "SESSION_EXPIRED") dispatch(logout());
      setCommentError(code);
      return false;
    }
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      return;
    }
    setSubmittingComment(true);
    const done = await run(() => api.post(url, { text: commentText }));
    setSubmittingComment(false);
    if (!done) return;
    setCommentText("");
    // newest comments come first, so ours is on the first page
    setCurrentPage(0);
    reload();
  };

  const handleConfirmDelete = async () => {
    const comment = deleteTarget;
    setDeleteTarget(null);
    if (!comment) return;
    if (!(await run(() => api.delete(`${url}/${comment.id}`)))) return;
    // the last comment of a page is gone, step back instead of showing an empty page
    if (comments.length === 1 && currentPage > 0) setCurrentPage(currentPage - 1);
    else reload();
  };

  const isOwnComment = (comment) => me != null && comment.author.id === me.id;

  const errorText = commentError || loadError;

  return (
    <section className="news-detail-comments">
      <h2 className="news-detail-comments-title">
        {t("comments.title")}
        {data ? ` (${data.totalItems})` : ""}
      </h2>

      {/* Comment Form or Login Prompt */}
      {!isLoading && me ? (
        <form className="news-detail-comment-form" onSubmit={handleCommentSubmit}>
          {commentError && (
            <div className="news-detail-comment-error">{t(`errors.${commentError}`)}</div>
          )}
          <textarea
            className="news-detail-comment-input"
            placeholder={t("comments.placeholder")}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows="4"
            maxLength={TEXT_LIMIT}
            disabled={submittingComment}
          />
          <button
            type="submit"
            className="news-detail-comment-button"
            disabled={submittingComment || !commentText.trim()}
          >
            {t("comments.send")}
          </button>
        </form>
      ) : !isLoading ? (
        <div className="news-detail-login-prompt">
          <p>{t("comments.loginHint")}</p>
          <Link className="news-detail-login-button" to="/login" state={{ from: location.pathname }}>
            {t("nav.login")}
          </Link>
        </div>
      ) : null}

      {/* Comments List */}
      {commentsLoading && (
        <div className="news-detail-comments-loading">
          <div className="news-detail-spinner-small"></div>
          <p>{t("common.loading")}</p>
        </div>
      )}

      {loadError && (
        <div className="news-detail-comments-error">
          <p>{t(`errors.${errorText}`)}</p>
        </div>
      )}

      {comments.length > 0 && (
        <div className="news-detail-comments-list">
          {comments.map((comment) => {
            const mine = isOwnComment(comment);
            return (
              <div
                key={comment.id}
                id={`comment-${comment.id}`}
                className="news-detail-comment-item"
              >
                <div className="news-detail-comment-header">
                  <Link to={`/profile/${comment.author.id}`} className="news-detail-comment-author">
                    <span className="news-detail-comment-avatar">
                      {comment.author.photoUrl ? (
                        <img
                          src={fileUrl(comment.author.photoUrl)}
                          alt=""
                          className="news-detail-comment-avatar-img"
                        />
                      ) : (
                        <AvatarIcon className="news-detail-comment-avatar-icon" />
                      )}
                    </span>
                    <span className="news-detail-comment-user">{comment.author.fullName}</span>
                  </Link>
                  <span className="news-detail-comment-date">
                    {formatDate(comment.createdAt, lang)}
                  </span>
                </div>

                <p className="news-detail-comment-text">{comment.text}</p>

                {mine && (
                  <div className="news-detail-comment-toolbar">
                    <button
                      type="button"
                      className="news-detail-delete-button"
                      onClick={() => setDeleteTarget(comment)}
                    >
                      {t("comments.delete")}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {data && comments.length === 0 && !loadError && (
        <p className="news-detail-no-comments">{t("comments.empty")}</p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={t("comments.delete")}
        message={t("comments.confirmDelete")}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

export default Comments;
