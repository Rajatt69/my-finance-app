MY FINANCE — ANDROID PERSONAL EXPENSE TRACKER

This is an installable Android PWA (Progressive Web App), not a native APK.
It is designed for phone use in portrait mode.

FEATURES
- Record expenses and income.
- Every transaction has a required "What was this payment for?" description.
- Choose INR or another currency for each transaction.
- Includes common currencies; "Other currency" accepts a 3-letter ISO currency code.
- Currency values are stored and totalled separately. The app does NOT convert foreign currencies to INR.
- Monthly INR budget; foreign-currency expenses are shown separately and do not count against the INR budget.
- Search by payment purpose, category, notes, payment method or currency.
- CSV export and JSON backup/restore.
- Offline operation after the app has loaded once.

LOCAL DATA & PRIVACY
- Transactions are stored in browser localStorage on the Android phone and browser profile where the app is installed.
- The app has no server, account, analytics, bank connection, cloud sync or transaction upload.
- App files must be served from an HTTPS website (or localhost) for PWA installation and offline service-worker support. Hosting the static app files does not send transaction records to the host.
- Data is not encrypted by this app. Keep your Android screen lock enabled and do not share the browser profile.
- Clearing Chrome/site storage, uninstalling/clearing app data, or changing phones can remove access to the records. Export a JSON backup regularly and keep it somewhere private.

INSTALL ON ANDROID
1. Publish the contents of this folder to an HTTPS static website. It does not need a database or backend.
2. On the Android phone, open that HTTPS address in Google Chrome.
3. Open Chrome's menu (three dots) and choose "Install app" or "Add to Home screen".
4. Launch "My Finance" from the home screen. Open it once while online so its files are cached; it can then work offline.
5. Keep using the same installed app and browser profile so the local records remain available.

IMPORTANT
- The app is not an APK. A PWA is installed through Chrome.
- The app does not sync across devices. Moving to another phone requires exporting and restoring a backup.
- Currency totals are intentionally kept separate. No automatic exchange-rate conversion is performed.
