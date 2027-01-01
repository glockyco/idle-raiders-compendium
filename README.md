# Idle Raiders Compendium

A fan-made wiki for **Idle Raiders: Second Run** covering New Adventures on Steam.

Looking for a piece of gear? Follow the drop back to the boss and see where to find it on the raid map. If you import a save, you can also see how the gear would look on your own party. Your save stays in your browser.

[Open the wiki](https://idle-raiders.compendiums.org/) · [Steam guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3861174128)

## Running it locally

This repo contains the Astro and React source for the site. I keep the game artwork and the data I use to build the full wiki out of Git.

The easiest way to work on the UI is to run the [equipment example](example/Equipment.tsx). It uses the same filters and table as the wiki, with a handful of made-up items. You’ll need Node 24 and Bun.

```sh
bun install --frozen-lockfile
bun run example
```

Run `bun run test:source` for the tests that work without game files.

## Running the full wiki

You’ll need the Windows Steam edition of Idle Raiders, build **27427371**. In Steam, browse the game’s installed files and look for `resources/app.asar`. Leave the game closed. From the repo root, run

```sh
bun install --frozen-lockfile
(cd reader && bun install --frozen-lockfile && ./node_modules/.bin/playwright-core install chromium)
bun run extract "/path/to/resources/app.asar"
bun run dev
```

The first run takes a few minutes. Some of the numbers on the wiki come from test fights, so the extractor runs the game in a fresh Chromium session with a synthetic party. It checks the archive before running any game code. It doesn’t need your save.

After that, just run `bun run dev`. If Steam updates the game, you can keep working with the files you already generated. The [game-update skill](.agents/skills/game-update/SKILL.md) explains how to check a new build, and [maintenance](docs/maintenance.md) how to run the tests and make a release.

If you only want the items, skills, icons and map dimensions, run `node reader/read.mjs "/path/to/resources/app.asar"` instead of the full extraction. That [reader](reader/read.mjs) works without launching Chromium.

## Found a mistake?

[Open an issue](https://github.com/glockyco/idle-raiders-compendium/issues) with a link to the page and what you saw in the game. If you couldn’t find something, I’d love to know what you were looking for. Please leave saves and game files out of issues and pull requests.

## License

My code is available under the [MIT License](LICENSE). The game, its data and artwork, and other third-party material are excluded. The Steam edition is by Snob Entertainment, based on the original game by Pit Forest.
