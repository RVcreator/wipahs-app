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

## Publishing content

- Appeals require `id`, `title`, `summary`, and `donateUrl`. Optional fields include `category`, `image`, `imageAlt`, `featured`, `updatedAt`, `story`, `progressPercent`, and `suggestedGifts`.
- A suggested gift contains `label` and `checkoutUrl`. Add only approved amounts and verified website URLs that preselect those amounts.
- News items use `id`, `title`, `summary`, `body`, `publishedAt`, `image`, and `imageAlt`. Put the newest records first. Use blank lines between paragraphs in story or body strings.
- Impact records use `id`, `label`, `value`, and optional `period`. Use approved figures and include reporting periods where applicable.
- Publish the appeals and news JSON files on wipahs.co.tz, then set their actual URLs in `.env.local` using `.env.example`. The feed server must allow fetch requests from the native WebView and any web preview origin. Without URLs, the app reads the bundled files. The last successfully loaded feeds stay in memory until the app process closes.
- Set `VITE_APP_VERSION` to the release version. UI messages are in `src/content.js` for later translation.

## Images and native artwork

Use approved photographs. The home hero uses the WIPAHS website's existing photograph. For a local replacement use `public/images/home-hero.webp` at 1440 × 1000 and change the Home photo path to `images/home-hero.webp`. Place compressed 1200 × 675 WebP appeal and news photos at `public/images/appeals/<id>.webp` and `public/images/news/<id>.webp` and reference them without the `public/` prefix. HTTPS image URLs also work.

The editable WIPAHS icon concept is `public/images/wipahs-icon.svg`. Export the following artwork into a root-level `assets/` directory:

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
