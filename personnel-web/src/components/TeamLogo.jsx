import { useState } from 'react'
import { ShirtIcon } from './Icons'

// square so the whole logo stays visible, an icon when there is no logo or it fails to load
export default function TeamLogo({ team, size = 28 }) {
  const [broken, setBroken] = useState(false)
  if (!team.logoUrl || broken) {
    return (
      <span className="team-logo team-logo-empty" style={{ width: size, height: size }}>
        <ShirtIcon size={size * 0.6} />
      </span>
    )
  }
  return <img className="team-logo" src={team.logoUrl} alt="" width={size} height={size} onError={() => setBroken(true)} />
}
