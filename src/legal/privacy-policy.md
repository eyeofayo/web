# App Base Privacy Policy (App Base template)

**Draft for review. This is not legal advice.**
Last updated: [TO FILL: date]

> This is the template's policy. It covers what App Base itself does: accounts, sign-in security, themes, connections, notifications, prepaid credit through Stripe, the contact form, logs and the desktop app. An app built from App Base must add sections for its own features. Replace `App Base`, and fill every `[TO FILL]`. The App Base demo at base.eccco.space also needs this policy, because it takes real sign-ups.
>
> **Important:** the App Base server now uses the same `makerspace-one` database as Mollama and FilesystemOne (CLAUDE.md, 2026-12-06). So a sign-up on the demo creates an account that also works in Mollama and FilesystemOne. Either say so in section 2, or give the demo its own database (open question Q9).

## 1. Who we are

App Base is run by [TO FILL: company legal name, address, company number]. We are the controller of your data. Contact: [TO FILL: email].

## 2. Your account

[TO FILL: if the database is shared, use this wording] Your App Base account is the same account you use for Mollama and FilesystemOne.

| What | Why | Legal basis |
|---|---|---|
| First name, last name, username, email, optional bio | Account, sign-in, emails | Contract |
| Password, stored as a bcrypt hash, plus the last 5 hashes | Sign-in, and stopping password reuse | Contract |
| Two-step sign-in secret and backup codes | Sign-in codes | Contract |
| Theme choice and colours | Showing the app and emails in your look | Contract |
| Connections with other people | Connecting with people you know | Contract |

## 3. Sign-ins and security

For your 20 most recent devices we keep:

- browser and operating system;
- IP address;
- a device fingerprint;
- first and last seen times.

We use these for new-device email alerts. Legal basis: legitimate interest in security. [TO FILL: time limit, fix M7.]

## 4. Credit and payments (only when billing is switched on)

- You buy prepaid credit through Stripe. We send Stripe your email address and account id. Stripe collects card details directly, and they never reach our servers.
- We keep a permanent record of each credit change for [TO FILL: years] to meet accounting law.

## 5. Notifications and emails

- Notifications are deleted after 30 days.
- We send account emails only: welcome, confirmation, reset, password changed and new-device alert.
- Contact form messages are kept for [TO FILL] to answer you.

## 6. Logs

Requests are recorded with time, address, result, IP address, user agent and account id, and deleted after **30 days**.

> [TO FILL: depends on fix H1] Today the request and reply bodies are also stored.

## 7. The desktop app

The desktop app shows App Base in its own window and sends its requests to our server. It keeps your sign-in like a browser. It can read your computer's name, system, processor and memory for the page, but today nothing sends these to us. It does not update itself.

## 8. Who receives data

| Who | What |
|---|---|
| Render | Hosting |
| MongoDB Atlas | Database |
| [TO FILL: Redis host] | Sessions and cache |
| Google | Gmail SMTP for emails |
| Stripe | Payments |

Your browser also loads fonts from Google Fonts. Details: [Data processing summary](data-processing-summary.md).

We do not sell your data and we use no analytics.

## 9. Where, how long, your rights

- **Where:** servers in [TO FILL]. Transfers rely on [TO FILL].
- **How long:** account until deleted; logs and notifications 30 days; credit records [TO FILL] years; reset links 10 minutes; confirmation links 24 hours.
- **Your rights:** access, copy, correction, deletion, objection and restriction. Write to [TO FILL: email]. [TO FILL: depends on fixes H2 and H3, self-service delete and export.]
- **Complaints:** the ICO (UK) or your local authority (EU).
- **California:** we do not sell or share personal information.

## 10. Children, changes, contact

- App Base is not for children under [TO FILL].
- We tell you about important changes before they take effect.
- Contact: [TO FILL].
