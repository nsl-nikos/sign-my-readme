<div align="center">

<a href="https://signmy.ink">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/neon.svg">
    <img src="assets/sticky.svg" alt="a wall with hand drawn signatures on it, one of them is being signed again" width="100%">
  </picture>
</a>

<br>

# sign-my-readme

Let people sign your GitHub profile.

**[Get your wall](https://signmy.ink)** · **[Give it a try](https://signmy.ink/u/nsl-nikos)**

</div>

<br>

## What is it?

A wall of signatures in your GitHub readme. You send people a link, they draw their name, and it shows up on your profile. The people on the wall above are made up, [mine](#give-it-a-try) is real.


## Who can sign it?

Anyone with a GitHub account: people who use your projects, friends, whoever visits your profile. They have to log in to sign, so every name and picture on your wall is a real GitHub account and not something you typed in yourself.


## Where do they sign?

On your page, `signmy.ink/u/your-name`. You can send that link to anyone, and clicking the wall in your readme opens it too. They can draw with a mouse, a pen or a finger.


## Can they draw anything they want?

They can, but nobody sees it until you approve it. When somebody is waiting your wall says so, so you notice it on your own profile. If you hide a signature, that person can't sign your wall again.


## How do I get one?

1. Log in on [signmy.ink](https://signmy.ink) and sign your own wall first
2. Pick a theme, copy your line and paste it in your readme
3. Send your link to people, and approve the ones who sign

The line looks like this, with your name in it:

```md
[![sign my readme](https://sign-my-readme.vercel.app/u/your-name/wall.svg)](https://sign-my-readme.vercel.app/u/your-name)
```

It works in any readme. To have it on your profile you need a public repo with the same name as your account and a `README.md` in it.

The address in the line is the same site as signmy.ink, it's the one that stays the same if the domain ever changes.


## Give it a try

Click on the banner, it will send you to my wall where you can leave your signature!

<a href="https://sign-my-readme.vercel.app/u/nsl-nikos"><img alt="the wall of nsl-nikos" src="https://sign-my-readme.vercel.app/u/nsl-nikos/wall.svg" width="100%"></a>


## Good to know

- The login only reads your public profile, it can't touch your repos
- It saves your GitHub id and name, the drawing and when you signed
- You can delete your signature where you signed, and your whole wall on your wall page
- The wall shows the newest 15 signatures and counts the rest
- New signatures take up to 5 minutes to show up, GitHub keeps its own copy of the picture

<br>

---

<br>

## Themes

These are the themes available:

<table>
  <tr>
    <td width="33%" align="center">
      <img src="assets/sticky.svg" alt="the wall with sticky notes"><br>
      <b>Sticky notes</b><br>
      by <a href="https://github.com/nsl-nikos">nsl-nikos</a>
    </td>
    <td width="33%" align="center">
      <img src="assets/chalkboard.svg" alt="the wall on a chalkboard"><br>
      <b>Chalkboard</b><br>
      by <a href="https://github.com/nsl-nikos">nsl-nikos</a>
    </td>
    <td width="33%" align="center">
      <img src="assets/neon.svg" alt="the wall in neon on a brick wall"><br>
      <b>Neon</b><br>
      by <a href="https://github.com/nsl-nikos">nsl-nikos</a>
    </td>
  </tr>
</table>

You pick one on your wall page, where you can also turn off the free "sign here" spot. To use another one in a single readme, put `?theme=sticky`, `?theme=chalkboard` or `?theme=neon` after `wall.svg`. That way you can also have one for light mode and one for dark mode:

```html
<a href="https://sign-my-readme.vercel.app/u/your-name">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://sign-my-readme.vercel.app/u/your-name/wall.svg?theme=neon">
    <img alt="sign my readme" src="https://sign-my-readme.vercel.app/u/your-name/wall.svg?theme=sticky">
  </picture>
</a>
```


### Make your own theme

A theme is one file, 20 to 30 lines with the colors and the background. [How to make one](CONTRIBUTING.md), your name goes under it in the list above.


## Run it yourself

It starts with `npm install` and `npm run dev`, no database or keys needed. [How to run it or host your own](docs/hosting.md)

---

<div align="center">

[MIT](LICENSE)

</div>
