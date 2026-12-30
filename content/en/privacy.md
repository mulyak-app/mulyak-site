---
# Full Privacy Policy. layout "privacy" selects the shared legal document layout
# (layouts/privacy.html), which also renders content/en/terms.md.
# url forces public/privacy.html instead of /privacy/; Cloudflare Pages serves it extensionless at
# /privacy (200), and /privacy.html 308-redirects there. canonical is the extensionless 200 URL used
# in <link rel="canonical">, og:url and /sitemap.xml.
title: "Mulyak Privacy Policy"
description: "How Mulyak handles personal data in the Android app and on the waitlist: data on your phone, optional sign-in, optional Google Drive backup, retention and your rights under the DPDP Act, 2023."
og_title: "Mulyak Privacy Policy"
layout: "privacy"
url: "/privacy.html"
canonical: "https://www.mulyak.com/privacy"
eyebrow: "Privacy Policy · Mulyak"
date: "2026-12-30"
lastmod: "2026-12-30"
---

## 1. Who we are and what this policy covers

Mulyak is an offline-first personal finance app made for India. An iPhone version is planned for later.

**Who is responsible.** Mulyak is the product and brand name of Gidam Technologies Private Limited, a private limited company incorporated in India (CIN U62011GJ2026PTC187884). Its registered office is 47, Hariram Bapa Nagar Soc, Beside Surat Super Store, Varachha Road, Surat City, Surat - 395006, Gujarat, India. "Mulyak", "we", "us" and "our" mean Gidam Technologies Private Limited. The Grievance Officer is Nirav Dholiya (section 18).

**What this covers.** The Mulyak Android app (package `com.mulyak.app`) and the few things that leave your phone: our servers, your own Google Drive, and the services in section 14. You can use Mulyak without signing in. Signing in to a Mulyak account is optional (section 6A). Google sign-in for Google Drive backup is separate and does not create a Mulyak account (section 6).

**It replaces the waitlist notice for app users.** Our website showed a waitlist-only notice (version 1, 30 Nov 2026). It covered only the waitlist and did not describe anything the app does. Once you use the app, this policy replaces that notice for you.

**Waitlist data.** If you joined the waitlist, the following applies to what you gave there: name, WhatsApp number, ticked features, willingness-to-pay answer, page URL, language, UTM tags, timestamp, the consent log for ads measurement and WhatsApp, and Meta Pixel only if you agreed. It is stored in a private Google Sheet, and we message you on WhatsApp only if you opted in. We keep it until six months after public launch. You can ask us to withdraw, copy or correct it.

## 2. Summary

- **Your money data stays on your phone,** in an encrypted database. We cannot see it.
- **Auto-capture is optional and on-device.** We read payment notifications from nine payment apps you pick, and bank SMS only where you allow it, and parse them on your phone. Our servers never receive that text.
- **Google Drive backup is optional** and encrypted on your phone with your backup password before upload. If you forget the password, we cannot recover it.
- **Ads, usage statistics and crash reports are off unless you agree.** All three are optional and off by default. Usage statistics and crash reports are off for everyone at launch. Banner ads are shown only to verified adult profiles (18+) who explicitly agree to them.
- **We keep very little on our servers:** your consent record and an adult or child record (deleted 13 months after the install last contacts our server), both linked to a random install ID. If you choose to sign in, we also keep your account: your mobile number or Google email, your account ID, your signed-in devices and your news and offers choices (section 6A). We also receive the support messages you choose to send us.
- **You are in control.** Change any choice in the Privacy centre, ask to see, correct or erase your data, or complain to our Grievance Officer or the Data Protection Board of India.
- **Children are protected.** Ads, usage statistics and crash reports are never turned on for a child or under-18 profile.

## 3. What stays on your phone

Most of Mulyak lives on your phone and nowhere else.

**Your ledger, encrypted.** Everything you record is kept in a database on your phone that is encrypted with SQLCipher: entries, accounts, balances, budgets, goals, categories, khata people, loans, cards, investments, recurring bills, split groups and group photos, settings, and an optional display name. The key that unlocks the database is protected by the Android Keystore.

