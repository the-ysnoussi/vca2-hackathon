# Le fil: real sources and the daily intake (checked 2026-12-05)

Every source below was fetched with `curl` (User-Agent `VCA-feed-bot/0.1`) on 2026-12-05, returned a valid feed with
items from the last 30 days, then went through our own parser (`app/src/lib/feed/fetch.ts`, `--no-ai` run: all `ok`).
Only public feeds, no key, no login. Each source has a **kindHint** (what it mostly brings), used to balance every run.
Code: `app/src/lib/feed/sources.ts`.

| Id | Source | Feed URL | Lang | Trust | Hint |
|---|---|---|---|---|---|
| martech | MarTech | https://martech.org/feed/ | en | 3 | news |
| marketing-dive | Marketing Dive | https://www.marketingdive.com/feeds/news/ | en | 3 | news |
| social-media-today | Social Media Today | https://www.socialmediatoday.com/feeds/news/ | en | 3 | news |
| search-engine-journal | Search Engine Journal | https://www.searchenginejournal.com/feed/ | en | 3 | news |
| google-ads-commerce | Google Ads & Commerce | https://blog.google/products/ads-commerce/rss/ | en | 3 | tool |
| marketing-ai-institute | Marketing AI Institute | https://www.marketingaiinstitute.com/blog/rss.xml | en | 3 | skill |
| hubspot-marketing | HubSpot Marketing Blog | https://blog.hubspot.com/marketing/rss.xml | en | 2 | skill |
| sprout-social | Sprout Social | https://sproutsocial.com/insights/feed/ | en | 2 | skill |
| social-media-examiner | Social Media Examiner | https://www.socialmediaexaminer.com/feed/ | en | 2 | skill |
| ahrefs | Ahrefs Blog | https://ahrefs.com/blog/feed/ | en | 2 | skill |
| copyblogger | Copyblogger | https://copyblogger.com/feed/ | en | 2 | skill |
| buffer | Buffer | https://buffer.com/resources/rss/ | en | 2 | skill |
| growth-unhinged | Growth Unhinged (Kyle Poyar), B2B newsletter | https://www.growthunhinged.com/feed | en | 2 | project |
| elena-verna | Elena Verna, growth newsletter | https://www.elenaverna.com/feed | en | 2 | skill |
| product-hunt | Product Hunt (Atom) | https://www.producthunt.com/feed | en | 1 | tool |
| zapier | Zapier Blog | https://zapier.com/blog/feeds/latest/ | en | 2 | tool |
| blog-du-moderateur | Le Blog du Modérateur | https://www.blogdumoderateur.com/feed/ | fr | 3 | news |
| journal-du-cm | Journal du Community Manager | https://www.journalducm.com/feed/ | fr | 3 | skill |
| abondance | Abondance | https://www.abondance.com/feed/ | fr | 3 | news |
| siecle-digital | Siècle Digital | https://siecledigital.fr/feed/ | fr | 2 | news |
| maddyness | Maddyness | https://www.maddyness.com/feed/ | fr | 2 | news |
| webmarketing-com | Webmarketing & co'm | https://www.webmarketing-com.com/feed | fr | 2 | skill |
| e-marketing | E-marketing.fr | https://www.e-marketing.fr/rss | fr | 2 | news |
| cb-news | CB News | https://www.cbnews.fr/rss.xml | fr | 2 | project |
| frenchweb | FrenchWeb | https://www.frenchweb.fr/feed | fr | 1 | news |
| yt-google-search-central | Google Search Central (YouTube) | https://www.youtube.com/feeds/videos.xml?channel_id=UCWf2ZlNsCGDS89VBF_awNvA | en | 3 | video |
| yt-hubspot-marketing | HubSpot Marketing (YouTube) | https://www.youtube.com/feeds/videos.xml?channel_id=UCVeuau7DLrg7zlAjxxDbdww | en | 2 | video |
| yt-semrush | Semrush (YouTube) | https://www.youtube.com/feeds/videos.xml?channel_id=UCj7v9UM1aGx6GR-nsY-9u8w | en | 2 | video |
| yt-ahrefs | Ahrefs (YouTube) | https://www.youtube.com/feeds/videos.xml?channel_id=UCWquNQV8Y0_defMKnGKrFOQ | en | 2 | video |
| yt-social-media-examiner | Social Media Examiner (YouTube) | https://www.youtube.com/feeds/videos.xml?channel_id=UCS3lFRhXKfCZ8FvRqPjy9NA | en | 2 | video |
| marketing-over-coffee | Marketing Over Coffee (podcast) | https://www.marketingovercoffee.com/feed/ | en | 2 | podcast |
| exit-five | The Exit Five Podcast (B2B) | https://feeds.transistor.fm/exit-five-podcast | en | 2 | podcast |
| podcast-du-marketing | Le Podcast du Marketing | https://feed.ausha.co/b59E1Ual12P1 | fr | 2 | podcast |
| cafe-du-market | Le café du market' (B2B) | https://feed.ausha.co/w0g6zhg7OpOD | fr | 2 | podcast |
| webmasters-se | Webmasters Stack Exchange (SEO Q&A) | https://webmasters.stackexchange.com/feeds | en | 1 | discussion |
| devto-marketing | DEV Community, tag #marketing | https://dev.to/feed/tag/marketing | en | 1 | discussion |

