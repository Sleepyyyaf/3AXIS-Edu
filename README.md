# 3AXIS Edu

Educational robotics website for CCS4702-2 Robotic System Development by group AXIS 3.

## Open the site

Double-click `index.html`. Everything except the videos works without the internet.

## The videos

They are on YouTube and must be set to Public or Unlisted there. To change one, replace the ID after `/embed/` in both `videos.html` and that level's page.

YouTube's player only works when the site is on a web server. If you double-click the pages instead, each video becomes a drawing that links to YouTube. To see the players on your own computer, run this and open http://localhost:8000:

```bash
python3 -m http.server
```

## Where things are

| File | What it does |
|---|---|
| `*.html` | The seven pages |
| `style.css` | All colours, fonts and layout |
| `logic.js` | The lab sums and answer checking |
| `script.js` | The menu, video links, answer boxes and the lab |
| `assets/fonts/` | The fonts, with their licences |
