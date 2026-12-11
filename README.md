# Horology Planisphere

**The Enchanted Celestial Clock** is a five-chapter fantasy puzzle adventure set inside an ancient astronomical pocketwatch. Align its star wheels, operate the escapement, and guide a beam of celestial light through enchanted mirrors to awaken every star and open the portal.

Play online: [GitHub Pages](https://yash21-jarvis.github.io/Horology_Planisphere/) _(enable Pages for this repository to publish the game)._

## Features

- Five hand-designed, data-driven chapters, from the quiet Forgotten Clock to the Eternal Astral Gateway.
- A responsive canvas puzzle board with animated clockwork, particles, and chapter-specific atmospheres.
- Star-wheel alignment and ordered escapement puzzles followed by reflected-light mirror challenges.
- Star-node and portal objectives, mainspring hazards, hints, countdown timers, and chapter ratings.
- Saved chapter unlocks, best times, stars, audio preferences, and gameplay settings using local browser storage.
- Web Audio ambience and effects, with separate volume controls.
- Touch-friendly controls and a landscape prompt during narrow portrait gameplay.
- No build step or third-party JavaScript dependencies.

## Play locally

The game uses JavaScript modules, so open it through a local HTTP server rather than directly as a `file://` URL.

1. Install [Node.js](https://nodejs.org/) and Python 3.
2. Clone or download this repository.
3. From the project folder, start Python's static server:

   ```sh
   python -m http.server 8000
   ```

   On Windows, `py -m http.server 8000` can be used if the `python` command is unavailable.
4. Open [http://localhost:8000](http://localhost:8000) in a modern browser.

To run the automated tests, use:

```sh
npm test
```

The tests use Node's built-in test runner and need no package installation.

## How to play

1. Choose **Start Adventure** to enter the next unlocked chapter, or use **Level Select** to choose an unlocked chapter.
2. Follow the highlighted constellation sequence. Rotate each requested star wheel until it reaches its target, then activate the escapement.
3. In the mirror chamber, adjust the mirrors so the light reaches every star node and the portal without hitting a red mainspring coil.
4. Use hints when needed and finish before the countdown expires. More time remaining earns a higher star rating.
5. Progress and preferences are saved in this browser. Clear this site's local storage to reset them.

### Controls

| Action | Keyboard | Pointer / touch |
| --- | --- | --- |
| Rotate selected wheel or mirror | **A / Left Arrow** and **D / Right Arrow** | Use the on-screen rotate buttons |
| Select the previous or next mechanism | **W / Up Arrow** and **S / Down Arrow** | Use the previous / next buttons |
| Activate the escapement | **Space** | Use the on-screen escapement button |
| Rotate a mirror by 45 degrees | **E** | Use the rotate buttons |
| Show the next hint | **H** | Use the **Hint** button |
| Pause or resume | **Escape** | Use the **Pause** button |
| Choose a level in Level Select | **1–5** | Select an unlocked chapter card |

On narrow screens, rotate the device to landscape to play; the level timer pauses while the orientation prompt is shown.

## Chapters

| Chapter | Difficulty | Setting |
| --- | --- | --- |
| The Forgotten Clock | Easy | A quiet blue pocketwatch and the first celestial sequence |
| The Mirror Observatory | Medium | Golden mirrors beneath a starlit observatory |
| The Astral Labyrinth | Hard | A purple maze that bends the beam north before the portal |
| The Broken Mainspring | Very Hard | A damaged clock tower with dangerous spring coils |
| The Eternal Astral Gateway | Extreme | A vast gateway chamber with four stars to illuminate |

Chapters unlock in order when the previous chapter is restored.

## Screenshots

Screenshots can be added here as the game is captured:

| Main menu | Clockwork puzzle | Mirror chamber |
| --- | --- | --- |
| _Coming soon_ | _Coming soon_ | _Coming soon_ |

## Publish with GitHub Pages

This is a static site and requires no build command. In the repository on GitHub:

1. Open **Settings**.
2. In the sidebar, open **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set the branch to **`main`** and the folder to **`/ (root)`**, then select **Save**.
5. Wait for the Pages deployment to finish. The site should be available at:
   [https://yash21-jarvis.github.io/Horology_Planisphere/](https://yash21-jarvis.github.io/Horology_Planisphere/)

## Project layout

```text
.
├── assets/       # Optional image, audio, font, and sprite assets
├── css/          # Design system, screens, gameplay, animation, and responsive styles
├── js/           # Game loop, puzzles, levels, audio, menus, and persistence
├── tests/        # Node test-runner checks
└── index.html    # Static entry point
```
