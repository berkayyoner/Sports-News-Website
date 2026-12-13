import { fileUrl } from '../api/client'

// Profile photo, or the initials of the name when there is none.
export default function Avatar({ name, photoUrl, size = 36 }) {
  const style = { width: size, height: size, fontSize: size * 0.36 }
  if (photoUrl) {
    return <img className="avatar-img" src={fileUrl(photoUrl)} alt={name} style={style} />
  }
  return (
    <span className="avatar-initials" style={style} aria-label={name}>
      {initials(name)}
    </span>
  )
}

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase('tr'))
    .join('')
}
