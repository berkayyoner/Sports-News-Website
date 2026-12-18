import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import api, { fileUrl } from "../api/client";
import errorCode from "../api/errorCode";
import useT from "../i18n/useT";
import formatDate from "../i18n/formatDate";
import BrandLogo from "../components/BrandLogo/BrandLogo";
import SocialLinksRow from "../components/SocialLinksRow/SocialLinksRow";
import "./ProfilePage.css";

function ProfilePage() {
  const t = useT();
  const navigate = useNavigate();
  const { id } = useParams();
  const me = useSelector((s) => s.auth.user);
  const lang = useSelector((s) => s.settings.lang);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setProfile(null);
    setError(null);
    api
      .get(`/api/profiles/${id}`)
      .then(({ data }) => !cancelled && setProfile(data))
      .catch((e) => !cancelled && setError(errorCode(e)));
    // a quick switch between two profiles must not show the first one's answer
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="profile-container">
        <div className="profile-error">
          <h2>{error === "USER_NOT_FOUND" ? t("profile.notFound") : t(`errors.${error}`)}</h2>
          <Link to="/">{t("notFound.back")}</Link>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  const isMine = me?.id === profile.id;

  return (
    <div className="profile-container">
      <div className="profile-content">
        {/* Profile header with picture and name */}
        <div className="profile-header">
          <div className="profile-picture">
            {profile.photoUrl ? (
              <img src={fileUrl(profile.photoUrl)} alt={profile.fullName} className="profile-image" />
            ) : (
              <div className="profile-placeholder">
                <BrandLogo size="large" />
              </div>
            )}
          </div>

          <div className="profile-info">
            <h1 className="profile-name">{profile.fullName}</h1>

            {profile.bio && <p className="profile-description">{profile.bio}</p>}
            {profile.joinedAt && (
              <p className="profile-meta">
                {t("profile.joined")} {formatDate(profile.joinedAt, lang, { month: "long", year: "numeric" })}
              </p>
            )}

            <SocialLinksRow socialLinks={profile.socialLinks} />

            {/* Edit Profile button (only visible to owner) */}
            {isMine && (
              <button className="profile-edit-btn" onClick={() => navigate("/profile/edit")}>
                {t("profile.edit")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
