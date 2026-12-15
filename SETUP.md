# Competitive: 2027 Batch, setup guide

The app runs in **demo mode** out of the box: sample notes, a simulated payment, and an upload screen that saves only on the phone. Follow these steps to go live with real accounts and real payments. Do every step in **Razorpay test mode** first; switch to live keys only after a test payment works end to end.

Everything below is done in the business owner's name and accounts.

---

## Policy pages (needed for Razorpay activation)

`terms.html`, `privacy.html`, `refund.html` and `contact.html` are included and linked from the sign-in screen and the Account tab. Owner name, city, date and support email are already filled in. When the policy changes, update the date at the top. They are a starting template, not legal advice: have the CA or a lawyer glance at them.

## 1. Put the app online (GitHub Pages, free)

1. Create a GitHub account and a new **public** repository, e.g. `ca2027`.
2. Upload every file and folder from this zip **except** the `backend` folder (keep that on your computer).
3. Settings > Pages > Source: *Deploy from a branch* > Branch: `main`, folder `/ (root)` > Save.
4. After a minute the app is at `https://<username>.github.io/ca2027/`. Note this address; it is needed below.

## 2. Supabase: sign-in and note storage (free tier)

1. Sign up at supabase.com and create a project (region: Mumbai). Save the database password somewhere safe.
2. **SQL Editor > New query**: paste the whole of `backend/schema.sql` and click **Run**. (It is safe to run again after an update to this file.)
3. **Authentication > URL Configuration**: set *Site URL* to the app address from step 1, and add the same address under *Redirect URLs*.
4. **Project Settings > API**: copy the **Project URL** and the **anon public** key. (Never copy the *service_role* key into the app.)
5. **Authentication > Emails > SMTP Settings**: turn on custom SMTP with a sending service (e.g. Brevo or Resend), sending from `no-reply@<your domain>`. **Required:** Supabase's built-in email is for testing only and sends only to your own team, so real users would never receive their sign-in link.

## 3. Razorpay: monthly subscription

1. Sign up at razorpay.com and complete business verification (KYC) in the owner's name. Razorpay will also ask for a website with terms, privacy and refund pages; the app's address can host these.
2. Stay in **Test Mode** for now.
3. **Subscriptions > Plans > Create plan**, three times, each monthly (every 1 month):
   - **CA**: ₹499. Copy its Plan ID (`plan_...`).
   - **SMT**: ₹499. Copy its Plan ID.
   - **CA + SMT combo**: ₹899. Copy its Plan ID.
   If you change a price, change it in `config.js` too (the `plans` section), so the app shows what Razorpay charges.
4. **Account & Settings > API Keys**: generate a key. Copy the **Key ID** and the **Key Secret**.

## 4. Payment functions (Supabase Edge Functions)

On a computer with the Supabase CLI installed:

```
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxx RAZORPAY_KEY_SECRET=xxx RAZORPAY_PLAN_CA=plan_aaa RAZORPAY_PLAN_SMT=plan_bbb RAZORPAY_PLAN_COMBO=plan_ccc RAZORPAY_WEBHOOK_SECRET=<make-up-a-long-random-text> PASS_PRICE=5500 PASS_UNTIL=2027-09-11
supabase functions deploy create-subscription
supabase functions deploy create-order
supabase functions deploy razorpay-webhook --no-verify-jwt
```

Copy the two folders in `backend/functions/` into `supabase/functions/` of the linked project before deploying.

Then in Razorpay: **Account & Settings > Webhooks > Add new webhook**
- URL: `https://<your-project-ref>.supabase.co/functions/v1/razorpay-webhook`
- Secret: the same text used for `RAZORPAY_WEBHOOK_SECRET`
- Events: `subscription.activated`, `subscription.charged`, `subscription.resumed`, `subscription.cancelled`, `subscription.halted`, `order.paid` (for the full-course pass)

## 5. Switch the app to live

Edit `config.js` on GitHub:

```
mode: 'live',
supabaseUrl: 'https://<project-ref>.supabase.co',
supabaseAnonKey: '<anon public key>',
razorpayKeyId: 'rzp_test_xxx',
supportEmail: '<support email>'
```

Also change `VERSION` in `sw.js` (e.g. `ca2027-v2`) so installed phones load the new settings.

## 6. Make the owner the admin

