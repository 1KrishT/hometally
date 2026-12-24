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

- Milk and newspaper deliveries count automatically through today. In **Edit → Delivery days**, choose the weekdays once. Changes apply from today. Tap an individual date for an exception. Rate changes apply to the current month and later months. Earlier months keep their rates.
- Going away? Use **Pause deliveries**, choose the dates and tick all affected services. Both dates are included. Counting resumes on the next scheduled day. Existing entries and paid months stay unchanged. Tell each vendor separately.
- Tap the month total for the amount still due and the amount already paid. Use the arrows to review a different month without leaving the list. Tap a service to check its bill, or use **Mark paid** beside it to record a payment. Check the service, amount and month before choosing how you paid. This only records a payment. It never transfers money.
- Payments reduce the balance. Record the amount and payment date, then choose cash, UPI or no method. A new delivery after payment counts automatically. For example, a ₹900 payment against ₹990 of deliveries leaves ₹90 due. A surplus covers later charges for the same service, including the next month. **Payment history** lets you edit or remove a single payment.
- A new daily service starts today by default. Select another first delivery date when adding it. Changes to rates and daily quantities start today unless you choose another date in this month. Under **Edit**, set a special quantity or price for Sundays or other weekdays. A manually recorded quantity overrides the schedule.
- Tap **Yesterday** for a missed entry. **Half** records half of today's usual milk quantity. Future entries count only when their dates arrive. Removing a manual exception restores the underlying pause or weekly pattern.
- Set paid weekly holidays under **Edit** for monthly help. **Several days** previews the salary and leave deduction per month. Weekly holidays are excluded. Future months show a projection without adding money due.
- The monthly list shows previous unpaid amounts separately, starting with the tracking month or earlier explicit entries. No previous debts are inferred from an unused default calendar. Long-cycle reminders stay separate. When you open the diary, a short reminder appears from seven days before renewal until recharged.
- **Edit → Stop service and keep records** ends automatic counting after today. Find the service under **Settings → Stopped services**. Fixed salaries retain the full current month, subject to leave deductions. When replacing a vendor, stop the old service and add the new one to keep balances separate. Changing a phone number keeps the same service balance and requires manual WhatsApp contact selection for earlier or mixed months.
- Open once online to cache the app. Install it from Settings on supported devices. Offline, save the bill photo and send it when connected.

### Service names and vendor numbers

Add or edit a service in the language you are using. Switch languages to edit the other name or unit. Common household labels have offline translations. A custom label without a translation stays as entered until you give it another name.

Leave the vendor number blank or enter ten Indian mobile digits starting with 6, 7, 8 or 9. Hindi numerals, spaces and dashes are supported. HomeTally adds the country code for calls and WhatsApp. It rejects extra digits, including a typed country code, instead of trimming the number.

The diary also blocks a single digit occurring nine or ten times, repeated two- or five-digit blocks and complete counting sequences. These are local safeguards against placeholders and can reject real numbers. [Vi sells patterned numbers](https://www.myvi.in/new-connection/choose-your-fancy-mobile-numbers-online). No contact is uploaded for screening. A passing number does not establish the vendor's identity. Check the recipient before sharing. [DoT Chakshu](https://sancharsaathi.gov.in/sfc/) explains suspicious communications.

### Keeping records safe

The upgrade reads version 1 backups and stores the new version separately. Close older tabs on upgrade. The previous diary and a verified migration copy are preserved. Previously settled months retain their recorded cutoffs. New charges resume after the upgrade for active services. A previously selected backup folder uses a fresh HomeTally subfolder, subject to browser permission. Settings distinguishes a verified folder copy from a requested download.

The phone and desktop have separate diaries. Each edit is saved locally with a second browser copy when space allows. Where IndexedDB is available, **Settings → Earlier copies** can recover previous versions. HomeTally keeps up to 30 daily snapshots, 15 recent changes and 10 copies before major changes. Resetting the current diary or deleting a service can leave older entries in these copies and in exported files.

Clearing site data or losing the device can remove all browser copies. Keep a private backup elsewhere. **Settings → Save a backup** downloads the entire diary as JSON, including saved vendor contacts. In browsers that support folder access, **Back up automatically to a folder** writes a dated file in a new HomeTally subfolder and updates that day's file after edits. Choose a private location. If folder permission expires, choose a folder again. Stopping backups leaves earlier files in place.

### Diary checks

From the repository root, run the following with Node, Playwright, Chromium, jsdom and fake-indexeddb installed. Set `CHROMIUM_PATH` to use a system Chromium binary. All checks use disposable records.

```sh
node tests/diary.cjs
node tests/diary-locales.cjs
node tests/diary-billing.cjs
node tests/diary-household.cjs
node tests/diary-upgrade.cjs
node tests/diary-offline.cjs
node tests/diary-share.cjs
node tests/diary-routines.cjs
node tests/diary-month.cjs
node tests/diary-recovery.cjs
node tests/diary-browser-recovery.cjs
```
