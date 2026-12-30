'use client'

import { useEffect } from 'react'

// Loads the page's behaviour once: three.js (the block walls), Lenis (smooth scroll), then the site script.
// All three are served from /public/v2, which the site's content security policy allows.
const FILES = ['/v2/vendor/three.min.js', '/v2/vendor/lenis.min.js', '/v2/site.js']

function load(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.async = false
    s.onload = () => resolve()
    s.onerror = () => reject(new Error(`Could not load ${src}`))
    document.body.appendChild(s)
  })
}

export default function SiteScript() {
  useEffect(() => {
    const w = window as unknown as { __siteBooted?: boolean }
    if (w.__siteBooted) return // React runs effects twice in development; the script must only run once
    w.__siteBooted = true
    FILES.reduce((p, f) => p.then(() => load(f)), Promise.resolve()).catch(err => console.error(err))
  }, [])
  return null
}
