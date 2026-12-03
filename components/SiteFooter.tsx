import Link from 'next/link'
import { site } from '@/lib/site'

export default function SiteFooter() {
  return (
    <footer className="foot">
      <div className="liner" />
      <p>
        <b>{site.name}</b>
        <span>
          {site.credit} · <Link href="/how-it-works">How the rankings work</Link> ·{' '}
          <Link href="/privacy">Privacy</Link>
        </span>
      </p>
      <p className="fine">
        Not affiliated with or endorsed by any restaurant. Restaurant and menu names are trademarks
        of their owners.
      </p>
    </footer>
  )
}
