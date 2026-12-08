# Happy Birthday

A small birthday site: a greeting, wishes revealed one at a time, then an album of photos and videos. Everything you would want to change lives in [`js/config.js`](js/config.js).

## Preview

From this folder:

```bash
python3 -m http.server 5173 --bind 127.0.0.1
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). A local server matters for video. Opening the file directly can block media in some browsers. If you edit `js/config.js` and the page does not change, reload it while holding Shift.

While you are filling the album, add `?edit=1` to the address. Empty slots appear, with the filename each one expects. Remove `?edit=1` before you share the link. The shared page only shows slots that have a file.

Older addresses still work: `cause.html` opens the wishes, and `last.html` opens the album.

## Change the words

In `js/config.js`:

- `recipient.name` is the name on the cover, in the title, and wherever a line contains `{name}`.
- `landing` is the first screen.
- `wishes.items` is the list revealed by the button. Each wish can have `emoji`, `text`, and an optional `image`.
- `finale` is the closing note. Its button returns to the first screen.

## Photos and videos

The album allows **15 photos** and **5 videos**. Those caps are `limits.photos` and `limits.videos`. Entries past the cap are ignored.

The lists are already there:

- `gallery.photos` has 15 entries. The first three point at the portraits in `media/photos/`.
- `gallery.videos` has 5 entries, ready to fill.

A photo:

```js
{
  src: "media/photos/04.jpg",
  alt: "What is in the picture, for someone who cannot see it.",
  title: "A short title",
  caption: "A line about this one."
}
```

A video:

```js
{
  src: "media/videos/01.mp4",
  poster: "media/photos/01.jpg",
  title: "A short title",
  caption: "A line about this clip."
}
```

`poster` is optional. It is the still frame shown before play.

Leave `src` as `""` to hide a slot. Set `enabled: false` to hide a slot and keep its text. Paths have no leading slash (`media/photos/04.jpg`, not `/media/photos/04.jpg`) so the site still works when it is published in a project folder.

You can also drop numbered files and set `gallery.discover` to `true`. Empty slots then look for:

| Slot | Photo | Video |
| --- | --- | --- |
| 1 | `media/photos/01.jpg` | `media/videos/01.mp4` |
| 15 | `media/photos/15.jpg` | — |
| 5 | — | `media/videos/05.mp4` |

`gallery.photoExtensions` and `gallery.videoExtensions` are the suffixes that search tries, in order. Prefer MP4 (H.264) for video so it plays on phones. Keep clips reasonably small; GitHub rejects files over 100 MB.

Wish images are separate from the 15 gallery photos. They live under `media/wishes/` and are set on each wish.

## Colours

`theme` in the config overrides the colours from `css/styles.css`: `accent`, `accentDeep`, `ink`, `paper`, and `muted`.

## Publish

Push the repository and turn on GitHub Pages for this branch. The site is static: `index.html`, `css/`, `js/`, and `media/`. No build step.

## Layout

```
index.html        the site
js/config.js      names, copy, photos, videos
js/media.js       the 15 / 5 slot rules
js/app.js         pages, album, and player
css/styles.css    presentation
media/photos      photo files
media/videos      video files
media/wishes      images attached to wishes
cause.html        sends people to the wishes
last.html         sends people to the album
```
