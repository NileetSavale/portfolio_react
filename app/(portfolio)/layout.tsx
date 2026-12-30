import localFont from 'next/font/local'
import './site.css'

// Archivo, self-hosted (OFL). Variable weight 100–900 and width 62–125%, which the big type relies on.
const archivo = localFont({
  src: './fonts/archivo.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
})

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`:root{--f-archivo:${archivo.style.fontFamily}}`}</style>
      {children}
    </>
  )
}
