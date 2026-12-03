import type { Metadata } from 'next'
import { categoryList } from '@/lib/categories'
import { social } from '@/lib/metadata'
import { placeSearchEnabled } from '@/lib/places'
import { list } from '@/lib/text'

export const metadata: Metadata = {
  title: 'Privacy',
  description:
    'What FryRanker keeps when you vote: which item won, and nothing about you. No accounts, no cookies, no ads.',
  alternates: { canonical: '/privacy' },
  ...social(
    'Privacy | FryRanker',
    'What FryRanker keeps when you vote, and what it never collects.',
    '/privacy'
  ),
}

/** Shown in a Contact section once there is a public address. */
const CONTACT_EMAIL: string | undefined = 'hello@fryranker.com'

const pairs = list(
  categoryList.map((c) => `two ${c.many}`),
  'or'
)

export default function Privacy() {
  return (
    <main className="page">
      <article className="prose">
        <p className="kicker">The fine print</p>
        <h1 className="cond">Privacy</h1>
        <p className="updated">Last updated December 3, 2026</p>
        <p>
          FryRanker has no accounts and no sign-in, and it never asks for your name or email. This
          page lists everything the site keeps and who else sees what.
        </p>

        <h2 className="cond">Your votes</h2>
        <p>
          When you pick between {pairs}, the site saves which one won, which one lost, how many
          points moved and when. Nothing about you is saved with the vote. Votes add up to the
          public rankings and head-to-head records.
        </p>
        <p>
          Before a vote is saved, Vercel BotID runs an invisible check in your browser to tell
          people from scripts. There&apos;s no puzzle to solve and it sets no cookies. A vote that
          fails the check isn&apos;t counted.
        </p>

        <h2 className="cond">Spam limits</h2>
        <p>
          To stop anyone from flooding the rankings, each vote counts against a per-minute limit.
          For that, the site stores two codes with the time: one made from your IP address, and one
          made from your IP address plus your browser&apos;s user agent (the line that names your
          browser and device). Both are scrambled with a secret key, so your IP address itself
          isn&apos;t stored. The limits only look at the last minute, and rows older than two days
          are cleared out as new votes come in. The suggest-a-spot form, its restaurant search and
          merch taps use the same kind of limit.
        </p>

        <h2 className="cond">Kept on your device</h2>
        <p>
          Your own picks, your top 5 and taste profile, the spots you&apos;ve checked off and the
          merch designs you&apos;ve tapped are saved in your browser&apos;s local storage. They stay
          on your device: the site only receives each vote and each merch tap, not this history. If
          you share your top 5, the link names those five. Clearing this site&apos;s data in your
          browser erases all of it.
        </p>

        <h2 className="cond">Your rough location</h2>
        <p>
          The ranker asks Vercel, our host, which city board you&apos;re nearest, using the rough
          location Vercel works out from your IP address. It only picks which board to suggest, and
          it isn&apos;t stored. The site never asks for your device&apos;s location.
        </p>

        <h2 className="cond">Analytics</h2>
        <p>
          Vercel Web Analytics counts visits and Vercel Speed Insights measures how fast pages load.
          Neither uses cookies or follows you to other sites. They record the page, the site that
          sent you, your rough location, and your browser, operating system and device type. Speed
          Insights adds load times and network speed. Web Analytics tells visits apart with a code
          made from the request that is discarded after 24 hours. See{' '}
          <a href="https://vercel.com/legal/privacy-policy">Vercel&apos;s privacy policy</a>.
        </p>

        <h2 className="cond">The city map</h2>
        <p>
          The map on a city board loads its tiles straight from OpenStreetMap, so your
          browser&apos;s requests, including your IP address, go to OpenStreetMap&apos;s servers.
          See the{' '}
          <a href="https://osmfoundation.org/wiki/Privacy_Policy">
            OpenStreetMap Foundation&apos;s privacy policy
          </a>
          . Map data &copy;{' '}
          <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.
        </p>
        <p>
          Directions links are plain links to Google Maps. Nothing goes to Google unless you tap
          one.
        </p>

        <h2 className="cond">Suggesting a spot</h2>
        <p>
          The suggest-a-spot form saves the spot&apos;s name, city and fry style, plus the
          neighborhood, address and note if you add them, and the date. It doesn&apos;t ask who you
          are. We review every suggestion, and nothing appears on the site until we add the spot by
          hand.
        </p>
        {placeSearchEnabled() && (
          <p>
            When you search for a restaurant in the form, our server sends your search text and the
            city&apos;s location to Foursquare&apos;s Places API to find matches. Your IP address
            isn&apos;t passed along.
          </p>
        )}

        <h2 className="cond">Merch</h2>
        <p>
          Tapping &ldquo;Want this?&rdquo; on a design adds one to that design&apos;s count. Only
          the count is stored.
        </p>

        <h2 className="cond">What we don&apos;t do</h2>
        <p>
          No accounts, no email list and no ads. We don&apos;t sell or share data. The site sets no
          cookies for visitors; the only cookie it ever sets is the sign-in for our own admin page.
          Fonts are served from FryRanker itself, not from Google.
        </p>

        <h2 className="cond">Where it runs</h2>
        <p>
          FryRanker is hosted by Vercel, and votes are stored in a database hosted by Neon. Like any
          web host, Vercel receives your IP address with each request in order to serve the page.
        </p>

        {CONTACT_EMAIL && (
          <>
            <h2 className="cond">Questions</h2>
            <p>
              Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </>
        )}

        <p>If any of this changes, we&apos;ll update this page and the date at the top.</p>
      </article>
    </main>
  )
}
