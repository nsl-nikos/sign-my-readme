# Run it or host your own

## On your machine

```bash
npm install
npm run dev
```

No database and no GitHub keys needed. Logging in asks for a name, `demo` already has a wall with two signatures waiting. Everything is saved in `.data`, delete the folder to start over.

## On a server

Works on Vercel or anywhere Next.js runs.

1. Run [`db/schema.sql`](../db/schema.sql) on a Postgres database. On Supabase that's the SQL editor, and the url you need is the transaction pooler one. Run it again after an update, it only adds what is missing
2. Make a GitHub [OAuth app](https://github.com/settings/developers) with `https://your-site/api/login/callback` as the callback url
3. Fill in the values from [`.env.example`](../.env.example)

Free Supabase projects get paused after about a week with almost no visits. They send an email before that, opening the project in the dashboard is enough.