YouTube channel ids were read from each channel's public page (`externalId`); the feed title was checked to match the
channel. Shorts are skipped by the parser (a hashtag line, nothing to learn from). Podcast feed URLs come from the public
iTunes Search API (`feedUrl`), then each feed was fetched and checked for episode page links.

API sources (no key, windows move with the run date):
- **Hacker News via Algolia** (`hacker-news`, hint discussion): 6 queries (marketing, LinkedIn, SEO, content marketing,
  AI marketing, generative engine optimization), stories of the last 14 days with points >= 20, text-only posts skipped.
  HN gives no excerpt, so the intake reads the article page's own meta description (one normal page load).
- **GitHub search** (`github`, hint repo): 4 queries, `pushed:>` last 30 days, `stars:>20`; forks, archived repos and repos
  without a description are skipped. 4 requests per run, far below the 10/min unauthenticated limit.

Checked and rejected:
| Source | URL | Why |
|---|---|---|
| Reddit (r/marketing, r/SEO, r/content_marketing, r/LinkedInTips, r/b2bmarketing, r/socialmedia) | `https://www.reddit.com/r/<sub>/.rss`, old.reddit.com | HTTP 429 or an HTML "Welcome to Reddit" page for a generic User-Agent |
| Search Engine Land | https://searchengineland.com/feed | HTTP 403, Cloudflare challenge |
| Content Marketing Institute | https://contentmarketinginstitute.com/feed/ | HTML page, no RSS |
| Moz blog | https://moz.com/feeds/blog.xml | HTTP 404 |
| Ad Age | https://adage.com/rss.xml | HTTP 403 |
| Event Manager Blog | https://www.eventmanagerblog.com/feed | HTTP 403 |
| Usine Digitale | https://www.usine-digitale.fr/rss | HTTP 403 |
| Stratégies | https://www.strategies.fr/rss | HTTP 404 |
| Animalz | https://www.animalz.co/blog/rss/ | HTTP 404 |
| Indie Hackers | https://www.indiehackers.com/feed.xml | HTTP 404 |
| Marketing Against the Grain, Duct Tape Marketing (podcasts) | feeds.megaphone.fm / rss.libsyn.com | episodes have no page link (audio file only) |
| Le Super Daily (podcast) | feeds.acast.com | 20 MB feed: too heavy for a 60 s cron |
| Search Off the Record (podcast) | search-off-the-record.libsyn.com/rss | last episode older than 30 days |
| Marketing AI Institute, Exit Five, Abondance (YouTube) | channel feeds | no video in the last 30 days |
| Journal du Net, Management | https://www.journaldunet.com/management/rss/ | management/HR, off-topic |
| Lobsters | https://lobste.rs/rss | developer topics, off-topic |

## Field "developpement": AI in software development (checked 2026-12-06)
Same method: `curl` with User-Agent `VCA-feed-bot/0.1`, then our own parser (`fetchSource`): every feed below returned a valid feed
with items from the last 30 days. Field profile, prefilter terms and editor input live in `app/src/lib/feed/profiles.ts`.

