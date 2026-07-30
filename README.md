# Optima Life Science app

Expo SDK 57 mobile app for Optima's public product experience, customer portal, and salesperson workspace.

## Run locally

```bash
npm install
npx expo start
```

The public experience works without backend credentials. When Supabase is not configured, the portal sign-in screen exposes clearly labelled customer and salesperson previews.

## Connect Supabase

1. Copy `.env.example` to `.env` and add the Project URL and publishable key from the Supabase Connect dialog.
2. Apply `supabase/migrations/20260730000000_initial_portal.sql` using the Supabase CLI or SQL editor.
3. Create users through Supabase Authentication. Every new user receives a `customer` profile automatically.
4. Promote staff accounts from a trusted SQL/admin environment only:

```sql
update public.profiles
set role = 'salesperson', territory = 'West & South India'
where id = '<auth-user-id>';
```

Customer documents belong in the private `customer-documents` bucket under a path beginning with the customer's user ID, for example `<customer-id>/invoices/INV-260784.pdf`. Store that same path in `public.documents.storage_path`.

The migration enables Row Level Security so customers can read only their records, while salespeople can read/update records assigned to their user ID. The app never decides a user's role from a UI toggle.

## Checks

```bash
npx tsc --noEmit
npm run lint
npx expo export --platform web
```

`expo lint` installs Expo's ESLint packages the first time it runs if they are not already present.
