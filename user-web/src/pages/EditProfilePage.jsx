import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api, { fileUrl } from "../api/client";
import errorCode from "../api/errorCode";
import { profileSaved } from "../store/authSlice";
import useT from "../i18n/useT";
import { PLATFORMS } from "../components/socialPlatforms";
import "./ProfileEditPage.css";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const BIO_LIMIT = 500;

function ProfileEditPage() {
  const t = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((s) => s.auth.token);
  const me = useSelector((s) => s.auth.user);
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  // one address per platform, an empty one means no link
  const [socialLinks, setSocialLinks] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    if (!me) return;
    api
      .get(`/api/profiles/${me.id}`)
      .then(({ data }) => {
        setFullName(data.fullName);
        setBio(data.bio || "");
        setSocialLinks(Object.fromEntries(data.socialLinks.map((l) => [l.platform, l.url])));
        setPhotoUrl(data.photoUrl);
        setLoaded(true);
      })
      .catch((e) => setError(errorCode(e)));
  }, [me?.id]);

  if (!token) return <Navigate to="/login" state={{ from: "/profile/edit" }} replace />;
  if (!loaded) {
    return (
      <div className="profile-edit-page">
        <div className="profile-edit-container">
          <p className="profile-edit-title">{error ? t(`errors.${error}`) : t("common.loading")}</p>
        </div>
      </div>
    );
  }

  // the photo is saved right away, separately from the rest of the form
  async function sendPhoto(request) {
    setError(null);
    setIsSubmitting(true);
    try {
      const { data } = await request();
      setPhotoUrl(data.photoUrl);
      dispatch(profileSaved(data));
    } catch (e) {
      setError(errorCode(e));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleFileSelect(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return setError("UNSUPPORTED_FILE_TYPE");
    if (file.size > MAX_PHOTO_BYTES) return setError("FILE_TOO_LARGE");

    const body = new FormData();
    body.append("file", file);
    await sendPhoto(() => api.post("/api/profiles/me/photo", body));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const links = Object.entries(socialLinks)
        .filter(([, url]) => url.trim())
        .map(([platform, url]) => ({ platform, url: url.trim() }));
      const { data } = await api.put("/api/profiles/me", { fullName, bio, socialLinks: links });
      dispatch(profileSaved(data));
      navigate(`/profile/${data.id}`);
    } catch (err) {
      setError(errorCode(err));
      setIsSubmitting(false);
    }
  }

  return (
    <div className="profile-edit-page">
      <div className="profile-edit-container">
        <h1 className="profile-edit-title">{t("profile.editTitle")}</h1>

        {error && <div className="edit-error-banner">{t(`errors.${error}`)}</div>}

        <form className="profile-edit-form" onSubmit={handleSubmit}>
          {/* Name field */}
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              {t("auth.fullName")}
            </label>
            <input
              id="fullName"
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isSubmitting}
              required
              maxLength={100}
            />
          </div>

          {/* Description field */}
          <div className="form-group">
            <label htmlFor="description" className="form-label">
              {t("profile.bio")}
            </label>
            <textarea
              id="description"
              className="form-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={isSubmitting}
              maxLength={BIO_LIMIT}
              rows="5"
            />
          </div>

          {/* Picture upload section */}
          <div className="form-group">
            <label htmlFor="picture" className="form-label">
              {t("profile.changePhoto")}
            </label>

            {photoUrl && (
              <div className="picture-preview">
                <img src={fileUrl(photoUrl)} alt={fullName} className="preview-image" />
              </div>
            )}

            <input
              id="picture"
              ref={fileInput}
              type="file"
              accept={PHOTO_TYPES.join(",")}
              onChange={handleFileSelect}
              disabled={isSubmitting}
              className="file-input"
            />
            <p className="file-selected">{t("profile.photoHint")}</p>
            {photoUrl && (
              <button
                type="button"
                className="edit-cancel-btn"
                onClick={() => sendPhoto(() => api.delete("/api/profiles/me/photo"))}
                disabled={isSubmitting}
              >
                {t("profile.removePhoto")}
              </button>
            )}
          </div>

          {/* Social links section */}
          <div className="form-group">
            <label className="form-label">{t("profile.socialLinks")}</label>
            <div className="social-links-section">
              {Object.entries(PLATFORMS).map(([platform, { name }]) => (
                <div key={platform} className="social-link-group">
                  <label htmlFor={`social-${platform}`} className="social-platform-label">
                    {name}
                  </label>
                  <input
                    id={`social-${platform}`}
                    type="url"
                    className="form-input"
                    placeholder="https://"
                    value={socialLinks[platform] || ""}
                    onChange={(e) => setSocialLinks({ ...socialLinks, [platform]: e.target.value })}
                    disabled={isSubmitting}
                    maxLength={255}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Form actions */}
          <div className="form-actions">
            <button type="submit" className="edit-submit-btn" disabled={isSubmitting}>
              {t("common.save")}
            </button>
            <button
              type="button"
              className="edit-cancel-btn"
              onClick={() => navigate(`/profile/${me.id}`)}
              disabled={isSubmitting}
            >
              {t("common.cancel")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileEditPage;
