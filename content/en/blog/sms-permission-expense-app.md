---
title: "SMS permission explained: what an expense app can and cannot read"
description: "What the Android SMS permission really allows, what Google Play requires of expense apps, what a careful app should do, and how to turn the permission off."
slug: "sms-permission-expense-app"
translationKey: "blog-sms-permission-expense-app"
date: "2026-12-12"
lastmod: "2026-12-12"
last_checked: "2026-12-12"
# TEMPORARY (preview PR only): draft is false so Nirav can read this page on the Cloudflare preview.
# Flip back to true, and set the final publish date, for any page not approved before merge.
draft: false
author: "Mulyak team"
schemaType: "BlogPosting"
inLanguage: "en-IN"
articleNumber: 4
personas:
  - "P1"
  - "P2"
cluster: "C9 Trust questions / C2"
claimsGate: "Product confirms allow-list and raw-text handling in the shipped build."
reviewStatus: "Draft. Product fact-check (app main 3ec916ab) and Nirav's approved defaults (12 Dec 2026 17:36 IST) applied. Awaiting Nirav approval of this article before PR 2 publishes it."
hindiReview: "n/a"
breadcrumbs:
  - name: "Home"
    url: "https://www.mulyak.com/"
  - name: "Blog"
    url: "https://www.mulyak.com/blog/"
  - name: "SMS permission explained: what an expense app can and cannot read"
    url: "https://www.mulyak.com/blog/sms-permission-expense-app/"
waitlistUrl: "https://www.mulyak.com/?utm_source=blog&utm_medium=article&utm_campaign=sms-permission-expense-app#form"
utm:
  source: "blog"
  medium: "article"
  campaign: "sms-permission-expense-app"
faq:
  - q: "Can an expense app read my OTPs?"
    a: "Android does not let you allow only bank messages, so an app with SMS permission could technically see OTPs. A careful app ignores them and keeps only transaction details."
  - q: "Can I turn SMS permission off later?"
    a: "Yes. Open Settings, then Apps, the app's name, Permissions, SMS, and choose Don't allow. Menu names differ a little between phone brands."
  - q: "Does SMS permission let an app move my money?"
    a: "No. Reading a bank alert does not give an app access to your bank account or your UPI."
  - q: "Does Mulyak upload my SMS?"
    a: "No. On Android, with your permission, Mulyak looks for debit alerts from known bank and UPI senders or messages naming a bank or UPI app; it ignores OTPs. Reading happens on your phone. The full SMS text is dropped after processing, and the amount, payee, date, bank name, account last digits and UPI reference are kept on the phone. For iPhone, Shortcuts are planned instead."
sources:
  - title: "Google Play Console Help: Use of SMS or Call Log permission groups"
    url: "https://support.google.com/googleplay/android-developer/answer/10208820"
  - title: "mulyak.com home page and FAQ (approved Batch 1 copy)"
    url: "https://www.mulyak.com/"
---

**Short answer:** On Android, the SMS permission lets an app read the text messages on your phone. Android does not let you allow only bank messages, so what an expense app reads, keeps and uploads is up to the app. Google Play only allows SMS access for a few kinds of apps, including SMS-based money management, and reviews them first. You can turn the permission off at any time in Settings.

## What the SMS permission allows

- **It covers your SMS text messages.** Once you allow it, the app can read messages in your inbox and new ones as they arrive. You cannot tell Android "bank messages only".
- **It does not cover WhatsApp or other chat apps.** Those are separate apps with their own messages.
- **It does not give access to your bank account.** Reading an alert that says ₹450 was debited is not the same as being able to move money.

## What Google Play requires

Google Play's policy says apps should use the SMS permission only for their critical core function. "SMS-based money management", for example apps that track and manage budgets, is one of the listed uses, and it is subject to Google Play review and approval. Apps also have to declare the permission to Google Play. [Source: Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/10208820).

That review is a check on the app's purpose. It is not a promise about how carefully each app treats your messages, so the app's own answers still matter.

## What a careful expense app should do

- Look only at messages from bank and UPI senders, and ignore OTPs and personal messages.
- Keep only the details it needs, such as amount, payee and date, not the whole message.
- Do the reading on your phone, without uploading your SMS.
- Explain all this in plain words before asking, and keep working if you say no.

## How to check or turn off SMS permission

1. Open **Settings** on your phone.
2. Go to **Apps** and pick the app.
3. Tap **Permissions**, then **SMS**.
4. Choose **Don't allow**.

Menu names differ a little between phone brands. On iPhone, apps cannot read your SMS inbox at all.

## How Mulyak handles SMS

How Mulyak is being built: Mulyak does not upload your SMS. On Android, with your permission, it looks for debit alerts from known bank and UPI senders or messages naming a bank or UPI app; it ignores OTPs. The full SMS text is dropped after processing, and only the payment details are saved on your phone: amount, payee, date, bank name, account last digits and UPI reference. For iPhone, Shortcuts are planned instead.

If you would rather not allow SMS, you can still add spends by typing them on the add-entry screen or by saying them in English, Hindi or Hinglish. The app is not in the stores yet, so this describes how it is being built.


## Short answers

### Can an expense app read my OTPs?

Android does not let you allow only bank messages, so an app with SMS permission could technically see OTPs. A careful app ignores them and keeps only transaction details.

### Can I turn SMS permission off later?

Yes. Open Settings, then Apps, the app's name, Permissions, SMS, and choose Don't allow. Menu names differ a little between phone brands.

### Does SMS permission let an app move my money?

No. Reading a bank alert does not give an app access to your bank account or your UPI.

### Does Mulyak upload my SMS?

No. On Android, with your permission, Mulyak looks for debit alerts from known bank and UPI senders or messages naming a bank or UPI app; it ignores OTPs. Reading happens on your phone. The full SMS text is dropped after processing, and the amount, payee, date, bank name, account last digits and UPI reference are kept on the phone. For iPhone, Shortcuts are planned instead.

*Numbers in this article are examples. Last checked: 12 December 2026. Mulyak is not a bank and does not give financial advice.*
