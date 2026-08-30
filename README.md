# Ratr (ratr.lol)

Post a photo, an AI roasts it and scores it 0-10, the community rates it with stars, a "same?"
button lets people signal they've got the same setup, and there's a live leaderboard. No account
required to browse or post — just a cookie so we can stop the same viewer rating a post twice.

Free to use. Monetized with Google AdSense on-site; Pinterest is meant as a traffic-acquisition
channel (post pins linking back here), not an ad network you embed — Pinterest doesn't offer a
publisher ad product the way AdSense does.

## The engine is reusable on purpose

Every category is config in `src/lib/categories.ts` — name, emoji, tagline, and the AI persona
used for the roast. `dash` is the only one turned on. `meal` and `setup` are built the same way,
just flip `enabled: true` to launch them — same upload flow, same rating/relate/report system,
same leaderboard, no new code needed. That's the whole point of building it this way: one core
loop, cheap to point at a new niche.

`fit` is deliberately left disabled with `objectOnly: false`. **Do not just flip it on.** See
"Before enabling a people-photo category" below — this isn't a formality, the server actively
refuses posts to any category with `objectOnly: false` (see `src/app/api/posts/route.ts`), so
enabling it in the UI without removing that check will just show errors, on purpose.

## 1. Local setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

- `DATABASE_URL` — Postgres connection string. [neon.tech](https://neon.tech) has a free tier.
- `BLOB_READ_WRITE_TOKEN` — In your Vercel project, add a Blob store (Storage tab), copy the
  token it gives you. This is where uploaded photos live.
- `OPENAI_API_KEY` — from [platform.openai.com](https://platform.openai.com). Uses `gpt-4o-mini`
  with vision, which is inexpensive per call.
- `NEXT_PUBLIC_ADSENSE_CLIENT_ID` — leave blank until you're approved for AdSense; the site works
  fine without it, the ad slots just render nothing.

Push the schema and run it:

```bash
npx prisma db push
npm run dev
```

## 2. Deploying to Vercel

1. Push to GitHub, import into Vercel.
2. Add every variable from `.env` as a Vercel Environment Variable. Set `NEXT_PUBLIC_SITE_URL` to
   your real domain.
3. Add a Blob store under the project's Storage tab if you haven't already — it'll set
   `BLOB_READ_WRITE_TOKEN` for you automatically in that case.
4. Deploy. `prisma generate` runs automatically via `postinstall` and again in `build`.
5. Run `DATABASE_URL="your-production-url" npx prisma db push` once against production before
   your first real visitor.

## 3. Before this gets real traffic

A few things were deliberately kept simple for a fast first build — fine for kicking the tires,
not fine to leave alone once people are actually using it:

- **Per-visitor rate limiting on posting.** Right now there's only a soft, deployment-wide flood
  guard (`src/app/api/posts/route.ts`, `MAX_POSTS_PER_VISITOR_PER_HOUR` is defined but not yet
  enforced per-visitor). Wire up [Vercel's rate limiting](https://vercel.com/docs/security/rate-limiting)
  or Upstash Redis keyed on the `rmd_visitor` cookie value before this is public-facing at scale.
- **The AI appropriateness check is a first pass, not a moderation pipeline.** `critiqueImage()`
  asks the model to flag `appropriate: false` for anything that isn't a genuine fit for the
  category, but a single vision call isn't a substitute for real content moderation once volume
  grows. The report button auto-hides a post at 4 reports as a stopgap.
- **Reports are unauthenticated** (cookie-based, same as ratings) — someone could theoretically
  spin up multiple browsers to mass-report and hide a post they don't like. Fine at small scale,
  worth hardening (e.g. weighting reports, requiring a reason) before it matters.

## 4. Before enabling a people-photo category (like `fit`)

This is the one category type that isn't safe to just turn on. Photo-of-a-person rating apps have
a well-documented history of enabling body-shaming and harassment, and disproportionately harm
teenagers specifically — this isn't a hypothetical, it's active research and it's why apps like
this get moderation right or get shut down. Minimum bar before flipping `objectOnly: true → false`
`enabled: false → true` on a people category:

- A real age-gate (self-attestation is weak but better than nothing; a proper age-verification
  provider is better).
- Actual moderation on top of the single AI call this build has now — a dedicated moderation
  model pass, plus a human review queue for anything reported.
- No anonymous posting of *other people's* photos without their consent designed into the flow.
- Legal review appropriate to wherever your users are — this is the category most likely to draw
  regulatory attention (see the NGL Labs FTC case if you want the cautionary tale).

None of this is needed for `dash`, `meal`, or `setup` — those are objects, not people, and carry
essentially none of this risk.
