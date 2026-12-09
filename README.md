# Birthday surprise for Bangaram

No framework or build step is required. Do not open `index.html` directly as a `file://` URL; browsers may block the song and video that way.

In PowerShell, start the server from this website folder and leave that window open:

```powershell
Set-Location "C:\Users\sanga\OneDrive\Desktop\snake pops"
py -m http.server 8000
```

Then open `http://localhost:8000`. If port 8000 is already in use or shows an empty page, stop the old server with Ctrl+C and restart it on another port, for example `py -m http.server 8001`, then open `http://localhost:8001`.

## Personalize the surprise

At the top of `script.js`, edit the `CONFIG` object:

- `birthdayDate` is set to `31/12/2006`; edit it in `DD/MM/YYYY` format if needed.
- Replace the example text in `letterLines` with your own short lines.
- Change `captions` as desired. Leave an entry as an empty string for no caption.
- Update the media filenames only if you use different paths.

## Media files

Use this folder structure and filenames:

```text
index.html
style.css
script.js
README.md
images/
  photo1.jpg
  photo2.jpg
  photo3.jpg
  photo4.jpg
  photo5.jpg
  photo6.jpg
  photo7.jpg
  photo8.jpg
  photo9.jpg
  photo10.jpg
videos/
  memory.mp4
audio/
  song.mp3
```

The slideshow displays the 10 photos first and the video last. The pink Play Music button and the first click or tap start the looping background song; the same button pauses or resumes it. The background song pauses while the memory video plays and resumes when the video is paused or ends.

After unlocking, the Back button and the phone/browser Back action move through the surprise steps without returning to the lock screen. Leaving the memories page pauses the video and resumes the background song.
