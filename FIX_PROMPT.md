# Fix: use the real files from version-d

Your last run could not find the forest video or cut-out characters, and you wrote your own
versions of some files. The originals are in the `version-d/` folder. Replace yours with them.

First check that `version-d/assets/forest.mp4` exists. If it does not, stop and tell me.
Do not create substitutes for any missing file.

1. Tell me your plan and which of my files will be overwritten. Wait for my OK.
2. Copy these from `version-d/`, byte for byte, over your versions:
   - all `.html` files
   - all `.css` files
   - all `.js` files, including `data/hall.js` (keep my `config.js` if it has a sheet link)
   - the whole `assets/` folder
3. Do not rewrite, merge or "improve" these files. `forest.js` only plays the video.
   It has no GSAP parallax and generates no torii gates.
4. The Hentai 18+ group is already in `community.html` and the Demi R18+ card is already in
   `data/hall.js`. They do not need the Google Sheet.
5. If I had edits of my own in an overwritten file, list them and ask me before re-adding them.
6. Test all six pages at 1920x929, 1440x810 and 390x844: video plays, cut-out characters show,
   menu and hero scroll work, group links open, no console errors, no sideways scroll.
7. Tell me honestly what you could not test. Do not deploy.
