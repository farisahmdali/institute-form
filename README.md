# Course Registration Payment Form

Production-ready Next.js App Router course registration flow with MongoDB, Mongoose, Tailwind CSS, and PayU Hosted Checkout.

## Features

- Student registration form at `/register`
- Required frontend and backend validation
- MongoDB persistence through Mongoose
- Pending, paid, and failed payment states
- Server-side PayU request hash generation
- Server-side PayU response hash verification
- Duplicate paid-registration protection by email and phone
- PayU callback routes for success and failure

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Mongoose
- MongoDB
- PayU Hosted Checkout
- Zod
- Vitest

## Environment Variables

Copy `.env.example` to `.env` and fill the values:

```bash
cp .env.example .env
```

Required variables:

```env
DATABASE_URL="mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/course-registration?retryWrites=true&w=majority"
PAYU_KEY="your_test_merchant_key"
PAYU_SALT="your_test_merchant_salt"
PAYU_BASE_URL="https://test.payu.in/_payment"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
REGISTRATION_FEE_INR="500.00"
PAYU_PRODUCT_INFO="Course Registration Fee"
```

For production, set `PAYU_BASE_URL` to PayU's production payment endpoint and set `NEXT_PUBLIC_APP_URL` to your deployed HTTPS origin.

## Local Setup

```bash
npm install
npm run db:indexes
npm run dev
```

Open `http://localhost:3000/register`.

## PayU Flow

1. Student submits `/register`.
2. `POST /api/register` validates data and stores `PENDING_PAYMENT`.
3. `POST /api/payu/initiate` creates a transaction ID, stores the amount, generates a SHA-512 PayU hash, and returns hosted checkout fields.
4. Browser submits a hidden HTML form to PayU.
5. PayU posts back to:
   - `POST /api/payu/success`
   - `POST /api/payu/failure`
6. Backend verifies the PayU reverse hash before updating the registration.
7. Successful verified payments become `PAID`; failed verified payments become `FAILED`.

## Database Notes

Run this once per database to sync the Mongoose indexes, including the partial unique indexes for paid registrations:

```bash
npm run db:indexes
```

Those indexes enforce only one `PAID` registration per email and phone while still allowing unpaid retries. Mongoose will create the collection when the first registration is saved.

## Validation Rules

- Full name is required.
- Email must be valid.
- Phone number must be exactly 10 digits.
- Alternative phone number must be exactly 10 digits.
- Education qualification is required.
- Terms and conditions must be accepted.

## Security Notes

- `PAYU_KEY` and `PAYU_SALT` are only used on the server.
- The app never trusts PayU callback status until the response hash is verified.
- Payment success also checks transaction ID, merchant key, and amount.
- `REGISTRATION_FEE_INR` has no hardcoded fallback. Missing or invalid values fail payment creation clearly.

## Useful Commands

```bash
npm run lint
npm run test
npm run build
```

## Routes

- `GET /register`
- `GET /payment/success`
- `GET /payment/failure`
- `POST /api/register`
- `POST /api/payu/initiate`
- `POST /api/payu/success`
- `POST /api/payu/failure`
