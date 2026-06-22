# Community Donation Connect

A production-ready full-stack web app that connects donors and receivers locally with intelligent matching. Fully bilingual (English + Telugu).

## Features
- 🌐 First-screen language selector (EN / తెలుగు) with full i18n across UI, forms, notifications, and admin
- 🔐 Email + password authentication with auto-confirm, persistent sessions, password reset
- 🤝 Donor & Receiver onboarding (one account, both roles)
- 📍 GPS "use my current location" + interactive Leaflet maps + radius selector
- 🧠 Intelligent matching engine: category, distance, urgency, trust-score weighted
- 🔒 Privacy-by-default: contact details revealed only after **mutual acceptance**
- 🔔 Realtime notifications via Supabase Realtime
- 🏆 Trust scores & badges (Newcomer → Legend)
- 🗂 Admin dashboard: users, donations, requests, messages, success stories
- 🎓 Tutorial Center with EN/TE captions, progress tracking, fullscreen, replaceable media slots
- 📱 Responsive: phone, tablet, desktop
- ⚡ Vercel-ready Vite + React + Tailwind + shadcn/ui

## Stack
- **Frontend:** React 18, Vite 5, TypeScript, Tailwind, shadcn/ui, react-i18next, react-leaflet
- **Backend:** Lovable Cloud (managed Postgres, auth, storage, edge functions, realtime)
- **Maps:** OpenStreetMap via Leaflet (free, no API key)

## Architecture
```
src/
├── components/        Layout, Navbar, Footer, MapPicker, LocationField, ProtectedRoute
├── contexts/          AuthContext (session persistence, role detection)
├── i18n/              react-i18next setup + en/te locale bundles
├── integrations/      Auto-generated Lovable Cloud client (do not edit)
├── lib/               matching engine, geo helpers
└── pages/             LanguageSelect, Auth, Home, Dashboard, Feed,
                       NewDonation, NewRequest, Notifications, Tutorials,
                       Admin, Profile, MatchDetail, ResetPassword
```

## Database
- `profiles` – linked to auth users, trust score, role flags
- `user_roles` – separate role table (admin/moderator/user) with `has_role()` security definer
- `donations`, `requests`, `matches` – core entities
- `notifications` – realtime per-user inbox
- `reviews`, `contact_messages`, `success_stories`

All tables have RLS policies. Storage buckets `donation-media` and `avatars` are user-scoped.

## Replacing tutorial media
`src/pages/Tutorials.tsx` renders placeholder slots. Replace the gradient block with:
```tsx
<video controls poster={`/tutorials/${active}.jpg`}>
  <source src={`/tutorials/${active}.mp4`} type="video/mp4" />
  <track kind="captions" srcLang="en" src={`/tutorials/${active}.en.vtt`} default />
  <track kind="captions" srcLang="te" src={`/tutorials/${active}.te.vtt`} />
</video>
```
Drop assets in `public/tutorials/`.

## Deployment
- **Frontend (Vercel):** import the repo, framework = Vite. The Cloud env vars are baked into `src/integrations/supabase/client.ts` at build.
- **Backend:** managed automatically by Lovable Cloud.

## Local development
```bash
bun install
bun run dev
```

## Roadmap
- SMS / WhatsApp notifications
- In-app chat after mutual acceptance
- Image moderation via Lovable AI Gateway
- More languages (Hindi, Tamil)

— Built with love by neighbours, for neighbours.
