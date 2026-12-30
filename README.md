# WIPAHS mobile app

Run `npm ci` followed by `npm run dev` for the browser preview. To build and sync:

```sh
npm run lint
npm run build
npx cap sync android
npx cap open android
npx cap sync ios
npx cap open ios
```

Use Android Studio with a USB-debugging-enabled phone. On a Mac, use Xcode with a connected iPhone and the appropriate signing team. If the iOS native project is absent from your checkout, generate it once with `npx cap add ios` on the Mac before syncing. Confirm existing signing and identifiers with Fabonic before testing upgrades or preparing any store release.

## Website content

The native app loads current appeals, events, programme and giving pages, website photographs, and impact figures directly from wipahs.co.tz. The bundled JSON keeps the first launch usable when the website is unavailable or a browser blocks cross-origin requests. For an optional JSON feed override, set the URLs in `.env.local` using `.env.example`. Programme and gallery data are extracted from the website's programme script as data. The app does not run the website script.

The Donate screen links to the official payment instructions and can load current bank details on demand. Those details are not included in the offline snapshot. Complete donation enquiries and checkout on the WIPAHS website.

Set `VITE_APP_VERSION` to the release version. UI messages live in `src/content.js`.

## Images and native artwork

Use approved photographs. The home hero uses the WIPAHS website's existing photograph. For a local replacement use `public/images/home-hero.webp` at 1440 × 1000 and change the Home photo path to `images/home-hero.webp`. Place compressed 1200 × 675 WebP appeal and news photos at `public/images/appeals/<id>.webp` and `public/images/news/<id>.webp` and reference them without the `public/` prefix. HTTPS image URLs also work.

The supplied WIPAHS logo is `public/images/wipahs-logo.webp`. Android launcher icons are checked in. The root-level `assets/` directory contains the masters for generating native assets:

| File | Size and treatment |
| --- | --- |
| icon-only.png | 1024 × 1024, opaque iOS and legacy Android master |
| icon-foreground.png | 1024 × 1024, transparent foreground with the mark inside the central 626 px |
| icon-background.png | 1024 × 1024, opaque green background |
| splash.png | 2732 × 2732, centred mark |
| splash-dark.png | 2732 × 2732, optional dark variant |

Android adaptive layers are 108 dp square. Keep the mark in the central 66 dp. Android outputs are 108, 162, 216, 324 and 432 px square for mdpi through xxxhdpi.

```sh
npm install --save-dev @capacitor/assets
npx @capacitor/assets generate --android
npx @capacitor/assets generate --ios
```

Verify first-launch welcome, bottom navigation, poor-signal refresh, and the external checkout on both devices. Test each suggested amount against its actual WIPAHS checkout link. Test an upgrade over the existing app before handing a release to Fabonic.

## Newsletter signups

Create a newsletter form in the WIPAHS Formspree account. Copy the form ID from the endpoint (the part after `https://formspree.io/f/`) into `VITE_NEWSLETTER_FORM_ID` in `.env.local`. Build and sync the app after setting it. Keep Formspree API keys out of the app.

Email signups are available under the form's **Submissions** tab in Formspree. Test with a WIPAHS email and confirm the signup appears in that tab before releasing the app. The app shows the signup only when configured, and records a local completion flag after Formspree confirms the submission.
