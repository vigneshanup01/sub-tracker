# Subscription Tracker

A deployable Express and MongoDB app for tracking subscriptions, renewal dates, and recurring spend. The frontend is served from the same Node process, so deployment only needs one service.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.development.local` from `.env.example` and fill in `DB_URI` and `JWT_SECRET`.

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
- Required environment variables: `NODE_ENV=production`, `DB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`

The app stores user accounts and subscriptions in MongoDB. Each subscription belongs to the signed-in user and is accessed with a JWT.