1. Open the app, go to **Account**, sign in with the owner's email (a sign-in link arrives by email).
2. In Supabase **SQL Editor**, run (with her email):
   `update public.profiles set is_admin = true where email = 'batch.competitive@gmail.com';`
3. Reopen the app: the **Upload today's note** screen appears under Account.

## 7. Test, then go live

1. Upload one free and one paid note in each subject (CA and SMT), and one Mentor's Desk post. Check the free one opens without signing in, and the paid one shows the lock.
2. Sign in as a second test user and subscribe with Razorpay's test UPI / test card. The paid note should unlock within a few seconds.
3. When all works: in Razorpay switch to **Live Mode**, create the three plans again, generate live keys, update the Razorpay secrets in Supabase, and put the live Key ID in `config.js`.

---

## Plans and who can buy what

- **CA** ₹499 / month, **SMT** ₹499 / month, **CA + SMT** ₹899 / month (prices set in `config.js`).
- The combo is offered only to someone who has neither subject. Someone who already has CA is offered SMT at ₹499 (so ₹998 for both). This avoids double billing and needs no plan switching. If someone on CA wants the combo price, end their CA subscription in Razorpay; once it lapses they can take the combo.
- Notes and Mentor's Desk posts unlock per subject. A post marked "All subjects" opens for anyone subscribed to either.

## Sign-in options

Users choose **Password** (default) or **Email link** on the sign-in screen. A new password account confirms its email once, then signs in with the password; "Forgot password?" emails a reset link. Users who first signed in by email link can set a password under Account, "Set or change password". Both need the Brevo email sender, and Supabase's Email provider with passwords enabled (on by default).

## Admin screens

Signed in as admin, the Account tab shows: **Subscribers** (active CA, SMT, both, signed up, new paid this week, access ending in 7 days, approximate monthly revenue), **Upload today's note**, **Post on the Mentor's Desk**, **Coupons** and **Trace a shared note**.

Open any note as admin to get an **Edit details** / **Delete note** bar at the top. Editing changes the title, subject, category, date, priority, free flag, questions, structure and tags. To replace the image itself, delete the note and upload it again. Delete asks for a second tap.

In the coupon list, **Switch off** stops a leaked code at once; **Switch on** brings it back.

## Mentor's Desk

**Account > Post on the Mentor's Desk** (admin only). Pick:
- **For**: CA, SMT or All subjects.
- **Type**: P1 list, Correction, Strategy or Update (shown as a coloured tag).
- **Pin to top** for the current week's P1 list; unpin by deleting and reposting.
- **Free for everyone** to use a post as a teaser for non-subscribers.

Start a line with `-` to make a bullet. Users see a red badge on the Notes tab when there is a new post. Non-subscribers see the title only, with a "See plans" button.

## Plans (from v6)

- **CA**: ₹499 a month (Razorpay subscription plan). Each payment unlocks that calendar month's CA notes.
- **SMT**: one-time, valid till 11 Sep 2027 (`PASS_UNTIL`): **Precis I, II or III ₹999 each**, or **all SMT ₹2,499**. Each SMT note is tagged with its precis automatically from its chapter.
- **Full course**: ₹5,500 once, CA + all SMT.
- The CA + SMT monthly combo and the SMT monthly plan are no longer sold (existing ones keep working).
- One-time prices can be changed with secrets `SMT_PRECIS_PRICE`, `SMT_ALL_PRICE`, `PASS_PRICE` (rupees). Keep `config.js` (`once`, `pass`) showing the same numbers.
- Discount coupons apply only to CA monthly; free-access coupons work for CA, all SMT or both.

## Paid months and the full-course pass

- A monthly payment unlocks the notes of every calendar month its billing period covers, from the month it starts in. Example: paying on 13 December unlocks all December notes (including 1–12 December), and January's once it renews. Earlier months stay locked.
- Free coupons work the same way: this month up to the end of the free days.
- The **full-course pass** (₹5,500 once, MRP ₹8,500) unlocks all notes, past and new, for both subjects until 11 September 2027. Price and date live in `config.js` (`pass`) and in the `PASS_PRICE` / `PASS_UNTIL` secrets: keep them the same.
- The Mentor's Desk follows whether a subscription is active now.

## Coupon requests and feedback

- **Request a coupon** (Account): a signed-in user writes a reason (one open request at a time). Admin, Requests: **Approve** creates a one-time coupon (free days, or a discount with its Razorpay plan ID) that appears in the user's Account with an Apply button; **Decline** tells them it was not approved.
- **Send feedback** (Account) opens the user's email app addressed to the support email, with their name, ID and app version filled in.

