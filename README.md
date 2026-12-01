# SalonMate (salon-near-you)

Salon booking app built with **Expo (React Native + Expo Router)** and **Supabase**, from the
"Salon Booking UI Kit" Figma design. Reference screenshots of the design are in `design/`.

## Do I need to create an Expo app?

No. This repo already **is** the Expo app. Just install the **Expo Go** app on your phone, run
`npx expo start`, and scan the QR code. You only need an expo.dev account later if you want to
build for the App Store / Play Store with EAS (`npx eas build`).

## Run it

```bash
npm install
cp .env.example .env   # then fill in your Supabase URL and anon key
npx expo start         # press i / a / w for iOS, Android, web
```

## Supabase setup

1. Create a project at supabase.com (pick the region closest to your users).
2. **Project Settings → API**: copy the **Project URL** and **anon public** key into `.env`.
3. **SQL Editor → New query**: paste the contents of `supabase/schema.sql` and click **Run**.
   This creates the `profiles`, `bookings` and `favourites` tables with Row Level Security
   (each user can only see their own data) and turns on realtime updates.
4. **Email codes** (needed for the Verify screen). Supabase emails a *link* by default; switch it to a code:
   - **Authentication → Email Templates → Magic Link**: replace the body with something like
     `<h2>Your SalonMate code</h2><p>Enter this code in the app: <strong>{{ .Token }}</strong></p>`
   - **Authentication → Providers → Email**: keep it enabled. The code length should be **6** (the app expects 6 digits).
   - The built-in email sender is limited to a few emails per hour, which is fine for testing. For real users,
     add your own SMTP (e.g. Resend, Brevo) under **Authentication → Emails → SMTP Settings**.
5. **Phone numbers (optional)**: to sign in by SMS, enable **Authentication → Providers → Phone** and connect an
   SMS provider (Twilio, MessageBird, Vonage or Textlocal). Numbers must include the country code, e.g. `+2348012345678`.
6. **Apple / Google (optional)**: enable them under **Authentication → Providers**; the buttons currently show a notice.

Data model (Postgres):
- `profiles`: `id` (= auth user id), `contact`, `full_name`
- `bookings`: `user_id`, `salon_id`, `service_ids[]`, `stylist_id`, `date`, `time`, `total`, `payment_method`, `status`
- `favourites`: `user_id`, `salon_id`

## Screens

| Flow | Route |
|---|---|
| Splash | `/` |
| Sign-in, Verify code | `/sign-in`, `/verify` |
| Home, Bookings, Favourites, Profile (tabs) | `/home`, `/bookings`, `/favourites`, `/profile` |
| Salon details + services | `/salon/[id]` |
| Choose stylist | `/stylist` |
| Date & time (+ calendar popup) | `/datetime` |
| Checkout, payment, success/failed | `/checkout` |
| Receipt | `/receipt?id=` |
| Search location (+ first-time empty state) | `/search-location` |
| Map view + filters sheet | `/map` |
| Cancel booking / Remove favourite sheets | inside Bookings & Favourites |

## Animations

Built with `react-native-reanimated` (helpers in `components/motion.tsx`):
- **Press feedback**: buttons, cards, chips and date tiles spring down when pressed (`PressableScale`).
- **Entrances**: list items fade up in a stagger (`enterItem(i)`); splash logo zooms in; sign-in background slowly zooms out while the form slides up.
- **Feedback**: verify code boxes shake on error and digits pop in; favourite hearts and active tab icons pop (`Pop`); selected services show a bouncy check.
- **Layout**: lists animate reordering/removal (filters, removing a favourite, cancelling a booking); the map card slides up when a pin is tapped; the payment result popup zooms in.
- **Screens**: slide-from-right navigation, fade between auth and tabs, slide-up for search and receipt.

Entrance animations follow the phone's "Reduce motion" accessibility setting.

## Not production-ready yet
- **Apple / Google sign-in**: buttons show a notice; enable the providers in Supabase and wire up `expo-apple-authentication` / Google OAuth.
- **Payments** are simulated; add Paystack or Stripe via a Supabase Edge Function.
- **Salon catalogue** is bundled in `lib/data.ts`; move it to a Supabase `salons` table when you have real data.
- **Maps**: work in Expo Go out of the box. For a store build on Android, add a Google Maps API key
  (`android.config.googleMaps.apiKey` in `app.json`). On web the map shows a simple pin grid.
