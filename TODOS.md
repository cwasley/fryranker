# FryRanker to-dos

Ranked by RICE score: **Reach × Impact × Confidence ÷ Effort**.

- **Reach**: rough % of monthly visitors it touches (0–100).
- **Impact**: 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal.
- **Confidence**: how sure we are about reach and impact.
- **Effort**: working sessions (one evening ≈ 1).

## What the data says (re-scored Dec 1, 2026)

The first scores were guesses. These come from Vercel Analytics (Nov 9 – Dec 1; Hobby keeps 31 days), Search Console (last 28 days) and the production database.

- **Traffic is small: about 6 real visitors a day** (132 in 23 days). On Nov 8, 448 "visitors" in one hour were a headless Chrome crawler on Linux with no referrer. Leave that day out of any comparison.
- **Search is the channel.** Google sends 42% of visitors. Search Console: 31 clicks, 1,940 impressions, 1.6% click rate, average position 13.4. Fry and sauce pages rank on page two or three for chain queries: "taco bell nacho fries" (position 21), "five guys fries" (23), "mcdonalds fries" (33), "zax sauce" (26). "shake shack sauces" and "smash fries" sit around position 10.
- **Phones vs. desktop is closer than we assumed.** Visitors split 45% phone, 55% desktop, but phone visitors view more pages (171 vs. 102). Search impressions are 60% phone.
- **Entry pages**: home 64% of visitors, fry/sauce pages 25%, matchup pages 17%, the city board 2 visitors.
- **Votes**: 128 since Nov 3 tracking began (92 fries, 36 sauces), rising each week (6, 18, 50, 54), from only a handful of people. None since the Nov 28 release yet.
- **Not used yet**: the LA spots (0 votes), merch "Want this?" (0 taps) and spot suggestions (0) since they reached production on Nov 28.
- **Outage, Nov 30**: from about 1:25 to 4:00 PM PT every page that reads votes, and voting itself, failed. Crawlers walking the ~2,000 matchup pages kept Neon awake until the month's compute ran out; it came back when the allowance reset at midnight UTC. Fixed Dec 1 by caching the vote data (see Done). **Check Neon's usage page around Dec 15**: compute should be well under half the allowance by mid-month. If it isn't, lengthen the cache or move to a paid Neon plan before the month ends.
- `www.fryranker.com` URLs still show in Search Console. They already 308 to `fryranker.com` with a canonical tag, so Google should fold them in on its own.

Re-check these numbers in January, and again before deciding on Fry Madness.

| #   | To-do                             | Area       | Reach | Impact | Conf. | Effort | RICE |
| --- | --------------------------------- | ---------- | ----: | -----: | ----: | -----: | ---: |
| 1   | Search copy: measure, then extend | Growth     |    60 |      1 |   50% |    0.5 |   60 |
| 2   | Watch BotID on votes              | Ops        |   100 |   0.25 |   20% |    0.1 |   50 |
| 3   | Next category: chicken sandwiches | Content    |    40 |      2 |   60% |    1.5 |   32 |
| 4   | Fry Madness bracket               | Growth     |    70 |      2 |   40% |      2 |   28 |
| 5   | Daily matchup, curated            | Engagement |    60 |      2 |   30% |    1.5 |   24 |
| 6   | Compare with a friend             | Sharing    |    20 |      3 |   50% |      2 |   15 |
| 7   | Optional sizzle sound             | Design     |    30 |    0.5 |   40% |    0.5 |   12 |
| 8   | Most controversial matchups       | Engagement |    30 |      1 |   30% |      1 |    9 |
| 9   | "Order it" affiliate links        | Money      |    30 |      1 |   20% |      1 |    6 |
| 10  | Suggest-a-fry form                | Content    |    10 |    0.5 |   50% |    0.5 |    5 |
| 11  | Taste-profile merch               | Money      |     5 |      2 |   20% |      2 |    1 |

## Details

