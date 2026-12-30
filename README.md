# Mind Gardening

Seven quiet games to play at your own pace on an iPad or in a web browser.

![A rabbit among poppies and a robin on a garden fence](docs/garden.webp)

Mind Gardening started with a family member who loved Mahjong solitaire and wanted to get straight to the tiles without navigating ads. When she tried the first version, her verdict was that it was too easy. She missed the moment when three tiles match, the fourth is buried, and choosing which two to remove changes the rest of the game.

That distinction guides this project. Make the controls easy to use and leave room for a challenging puzzle. Older players are the first audience. Anyone who enjoys an unhurried game is welcome.

## Play

Open the homepage, tap a picture, and use **Games** to return. Each game has its own address, a Help button and a New game menu. There are no countdowns, daily obligations, advertising scripts, analytics, purchases or account requirements in the game code.

| Page | What to try |
| --- | --- |
| [Garden Pairs](docs/mahjong.html) | Six Mahjong solitaire layouts, from 8 to 72 pairs. Try Turtle with Mystery tiles for five layers and hidden pictures. Each new board has a solution. A poor match can block later moves. |
| [Solitaire](docs/solitaire.html) | Draw-one Klondike. Tap a card or run, then its destination. Recycle the deck, undo moves or send eligible cards to the suit piles. Random deals can be unwinnable. |
| [Word Search](docs/words.html) | Find eight words by tapping their endpoints. Choose Flowers, Birds, Harvest or Woodland. |
| [Jigsaw](docs/jigsaw.html) | Drag loose pieces anywhere on the table. Matching edges glow gold and join on release. Move joined groups as one. Choose 9 to 256 pieces, including 144, and pick one of nine illustrations or a photo from your device. |
| [Memory](docs/memory.html) | Find 8, 12 or 18 pairs of animals. Mismatches turn back over after a short pause. |
| [Sudoku](docs/sudoku.html) | Fill a 9 by 9 grid. The generator checks that the solution is unique. The levels vary the number of blanks and do not measure solving technique. |
| [Coloring](docs/coloring.html) | Color a butterfly, rabbit or flowers with twelve colors. Undo a stroke or save the picture as a PNG. |

## Run locally

The editable source and the deployable website are the same files in `docs/`. There is no build step, package installation or database. From the repository root, run the following command with Python 3 installed.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local homepage](http://127.0.0.1:8080/). For an iPad, serve the contents of `docs/` on a static HTTPS host the tablet can reach. Keep the relative paths intact. For offline play, open the site while connected and wait for **✓ Ready offline** below the game buttons. All seven games and all nine built-in pictures are then available from the browser cache.

On an iPad, open the homepage in Safari, use Share → Add to Home Screen and enable Open as Web App if offered. Launch the new icon while online and wait for the same check mark inside the app. The standalone app has its own storage. Safari saves do not transfer automatically. Use Game backups to move them. To continue a puzzle started in Safari, use Safari. For photo puzzles, keep the original file available locally.

The browser may reclaim cached files when storage runs low. Reconnect and reopen the homepage to repair missing downloads. Clearing site data can also remove saves. Updates install in the background when connected. Reopen the page to see the newest version.

For Caddy, point the site's root at the deployed directory and enable the file server. Replace the example domain and path with your own.

```caddyfile
games.example.org {
    root * /srv/mind-gardening/docs
    file_server
}
```

## Transfer games and keep backups

1. Close other game tabs. In Safari, open the homepage and choose **Game backups → Export saved games**.
2. Choose **Save to Files → iCloud Drive** and save the dated JSON file. If the browser downloads it directly, find the file in Downloads and move it to iCloud Drive in Files.
3. Open the Home Screen app and choose **Game backups → Import saved games**. Select the file and review the list before importing.
4. If saves differ, add only new games or review replacements. Replacing overwrites matching boards, including any newer moves there. Export the destination first if you want to keep both versions. Games absent from the backup are left alone.

Each export is a manual snapshot. To update your iCloud Drive backup, export again from the app you have been using. Transfers also work in reverse. Keep the file private. It contains game progress, undo history where supported and personal photo fingerprints. It contains no photo files. Keep the original photos separately.

## Progress and privacy

Each game saves its current board in browser local storage when available. The data belongs to that browser and site address. Clearing site data removes progress. Players sharing a browser profile also share saved boards. The original Garden Pairs storage key is preserved.

In Jigsaw, tap **Pictures** to open the gallery. Every picture and piece count has an independent save. Select a size marked **Resume** to continue. **New game** opens the current picture’s sizes. Restarting requires confirmation and affects only that picture and size. The game reopens the last built-in picture and can read earlier drag-and-drop fox saves.

Jigsaw stores the cut seed, piece positions and joined groups as JSON in localStorage. No puzzle data goes into cookies. For personal photos, the browser computes a SHA-256 fingerprint of the file locally and uses it as part of the save key. The photo, its name and the fingerprint are never uploaded by the game. The image itself stays out of localStorage. Select the same file again to continue. A resized or re-encoded copy can have a different fingerprint.

The website uses bundled artwork, system fonts and device emoji. A hosting provider may have its own sign-in and request logs.

## Development and testing

- `docs/index.html` contains the game menu. The illustrations are local WebP files generated for the project.
- `docs/games.js` and `docs/games.css` provide shared controls, dialogs, storage and styles. Six games pair a small HTML page with a matching JavaScript file.
- `docs/mahjong.html` contains the original self-contained game, including its vector artwork and deal generator.
- Run `node tests/check.cjs` from the repository root with Node.js 20 or newer. The dependency-free checks cover page links, puzzle generation, Mahjong solutions, card deals and drawing structure.

These are playable prototypes. Physical iPad testing, VoiceOver support and large-text testing are still needed. When reviewing changes, try portrait and landscape, tap near the edges of tiles, switch games and return, and check that leaving a menu without selecting a new game preserves the current board. Ask players which decisions were interesting and which controls got in their way.

## GitHub Pages

The custom domain is `mind-gardening.ratmath.com`, declared in `docs/CNAME`. Publish the main branch from the `/docs` directory. The folder contains the complete site. The repository root holds documentation and tests. For changes, edit the files in `docs/`, run `node scripts/offline.cjs` to update the asset list and cache version, then run `node tests/check.cjs`. Commit the generated `docs/sw.js` with the changes and push to main. An incomplete download keeps the previous cache active.

## Garden trials

Visit [the development garden](https://mind-gardening.ratmath.com/test/) to try three experiments outside the main menu. Open the link online. The offline installer skips this directory.

- **Still Lives** invites you to find seven tiny visitors in a painting. Drag each one out the window, or tap it and then tap Outside.
- **Tiny Tales** offers three short, independent picture puzzles. Try the wrong answer on purpose. A mistake costs nothing.
- **Age of Trading** gives you a river village, a caravan stop and a sailing port. Try selling immediately, waiting for demand, sending goods away or investing in tools and land. Each action advances a day. The markets are imaginary and the prices are illustrative.

The first two games start fresh when reopened. Trading saves each market separately in local storage and supports one undo during play. These experimental saves are separate from the main games’ export and import. No sign-in or server is needed to keep them. When playtesting, look for hiding spots that feel unfair, jokes worth repeating and market choices where you genuinely hesitate.