| Id | Source | Feed URL | Lang | Trust | Hint | Items last 30 d |
|---|---|---|---|---|---|---|
| github-blog | GitHub Blog | https://github.blog/feed/ | en | 3 | news | 10 |
| github-changelog | GitHub Changelog | https://github.blog/changelog/feed/ | en | 3 | tool | 10 |
| anthropic-news | Anthropic News | https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_news.xml | en | 3 | news | 6 |
| claude-blog | Claude Blog | https://claude.com/resources/articles/rss.xml | en | 3 | skill | 25 |
| openai-news | OpenAI News | https://openai.com/news/rss.xml | en | 3 | news | 80 |
| langchain-blog | LangChain Blog | https://www.langchain.com/blog/rss.xml | en | 2 | tool | 36 |
| jetbrains-ai | JetBrains Blog (AI) | https://blog.jetbrains.com/ai/feed/ | en | 2 | tool | 4 |
| simon-willison | Simon Willison's Weblog | https://simonwillison.net/atom/everything/ | en | 3 | skill | 30 |
| martin-fowler | Martin Fowler | https://martinfowler.com/feed.atom | en | 3 | skill | 8 |
| pragmatic-engineer | The Pragmatic Engineer | https://newsletter.pragmaticengineer.com/feed | en | 3 | project | 12 |
| latent-space | Latent Space | https://www.latent.space/feed | en | 2 | news | 20 |
| stackoverflow-blog | Stack Overflow Blog | https://stackoverflow.blog/feed/ | en | 2 | skill | 21 |
| infoq-ai | InfoQ (AI, ML & Data Engineering) | https://feed.infoq.com/ai-ml-data-eng/ | en | 2 | news | 15 |
| developpez | Developpez.com | https://www.developpez.com/index/rss | fr | 2 | news | 20 |

Notes: Anthropic publishes no RSS of its own (`anthropic.com/news/rss.xml` and `/rss.xml` are 404). The feed above is a public,
third-party generated feed (repo Olshansk/rss-feeds) built from the official news page; items link to anthropic.com. The Claude
Blog feed is official. The GitHub Blog category feeds (`/ai-and-ml/feed/`, `/tag/github-copilot/feed/`) return the same items as
the main feed, so the main feed is used and the prefilter does the AI selection. Several feeds ship no excerpt (Claude Blog, Hugging
Face): the intake reads the article page's meta description and first paragraphs.

API sources for this field (same windows as marketing): **Hacker News** (`hacker-news-dev`, hint discussion): "AI coding",
"LLM agents", "Claude Code", "MCP server" (14 days, points >= 20; 3 to 10 stories with a link each). **GitHub search**
(`github-dev`, hint repo): "coding agent", "mcp server", "llm evaluation", "ai code review" (pushed in 30 days, stars > 20).
Marketing and development keep separate source ids, so following a source never crosses fields.

Checked and rejected (development):
| Source | URL | Why |
|---|---|---|
| Anthropic (official) | anthropic.com/news/rss.xml, /rss.xml | HTTP 404 |
| Anthropic Engineering | Olshansk feed_anthropic_engineering.xml | 2 items in 30 days, one without excerpt: too thin |
| Hugging Face blog | https://huggingface.co/blog/feed.xml | valid, but research-heavy and no excerpts; left out for relevance |
| Google Developers blog | https://developers.googleblog.com/feeds/posts/default/?alt=rss | valid XML, our parser reads 0 entries (no dated items) |
| Google AI blog | https://blog.google/technology/ai/rss/ | consumer and research news, off-target |
| Journal du Net, Développeur | https://www.journaldunet.com/developpeur/rss/ | 2 items in 30 days |
| Developpez IA | intelligence-artificielle.developpez.com/rss.xml | HTTP 404 (the main Developpez feed is used) |
| DEV Community #ai, The New Stack, Cloudflare blog (AI), Vercel | dev.to/feed/tag/ai, thenewstack.io/feed/, blog.cloudflare.com/tag/ai/rss/, vercel.com/atom | valid, left out: broad or off-target; can be added with the same helper |
| LangChain (old URLs) | blog.langchain.dev/rss/, blog.langchain.com/feed/ | HTML or 404; the working feed is www.langchain.com/blog/rss.xml |
| Hacker News "code review AI" | Algolia query | 0 stories with a link in 14 days at points >= 20 |

