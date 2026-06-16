# Subscription Tracker

A deployable Express and MongoDB app for tracking subscriptions, renewal dates, and recurring spend. The frontend is served from the same Node process, so deployment only needs one service.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.development.local` from `.env.example` and fill in `DB_URI` and `JWT_SECRET`.

For Google login, add `GOOGLE_CLIENT_ID` from a Google OAuth **Web application** client. Add `http://localhost:3000` to that client's **Authorized JavaScript origins** for local development.

If Google shows `Access blocked: Authorization Error`, `no registered origin`, or `Error 401: invalid_client`, check that:

- The OAuth client type is **Web application**, not Desktop, Android, iOS, or service account.
- `.env.development.local` uses the client ID, not the client secret.
- The client ID ends with `.apps.googleusercontent.com`.
- `http://localhost:3000` is listed exactly in **Authorized JavaScript origins**.
- You restarted `npm run dev` after changing `.env.development.local`.

For password reset emails, add the `SMTP_*` variables. In development, if SMTP is not configured, reset OTPs are printed in the Node terminal.

Gmail SMTP setup:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-16-character-google-app-password
SMTP_FROM="Subscription Tracker <your-gmail-address@gmail.com>"
```

Use `SMTP_SECURE=true` only with port `465`. For port `587`, keep it `false` because Gmail upgrades the connection with STARTTLS. Gmail also requires a Google App Password, not your normal Gmail password.

3. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploy

Use these service settings on Render, Railway, Fly, or a similar Node host:

- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/v1/health`
- Required environment variables: `NODE_ENV=production`, `DB_URI` or `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- Optional feature variables: `GOOGLE_CLIENT_ID`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

The app stores user accounts and subscriptions in MongoDB. Each subscription belongs to the signed-in user and is accessed with a JWT.
