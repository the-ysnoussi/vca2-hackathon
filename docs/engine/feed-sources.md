# Le fil: real sources (checked 2026-12-05)

Every source below was fetched with `curl` (User-Agent `VCA-feed-bot/0.1`) on 2026-12-05 and returned valid RSS 2.0 with
recent items, then fetched again through our own parser (`app/src/lib/feed/fetch.ts`). Items = entries parsed by our
parser; newest = date of the latest entry. Only public feeds, no key, no login.

| Source | Feed URL | Lang | Status | Items | Newest |
|---|---|---|---|---|---|
| MarTech | https://martech.org/feed/ | en | ok | 10 | 2026-12-04 |
| Marketing Dive | https://www.marketingdive.com/feeds/news/ | en | ok | 10 | 2026-12-04 |
| Social Media Today | https://www.socialmediatoday.com/feeds/news/ | en | ok | 10 | 2026-12-03 |
| Search Engine Journal | https://www.searchenginejournal.com/feed/ | en | ok | 20 | 2026-12-05 |
| Google Ads & Commerce (blog.google) | https://blog.google/products/ads-commerce/rss/ | en | ok | 20 | 2026-12-03 |
| Marketing AI Institute | https://www.marketingaiinstitute.com/blog/rss.xml | en | ok | 10 | 2026-12-03 |
| HubSpot Marketing Blog | https://blog.hubspot.com/marketing/rss.xml | en | ok | 50 | 2026-12-04 |
| Sprout Social | https://sproutsocial.com/insights/feed/ | en | ok | 10 | 2026-12-04 |
| Social Media Examiner | https://www.socialmediaexaminer.com/feed/ | en | ok | 25 | 2026-12-03 |
| Ahrefs Blog | https://ahrefs.com/blog/feed/ | en | ok | 10 | 2026-11-26 |
| Le Blog du Modérateur | https://www.blogdumoderateur.com/feed/ | fr | ok | 30 | 2026-12-04 |
| Journal du Community Manager | https://www.journalducm.com/feed/ | fr | ok | 10 | 2026-12-04 |
| Abondance | https://www.abondance.com/feed/ | fr | ok | 20 | 2026-12-04 |
| Siècle Digital | https://siecledigital.fr/feed/ | fr | ok | 20 | 2026-12-04 |
| Maddyness | https://www.maddyness.com/feed/ | fr | ok | 10 | 2026-12-04 |

API sources (no key, `lib/feed/sources.ts`, windows move with the run date):
- **Hacker News via Algolia** (`https://hn.algolia.com/api/v1/search`), 6 queries (marketing, LinkedIn, SEO, content
  marketing, AI marketing, generative engine optimization), stories of the last 14 days with points >= 20. Text-only posts
  (no external URL) are skipped. HN gives no excerpt, so the script reads the article page's own meta description
  (one normal page load); entries with no text are dropped before the agent.
- **GitHub search** (`https://api.github.com/search/repositories`), 4 queries (marketing automation llm, content marketing
  llm, seo content generation llm, linkedin post generator ai), `pushed:>` last 30 days, `stars:>20`, sorted by stars.
  Forks, archived repos and repos with no description are skipped. 4 requests per run, far below the 10/min unauthenticated limit.
  On 2026-12-05 the first two queries returned 2 repos each, the other two 0.

Checked and rejected (not in the list):
| Source | URL | Why |
|---|---|---|
| Search Engine Land | https://searchengineland.com/feed | HTTP 403, Cloudflare challenge page for automated clients |
| Content Marketing Institute | https://contentmarketinginstitute.com/feed/ | returns an HTML page, no RSS |
| Moz blog | https://moz.com/feeds/blog.xml | HTTP 404 |
| Ad Age | https://adage.com/rss.xml | HTTP 403 Access Denied |
| Event Manager Blog | https://www.eventmanagerblog.com/feed | HTTP 403 |
| Journal du Net, Management | https://www.journaldunet.com/management/rss/ | valid RSS but management/HR, off-topic |
| Think with Google | no public RSS found | the Google Ads & Commerce blog is used instead |

Accuracy rules of the pipeline: the URL, source name and date of a feed item always come from the source; the agent may
only rewrite what is in the fetched excerpt (title, summary, "Pourquoi ça compte"); entries are dropped when the excerpt
is empty or the agent judges relevance < 0.55. Re-run the check before adding a source (`--no-ai` prints a per-source table).

Run: `cd app && npx tsx --conditions=react-server scripts/ingest-feed.ts [--no-ai] [--limit N] [--db]`.
Output: `app/src/data/feed/ingested.json` (read by the mock store at load; `raw-latest.json` is the `--no-ai` inspection dump).
