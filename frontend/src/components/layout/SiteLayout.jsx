import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import { api } from '../../lib/api'
import './site-layout.css'

function SiteLayout() {
  const { pathname, hash } = useLocation()
  const [edition, setEdition] = useState(null)
  const [editionError, setEditionError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api('/ediciones/actual', { auth: false, signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return
        setEdition(data)
        setEditionError('')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setEdition(null)
        setEditionError(error.message)
      })
    return () => controller.abort()
  }, [pathname])

  useEffect(() => {
    if (pathname === '/' && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [pathname, hash])

  return (
    <div className="hu1-shell">
      <SiteHeader edition={edition} />
      <main className="hu1-main">
        <Outlet context={{ edition, editionError }} />
      </main>
      <SiteFooter />
    </div>
  )
}

export default SiteLayout