**Android backup and phone-to-phone transfer.** Mulyak excludes the database, its keys, consent records, the entitlement cache, capture queues, the backup workspace and backup keys from Android Auto Backup and device-to-device transfer. No raw money data and no keys go into Android Auto Backup.

**App lock.** Lock with a PIN or fingerprint. The app locks every time you leave it. After restoring a backup on a new phone you set a new PIN; PIN and fingerprint are never restored.

**Export.** In the Privacy centre you can export your data as a CSV or PDF file.

**Delete my data.** The "Delete my data · Everything on this phone" option in the Privacy centre shows a "Coming soon" badge. See section 11 for what you can do until then. If you signed in, you can delete your Mulyak account separately, in the app or on the web (section 6A). Deleting your account does not delete the data on your phone or your Google Drive backups.

## 4. Auto-capture from notifications and SMS

Auto-capture is optional and suggests entries for you to review. You turn it on during setup, where a screen explains what is read and never read. "Not now" leaves capture off; manual entry, voice and share-to-Mulyak keep working. Everything below happens on your phone. Nothing captured is sent to a Mulyak server.

**Notifications.** Mulyak reads notifications only from nine allow-listed payment apps: Google Pay, PhonePe, Paytm, BHIM, HDFC, ICICI, SBI, Axis and Kotak. You pick which to switch on. It reads the title, text, big text and text lines. Ongoing alerts, group summaries and Mulyak's own notifications are skipped. Anything else is dropped before it is stored or logged.

**SMS (where you allow it).** SMS is a separate request on the SMS screen. An incoming SMS is kept only if it is a completed bank or UPI debit or credit alert: either the sender is a known bank or UPI sender, or the message text names a bank or UPI app. Every other SMS is dropped before anything is stored. If Mulyak then reads your SMS inbox, it reads only the latest message from that same sender.

**On-device parsing and your confirmation.** Every suggestion is parsed on your phone and shown in a tray. You confirm every entry; nothing is added without you. The heads-up says only "New payment to review" or "New credit to review", never an amount or merchant.

**Retention.** On Android, the raw alert text waits in an encrypted queue on your phone until Mulyak processes it, usually the next time you open the app or return to it. It is deleted as soon as Mulyak saves a suggestion from it or rejects the alert. If processing fails, the text stays in the encrypted queue until Mulyak tries again. The suggestion keeps only the extracted payment details and related metadata, not the raw alert text. Those details are removed from the suggestion when you accept or dismiss it; if you accept, the entry stays in your ledger. To avoid suggesting the same payment twice, the app keeps a coded fingerprint of it for 72 hours. The fingerprint holds no amount and no merchant name. An unreviewed suggestion is deleted after 7 days.

**Email capture.** Connecting Gmail or Outlook is off until you turn it on, and needs Google or Microsoft verification. Pasted or shared emails are parsed on the phone. Nothing in email capture is sent to a Mulyak server.

## 5. Microphone and voice entry

Voice entry uses your phone's microphone. In the Privacy centre, the Microphone, SMS and Notifications rows show the real Android permission and open Android settings to change it.

Mulyak uses Android's speech recognition and asks it to prefer offline recognition. It receives the recognised text, which is then used like text you type. The Voice screen shows "हिन्दी + English · Offline · saved on phone".

**About "offline".** Asking for offline recognition is a preference, not a guarantee. Depending on your phone and its speech service, voice audio may be processed on your phone or sent to the speech service for recognition.

## 6. Optional Google Drive backup

Backup is optional and off until you tap "Turn on backup" and create a backup password of at least 10 characters.

**Encrypted before upload.** A random data key inside the file is wrapped with a key derived from your backup password using Argon2id, and the ledger is encrypted with AES-256-GCM. The app describes it as "Encrypted on this phone with your backup password before upload." Your backup password never leaves your phone.

**Your own Google Drive.** The backup goes into the hidden app-data folder of your Google Drive. We ask only for the `drive.appdata` scope. Mulyak keeps the newest 2 backups.

