# steezy christmas

A tiny pixel-art skiing game. Get Maggie down the mountain, dodge the locals,
and see what Santa is up to in the workshop.

Plain HTML, CSS and JavaScript. No libraries, no build step, no server.

## Put it online with GitHub Pages

1. On GitHub, make a new **public** repository, for example `maggies-christmas`.
2. Choose **Add file > Upload files** and drag in everything from this folder:
   `index.html`, `README.md`, and the `assets`, `css` and `js` folders.
   `index.html` must sit at the top level of the repository, not inside another folder.
3. Commit the files.
4. Go to **Settings > Pages**. Under **Build and deployment**, pick
   **Deploy from a branch**, then branch **main** and folder **/ (root)**, and save.
5. After a minute or two the game is live at
   `https://YOUR-USERNAME.github.io/maggies-christmas/`

A public repository and its page can be seen by anyone who has the link.

(`.nojekyll` is an optional, empty file. If your computer hides it, don't worry about it.)

**To play it on your own computer**, just double-click `index.html`.

## Controls

| | Keyboard and mouse | Phone |
|---|---|---|
| Ski | Left / Right, or A / D | Hold the left or right side of the screen |
| Start, enter, dance again | Space, Enter, or click | Tap the button |
| Ski again | R in the workshop, or click | Tap the button |
| Sound on / off | M, or click the speaker | Tap the speaker |

**On an iPhone:** sound starts after the first tap; check the volume is up. For a full-screen
version, open the page in Safari and choose **Share > Add to Home Screen**.

## Changing things

After editing, change `?v=2` to `?v=3` (and so on) throughout `index.html`, so phones fetch the new files.

| I want to change... | Look in |
|---|---|
| Santa's message, and his goodbye | the top of `js/scene-workshop.js` |
| The start screen, "SHABOOYAH!", what's on the slope | `js/scene-ski.js` |
| The village | `js/scene-village.js` |
| How the characters look | `js/sprites.js` |
| Colours and lettering | `js/gfx.js` |
| The music (it's written as note names) | `js/audio.js` |
| Buildings, mountains, the workshop room | `js/scenery.js` |

All of the art and all three tunes were made for this game.
