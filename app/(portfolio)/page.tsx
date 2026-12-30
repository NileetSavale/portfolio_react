import type { Metadata } from 'next'
import { markup } from './markup'
import SiteScript from './SiteScript'

const DESC =
  'Nileet Savale, software engineer. Founder and CTO of Stamp’d. I build products end to end, then keep checking after the tests pass.'

export const metadata: Metadata = {
  title: { absolute: 'Nileet Savale, software engineer' },
  description: DESC,
  openGraph: { title: 'Nileet Savale, software engineer', description: DESC },
  twitter: { title: 'Nileet Savale, software engineer', description: DESC },
}

export default function Home() {
  return (
    <>
      <div id="site" dangerouslySetInnerHTML={{ __html: markup }} />
      <SiteScript />
    </>
  )
}