1. **Search copy: measure, then extend.** The first pass is done (see Done). Around Dec 22, compare Search Console positions for the pages listed above and for the seven chain pages Google had found but not crawled (Burger King, Wendy's, Popeyes, Sonic, Del Taco, Nathan's Famous, Taco John's) plus Zaxby's, which it crawled and left out. If positions move, extend the same treatment to matchup pages and the LA spots. Also check whether the hand-picked rivalry pages (`lib/rivalries.ts`) get impressions, and add or drop pairs by what people search.
2. **Watch BotID on votes.** BotID now checks every vote (see Done). In the first week after it reaches production, open Firewall in the Vercel dashboard, filter traffic to BotID, and confirm real votes pass: the vote count in the database should keep its usual pace, and refused requests should look like scripts, not phones. If real people are refused, revert the BotID commit rather than loosening the rate limits.
3. **Next category: chicken sandwiches.** Nuggets launched in Dec 2026 (see Done), and categories are generic: add `lib/data/chicken-sandwiches.ts`, a glyph per style, an `insights` function and an entry in `live` (`lib/categories.ts`) set to preview-only until it's tested. Since search is the channel, each new category is a new set of pages to rank. A sixth tab won't fit a 375px phone, so the header needs a plan first. After chicken sandwiches: shakes.
4. **Fry Madness bracket.** A March bracket event with rounds that open each day. A seasonal traffic spike, and a natural first thing to sponsor (see Money). It only works with people to tell, so decide in January from the traffic then, and build in February if it's on.
5. **Daily matchup, curated.** Built, then parked (Nov 2026): a random chain pair a day crowded the ranker and gave little reason to return without reminders. The code stays (`components/DailyMatchup.tsx`, `lib/daily.ts`, `lib/daily-tallies.ts`) but no page uses it. Bring it back as a curated debate (hand-picked rivalries like In-N-Out vs Five Guys, "best 2 a.m. fry"), with a shareable result image and reminders once there's an email list or accounts.
6. **Compare with a friend.** A link that shows how often two people agree ("You and Max agree 64%"). The highest-impact sharing idea, but it needs a way to carry someone's picks in a link without accounts.
7. **Optional sizzle sound.** A short sound on each pick, off by default.
8. **Most controversial matchups.** Pairs whose direct votes sit closest to 50/50. Needs far more than 128 votes first.
9. **"Order it" affiliate links.** "Order on DoorDash / Uber Eats" on fry pages. Check which programs accept a small site and pay per order before building it. At current traffic it would earn close to nothing.
10. **Suggest-a-fry form.** Lets visitors request chains. The local-spot suggestion form has had no entries yet, so wait for that to get used first.
11. **Taste-profile merch.** The Merch tab (six placeholder designs with "Want this?" counts) went live Nov 28 and has 0 taps. Leave it up as the test; only make real merch if the counts move.

## Done

- **Crawl paths for search** (Dec 2026): 25 hand-picked rivalries (`lib/rivalries.ts`) are indexed matchup pages from the start, in the sitemap and under "The big matchups" on each board. Links to other matchup pages carry `rel="nofollow"` until the pair has 10 direct votes, which few pairs reach, robots.txt keeps crawlers off the ranker's `?with=` and `?a=` copies of each board, each board's intro links its city board (crawlers had no way to it but the sitemap), and `/merch` is in the sitemap. Meant to free crawl budget for the chain pages Google had found but not crawled; check them in the Dec 22 Search Console look.

- **Nuggets** (Dec 2026): 15 items from 13 chains with a glyph per style, their own board, item, matchup and share pages, and a section on My Fries. Tested on preview, then launched on Dec 25. Each item was checked against the chain's own site that day. Left out: Taco Bell and Dairy Queen (their sites list theirs as unavailable right now), Arby's (no chicken nuggets on its menu) and Popeyes (no nuggets section on its menu).
- **Burgers** (Dec 2026): 19 chain burgers with a glyph per build, their own board, item, matchup and share pages, and full parity with fries and sauces on My Fries. Tested on preview, then launched on Dec 3.
- **The last missing chains** (Dec 2026): 8 more fries, 51 chains now: Cook Out, Captain D's, Wienerschnitzel, Slim Chickens, Hwy 55, Burgerville, Runza and Jollibee, each checked against the chain's own menu on Dec 3, 2026. Left out: Red Robin and Buffalo Wild Wings, which are sit-down restaurants, not fast food. Captain D's, Wienerschnitzel, Slim Chickens, Hwy 55 and Cook Out don't name their cut, so they're `Classic`; switch the `kind` if one turns out to be crinkle or shoestring.
- **Strike-through on wrapped names** (Dec 2026): a picked-against name gets one ketchup line per line of text, so "Checkers/Rally's" and three-line burger names are crossed out in full.
- **BotID on votes** (Dec 2026): every vote route runs Vercel BotID's free basic check inside `recordVote`, on top of the per-visitor and per-IP limits, which a script spread across many IP addresses could get around. Only the vote paths are protected; pages, previews and crawlers are untouched.
- **Live check and alerts** (Dec 2026, in production since Dec 2): GitHub Actions checks the key pages and their preview images hourly, and the database and vote rate every 3 hours (`/api/health`, behind `HEALTH_CHECK_TOKEN`). A failure opens an issue assigned to Collin, so GitHub emails him. See Monitoring in the README. No new vendor.
- **Vote data cache** (Dec 2026, in production since Dec 1): pages share one cached read of scores, records, movement and merch counts, which a vote marks stale. The fix for the Nov 30 outage.
- **Atomic rate limits and cross-city links** (Dec 2026, in production since Dec 1): every limit checks and counts in one locked step, and a matchup between two cities' spots is a 404 instead of a crash.
- **Lighter pages, failed-vote note, kept focus** (Dec 2026, in production since Dec 1): the header no longer ships every item's data, a vote that didn't save says so, and keyboard focus stays on the same side for the next pair (Tab only, so a click then Space still skips).
- **Real-phone preview and share check** (Dec 1, 2026): previews and "Share as image" look right.
- **Search copy, first pass** (Dec 2026, in production since Dec 1): every chain fry and sauce page has an About paragraph (`about` in `lib/data/*.ts`, facts only) and a FAQ built from live votes ("Are Five Guys Fries good?", "…better than McDonald's Fries?"), with FAQPage data. The ranker pages have an intro with an updated date and their own FAQ. Every About paragraph was fact-checked against the chains' own sites and news on Dec 1, 2026, which also corrected names (KFC Secret Recipe Fries, Bojangles Bo Fries, Smashburger SmashFries, ShackSauce, Tangy Barbeque, Sweet 'N Sour) and moved Honey Roasted BBQ to Chick-fil-A. Menus change: re-check the About text when re-checking the LA list. Also fixed: the item lede counted New chains in "would beat X of the other Y".
- **First-visit hint** (Dec 2026, in production since Dec 1): one line under "Which is better?" until the first pick: "Tap the one you'd rather eat", and on desktop the arrow keys.
- **Desktop keyboard shortcuts** (Dec 2026, in production since Dec 1): ← and → pick, space is "Too close to call".
- **Share the receipt as an image** (Nov 2026): "Share as image" shares `/top/<category>/<ids>/story`. Checked on real phones Dec 1, 2026.
- **Rank movement arrows** (Nov 2026, in production since Nov 28): every vote logs the points that changed hands (`votes.delta`), and boards and fry pages show ▲/▼ over the last 7 days (`lib/movement.ts`). Arrows stay hidden until the log covers a full week, so they first appear about a week after votes start landing on the new code.
- **One `items` table, per-IP vote cap, 13 + 7 new chains** (Nov 2026). The old `fries` and `sauces` tables were dropped in Dec 2026.

