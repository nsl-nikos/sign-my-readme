<div align="center">

<img src="assets/sticky.svg" alt="a wall of sticky notes with signatures on them, one of them is being signed again" width="100%">

<br>

# sign-my-readme

A guestbook for your GitHub readme, signed by hand.

</div>

<br>

People click the picture in your readme, draw their name and log in with GitHub. You approve it and it goes on the wall. The wall is always full, one signature at a time gets wiped and signed again.

The names above are made up, they come with the project so there is something to look at.


## Get one

1. Log in on SITE_URL
2. Paste the line from your wall in any readme

```md
[![sign my readme](SITE_URL/u/your-name/wall.svg)](SITE_URL/u/your-name)
```

Signatures wait until you approve them. Hiding one also stops that person from signing again. New ones take up to 5 minutes to show up in the readme, GitHub keeps its own copy of the picture.


## Themes

| Chalkboard | Neon |
|---|---|
| <img src="assets/chalkboard.svg" alt="the same wall on a chalkboard"> | <img src="assets/neon.svg" alt="the same wall in neon on a brick wall"> |

You pick one on your wall page, or add `?theme=` to the picture. With two of them it follows light and dark mode:

```html
<a href="SITE_URL/u/your-name">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="SITE_URL/u/your-name/wall.svg?theme=neon">
    <img alt="sign my readme" src="SITE_URL/u/your-name/wall.svg?theme=sticky">
  </picture>
</a>
```

| Name | `?theme=` | By |
|---|---|---|
| Sticky notes | `sticky` | [nsl-nikos](https://github.com/nsl-nikos) |
| Chalkboard | `chalkboard` | [nsl-nikos](https://github.com/nsl-nikos) |
| Neon | `neon` | [nsl-nikos](https://github.com/nsl-nikos) |

A theme is one file, 20 to 30 lines. [Make one](CONTRIBUTING.md), your name goes in the table.


## Run it on your machine

```bash
npm install
npm run dev
```

No database and no GitHub keys needed. Logging in asks for a name, `demo` already has a wall with two signatures waiting. Everything is saved in `.data`, delete the folder to start over.


## Host your own

Works on Vercel or anywhere Next.js runs.

1. Run [`db/schema.sql`](db/schema.sql) on a Postgres database, the free Supabase one is enough
2. Make a GitHub [OAuth app](https://github.com/settings/developers) with the callback `https://your-site/api/login/callback`
3. Fill in the values from [`.env.example`](.env.example)


## What it saves

- Your GitHub id and name, the drawing, and when you signed
- The login only reads the public profile, the GitHub token is used once and not saved
- You can delete your signature on the page where you signed, and your wall on your wall page


## Good to know

- The picture is one SVG, 30 to 100 KB, with no scripts in it
- It shows the newest 15 signatures and counts the rest
- If someone has animations turned off on their system, the wall stays still

---

<div align="center">

[MIT](LICENSE)

</div>