Signing in to Google for backup only lets the app reach your Google Drive's hidden app-data folder. It does not create a Mulyak account.

**Forgotten password.** "If you forget this password, your backup is gone for good. Mulyak can't recover it, reset it, or open your backup for you." If you lose both the password and this phone, no one can recover your backups — not even Mulyak.

**Restore.** You can restore on a new phone. After a restore you set a new PIN (PIN and fingerprint are not restored), and your privacy choices are asked again.

**Save a copy as a file.** You can save your backup as a `.mbk` file and restore from it. You can set a new backup password; older backups still need the old password.

**Delete backups.** "Delete backups" deletes all cloud backups for this phone from your Google Drive hidden app data. The ledger on your phone stays.

**When it runs.** Back up every night on Wi-Fi, or on "Wi-Fi or mobile data" if you enable mobile data. A child profile cannot set up, start or restore a backup by hand; the nightly schedule still runs. iPhone (iCloud private database) is planned for later.

## 6A. Optional sign-in and your Mulyak account

**Optional.** You can use every Mulyak feature without signing in. Sign-in is never part of setup. You can sign in from Profile, the Privacy centre, or a card we may show once on Home.

**How you sign in.** With a 6-digit code sent by SMS to an Indian mobile number (+91), or with Google. There is no password. A new account must confirm "I am 18 or older" before it is created. Sign-in is not offered unless the profile on your phone is confirmed as an adult.

**Separate from Google Drive backup.** Signing in with Google for your Mulyak account is separate from Google sign-in for Drive backup (section 6). Backup sign-in does not create an account.

**What we store for an account.** On our server: your mobile number or your Google email, your account ID, the date you signed up, your language, your plan, when you last used the app, your confirmation that you are 18 or older, and a record for each signed-in device (a random device ID, its public keys, platform and app version) with its sign-in sessions. Your entries, budgets, balances and other money data stay on your phone and are not stored with your account.

**News and offers (optional).** After you sign in, you can turn on news and offers on WhatsApp (needs a verified mobile number) or by email (needs a verified email). Both start off. For email, we send a link to confirm first. Each choice is separate, and you can turn either off at any time in Profile > Your account or in the Privacy centre.

**What we use for news and offers.** Only while at least one of these choices is on, we send a short list with Zoho Bigin, our contact list for news and offers: your mobile number (only if the WhatsApp choice is on), your verified email (only if the email choice is on), a fixed placeholder name "Mulyak app user", your WhatsApp and email choices, the source "App sign-in", your language (Hindi or English), your plan, the week you last used the app, and your sign-up date. We never share amounts, balances, budgets, entries, categories, account or bank names, SMS or notification text, contacts, backup data, device model, IP address, install ID or age answers. If you turn both choices off, we remove what the app added to Bigin. If that contact also came from somewhere else, such as our waitlist, we remove only what the app added. Email news is sent through Listmonk on our own server and Amazon SES.

**Sign out.** "Sign out of account" signs that phone out. Your entries, settings and backups stay on the phone, and your news and offers choices stay as they are.

**Delete your account.** In the app, go to Profile > Your account > Delete account and confirm it's you with the SMS code or Google. Without the app, use https://www.mulyak.com/delete-account. Deletion usually finishes straight away. If a step fails, we retry it and finish within 7 days. We delete your mobile number, Google email, signed-in devices and sessions, and remove what the app added to Bigin. For 3 years after deletion we keep records of your privacy choices and a record that the account was deleted, without your phone number or email (section 11). Deleting your account does not delete the data on your phone or your Google Drive backups (section 11).

**If you can't verify.** If you can't receive the SMS code and can't use Google, email support@mulyak.com. We will need to check that it's you before we delete the account.

## 7. Contacts and camera

**Contacts.** Split groups copy a contact you pick. The contact's ID is not stored. Contacts are read only when you pick one.

**Camera and photos.** The camera is used only when you take a group photo. Gallery uses the photo picker. Group photos are part of the backup.

## 8. Usage statistics, crash reports and ads

