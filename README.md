# JAMB+

JAMB+ is a complete JAMB preparation SaaS demo built for the Ilorin Stripe Buildathon 2026, Track 1.

## Problem

JAMB candidates often use separate sources for lessons, past questions, CBT practice, teacher guidance and study plans.

## Solution

JAMB+ brings videos, past questions, CBT practice, teachers and rule-based study recommendations into one dashboard.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env` and add only a Stripe test secret key:

```env
STRIPE_SECRET_KEY=sk_test_your_test_key_here
PORT=3000
```

Use test mode only. Never add or commit a live Stripe key.

## Test payment

1. Open the landing page and sign up.
2. Click `Subscribe for ₦2,000`.
3. In Stripe Checkout, use card `4242 4242 4242 4242` with any future expiry, CVC and postcode.
4. On success, JAMB+ redirects to the dashboard and sets `jambplus_paid=true` in localStorage.

To test declined or canceled payment, use an appropriate Stripe test decline card or close/cancel Checkout.

To reset access: open browser developer tools and remove `jambplus_paid` from localStorage.

## Demo quiz

From the dashboard, start **Demo Quiz**. It contains 8 JAMB-style questions: 2 each in English, Maths, Chemistry and Biology. The timer is 8 minutes.

The results page shows a total score and classifies each subject as WEAK (0 or 1 correct) or STRONG (2 correct). The rule-based engine recommends a textbook, topic and 2 videos for weak areas.

## What is real vs simulated

- Real: Express server, Stripe test Checkout session, static dashboard, localStorage account/demo payment state, quiz scoring and rule-based recommendations.
- Simulated: account passwords in localStorage, paid status after Stripe success redirect, PDF content, YouTube embeds and WhatsApp numbers.
- AI: rule-based for this demo, not a machine-learning or external AI service.

## Stripe access control

A successful checkout redirects to `dashboard.html?success=true` and unlocks the dashboard features in localStorage. This is demo-only access control and must be replaced by verified server-side payments and a database in production.
