# Christmas Photo Booth

Green-screen photo booth that runs in Safari on an iPad (and on guests' phones via QR code).
Live site: https://andyrichus.github.io/christmas-photo-booth/

- `index.html` – the booth (4-shot quad, face stickers, real photo backdrops)
- `album.html` – Christmas 2026 album; `album.html?tv` = TV slideshow
- `photo.html` – single-photo download page (what the QR code opens)
- `sign.html` – printable QR sign for guests' phones
- `config.js` – Cloudinary settings for the album

## Album setup (Cloudinary, free)
1. Sign up at cloudinary.com; note the **Cloud name**.
2. Settings → Upload → Upload presets → Add: name `booth`, Signing mode **Unsigned**, tag `christmas2026`.
3. Settings → Security → Restricted media types → **uncheck Resource list**.
4. Put the cloud name in `config.js`.

## TV slideshow (Vizio SmartCast: AirPlay / Chromecast)
Open `album.html?tv` on a laptop or phone (not the booth iPad), then AirPlay or Cast it to the TV.
