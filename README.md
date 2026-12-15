<div align="center">

<img src="assets/sticky.svg" alt="a wall of sticky notes with signatures on them, one of them is being signed again" width="100%">

<br>

# sign-my-readme

A guestbook for your GitHub readme, signed by hand.

**[Get yours](https://signmy.ink)** · **[Make a theme](CONTRIBUTING.md)**

</div>

<br>

Everyone gets their own wall. You put yours in your own readme, and the people who visit it can sign it. The wall above is an example, the people on it are made up.


## How it works

1. You log in on [signmy.ink](https://signmy.ink) and get your wall
2. You paste one line in your readme, and the wall shows up there
3. Ana visits your profile, clicks the wall and draws her name
4. You approve it, and Ana is on your wall with her profile picture

You can't draw inside a GitHub readme, so clicking the wall opens your page on signmy.ink. On that page every signature opens the GitHub profile of who made it.


## Sign mine

This one is real. Click it and leave your name.

[![the wall of nsl-nikos](https://sign-my-readme.vercel.app/u/nsl-nikos/wall.svg)](https://sign-my-readme.vercel.app/u/nsl-nikos)


## Get yours

1. Log in on [signmy.ink](https://signmy.ink)
2. Paste your line in your profile readme, or in any project

```md
[![sign my readme](https://sign-my-readme.vercel.app/u/your-name/wall.svg)](https://sign-my-readme.vercel.app/u/your-name)
```

No profile readme yet? Make a public repo with the same name as your account and add a `README.md` to it, GitHub shows it on your profile.

Nothing goes up before you approve it. When somebody is waiting your wall says so, so you see it on your own profile. Hiding a signature also stops that person from signing again.

New signatures take up to 5 minutes to show up, GitHub keeps its own copy of the picture.


## Themes

| Chalkboard | Neon |
|---|---|
| <img src="assets/chalkboard.svg" alt="the same wall on a chalkboard"> | <img src="assets/neon.svg" alt="the same wall in neon on a brick wall"> |

| Name | `?theme=` | By |
|---|---|---|
| Sticky notes | `sticky` | [nsl-nikos](https://github.com/nsl-nikos) |
| Chalkboard | `chalkboard` | [nsl-nikos](https://github.com/nsl-nikos) |
| Neon | `neon` | [nsl-nikos](https://github.com/nsl-nikos) |

Pick one on your wall page. Or use two, one for dark mode and one for light:

```html
<a href="https://sign-my-readme.vercel.app/u/your-name">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://sign-my-readme.vercel.app/u/your-name/wall.svg?theme=neon">
    <img alt="sign my readme" src="https://sign-my-readme.vercel.app/u/your-name/wall.svg?theme=sticky">
  </picture>
</a>
```

A theme is one file, 20 to 30 lines. [Make one](CONTRIBUTING.md) and your name goes in the table.


## Good to know

- The login only reads your public profile, it can't touch your repos
- It saves your GitHub id and name, the drawing and when you signed
- You can delete your signature where you signed, and your whole wall on your wall page
- The wall shows the newest 15 signatures and counts the rest
- If someone has animations turned off on their system, the wall stays still

---

<div align="center">

[Run it or host your own](docs/hosting.md) · [MIT](LICENSE)

</div>
