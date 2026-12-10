# Dheeraj Chowdary — Roads & Systems

EVERYTHING BELOW AND INSIDE THIS REPO IS AI SLOP

A responsive portfolio homepage with dedicated Travel / Riding (`travel.html`) and Computers / Tech (`tech.html`) pages. Each category page shows only its matching published posts.

## Run locally

Open `index.html` in a browser, or serve the project directory with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Published posts with Sanity

The public category pages read published posts from a Sanity Content Lake dataset. `cms-config.js` contains only the public Sanity project ID and dataset; it must never contain a token. Each page queries the published-only CDN endpoint for its own category and renders text with DOM APIs. When the CMS is not configured or cannot be reached, that page's two starter notes remain visible and its status reports that state.

The Sanity Studio lives separately under `studio/` and is not linked from the public portfolio. Sanity handles author sign-in and write permissions; no credentials or client-side authentication are part of this site.

### Add and publish a post

After completing setup below, open your private Studio at `https://<your-studio-host>.sanity.studio` (or run `npm run dev` inside `studio/` and use the local Studio). Sign in with the Sanity account that owns the project or has been granted publishing permission. Choose **Journal post → Create**, enter a title, choose **Travel / Riding** or **Computers / Tech**, add an excerpt and note body, and publish. Sanity persists the post; the matching public category page reads it from the `production` dataset. The Studio URL is intentionally documented here rather than linked from the public site.

### One-time setup

1. Create a Sanity account and project in [Sanity Manage](https://www.sanity.io/manage). Create or use a dataset named `production`, and enable public read access for that dataset so the public website can query published content. Treat this dataset as public: keep private or internal material in a separate private dataset, and restrict write access to your signed-in Sanity account and invited editors.
2. Copy `studio/.env.example` to `studio/.env` and set:

   ```dotenv
   SANITY_STUDIO_PROJECT_ID=<your 8-character Sanity project ID>
   SANITY_STUDIO_DATASET=production
   SANITY_STUDIO_HOST=<a unique Sanity Studio hostname slug>
   ```

   These values identify the project and hosted Studio; they are not API secrets. Keep `.env` local and do not put API tokens in it.
3. In `cms-config.js`, set `projectId` to the same project ID and `dataset` to `production`. This is public configuration, not a credential.
4. In Sanity Manage → project → API → CORS origins, add the exact deployed website origin (for example `https://your-domain.example`) and the local development origin you use (for example `http://localhost:8000`). Do **not** allow credentials for these public read origins. The frontend uses Sanity's published CDN and sends no token.
5. From `studio/`, run `npm ci`, then `npm run dev` to author locally. To publish the separate authenticated Studio, run `npm run deploy`; choose the configured Studio hostname when prompted. Sanity hosts it at `https://<your-studio-host>.sanity.studio`; sign in there with your Sanity account. Add only trusted editors in Sanity Manage and grant the least-privileged role that permits publishing.
6. Publish the static portfolio after setting `cms-config.js`. A published Sanity post appears on its matching category page. The public website has no login link or admin interface.

To build the Studio locally, use Node.js 22.21 or newer and run `npm ci && npm run build` from `studio/`. End-to-end publishing still requires the user-owned Sanity project, public dataset setting, exact CORS origin, account permissions, hosted Studio deployment, and website configuration above; none of those services or accounts have been provisioned in this repository.

## GitHub

The public pages link to [github.com/rufevean](https://github.com/rufevean) in the footer.
