---
title: "An expense tracker with no bank login: how it works and what you give up"
description: "How an expense tracker can work without your bank login, what you gain in privacy, and the honest trade-offs, plus five questions to ask any money app."
slug: "expense-tracker-without-bank-login"
translationKey: "blog-expense-tracker-without-bank-login"
date: "2026-12-12"
lastmod: "2026-12-12"
last_checked: "2026-12-12"
# TEMPORARY (preview PR only): draft is false so Nirav can read this page on the Cloudflare preview.
# Flip back to true, and set the final publish date, for any page not approved before merge.
draft: false
author: "Mulyak team"
schemaType: "BlogPosting"
inLanguage: "en-IN"
articleNumber: 3
personas:
  - "P1"
  - "P2"
cluster: "C2 No bank login, private tracker"
claimsGate: "Honest trade-offs. Privacy claims from the claims register."
reviewStatus: "Draft. Product fact-check (app main 3ec916ab) and Nirav's approved defaults (12 Dec 2026 17:36 IST) applied. Awaiting Nirav approval of this article before PR 2 publishes it."
hindiReview: "n/a"
breadcrumbs:
  - name: "Home"
    url: "https://www.mulyak.com/"
  - name: "Blog"
    url: "https://www.mulyak.com/blog/"
  - name: "An expense tracker with no bank login: how it works and what you give up"
    url: "https://www.mulyak.com/blog/expense-tracker-without-bank-login/"
waitlistUrl: "https://www.mulyak.com/?utm_source=blog&utm_medium=article&utm_campaign=expense-tracker-without-bank-login#form"
utm:
  source: "blog"
  medium: "article"
  campaign: "expense-tracker-without-bank-login"
faq:
  - q: "Can an expense tracker work without my bank login?"
    a: "Yes. It can build your record from the bank and UPI SMS on your phone, or from what you type or say."
  - q: "What do I give up without a bank login?"
    a: "Balances are not fetched from the bank, cash spends need adding by hand, and some bank messages may be missed, so it is worth checking your entries."
  - q: "Should an expense app ever ask for my UPI PIN or OTP?"
    a: "No. Tracking spends does not need your UPI PIN or an OTP. Do not share them with any app."
  - q: "Does Mulyak need my bank login?"
    a: "No. Mulyak does not ask for your bank login, and never asks for a UPI PIN or an OTP."
sources:
  - title: "mulyak.com home page and FAQ (approved Batch 1 copy)"
    url: "https://www.mulyak.com/"
  - title: "RBI Master Direction, NBFC Account Aggregator (Reserve Bank) Directions"
    url: "https://rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12936"
---

**Short answer:** An expense tracker without a bank login builds your record from things already on your phone, such as bank and UPI SMS, or from what you type or say. Your banking details stay with you. In return you give up some automation: balances are not pulled from the bank, cash still needs adding, and some bank messages may be missed.

## Three ways an app can learn about your spending

| Way | How it works | What you share |
|---|---|---|
| Linking your bank | You connect your account, for example through an Account Aggregator under RBI rules, and the app receives your transactions with your consent. | Your bank transaction data, under a consent you give. |
| Reading bank SMS on the phone | With your permission, the app reads the transaction alerts your bank already sends you. | SMS access on Android. What leaves the phone depends on the app. |
| Typing or saying each spend | You add each spend yourself, by hand or by voice. | Only what you enter. |

Many apps mix these. The question is what each one asks of you.

## What you gain without a bank login

- You do not hand your banking access to one more company.
- There is no bank link to break or renew.
- Less of your money data sits on someone else's servers, depending on how the app stores it.

## What you give up, honestly

- **Balances are not fetched.** You see your spends, but the app may not know your exact balance unless you tell it.
- **Bank SMS formats differ.** Some alerts may be read wrongly or missed, so check entries now and then.
- **Cash never sends an SMS.** Cash spends still need adding by hand or by voice.
- **iPhone works differently.** Apps on iPhone cannot read your SMS inbox, so SMS capture there needs another route.
- **A new phone needs a backup.** If your record lives on the phone, it moves to a new phone only if a backup is turned on.

None of these is a deal-breaker. They are the price of keeping your bank access to yourself, and it helps to know them before you start.

## Five questions to ask any expense app

1. Does it ask for my net-banking login, UPI PIN or OTP? Tracking never needs your PIN or an OTP.
2. If it reads SMS, which messages does it read, what does it keep, and does anything leave my phone?
3. Where is my data stored, and is backup my choice?
4. Can I start without creating an account?
5. Can I delete my data easily?

## Where Mulyak stands

Mulyak is being built for the no-bank-login approach. From what mulyak.com says today:

- Mulyak does not ask for your bank login, and never asks for a UPI PIN or an OTP.
- On Android, with your permission, Mulyak looks for debit alerts from known bank and UPI senders or messages naming a bank or UPI app; it ignores OTPs. The full SMS text is dropped after processing, and the amount, payee, date, bank name, account last digits and UPI reference are kept on the phone. For iPhone, Shortcuts are planned instead.
- You can add a spend by typing it on the add-entry screen or by saying it in English, Hindi or Hinglish. Both work without SMS permission.
- Stored on your phone (encrypted on the device). Encrypted backup planned.
- No account is needed to start.

The app is not in the stores yet, so this describes how it is being built.


## Short answers

### Can an expense tracker work without my bank login?

Yes. It can build your record from the bank and UPI SMS on your phone, or from what you type or say.

### What do I give up without a bank login?

Balances are not fetched from the bank, cash spends need adding by hand, and some bank messages may be missed, so it is worth checking your entries.

### Should an expense app ever ask for my UPI PIN or OTP?

No. Tracking spends does not need your UPI PIN or an OTP. Do not share them with any app.

### Does Mulyak need my bank login?

No. Mulyak does not ask for your bank login, and never asks for a UPI PIN or an OTP.

*Numbers in this article are examples. Last checked: 12 December 2026. Mulyak is not a bank and does not give financial advice.*
