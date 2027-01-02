# Idle Raiders Compendium

A fan-made wiki for [Idle Raiders: Second Run](https://store.steampowered.com/app/5267090/). It covers New Adventures on Steam.

You can look up which boss drops a piece of gear and where the boss is on the raid map. If you import your save, you can also compare the gear for your own party. Your save stays in your browser.

[Open the wiki](https://idle-raiders.compendiums.org/) · [Steam guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3861174128) · [Support on Ko-fi](https://ko-fi.com/wowmuch)

[![The page of the raid Witch Woods, with its three bosses on the map and the abilities and drops of Bigtree](assets/raid.webp)](https://idle-raiders.compendiums.org/raids/WoodsRaid/)

If you are new to the game, start with the [beginner's guide](https://idle-raiders.compendiums.org/mechanics/Start/). You can also try out gear and skills in the [party planner](https://idle-raiders.compendiums.org/party/).

## Found a mistake?

[Open an issue](https://github.com/glockyco/idle-raiders-compendium/issues) with a link to the page and what you saw in the game. If you couldn't find something, let me know what you were looking for. Please leave saves and game files out of issues and pull requests.

## Running it locally

You need Node 24 and Bun, but not the game. The site is made with Astro and React. The artwork and the data of the game aren't in Git, so the third command downloads them. That is about 3 MB.

```sh
git clone https://github.com/glockyco/idle-raiders-compendium && cd idle-raiders-compendium
bun install --frozen-lockfile
bun run install-data
bun run dev
```

Run `bun run test` to check a change. If you only want to work on the tables and filters, `bun run example` shows the [equipment example](example/Equipment.tsx) with a handful of made-up items.

## Reading the data from the game

To make the data yourself, you need the Windows Steam edition of Idle Raiders, build 27427371. In Steam, browse the game's installed files and look for `resources/app.asar`. Leave the game closed. Use a fresh clone without the downloaded data, and run this from its root:

```sh
bun install --frozen-lockfile
(cd reader && bun install --frozen-lockfile && ./node_modules/.bin/playwright-core install chromium)
bun run extract "/path/to/resources/app.asar"
bun run dev
```

The first run takes a few minutes. Some of the numbers on the wiki come from test fights, so the extractor runs the game in a fresh Chromium session with a made-up party. It checks the archive before running any game code. It doesn't need your save.

If Steam updates the game, you can keep working with the files you already have. The [game-update skill](.agents/skills/game-update/SKILL.md) explains how to check a new build. [Maintenance](docs/maintenance.md) explains how to run all tests and make a release.

If you only want the items, skills, icons and map sizes, run `bun install --frozen-lockfile` in `reader` and then `node reader/read.mjs "/path/to/resources/app.asar"` from the root. This doesn't need Chromium. The files are in `.local/items`.

## License

My code is available under the [MIT License](LICENSE). The game, its data and artwork, and other third-party material are excluded. The Steam edition is by Snob Entertainment, based on the original game by Pit Forest.