**Optional and off by default.** Usage statistics, crash reports and banner ads are three separate optional choices. All start off. Saying no is free and loses no feature. You can withdraw any of them at any time with one tap in Settings > Privacy centre.

**Usage statistics.** Usage statistics are off for everyone at launch. If you turn them on, Mulyak sends PostHog Cloud (EU region, Frankfurt): which screens and features you use (counts and timings), app version, Android version, language, and a random usage ID. That ID is not tied to your name, phone or email and resets when you turn the switch off. We never send amounts, balances, merchants, notes, names, phone numbers, SMS or notification text, or anything you type. Usage statistics are not for ads and are never sold.

**Crash reports.** Crash reports are off for everyone at launch. If you turn them on, Mulyak sends Google Firebase Crashlytics the error type and technical stack, app version and language. Message text is replaced with "redacted"; screen content is never captured.

**Banner ads (Google AdMob).** Banner ads are optional and off by default. Ads are shown only on free plans, only on calm screens (Home, Reports and Settings), and never on money or capture screens, on paid plans, in shop books, or in child or under-18 profiles. They are shown only to verified adult profiles (18+) who explicitly agree to ads. No AdMob SDK is initialised and no ad request is made before you agree. If you refuse, Mulyak stays fully usable with no ads. You can withdraw your consent at any time in Settings > Privacy centre; from that moment no more ad requests are made. The app says: "Ads are separate: these switches do not control them. Banner ads come from Google AdMob under Google's own terms, only if you agree."

**What ad requests contain.** Every ad request is strictly non-personalised: the app sets `npa=1` (non-personalised ads) and `rdp=1` (restricted data processing). Ad requests exclude sensitive categories (loans, payday loans, gambling, crypto). Mulyak never sends SMS text, notification text, amounts, balances, merchants, notes or ledger data to Google AdMob, and the random install ID from section 9 is never sent to it.

**What Google's Mobile Ads SDK may collect when ads are enabled.** With your consent, the Google Mobile Ads SDK in the app may collect and share the following with Google for non-personalised advertising, analytics and fraud prevention:

- IP address, which may be used to estimate coarse or general location;
- device and advertising identifiers, such as the Android Advertising ID or app-scoped device identifiers;
- advertising data, such as ads shown and clicked;
- user product interactions, such as app launch and taps;
- diagnostic and performance information, such as crash logs, app launch time, hang rate and energy usage.

