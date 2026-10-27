# Legacy Fashion

An editorial saree storefront built with React, Vite, Supabase, and Vercel.

**Website name:** Legacy Fashion — Sarees of Distinction
**Production:** https://legacy-two-cyan.vercel.app

## Features

- Responsive luxury-fashion storefront
- Search and weave filters
- Persistent shopping bag with quantity controls
- Passwordless seller sign-in
- Secure seller-owned product publishing
- Supabase Storage image uploads
- PostgreSQL row-level security and least-privilege grants

## Local setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Add the Supabase project URL and publishable key
4. Apply `supabase/migrations/20261023053142_create_saree_catalog.sql` to the linked project
5. Run `npm run dev`

Without Supabase environment variables, the site runs with a presentation-ready sample collection. The Seller Studio explains that backend setup is required.

## Supabase auth

Add the production Vercel URL and the local development URL to the Auth redirect URL allow list. Seller access uses email OTP; product and storage policies restrict writes to the signed-in owner.

## Deploy

Set these Vercel environment variables before the production deploy:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Then deploy with `vercel --prod`.
