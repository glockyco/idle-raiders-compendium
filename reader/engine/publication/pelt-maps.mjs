// Runs in the game. A spot can select a family variant, but a named goal
// plays its exact event. A wildcard goal can also draw personal events.
export function peltMaps() {
  const runs = lab.scene.mercAdventuresHost.runs,
    maps = runs.scene.adventureMaps();
  const routes = lab.pelts.map(({ item, pelts, leather }) => ({
    item,
    pelts,
    leather,
    events: [],
  }));
  for (const { key } of runs.pool()) {
    const m = maps[key],
      pool = lab.peltPool(m),
      ids = new Set();
    const expand = (id) => {
      if (lab.events[id]?.family !== id) return ids.add(id);
      for (let level = 1; level <= 10; level++)
        for (const v of lab.variants(id, level))
          if (v.weight > 0) ids.add(v.key);
    };
    for (const s of m.spots)
      for (const e of m.pools[s.pool]) if (e.weight > 0) expand(e.encounter);
    for (const g of m.goals) {
      if (g.event === "*") lab.wildEvents(g.talent).forEach(expand);
      else if (g.event) ids.add(g.event);
    }
    let at = 0;
    for (const p of pool) {
      const roll = lab.rollPelt(
        pool,
        (at + p.weight / 2) / pool.reduce((a, b) => a + b.weight, 0),
      );
      if (roll.item !== p.item) throw Error(m.name);
      at += p.weight;
    }
    for (const id of ids) {
      const e = lab.events[id];
      function add(reward, stage) {
        for (const f of reward?.finds ?? []) {
          if (f.find !== "material" || !(f.chance > 0)) continue;
          const local = f.item === "MapPelt";
          for (const r of routes) {
            if (
              local ? !pool.some((p) => p.item === r.item) : r.item !== f.item
            )
              continue;
            const entry = {
              title: e.title,
              stage,
              local,
              chance: f.chance,
              only: e.only ?? "",
            };
            let row = r.events.find((x) =>
              Object.keys(entry).every((k) => x[k] === entry[k]),
            );
            if (!row) {
              row = { ...entry, maps: [] };
              r.events.push(row);
            }
            if (!row.maps.includes(m.name)) row.maps.push(m.name);
          }
        }
      }
      add(e.side, 0);
      add(e.win, 0);
      e.stages?.forEach((s, i) => add(s.reward, i + 1));
    }
  }
  return routes;
}
