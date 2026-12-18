import { PLATFORMS } from '../socialPlatforms'
import './SocialLinksRow.css'

// Each social link as a round icon-only button, the icon identifies the platform.
function SocialLinksRow({ socialLinks }) {
  if (!socialLinks || socialLinks.length === 0) return null

  return (
    <div className="profile-social-links-row">
      {socialLinks.map((link) => {
        const { name, Icon } = PLATFORMS[link.platform] || PLATFORMS.WEBSITE
        return (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="profile-social-link-round"
            title={name}
            aria-label={name}
          >
            <Icon className="profile-social-link-round-icon" />
          </a>
        )
      })}
    </div>
  )
}

export default SocialLinksRow
