# Anime House: make the site match this folder

This folder is the approved design (version D). My project has an older version of the site.
`previews/glass-preview.jpg` shows how it should look.

## How to work
1. Inspect my project first and tell me your plan. Wait for my OK before changing files.
2. Make targeted changes and keep my other edits. Plain HTML, CSS and JavaScript,
   no new framework or backend.
3. If my `config.js` already has a Google Sheet link, keep it.
4. Do not deploy until I say so.

## Pages
Home, About, Hall of Fame, Community, Events, Gallery. The menu and footer repeat in each HTML file.

## Design
- Animated torii forest behind every page, including the hero: `forest.js`, `forest.css`,
  `assets/forest.mp4`, `forest.webm`, `forest.webp`. Muted and looping. Still image for
  reduced motion or data saver.
- The brick wall stays in front of the forest, with Nana Kwesi (the flag bearer) standing on it.
- Desktop: ANIME (cream) on his left, HOUSE (gold) on his right. Phone: both on one line above the flag.
- Clear frosted crystal glass on the top bar, eyebrow tags, hero tagline, character cards, all
  text boxes and footer (`glass.css`).
- Executive cards use the cut-out images `assets/character-1-cut.webp` to `-5-cut.webp`. The old
  brick-background crops are no longer used. These files are already cut out, so copy them as they
  are. Do not cut, crop or edit the characters yourself.
- Stylesheets load in this order: `styles.css`, `lettering.css` (Home only), `pages.css`,
  `street.css`, `forest.css`, `cinema.css`, `glass.css`. Every `<body>` keeps `class="bg-full"`.

## Content
- Home: hero, moving strip, Executives, Events (and Announcements when present), footer.
- Executives: Tiablem, Ms. Psycho, Flash, Mary, and one labelled "Executive".
  Nana Kwesi is NOT listed there.
- No "The original wall" section on Home. The artwork stays on the Gallery page.
- Community: copy the WhatsApp links exactly from `community.html`. Artlab has none yet.
- Keep the 18+ group, its confirmation prompt, and the Demi R18+ Hall of Fame card.

## Google Sheets
`config.js` holds the sheet link (empty until I have it). `sheets.js` reads these tabs and
keeps the built-in content if a tab is missing or empty. Headings in row 1 must match:

| Tab | Headings |
|---|---|
| Groups | Name, Description, Link |
| Events | Title, Date, Description |
| Announcements | Title, Message, Date |
| HallOfFame | Title, Role, Names, Tag |
| About | Title, Text (the row titled Intro is the top paragraph) |
| Executives | Name, Image |

Show sheet values with `textContent` only and accept only https links.

## Check before saying it is done
- Test all six pages at 1920x929, 1440x810 and 390x844.
- No console errors and no sideways page scroll.
- The video plays, the menu works, and the hero scroll effect works.
- The words ANIME HOUSE are not covered by the flag.
- Every group link opens the right address.
- Do not recolour or redraw any character. Do not publish `previews/` or the `.xlsx` file.
