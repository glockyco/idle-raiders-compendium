# Idle Raiders Compendium

[Browse the compendium](https://idle-raiders.compendiums.org/) · [Steam guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3861174128)

A fan-made reference for **Idle Raiders: Second Run – New Adventures**. Look up equipment and skills, follow drops back to their sources, and explore raids on interactive maps. You can compare gear using your own party by importing a save in your browser.

## Try a change without the game

Use Node 24 and Bun. From the repository root, run

```sh
bun install --frozen-lockfile
bun run test:source
bun run example
```

Open the local address printed by Astro. The example uses fictional equipment and original icons with the same React filters, tier logic, responsive table and styles as the site. Try filtering by class, then set both raid tiers to 2. Edit [the example](example/Equipment.tsx) to try a long name or another item. Run `bun run example:build` for a static copy in `.local/example/`.

## Read a local Steam installation

The [reader](reader/read.mjs) supports the Windows Steam build 27427371. In Steam, browse the installed files and locate `resources/app.asar`. Supply the path to your own copy.

```sh
cd reader
bun install --frozen-lockfile
node --test read.test.mjs
node read.mjs "/path/to/resources/app.asar"
```

The reader checks the archive fingerprint before parsing data and sprite sheets. It does not launch the game, change the installation or read a save. It writes item and skill records, their icons, map dimensions, interface sprites and a checksum manifest to `reader/.local/steam-27427371/`. It refuses unfamiliar builds and existing output directories. Move a previous result aside before repeating the extraction.

## What the full site needs

The reader covers the static portion of the game. The full compendium also uses observations from running the game, reviewed combat and progression data, and artwork. Those inputs are kept outside this repository. A Steam install alone cannot build the complete site yet.

Maintainers with the matching private package can run the following in a fresh checkout from the repository root after installing dependencies.

```sh
node scripts/game-data.mjs install "/path/to/reviewed-package"
bun run test
bun run build
node tests/rehearse.mjs
```

The installer checks [the pinned manifest digest](game-data.sha256) and each file before installation. It will not overwrite existing data. The build validates pages, links and artwork. The rehearsal tests how the checks handle missing or modified files.

## Contributing

For UI changes, include the steps to reproduce the issue and the screen width. For game data corrections, include the game version, the page and what you observed. Please keep saves, installation files, extracted assets and local reports out of issues and pull requests.

## License and credits

The original code in this repository is available under the [MIT License](LICENSE). Idle Raiders: Second Run, its artwork, game data and other third-party material are excluded. The Steam edition is by Snob Entertainment and the original game is by Pit Forest. This is an independent fan project.