## Money, beyond the table

- **Sponsorship** (a chain sponsoring Fry Madness or a featured matchup) is likely the best fit for the site. It needs traffic numbers to pitch, and at about 6 visitors a day there's nothing to pitch yet. Search (to-do 2) comes first.
- **Display ads**: not recommended at this size. They'd earn very little and clutter the look we just built.

## Local spots, next steps (not scored yet)

- LA launched with 10 hand-checked spots, now 21 (Nov 2026). The LA board has had 2 visitors and its spots have no votes yet, so hold off on more cities until it gets used. Visitors can suggest spots; review weekly at `/admin` or with `yarn spots:prod`. Turn on place search by adding `FOURSQUARE_API_KEY` in Vercel (Preview and Production).
- Nearby discovery: first version done (Nov 2026). `/me` suggests LA spots that share traits with the visitor's top 5 (`lib/recommend.ts`). Later: "people who pick like you loved" once there are enough votes.
- Re-check the LA list every few months; spots close.
- LA candidates still held (Nov 2026 checks): Louis Burgers III (Long Beach; only a May 2026 Yelp snippet shows it open, fry details from 2014) and Dirt Dog (Gardena; no 2026 source for that branch, call first). Dropped after checking: Happies Hand Made (closed 2025), Love Hour (seasoned fries off the menu), Humble Potato (signature fries unconfirmed), The Ordinarie (menu keeps changing), The Win~Dow (fries not a draw).
- Gaps with nothing that cleared the bar yet: San Gabriel Valley (Alhambra, San Gabriel, Monterey Park) and Inglewood.

## Housekeeping (not scored)

- The boards still ship every item's About text in the ranker's code (`Ranker` imports `lib/categories`). If page weight matters, move `about` out of `lib/data/*` into a server-only map.
- Unit tests for `lib/reveal.ts`, `lib/share.ts` and the Elo math, plus a Playwright smoke test of a full round with the vote API stubbed out.
