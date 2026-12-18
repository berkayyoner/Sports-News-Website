import { useEffect, useState } from 'react'
import NavBar from '../NavBar/NavBar'
import Sidebar from '../Sidebar/Sidebar'

export default function AppLayout({ sections, children }) {
  // Mobile (<=768px) drawer state. The desktop sidebar keeps its own
  // persisted collapse state, this flag only drives the off-canvas drawer.
  const [drawerOpen, setDrawerOpen] = useState(false)

  // close the drawer when the screen grows past the mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const handleChange = (e) => {
      if (!e.matches) setDrawerOpen(false)
    }
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, [])

  return (
    <div className="app-layout">
      <NavBar drawerOpen={drawerOpen} onToggleDrawer={() => setDrawerOpen((prev) => !prev)} />
      <div className="app-main">
        <Sidebar sections={sections} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}
