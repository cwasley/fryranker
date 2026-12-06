import Link from 'next/link'
import JsonLd from './JsonLd'

export type FaqEntry = {
  q: string
  a: string
  link?: { href: string; label: string; rel?: string }
}

/** Questions people search for, answered on the page and as FAQPage data. */
export default function Faq({ title, entries }: { title: string; entries: FaqEntry[] }) {
  return (
    <section className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="cond">
        {title}
      </h2>
      {entries.map((entry) => (
        <div key={entry.q}>
          <h3>{entry.q}</h3>
          <p>
            {entry.a}
            {entry.link && (
              <>
                {' '}
                <Link href={entry.link.href} rel={entry.link.rel}>
                  {entry.link.label}
                </Link>
              </>
            )}
          </p>
        </div>
      ))}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: entries.map((entry) => ({
            '@type': 'Question',
            name: entry.q,
            acceptedAnswer: { '@type': 'Answer', text: entry.a },
          })),
        }}
      />
    </section>
  )
}
