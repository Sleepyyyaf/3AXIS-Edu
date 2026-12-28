# 3AXIS Edu

Educational robotics website for CCS4702-2 Robotic System Development by group AXIS 3.

## Open the site

Double-click `index.html`. Everything it needs is in this folder, so it works without the internet.

## Add the videos

Save them as `assets/video1.mp4`, `assets/video2.mp4` and `assets/video3.mp4`. Until then each page shows its drawing with "Video coming soon".

## Run the checks

You need Node.js. There is nothing to install.

```bash
node --test tests/*.test.js
```

## Where things are

| File | What it does |
|---|---|
| `*.html` | The seven pages |
| `style.css` | All colours, fonts and layout |
| `logic.js` | The lab sums and answer checking |
| `script.js` | The menu, missing videos, answer boxes and the lab |
| `assets/fonts/` | The fonts, with their licences |
| `docs/superpowers/` | The design, the build plan and the mockups |
