'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { nav, type NavCategory } from '@/lib/nav'

/** `navList` is the live categories, from the server: some are hidden in production. */
export default function SiteHeader({ navList }: { navList: NavCategory[] }) {
  const pathname = usePathname()
  /** The category this page belongs to, if any: /privacy, /how-it-works and a 404 have none. */
  const current = navList.find(
    (c) =>
      pathname === c.home || pathname.startsWith(c.base) || pathname.startsWith(`/top/${c.key}`)
  )
  // Pick and Menu still need somewhere to go.
  const active = current ?? nav.fries
  const onMine = pathname === '/me'
  const onShop = pathname === '/merch'
  const onPick = !onMine && pathname === active.home
  const onMenu = pathname.startsWith(`${active.base}/`)

  return (
    <header className="top">
      <div className="liner" />
      <div className="bar-row">
        <Link className="logo cond" href="/">
          Fry<span>Ranker</span>
        </Link>
        <nav className="tabs" aria-label="Sections">
          <Link href={active.home} aria-current={onPick ? 'page' : undefined}>
            Pick
          </Link>
          <Link href={`${active.home}#menu`} aria-current={onMenu ? 'page' : undefined}>
            Menu
          </Link>
          <Link href="/me" aria-current={onMine ? 'page' : undefined}>
            Mine
          </Link>
        </nav>
      </div>
      <nav className="cats" aria-label="Rankings">
        {navList.map((c) => (
          <Link
            key={c.key}
            href={c.home}
            aria-current={c.key === current?.key ? 'page' : undefined}
          >
            {c.navLabel}
          </Link>
        ))}
        <Link href="/merch" aria-current={onShop ? 'page' : undefined}>
          Merch
        </Link>
      </nav>
    </header>
  )
}
