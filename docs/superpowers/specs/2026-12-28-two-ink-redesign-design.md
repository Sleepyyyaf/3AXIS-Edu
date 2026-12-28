# 3AXIS Edu redesign: two-ink print

Date: 28 December 2026
Status: approved 28 December 2026. Build plan: [two-ink redesign](../plans/2026-12-28-two-ink-redesign.md). No site code has changed yet.
Mockups: saved in [mockups](../mockups/), and on the [canvas](https://claude.ai/artifact/WXwcSPKy9SATuzF6NEeezy) (private to the project owner until shared)

## In short

The site keeps its pages and nearly all of its text. It gets a new look built on two "inks", and the two sensor demos become a Lab page with two short experiments.

- In every drawing of sound, slate is the ping going out and coral is the echo coming back.
- The same robot faces the same wall on every page. The three videos go deeper level by level. The Lab is for everyone and has no levels.
- Reading text is always dark on a light background.

## Why

The current site is clear, but its cream background, burnt orange and rounded cards could belong to any subject. The new look should explain the topic by itself, and suit a 13-year-old, a high school student, an undergraduate and the lecturer marking it.

**Goals**

- A visitor understands "sound goes out, echo comes back" from the first picture.
- Each level visibly goes deeper than the one before.
- Text is easy to read on a laptop and on a phone.
- Every page the brief requires stays: Home, Video Gallery, Interactive Learning, Reflection.

**Not part of this**

- Making the three videos.
- Dark mode, accounts, analytics or any online service.
- Rewriting the lesson content, apart from the edits listed under Pages.

**It has failed if** it looks like a toy to undergraduates, looks like homework to 13-year-olds, or stops working without internet.

## Limits

- Plain HTML, CSS and JavaScript with no libraries. It must open from a folder with no internet connection.
- File names stay the same: `index.html`, `videos.html`, `video1.html` to `video3.html`, `interactive.html`, `reflection.html`, `style.css`, `script.js`.
- Videos stay at `assets/video1.mp4` to `assets/video3.mp4`. The "Video coming soon" panel for a missing file stays.
- Roles, contributions, the team reflection and the lecturer's name stay as marked placeholders until the team writes them.

## Approaches considered

| Approach | Good | Not so good | Result |
|---|---|---|---|
| A. Blueprint | Suits measuring, easy to draw | Feels like homework at Level 1 | Not chosen |
| B. Instrument panel | Great for the demo | Weak for reading pages; knobs are awkward on phones | Not chosen |
| C. Two-ink print | Colour carries meaning; works for all ages; simple shapes | Needs care to stay readable | **Chosen** |

The first version of C used bright blue and red and was hard to read. Of three calmer schemes, slate and coral was chosen. Of three robots, the rolling robot was chosen.

## Colours

| Name | Value | Used for |
|---|---|---|
| Slate | `#4A5A78` | The ping, robot body, main buttons, selected lab, links |
| Coral | `#E9846A` | The echo, the wall, small robot details |
| Ink | `#242B38` | All reading text, floor line, outlines, footer background |
| White | `#FFFFFF` | Page background, text on slate or ink |
| Coral tint | `#FCEEEA` | Level 1 areas, mini challenge |
| Slate tint | `#ECEFF5` | Level 2 areas, unselected tabs |
| Grey tint | `#F3F4F7` | Level 3 areas, lab controls, strip under the floor line |
| Dark slate | `#36445D` | Slate buttons when the pointer is over them |

**Rules**

1. Reading text is ink on white or on a tint (12.3:1 or better). The usual minimum is 4.5:1.
2. White text is only for short labels on slate (6.9:1) and for the footer, on ink (14.2:1).
3. Coral is never a text colour, and white text never goes on coral. Both measure only 2.6:1. Ink on coral is fine (5.4:1).
4. Coral is never the only edge of a control, for the same reason.
5. Slate and coral are close in brightness (2.6:1), so colour never works alone. Pings point or curve towards the wall, echoes point or curve towards the robot, and a caption or label names them.
6. Where a ping crosses an echo the colours multiply to a dark overlap. This happens in the picture on Home and in the Level 1 page's near and far wall pictures, never behind text.

The slates, ink, grey tint and dark slate share one hue, and so do the two corals, so nothing looks off-colour beside its neighbour.

Captions say "blue-grey", because younger readers may not know the word "slate".

## Fonts

| Font | Used for |
|---|---|
| Gabarito, 700 and 800 | Headings, buttons, big lab results |
| Atkinson Hyperlegible, 400 and 700 | All other text |
| STIX Two Text, 500 | Formulas |

- The font files are saved in `assets/fonts/` with their licence files and loaded from `style.css`. Nothing loads from the internet.
- If a font fails, headings fall back to Trebuchet MS, other text to Verdana and formulas to Cambria.
- Body text is at least 17px with a line height of about 1.6, and lines stay under 75 characters.
- Text inside drawings is never smaller than 16px on screen, on phones too.
- A number and its unit or symbol stay together on one line, such as "σ = 6 cm".
- Greek letters and symbols (σ, ε, x̂, √) must be checked in the saved files, since small web fonts sometimes leave them out.

## Shared parts

**Logo.** Three arrows from one robot joint: X in coral, Y in slate, Z in ink. These are the three axes a robot moves along. In the header it sits beside "3AXIS Edu" at 44px, without letters. The large version adds X, Y and Z. On dark backgrounds Z turns white and Y turns light slate (`#8FA0C0`). The drawing is at the end of this document.

**Header.** The logo, then Home, Videos, Lab, Reflection. The current page is underlined. On narrow screens the links sit behind a "Menu" button that opens and closes, works from the keyboard and closes with Escape. If JavaScript is off, the links simply show.

**Scene.** Robot on the left, wall on the right, ink floor line. On Home, ping arcs and echo arcs fill the space between the robot and the wall and cross each other. Ping arcs are centred on the front of the robot's face, level with its eyes. Echo arcs are centred on that point's mirror image behind the wall, which is how a real echo spreads. The Lab uses two plain arrows instead (see Lab). The project owner compared both on Home and chose the arcs there. The drawing for the robot is at the end of this document.

**Shapes.** Buttons and panels have a 6px radius. No shadows and no gradients. Sections are full-width bands, not floating cards.

**Left edges.** Text lines up with the page's left margin, including inside the level switch and the first level panel. Two-column sections on Home share the same column line.

**Pointer over a control.** Slate buttons darken to dark slate, outlined buttons fill with the slate tint, and level panels underline their title. Button labels stay on one line.

**Focus.** Every link and control shows a 3px ink outline when focused, or white on dark areas. Level panels and the level switch draw it inside their edge, so a neighbour can't cover it.

**Page details.** Every page has its own title and description, a favicon made from the logo, and a 1200 × 630 preview picture of the robot and wall for shared links. The preview picture, page address and `canonical` link need the site's final web address, so they are added when the site has one.

## Pages

### Home (`index.html`)

1. Title "How robots sense the world", a short introduction, and two buttons: "Send a ping" (to the Lab) and "Watch the videos".
2. The full-width scene with the crossing arcs. It does not move; the moving version is in the Lab. Its caption is "Blue-grey is the ping going out. Coral is the echo coming back."
3. "Same robot, same wall, three depths": three joined panels linking to the level pages. Level 1 shows one big ping and one big echo. Level 2 adds the measured distance. Level 3 turns the wall into a cloud of readings under a bell curve.
4. "What a sensor does" beside the four project objectives.
5. The team: Hanif, Xiyi and Nurzhaina, each with a role, and the line "Group AXIS 3, CSC4702/CCS4702 Robotic System Development, Semester 1 2026/2027".

### Videos (`videos.html`)

Three full-width bands, one for each level, in that level's tint. Each has the video on one side, and the level, question, "Who it is for", short description and a "Read the Level N notes" button on the other. Videos stay on the same side in every band so the page is easy to scan.

Before a video plays, its frame shows that level's drawing from the Home page (saved as `assets/images/poster1.svg` to `poster3.svg`). If the video file is missing, the same drawing stays with "Video coming soon" in a strip below it.

### Level pages (`video1.html` to `video3.html`)

All three share one layout:

1. Links to Level 1, 2 and 3, with the current one underlined.
2. The question as the title, beside the video, on the level's tint.
3. One picture that explains the main idea (below).
4. Summary and key ideas, with the mini challenge and word list beside them.
5. "Work it out", a calculation question with an answer box (Levels 2 and 3 only, below).
6. "Try it yourself", with a button to the matching lab and one to the next or previous level. Levels 1 and 2 open Lab 1. Level 3 opens Lab 2.

| Level | Main picture |
|---|---|
| 1 | "A quick echo means a near wall": the robot by a near wall and by a far wall. Under each, a bar shows how long the sound takes to go out and come back, short for near and long for far. No numbers |
| 2 | "Why we divide by two": out 1 m, back 1 m, whole trip 5.83 ms, then 343 × 0.00583 ÷ 2 = 1.00 m |
| 3 | "Two doubtful readings make one better one": two bell curves and their combined, narrower curve. 104 cm (σ 6) and 98 cm (σ 3) give 99.2 cm (σ 2.7) |

The out-and-back bar at Level 1 returns at Level 2 with numbers on it, so the second page builds on the first.

At Level 3 both sensor curves are coral, because readings come from echoes. They are told apart by a dotted and a dashed outline, and the combined curve is a thick ink line. The numbers differ from the mini challenge on purpose, so the picture doesn't give away the answer.

**Work it out.** The mini challenge stays as a quick question with a hidden answer. This is a longer one that visitors solve and check on the page. Level 1 has none, because that page promises "No maths needed".

| | Level 2 | Level 3 |
|---|---|---|
| Question | The echo returns after 12 ms and the robot must stop 50 cm before the wall. How far can it drive? | One reading has σ = 6 cm. How many independent readings must be averaged to reach 1.5 cm? |
| Working | 12 ms = 0.012 s. 343 × 0.012 ÷ 2 = 2.058 m. 2.058 − 0.50 = 1.558 m | 6 ÷ √N = 1.5, so √N = 4 and N = 16 |
| Accepted | 1.55 to 1.60 metres | 16 |
| Mistakes with their own hint | Forgot the 50 cm gap (about 2.06), forgot to halve (3.62), forgot both (4.12), answered in centimetres (156) | Stopped at √N (4), took the root instead of squaring (2) |

- The answer is checked by "Check my answer" or the Enter key. The result starts with a word such as "Correct", "Close" or "Not quite", never colour alone, and is read out by screen readers.
- An empty box says "Type your answer first." Text that isn't a number says "Use a number only", with an example. A decimal comma counts as a decimal point.
- Typing a new answer clears the old result. There is no score and no limit on tries.
- "Show the working" opens the steps at any time. It sits below the answer box, so phone visitors reach the box first.
- Without JavaScript the box can't check answers, but the question and the working still show.

The mockups use shortened text. The real pages keep the full summary, key ideas and word list from the current site.

### Lab (`interactive.html`)

The page title is "Echo lab". It has two short experiments with the same robot and wall. They are not tied to an audience level. Each one says plainly what it shows.

| | Lab 1: Time an echo | Lab 2: Average the noise |
|---|---|---|
| Question | How does sound measure distance? | Can rough readings give a good answer? |
| What it shows | A robot can measure distance without touching anything | Many rough readings can make one good answer |
| Picture | One arrow out ("Ping"), one arrow back ("Echo"), and the distance | A dot for each reading, a line at the average, and the close-up ruler |
| Controls | Distance, Send a ping | Distance, noise σ, Take 1, Take 10, Clear |
| Result | "1.00 m away", then the echo time and 343 × time ÷ 2 | "180.6 cm, give or take 2.5" (σ/√N), the number of readings and the true distance |

**Explanation.** Under the controls, each lab has two short parts:

- "What this lab shows": the claim in one bold sentence, then why it is true.
- "Try this": three steps that let the visitor check the claim. In Lab 1, doubling the distance doubles the echo time. In Lab 2, going from 10 to 40 readings halves the "give or take" number.

**The signal in Lab 1**

- Still picture: two straight arrows and nothing else. The labels are hidden when the wall is too close to fit them.
- Sending: a bold arc with two thinner ones behind it travels to the wall, drawing the ping arrow as it goes. The wall dents and springs back. Then the echo returns, drawing its own arrow. A ring spreads from the robot's antenna when it arrives.
- While it moves, the labels are hidden and the finished ping arrow fades to 30%, so the moving signal is always the clearest thing.
- The result area says "Ping going out", then "Echo coming back". These two messages are not read out by screen readers; the result is.
- The trip lasts 1 second plus 6 ms for every cm, so a far wall visibly takes longer.
- One ping plays by itself when Lab 1 opens. Using any control stops it. It does not repeat.

**Behaviour**

- The two labs are a set of radio buttons, so arrow keys work. Lab 1 is selected first.
- `interactive.html#echo` and `#noise` open Lab 1 and Lab 2. The Level 3 page's old `#noise-demo` link changes to `#noise`.
- Distance runs from 10 to 300 cm in steps of 1 and starts at 100. Noise runs from 1 to 20 cm and starts at 8.
- Distance, noise and any readings stay the same when the lab changes.
- Moving either slider clears old readings, because they no longer match the settings. This keeps the behaviour of the recent slider fix.
- With no readings, Lab 2 says "No readings yet" and Clear is disabled. At most the latest 200 readings are kept.
- During a ping the button says "Listening" and turns pale, and the button, distance slider and lab switch ignore input until it finishes. They stay focusable, so keyboard users don't lose their place.
- If the visitor's device asks for reduced motion, nothing moves and the result appears at once.
- Results are announced to screen readers when a ping or set of readings finishes, not while a slider is moving.

**Close-up of the readings.** In Lab 2, a ruler under the scene shows 40 cm either side of the true distance, with the dots, the true distance and the average. At low noise the dots in the main scene sit almost on top of each other, so the spread would be invisible without it. A reading outside the ruler is drawn at its edge, but its real value still counts in the average. Marks below 0 cm are left blank, since a distance can't be negative.

### Reflection (`reflection.html`)

A quiet page for reading. The robot appears once, standing on the line under the title.

1. Title and a one-sentence introduction, with the robot on the right.
2. "Why we made this": heading on the left, text on the right.
3. "How we adapted for each audience": the same heading and text layout, then three joined panels in the level tints. Each lists Language, Maths and Activity.
4. "What we learned": a marked placeholder until the team writes it.
5. Acknowledgements beside References, on the grey tint.

The three panels replace the current table. They hold the same content, read in a sensible order with a screen reader, and stack on a phone without sideways scrolling.

## Phones

- Everything becomes one column below about 760px, and nothing scrolls sideways at 320px wide.
- Long words in titles, such as "acknowledgements", must fit at 320px wide.
- The scenes are redrawn for narrow screens (about 390 × 330 on Home), not shrunk, so labels stay readable. The Lab switches to its narrow drawing (640 × 420) below 900px, because labels in the wide one get too small on tablets.
- Buttons, links in the menu and slider handles have a touch area of at least 44px.

## How we will know it works

1. Every page opens from the folder with the internet off, with the right fonts and no console errors.
2. Lab 1 gives 1.75 ms at 30 cm, 5.83 ms at 100 cm and 17.49 ms at 300 cm.
3. Changing distance or noise after taking readings clears the dots, the average and the count.
4. Every control works with the keyboard alone, with a visible focus outline.
5. Pages are checked at 320, 375, 768 and 1280px wide, at 200% zoom, and with reduced motion on.
6. Text colours meet the figures under Colours.
7. Missing videos still show "Video coming soon".
8. The ping animation runs smoothly (about 60 frames a second) on a normal laptop and on a real phone.

## Choices made while writing this, please check

- The page is called "Echo lab", and the two experiments are "Time an echo" and "Average the noise".
- The close-up ruler in Lab 2 is new.
- The mockup shows only "Take 10 readings". The real page also has "Take 1" and "Clear".
- The labs start at 180 cm in the mockups and at 100 cm on the real page.
- The Reflection page's comparison table becomes three panels.
- Each video shows its level drawing until it plays.

## Needed before building

- Permission to download the three font families into the project.
- The site's final web address, if it will be online. Without one, shared links have no preview picture.
- From the team, at any time: member roles and contributions, the reflection text, the lecturer's name and the videos.

## The robot drawing

The waves start from (150, 8), the front of the face, and the wheel touches the floor at y = 156.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -70 160 228" role="img" aria-label="Rolling robot">
  <path d="M84 -28L76 -54" stroke="#242B38" stroke-width="5" fill="none"/>
  <circle cx="75" cy="-58" r="9" fill="#E9846A"/>
  <rect x="72" y="36" width="24" height="30" fill="#242B38"/>
  <path d="M112 78Q138 84 143 62" stroke="#242B38" stroke-width="12" stroke-linecap="round" fill="none"/>
  <circle cx="144" cy="58" r="10" fill="#E9846A"/>
  <path d="M64 56H104A20 20 0 0 1 124 76V92A20 20 0 0 1 104 112H64A20 20 0 0 1 44 92V76A20 20 0 0 1 64 56Z" fill="#4A5A78"/>
  <path d="M48 76Q22 80 18 104" stroke="#242B38" stroke-width="12" stroke-linecap="round" fill="none"/>
  <circle cx="18" cy="108" r="10" fill="#E9846A"/>
  <circle cx="84" cy="127" r="25" fill="#242B38"/>
  <circle cx="84" cy="127" r="26" fill="none" stroke="#242B38" stroke-width="6" stroke-dasharray="5.83"/>
  <circle cx="84" cy="127" r="12.8" fill="#E9846A"/>
  <circle cx="84" cy="127" r="4.6" fill="#FFFFFF"/>
  <rect x="34" y="-32" width="116" height="80" rx="26" fill="#4A5A78"/>
  <rect x="62" y="-16" width="88" height="48" rx="22" fill="#242B38"/>
  <circle cx="88" cy="8" r="14" fill="#FFFFFF"/>
  <circle cx="91.1" cy="8" r="6.7" fill="#242B38"/>
  <circle cx="125" cy="8" r="14" fill="#FFFFFF"/>
  <circle cx="128.1" cy="8" r="6.7" fill="#242B38"/>
  <circle cx="36" cy="8" r="17" fill="#242B38"/>
  <circle cx="36" cy="8" r="9" fill="#E9846A"/>
</svg>
```

## The logo drawing

```svg
<svg width="72" height="66" viewBox="0 1 48 44" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 29L24.0 13.5" stroke="#242B38" stroke-width="6.8"/>
  <path d="M30.6 13.5L24.0 4.0L17.4 13.5Z" fill="#242B38" stroke="#242B38" stroke-width="2" stroke-linejoin="round"/>
  <path d="M24 29L37.4 36.8" stroke="#E9846A" stroke-width="6.8"/>
  <path d="M34.1 42.5L45.7 41.5L40.7 31.0Z" fill="#E9846A" stroke="#E9846A" stroke-width="2" stroke-linejoin="round"/>
  <path d="M24 29L10.6 36.8" stroke="#4A5A78" stroke-width="6.8"/>
  <path d="M7.3 31.0L2.3 41.5L13.9 42.5Z" fill="#4A5A78" stroke="#4A5A78" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="24" cy="29" r="6.6" fill="#242B38"/>
  <circle cx="24" cy="29" r="2.5" fill="#FFFFFF"/>
</svg>
```
