# Payment Intent Frontend

This is a frontend-only Next.js app for the SWYFT `create setup intent (save card)` flow shown in your API collection.

## What it does

- Accepts a `serviceRequestId`
- Calls your existing backend `POST /service-requests/{serviceRequestId}/setup-intent` directly from the browser
- Receives Stripe `clientSecret` and `publishableKey`
- Uses Stripe Elements to save the card from the browser

## Environment

Copy `.env.example` to `.env.local` and fill in your backend base URL if you want:

```bash
NEXT_PUBLIC_BACKEND_BASE_URL=https://your-api-base-url
```

You can also type the base URL and token directly into the UI for testing.

Because this is frontend-only, any bearer token entered in the page is used in the browser request. Make sure your backend allows this flow and is configured for CORS.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
