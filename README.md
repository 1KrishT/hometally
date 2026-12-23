# HomeTally

A mobile-friendly tracker for recurring household services, made for Mom. Use the calendar to record milk, water cans, house help, or your own services, and HomeTally works out the monthly bills.

**[Open HomeTally](https://1krisht.github.io/hometally/)** · Select **Try Demo** to explore with sample records.

- Mark deliveries, extras, and skipped days. See individual bills and a combined monthly total.
- Mark a month as paid, copy a monthly slip, or open the slip in WhatsApp to review before sending.
- Use service presets, unit-aware quantities, and optional vendor contact details.
- Switch between English and Hindi, INR/USD/EUR, and System/Light/Dark themes.
- Export or import a JSON backup. Import replaces existing records on that copy.

## Install or run

Open the site online once. Use the browser’s **Install app** or **Add to Home Screen** option when offered. The app can cache its core files for offline use after it loads. To develop locally, serve this folder over localhost rather than opening the file directly so that the service worker can run.

The GitHub Pages edition is based on HomeTally **v19**. The [original ChatGPT Sites edition](https://hometally.electaria4.chatgpt.site/) is hosted separately. Records stay in the browser for each site; they are not uploaded to this repository or synced between the two addresses.

## HomeTally Diary · घर का हिसाब

[Open the Hindi-first diary](https://hometally-diary.electaria4.chatgpt.site/) · [GitHub Pages copy](https://1krisht.github.io/hometally/diary/)

The diary in `diary/` is a separate edition. Keep using the same address to see your records. To move between the two **diary** addresses, export a JSON backup in Settings and restore it at the new address. A restore replaces that diary's records. The original v19 app above uses its own backup format.

- Milk and newspapers count automatically through today. Tap a date to record a skipped, smaller or extra delivery. Tap the month total to see unpaid bills first.
- Marking a bill paid freezes automatic deliveries. Reopen it to correct an entry. Use Undo for a mistaken change.
- Open once online to cache the app. Install it from Settings on supported devices. Offline, save the bill photo and send it when connected.
- The phone and desktop keep separate local records. Back up before clearing browser data. Keep backups private because they can include phone numbers.

For the diary layout and interaction checks, run `node tests/diary.cjs` with Playwright and Chromium installed. Set `CHROMIUM_PATH` to use a system Chromium binary. Run `node tests/diary-billing.cjs` with jsdom installed to check the arithmetic. Both tests use disposable records and never contact vendors.
