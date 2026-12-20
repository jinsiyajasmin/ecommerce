# Just Juices

A simple storefront for bottled juices with a separate admin studio. Customers browse products, keep a cart, and place cash-on-delivery orders. Admins manage the catalogue, images, orders, and storefront copy.

## Stack

- Next.js 16 (App Router, Server Components, Server Actions)
- TypeScript, Tailwind CSS, React Hook Form, Zod
- PostgreSQL with Prisma 7
- Admin sessions stored in the database (hashed passwords, httpOnly cookie)
- Images on Cloudinary when configured, otherwise Netlify Blobs in production and `public/uploads` locally

## Local setup

1. Install dependencies.

```bash
npm install
```

2. Create a PostgreSQL database and copy the environment file.

```bash
cp .env.example .env
```

Set `DATABASE_URL` to your database. Generate `AUTH_SECRET` with `openssl rand -base64 32`, and set `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD`. Those admin values are read only by the seed script.

3. Apply migrations and seed the catalogue plus the first admin.

```bash
npm run db:setup
```

The seed creates categories, sample products, store settings, and one admin only when they do not already exist. Running it again does not reset the admin password or overwrite products you have edited.

4. Start the site.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The admin studio is at [http://localhost:3000/admin](http://localhost:3000/admin).

## Admin

Sign in with the email and password from `.env`. Both `ADMIN` and `SUPER_ADMIN` can manage the store. The seed creates a `SUPER_ADMIN`.

From the studio you can:

- Create and edit categories, including images and display order
- Upload product images, set the primary image, reorder, and remove them
- Create products with pack sizes, stock, prices, and storefront flags
- Review orders, change fulfilment status, and mark cash as collected
- Update the announcement, hero, shipping fee, footer, and contact details

Marking an order **Delivered** does not mark the cash as collected. Collection is a separate action.

## Checkout

Checkout accepts cash on delivery only. The server recalculates prices and refuses quantities above the stock on hand. A successful order stores a product snapshot, reduces stock in one transaction, and clears the browser cart. No customer account is required.

## Images

Upload stores files in this order:

1. Cloudinary, when `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are all set
2. Netlify Blobs (store `aurelle-images`) when the app is running on Netlify
3. `public/uploads` during local development

Vercel has no built-in option here, so uploads need Cloudinary there. Each photo can be up to 4 MB.

The database stores the image URL and a storage id, not the file bytes. Uploaded images are the ones shown on the storefront. The sample bottle artwork in `public/juices` is drawn by `node scripts/generate-juice-art.mjs` and is only for the initial seed. `public/pickles` holds pictures from the earlier pickle catalogue, kept so databases that still use them do not show broken images.

## Deploying on Netlify

The site uses the Next.js runtime on Netlify. `@netlify/plugin-nextjs` is detected automatically; do not pin it.

1. Provision Netlify Database for the site. The build reads `NETLIFY_DB_URL` when it is present, and falls back to `DATABASE_URL`.
2. Set `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL` in the Netlify UI. `NEXT_PUBLIC_SITE_URL` must be the public site address, such as `https://your-site.netlify.app`, and must not be marked as a secret. Leave it unset if you prefer; the build uses Netlify’s `URL` instead of `http://localhost:3000`. Optional Cloudinary variables stay unmarked unless you add them. Do not put secrets in `NEXT_PUBLIC_` variables.
3. Connect the Git repository. `netlify.toml` runs:

```bash
prisma generate && prisma migrate deploy && prisma db seed && next build
```

The seed runs on every deploy. It fills the catalogue only when the database has no categories, so later edits are left alone. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Netlify before the first deploy if you want the seed to create the admin account. You can also run the seed yourself:

```bash
DATABASE_URL="your-netlify-database-url" npm run db:seed
```

If the database already holds an older catalogue, the seed leaves it alone. To switch it to the sample juices, set `REPLACE_CATALOGUE=1` for one seed run. It hides the old categories without deleting anything and overwrites the store settings.

Use the connection string from the Netlify database dashboard. Do not commit it. Later catalogue edits from the admin studio refresh the cached pages immediately.

Preview databases are branched by Netlify. A preview deploy can overwrite blob objects that share keys with production if both use the same blob store. Prefer Cloudinary when previews and production must keep separate image files.

## Deploying on Vercel

`vercel.json` sets the build command (`npm run build:deploy`: generate, migrate, seed, build) and the security headers.

1. Create a Postgres database, for example Neon from the Vercel Marketplace. Choose a region close to your customers, and set the project's function region to match.
2. Create a Cloudinary account for photo uploads.
3. Import the Git repository in Vercel, and add these environment variables before the first deploy:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Database address. Neon sets this and `DATABASE_URL_UNPOOLED` for you. |
| `AUTH_SECRET` | Output of `openssl rand -base64 32` |
| `NEXT_PUBLIC_SITE_URL` | Your public address. If unset, the Vercel production address is used. |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | The first admin account. The password needs at least 8 characters. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Photo uploads |

Every build applies migrations and runs the seed, preview builds included. Give previews their own database rather than the production one.

Without a usable `DATABASE_URL` the Vercel build still succeeds, as a browse-only preview: the sample juices come from `src/lib/sample-catalogue.ts`, checkout is closed, and the admin cannot be used. A `localhost` address counts as not set on Vercel. Add a database and redeploy to open the store. Netlify builds still require a database.

A new database starts with the sample juices. Orders, settings, and photos from another host are not copied. Photos stored in Netlify Blobs use `/api/media/` addresses that only work on Netlify, so upload them again after moving.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` | Generate the Prisma client and build |
| `npm run build:deploy` | Migrate, seed, and build, as hosts do |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Commerce helper tests |
| `npm run db:migrate` | Create a local Prisma migration |
| `npm run db:deploy` | Apply committed migrations |
| `npm run db:seed` | Seed missing catalogue data and the first admin |

## Security notes

Admin routes check a database session. The edge proxy only checks that a session cookie exists. Rate limits apply to sign-in, checkout, and uploads. Order confirmation pages open only on the device that placed the order, using a signed cookie.
