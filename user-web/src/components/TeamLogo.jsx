import { useState } from 'react'
import { fileUrl } from '../api/client'
import { ShirtIcon } from './Icons'

// Square and contained so the whole logo shows, a shirt icon when there is none.
export default function TeamLogo({ team, size = 64 }) {
  const [broken, setBroken] = useState(false)
  if (!team.logoUrl || broken) {
    return (
      <span className="team-logo team-logo-empty" style={{ width: size, height: size }}>
        <ShirtIcon size={size * 0.55} />
      </span>
    )
  }
  return (
    <img className="team-logo" src={fileUrl(team.logoUrl)} alt="" width={size} height={size} onError={() => setBroken(true)} />
  )
}