## Fields: how a run is scoped
`allSources()` lists every target with its `fieldIds`; `sourcesForField(id)` filters. A run is per field: fetch only that field's
sources, prefilter with that field's terms (`profiles.ts`), dedupe, quotas and the 3-per-source cap inside the field, then the
editor gets `profil_du_champ` = that field's profile and each `FeedItem.fieldId` is the field it was selected for.
`scripts/ingest-feed.ts --field <id>` runs one field; without it, every field that has sources runs in turn (`--limit` per field),
and a URL kept for one field is not offered to the next. The cron route stays marketing-only.

## How a run picks and writes (`app/src/lib/feed/`)
1. **Fetch** all sources (`fetch.ts`, 8 at a time, timeout per request).
2. **Select** (`select.ts`): last 21 days, at least one marketing term (prefilter), never an URL already in the feed,
   **near-duplicates removed** across and within sources (same canonical URL path, or title-word Jaccard >= 0.5: the
   higher-trust source wins), then **quotas** so a run is a mix: at least 2 tools, 2 skills, 1 repo, 1 video or podcast,
   1 discussion when available; at most 40% news, 20% videos, 15% podcasts, 15% discussions; at most 3 per source.
3. **Enrich** thin excerpts from the article page (meta description + first paragraphs, one normal page load).
4. **Edit**, two modes (`edit.ts`, `pipeline.ts`):
   - **AI mode**: the feed-editor agent (`agents/prompts/feed-editor.ts`) keeps or drops, writes the French title,
     summary and "Pourquoi ça compte", picks the kind. Formats map to a kind (video/podcast → skill or news, discussion →
     news or skill) and keep their format as a tag ("vidéo", "podcast", "discussion"). When an article teaches a
     technique, the editor may add a `promptIdea`: it becomes an extra "prompt" item « Prompt à essayer : … » (body = the
     prompt, sourceUrl = the original article, tag "proposé par l'IA"), **3 per run at most**.
   - **Light mode** (no AI available): original title, the excerpt's first sentences as summary (nothing rewritten),
     kind from the hint, tags = format, "en anglais" for English sources, field terms; relevance from the prefilter.
5. Every item carries `sourceId` (followable in Le fil). URL, source name and date always come from the source.

## Automation: two daily paths (05:00 UTC), both write to Postgres
| Path | What runs | Set this up |
|---|---|---|
| **Vercel Cron** | `app/vercel.json` calls `GET /api/cron/feed` (`app/src/app/api/cron/feed/route.ts`, maxDuration 60 s). AI mode when an API provider is configured (`AI_PROVIDER=anthropic` + `AI_API_KEY`), 12 entries max, edits stop at ~52 s and the rest fall back to light mode; otherwise light mode, 12 items max. Writes new items through `getStore().createFeedItem`. In mock mode (no `DATABASE_URL`) it only logs. Returns a JSON summary. | Vercel project → Settings → Environment Variables: `CRON_SECRET` (random, 16+ chars; Vercel sends it as `Authorization: Bearer …`), `DATABASE_URL`, optionally `AI_PROVIDER` + `AI_API_KEY`. Crons run on production deployments only. |
| **GitHub Actions** | `.github/workflows/feed-daily.yml` (cron + manual "Run workflow"): Node 22, `npm ci` in `app/`, installs Claude Code, runs `scripts/ingest-feed.ts --db --limit 40` with `AI_PROVIDER=claude-cli` (the team's Claude subscription, full AI mode, no 60 s limit). Inserts new items (skips ids already there). | GitHub repo → Settings → Secrets and variables → Actions: `DATABASE_URL` (required, else the job skips), `CLAUDE_CODE_OAUTH_TOKEN` from `claude setup-token` (without it the job runs `--light`). |

Both can run: ids are URL hashes, so the second writer skips what the first one wrote.

## Run it by hand (from `app/`)
`npx tsx --conditions=react-server scripts/ingest-feed.ts [--no-ai | --light] [--limit N] [--db]`
- `--no-ai`: prints the per-source table and the selection mix, writes `src/data/feed/raw-latest.json` (inspection only).
- `--light`: light mode, merges into `src/data/feed/ingested.json`.
- default: AI mode with the configured provider (`AI_PROVIDER=claude-cli` on a dev machine), merges into `ingested.json`
  (read by the mock store at load).
- `--db`: also inserts into Postgres (`DATABASE_URL`), skipping URLs already there.