## Notifications (new notes and mentor posts)

1. Supabase **SQL Editor**: run `backend/v5.sql`, then `backend/v5b.sql` (both are also inside `schema.sql`).
2. Supabase **Edge Functions → Deploy a new function → Via Editor**: name `notify`, paste `backend/functions/notify/index.ts`, Deploy. Leave JWT verification on.
3. App, **Admin → Notifications → Set up notifications**. The server makes the keys and keeps them in the database (the private key is readable only by the server). Nothing to copy; no secrets or config.js changes.
4. Students turn notifications on in **Account** (a reminder also shows in Notes). Every note and mentor post sends one automatically unless "Notify students" is unticked; Admin → Notifications can send a one-off message.
- "Reset notification keys" in the same screen makes a new pair; every student then has to turn notifications on again.
- Android (Chrome) works directly. iPhone needs iOS 16.4 or later and the app added to the home screen (Share → Add to Home Screen).

## Invite links and revision

- Each user has an invite link in Account (`competitivebatch.in/?ref=R…`). A new user who signs up through it is linked; when they first pay, the inviter gets 30 days of the same plan (CA + SMT for the full course), up to 6 times. Redeploy `razorpay-webhook` after v5 so rewards are given.
- Free notes have a **Share** button that makes a branded image with the user's invite link, ready for WhatsApp.
- **Mark as read** on a note schedules revisions after 3, 10 and 30 days. Due notes show in Today ("Revise today") and under "↻ Revise" in Notes. This is kept on the phone.

## Coupons

Create them in the app: **Account > Coupons** (admin only).

Every coupon **applies to** CA, SMT or the CA + SMT combo.

- **Free access** (for people you know): set the number of days, e.g. 30 or 365, and which subjects it unlocks. Make **one code per person with max uses 1** and write their name in "Given to". If a note leaks, you know whose code it was, and nobody can forward a shared code to a whole group.
- **Discount** (e.g. CA at ₹799, or the combo at ₹1,299): first create an extra plan in Razorpay at that price, copy its Plan ID, then create the coupon in the app for that plan and paste the Plan ID. The subscriber pays the discounted price every month for as long as the subscription runs.
- Subscribers enter a code under **Account > Have a coupon?** or on the subscribe screen. Free codes unlock at once; discount codes apply at checkout.

## Leaderboard

Anyone signed in can choose to join from the **Analysis** tab with an alias (shown instead of their name). Only hours recorded live on the timer count (not typed into the Log or imported from CSV), capped at 18 h a day. Saved daily totals never go down, so a new phone cannot wipe them. Their hours are compared with other subscribers who joined: rank, hours, top 10, and the hours needed to pass the next person, for this week, 30 days and all time. Only nicknames are shown, never names or numbers. Hours come from each user's own timer, so they rest on trust: treat the board as motivation, not proof.

## Watermarks and tracing a leak

- Every subscriber gets a 6-character **ID** (shown under Account).
- When a note is open on screen, their mobile number and ID are repeated across it, so a screenshot carries them too.
- **Download** saves a copy with the name, mobile and ID burnt into the image, plus a footer: "Licensed to … · Do not share". Every download is logged.
- If a note turns up in a group: read the ID off it, go to **Account > Trace a shared note**, and enter it. You get the subscriber's name, mobile, email, paid-till date and download history.
- Limits: this identifies who shared a note; it cannot stop sharing. Someone determined can crop or retype a note. The tiled marks make that tedious, which is usually enough.

## Daily routine for uploading

1. Account > Upload today's note.
2. Choose the image, add the title, date, category and priority (P1 / P2 / P3).
3. Add 1-2 likely questions and the answer structure (the "exam angle").
4. Tick *Free sample* for the occasional free note.
5. Publish. Subscribers see it at once.

## Before going live: checklist

- [ ] Every note checked against its news source (names, dates, figures).
- [ ] No government emblems, logos or official course material in any note.
- [ ] Terms of use, privacy and refund pages published; Razorpay KYC approved.
- [ ] GST and income-tax treatment confirmed with a CA.
- [ ] One full test subscription, renewal webhook and cancellation done in test mode.
- [ ] One free coupon redeemed, one discount coupon used at checkout, one leaked-ID lookup tried.
