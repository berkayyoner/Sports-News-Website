import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/authSlice'
import { fileUrl } from '../../api/client'
import useT from '../../i18n/useT'
import AvatarIcon from '../Icons/AvatarIcon'
import './ProfileMenu.css'

function ProfileMenu() {
  const t = useT()
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)

  return (
    <div className="profile-menu-wrapper">
      <button className="profile-menu-trigger" aria-label={t('nav.profile')} title={t('nav.profile')}>
        {user.photoUrl ? (
          <img
            src={fileUrl(user.photoUrl)}
            alt={user.fullName}
            className="profile-menu-picture"
          />
        ) : (
          <AvatarIcon className="profile-menu-icon" color="var(--color-text-primary)" />
        )}
      </button>
      <div className="profile-menu-dropdown">
        <Link to={`/profile/${user.id}`} className="profile-menu-option profile-menu-link">
          {t('nav.profile')}
        </Link>
        <button
          className="profile-menu-option profile-menu-logout"
          onClick={() => dispatch(logout())}
          title={t('nav.logout')}
        >
          {t('nav.logout')}
        </button>
      </div>
    </div>
  )
}

export default ProfileMenu
