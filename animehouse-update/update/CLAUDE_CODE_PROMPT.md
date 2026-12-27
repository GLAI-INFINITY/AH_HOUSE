# Anime House update: motion effects, black lacquer and gold style, emoji charms

I have added a folder `update/` (unzipped) with new files. Copy them into the site. Do not rewrite or recreate them.

1. Copy to the site root: `royal.css`, `effects.css`, `effects.js` (replace any that already exist).
2. Copy to `assets/`: `cardo-regular.woff`, `cardo-bold.woff`.
3. In all six HTML pages (skip any line that is already there):
   - after the last stylesheet link, have these two in this order:
     `<link rel="stylesheet" href="effects.css">`
     `<link rel="stylesheet" href="royal.css">`
   - add `<script src="effects.js"></script>` as the last script before `</body>`.
4. In `data/hall.js`, on the "Website Creator" card, change the name `AB` to `Chris Infinity`.
5. In `config.js`, make sure the Google Sheet link is set:
   `window.SHEET = 'https://docs.google.com/spreadsheets/d/1f-XPv9c1q8BUagM24hdZYvAAXHR6ucBtnO7STxCrm50/edit';`
6. Change nothing else. Keep all content and links.

If any file is missing, or copying is blocked, stop and tell me. Do not write your own versions.

## Check
- Cards are dark with a thin gold double frame, and the text is in Cardo.
- Hall of Fame: 16 cards, each with its own moving emoji.
- Community: each group card has its own moving emoji; the 18+ group still asks for confirmation.
- Petals, card rise and tilt, title reveal, Executives spotlight and the red page transition work.
- No console errors and no sideways scroll on phone width.

Do not deploy until I say so.
