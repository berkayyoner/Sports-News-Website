import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../api/client'
import errorCode from '../api/errorCode'
import useT from '../i18n/useT'
import Avatar from '../components/Avatar'
import { CalendarIcon, EditIcon } from '../components/Icons'
import { PLATFORMS } from '../components/socialPlatforms'

export default function ProfilePage() {
  const t = useT()
  const { id } = useParams()
  const me = useSelector((s) => s.auth.user)
  const lang = useSelector((s) => s.settings.lang)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setProfile(null)
    setError(null)
    api
      .get(`/api/profiles/${id}`)
      .then(({ data }) => !cancelled && setProfile(data))
      .catch((e) => !cancelled && setError(errorCode(e)))
    // a quick switch between two profiles must not show the first one's answer
    return () => { cancelled = true }
  }, [id])

  if (error) {
    return (
      <section className="not-found">
        <h1>{error === 'USER_NOT_FOUND' ? t('profile.notFound') : t(`errors.${error}`)}</h1>
        <Link className="btn" to="/">{t('notFound.back')}</Link>
      </section>
    )
  }
  if (!profile) return <p className="loading">{t('common.loading')}</p>

  const isMine = me?.id === profile.id
  const joined = new Date(profile.joinedAt).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <section className="profile">
      <Avatar name={profile.fullName} photoUrl={profile.photoUrl} size={112} />

      <div className="profile-body">
        <h1>{profile.fullName}</h1>
        <p className="profile-joined">
          <CalendarIcon size={16} />
          {t('profile.joined')} {joined}
        </p>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}

        {profile.socialLinks.length > 0 && (
          <ul className="social-links">
            {profile.socialLinks.map((link) => {
              const { name, Icon } = PLATFORMS[link.platform] || PLATFORMS.WEBSITE
              return (
                <li key={link.platform}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer nofollow" aria-label={name} title={name}>
                    <Icon size={18} />
                  </a>
                </li>
              )
            })}
          </ul>
        )}

        {isMine && (
          <Link className="btn btn-outline" to="/profile/edit">
            <EditIcon size={16} />
            {t('profile.edit')}
          </Link>
        )}
      </div>
    </section>
  )
}
