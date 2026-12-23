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

## Getting data from Steam

The [reader](reader/read.mjs) can pull items, skills, icons and map dimensions from the Windows version of the game. It reads `resources/app.asar` directly, so you can leave the game closed.

```sh
cd reader
bun install --frozen-lockfile
node --test read.test.mjs
node read.mjs "/path/to/resources/app.asar"
```

It currently recognises **Steam build 27427371**. The output goes in `reader/.local/steam-27427371/`. Move that directory aside if you want to run it again.

The reader alone can’t build the full wiki yet. Some answers depend on what happens during a fight. I run those checks separately and include the results in the data package for the site.

<details>
<summary>Building the full site with the private data package</summary>

From the root of a fresh checkout, run

```sh
bun install --frozen-lockfile
node scripts/game-data.mjs install "/path/to/reviewed-package"
bun run test
bun run build
node tests/rehearse.mjs
```

The installer verifies the [manifest checksum](game-data.sha256) and each file. It won’t overwrite an existing installation.

</details>

## Found a mistake?

[Open an issue](https://github.com/glockyco/idle-raiders-compendium/issues) with a link to the page and what you saw in the game. If you couldn’t find something, I’d love to know what you were looking for. Please leave saves and game files out of issues and pull requests.

## License

My code is available under the [MIT License](LICENSE). The game, its data and artwork, and other third-party material are excluded. The Steam edition is by Snob Entertainment, based on the original game by Pit Forest.