Google handles this data under its own policies. See [How Google uses information from sites or apps that use our services](https://policies.google.com/technologies/partner-sites) and the [Google Privacy Policy](https://policies.google.com/privacy).

**Retention.** Usage statistics are kept 12 months; crash reports 90 days. Ad data is held by Google under its own policies.

**Withdrawal.** When you withdraw, nothing more is sent from that moment, and anything not yet sent is deleted. Usage statistics and crash reports already sent are deleted within 90 days of withdrawal. For ads, withdrawal stops all further ad requests and AdMob use from that moment.

## 9. Consent record and the random install ID

When you make a privacy choice, or say "No thanks", the app records: the purpose, your decision, the notice version, language, time, source, and a random install ID made by the app. It is sent to our server when online, including after "No thanks". The usage ID from section 8 is not on this record.

We use the same random install ID for this record and for the adult or child record (section 10). That lets us respect your choices, keep a child profile treated as a child, and answer a data request. We do not send this ID to the ad network, the analytics or crash service.

**Retention.** The consent record, including your age answer and any guardian declaration, is kept for the life of the account plus 3 years. If you signed in, "life of the account" ends when your Mulyak account is deleted. If you never signed in, it is measured from the install's last contact with our server.

## 10. Age confirmation and the adult or child check

On first run, Mulyak asks a neutral question: "What is your age?" [18 or older] [Under 18]. Nothing is preselected and you can skip. Only an explicit "Under 18" or a guardian declaration locks the profile as child; a skip does not. The check fails closed: a missing, expired, unsigned or invalid note means child.

An under-18 or guardian-declared profile becomes adult only by passing the verification check. A later age answer on its own does not change it. The verification check will be described here once it is chosen.

### Approved notice 4.2

The wording below is the approved notice text (final English, 14 Dec 2026), updated for the incorporated company's ad policy: banner ads are optional, off by default and shown only to verified adult profiles (18+) who agree, while usage statistics and crash reports stay off at launch. The grievance contact is support@ instead of grievance@.

> **Age confirmation and the adult or child check.** Usage statistics and crash reports are off for everyone at launch. Banner ads are optional, off by default and shown only to verified adult profiles (18+) who agree to them; ads are never shown in child or under-18 profiles. If we turn usage statistics or crash reports on for you, we will tell you and ask first. When you first use Mulyak, we ask your age. We collect your answer so that ads, usage statistics and crash reports are never turned on for anyone under 18. Your answer is what you tell us; we do not check it against an ID. You can skip the question and answer it later in the Privacy centre. If you answer "Under 18", or a parent or guardian set up the profile, a later answer on its own does not change the profile to adult. To decide whether ads, usage statistics and crash reports may be turned on, the app sends our server a random install ID made by the app, whether the profile is adult or child, how that was stated, the platform and the app version. Our server keeps a record of this and sends back a signed note, which the app checks on your phone. Ads, usage statistics and crash reports can be on only if the note says adult and is still valid, and only if you have also agreed to them. If the note is missing, has expired, says child, or you did not answer "18 or older", they stay off. The note is valid for 72 hours, and the app checks again about once a day when online. If the phone is offline for more than 72 hours, they stay off until the app can check again. This record holds no name, phone number, ledger data or message text. We use the same random install ID for this record and for your consent record, so that we can respect your choices, keep a child's profile treated as a child, and answer a request about your data. We do not send this ID to the ad network or the analytics or crash services. We keep the adult or child record until 13 months after this install last contacted our server, and then delete it. The record of your age answer is kept with your consent record, for the life of the account plus 3 years. Questions or complaints: Nirav Dholiya, support@mulyak.com.

## 11. How long we keep data, and how to delete it

This table shows each type of data and how long we keep it.

| Data | Where | How long it is kept |
|---|---|---|
| Ledger, settings, split groups, group photos | On your phone, encrypted | Until you uninstall or clear app data |
| Raw alert text and capture queue | On your phone, encrypted | On Android, until Mulyak processes the alert, usually the next time you open the app or return to it; deleted as soon as a suggestion is saved or the alert is rejected |
| De-duplication fingerprint | On your phone | 72 hours |
| Unreviewed pending suggestion | On your phone | 7 days |
| Google Drive backup (newest 2) | Your own Google Drive | Until you delete backups |
| Usage statistics | PostHog Cloud (EU, Frankfurt) | 12 months |
| Crash reports | Google Firebase Crashlytics | 90 days |
| Banner ads (set by Google Mobile Ads SDK, only if you agree) | Held by Google | Under Google's own policies |
| Consent record, including age answer and guardian declaration | Mulyak server | Life of the account plus 3 years |
| Mulyak account (optional sign-in): account ID, language, plan, sign-up date, last active time, 18-or-older confirmation | Mulyak server | While the account exists. After deletion, only the account ID marked as deleted remains, for 3 years |
| Mobile number or Google email linked to the account | Mulyak server, encrypted | While the account exists. Deleted when account deletion runs, usually straight away and within 7 days |
| Signed-in devices and sessions | Mulyak server | While the account exists. Deleted when account deletion runs, usually straight away and within 7 days |
| SMS code records | Mulyak server | Up to 24 hours |
| WhatsApp and email news and offers choices | Mulyak server | While the account exists. After deletion, kept without your phone number or email for 3 years |
| Link between your account and Zoho Bigin | Mulyak server | While at least one news and offers choice is on. Removed once the Bigin clean-up succeeds |
| Contact details used for news and offers | Zoho Bigin | While at least one news and offers choice is on. What the app added is removed when both are off or the account is deleted |
| Deletion request record | Mulyak server | 3 years after deletion |
| Server backups | AWS S3, encrypted | Up to 30 days |
| Adult or child record | Mulyak server | 13 months after the install last contacts our server |
| Support messages | Mulyak | 12 months, then deleted |

**Daily deletion job.** A job runs daily at 08:45 IST to delete the adult or child record 13 months after that install last contacted our server. It never touches the consent record, and logs only the count deleted.

**Delete my data is coming soon.** "Delete my data · Everything on this phone" in the Privacy centre is disabled and shows "Coming soon". Until it works, you can ask us by email to delete your data, or uninstall the app or clear its data in Android settings.

**Delete your Mulyak account.** If you signed in, you can delete your account in the app (Profile > Your account > Delete account) or at https://www.mulyak.com/delete-account. Deletion usually finishes straight away, and within 7 days if a step has to be retried. This deletes your account data on our server, but not the data on your phone or your Google Drive backups.

**Uninstalling does not delete Drive backups.** Uninstalling or clearing app data removes what is on that phone, but not backups in your Google Drive. To delete those, use "Delete backups" in the app before uninstalling.

## 12. Bill reminders

Bill reminders are local phone notifications. They are scheduled on your phone with Android's AlarmManager, work offline and are rescheduled after reboot. There is no server and no push service.

Types: credit card due, EMI and low balance, udhaar due dates, SIP/RD/PPF, insurance premium, and a daily nudge at 8:30 pm. Maximum per day: 1, 2 (default) or 3.

Reminder text shows the bill name and amount unless you turn on "Hide amounts". Reminders need the notification permission. On some phone brands, battery settings can delay or block them.

## 13. Support messages

Help & support in the app offers: WhatsApp +91 99096 64164; email support@mulyak.com; and Report a problem, which fills in phone and app details without money data.

What you send in these messages is received by Mulyak. Support messages are kept for 12 months, then deleted.

## 14. Who receives data, and where

Your ledger and auto-capture data stay on your phone and are not sent to us. The table below lists the other recipients.

| Recipient | What | Where | Why |
|---|---|---|---|
| Mulyak server (Gidam Technologies Private Limited) | Consent record (section 9), adult or child request (section 10), and, if you sign in, your account (section 6A). No ledger data or message text. | AWS Asia Pacific (Mumbai) region, ap-south-1, India | To respect your choices, treat child profiles as child, run optional accounts, answer data requests |
| Google Drive (your own) | Encrypted backup file (`drive.appdata` scope only) | Your Google Drive | Optional backup |
| PostHog Cloud | Usage statistics, if you turn them on (section 8) | EU region, Frankfurt | Optional usage statistics |
| Google Firebase Crashlytics | Crash reports, if you turn them on (section 8). Off for everyone at launch. | Google (Crashlytics) | Optional crash reports |
| Google AdMob (Google Mobile Ads SDK) | Ad requests only (strictly non-personalised), and the data listed in section 8 (IP address, device and advertising identifiers, advertising data, product interactions, diagnostics). Only after you agree as a verified adult on a free plan; nothing is sent before that. | Google (AdMob) | Optional banner ads |
| WhatsApp | Support messages you send us | WhatsApp | Support |
| Google Sheets (private) | Waitlist details | Private Google Sheet | Waitlist only (section 1) |
| MSG91 | Your mobile number and the SMS code, only if you sign in or confirm with an SMS code | MSG91 | SMS codes for optional sign-in and account deletion |
| Google sign-in | Your Google account ID and email, only if you sign in with Google or confirm deletion with Google | Google | Optional sign-in and account deletion |
| Zoho Bigin | Only if you turn on WhatsApp or email news and offers: the list in section 6A. Never money data. | Zoho India data centre | News and offers you chose |
| Amazon SES | Your email address and the emails we send, only if you turn on email news and offers | AWS Asia Pacific (Mumbai) region, ap-south-1, India | Delivering email news and offers |

**Never shared.** We do not sell your data or send your ledger, captured text, voice text, backup password or backup contents to anyone. The random install ID is never sent to the ad, analytics or crash services.

## 15. Security

- **On your phone.** The ledger is in a SQLCipher-encrypted database whose key is protected by the Android Keystore. The database and its keys are excluded from Android Auto Backup and device-to-device transfer.
- **App lock.** A PIN or fingerprint lock; the app locks every time you leave it.
- **Backup.** Encrypted on your phone before upload (Argon2id-wrapped key, AES-256-GCM ledger). The password never leaves your phone; Mulyak cannot open your backup.
- **Optional accounts.** You don't need an account. If you sign in, you use an SMS code or Google, and there is no password. Your sign-in tokens and device key are stored in the secure storage on your phone. Google sign-in for Drive backup is separate and does not create an account.

No system is perfectly secure. If a personal data breach affecting data we hold occurs, we will notify affected users and the authorities as required by Indian law, including the Digital Personal Data Protection Act, 2023 and its rules.

## 16. Your rights under India's Digital Personal Data Protection Act, 2023

India's Digital Personal Data Protection Act, 2023 gives you these rights. Most of your data is on your phone, so you can act on much of it yourself.

- **Access.** Ask what personal data we hold and get a copy. You can also export as CSV or PDF in the Privacy centre.
- **Correction and erasure.** Ask us to correct or delete your personal data. You can edit entries in the app; deleting all phone data in-app is "coming soon" (section 11). If you signed in, you can delete your Mulyak account in the app or at https://www.mulyak.com/delete-account (section 6A).
- **Grievance.** Complain to our Grievance Officer (section 18), and to the Data Protection Board of India if unsatisfied.
- **Nomination.** Nominate a person to exercise your rights if you die or cannot act. To nominate someone, write to the Grievance Officer with the nominee's name and contact details.
- **Withdraw consent.** Withdraw any consent with one tap in Settings > Privacy centre. Refusing an optional feature does not cost you the rest of the app.

**How to ask.** Write to the Grievance Officer (section 18) and tell us what you want and how to reach you. We do not hold your ledger, so we cannot look it up for you. For data we hold on our servers, we can find your records only if we can link them to you, for example through the install ID, through a support message you sent us, or through the mobile number or Google email on your Mulyak account. We verify a request by matching the random install ID (for example, the install ID shown in the app), a support message you sent us, or by confirming you control the mobile number or Google account on your Mulyak account.

**Parents and guardians.** A parent or guardian can use these rights for a child, and a lawful guardian can use them for a person with a disability.

## 17. Children

Under-18s can use Mulyak. A profile is a child profile if you answer "Under 18" or a parent or guardian set it up. For a child or under-18 profile:

- ads, usage statistics and crash reports are never turned on, whatever the age check says;
- a Google Drive backup cannot be set up, started or restored by hand (the nightly schedule still runs);
- it becomes adult only by passing the verification check (section 10).

You can skip the age question and answer later in the Privacy centre. Your answer is what you tell us; we do not check it against an ID. It is stored with your consent record, which holds no name, phone number, ledger data or message text. There is no minimum age to use Mulyak. A Mulyak account is only for adults: sign-in asks you to confirm you are 18 or older, and is not offered for a child or under-18 profile. For anyone under 18, ads, usage statistics and crash reports stay off. Usage statistics and crash reports also stay off for everyone at launch.

## 18. Grievance officer

Our Grievance Officer is:

**Nirav Dholiya, Grievance Officer**
**Gidam Technologies Private Limited** (CIN U62011GJ2026PTC187884)
47, Hariram Bapa Nagar Soc, Beside Surat Super Store, Varachha Road, Surat City, Surat - 395006, Gujarat, India

Email: support@mulyak.com

WhatsApp: +91 99096 64164

Written complaints may be sent by email or WhatsApp. Location: Surat, Gujarat, India.

We reply within 30 days.

If you are not satisfied with our reply, you can complain to the **Data Protection Board of India**.

## 19. Changes to this policy

This policy is issued by Gidam Technologies Private Limited. We may update this policy. When we do, we update the date at the top of this page and, for app users, show a notice in the app. If we turn usage statistics or crash reports on for you in a later version, or change how ads work, we will tell you and ask first (section 10).
