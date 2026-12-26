// The parts of the game that the probes use, written with the names that build
// 27427371 generated. Releases.json maps them to the names of other builds.
import { parseExpressionAt } from "acorn";

const source = String.raw`({
  interaction:{Wy,oYe,bae,Zie,vae,Jr},
  tierLoot:{aW,iW,nW,tW,ZU},
  adventure:{uS,AS,kS,HYe,zYe,sXe,SS,JS},
  mastery:{Br,Lr,Rr,Fr,Pr,jr,Ur},
  variants:rXe,
  wildEvents:aXe,
  peltPool:bXe,
  rollPelt:xXe,
  sourcePools:()=>({tier:ZU,loot:EZe(),monsters:Object.keys(Jt),quests:Syn(Cyn)}),
  raidLoadout:qIt,
  fightLoadout:JIt,
  upgradeRules:()=>({bind:lan,raider:D.raiders}),
  towerRules:()=>({merchant:DW,books:lxn(),pools:pa,excluded:HK,tiers:Xa,own:VJe,any:HJe,filter:RJe,rank:FJe}),
  game:Z9,
  items:Rn,
  aliases:Bn,
  item:P,
  mode:Et,
  makeItem:Qn,
  tune:Mt,
  bounty:rft,
  points:bde,
  farms:ow,
  eligible:qU,
  creatureLoot:pC,
  offline:pZe,
  events:tS,
  pelts:ni,
  structures:jo,
  planKind:ape,
  vendor:Ey,
  buildingUnlock:Oo,
  buildingDrops:upe,
  planId:Dy,
  extra:xRt,
  bonusRows:Va,
  books:HJe,
  ownBooks:VJe,
  unlockedBooks:RJe,
  bookConfig:rS,
  bookPrice:IJe,
  bookTier:PJe,
  raidArt:id=>hM(_M(id)??id),
  renderCard:rows=>F(ll(rows)),
  itemCard:id=>lz(er(id),{showPrice:!1}),
  raidTier:vM,
  displayName:OD,
  baseType:Ga,
  abilityTitles:id=>Rfn(Jt[id],OD).map(s=>s.title),
  raidIndex:Qdt,
  raidDef:gM,
  raidDisplay:()=>Object.fromEntries(SM().map(e=>[Za[e.mapKey]??e.mapKey,mq({...e,fightOrder:CJt(e.mapKey)})])),
  enemyGuide:id=>ppn({monster:k=>Jt[k],baseType:Ga,skillIcon:()=>null,skillBook:k=>Jn().find(i=>i.abilitySkill?.skill===k&&i.textureName)?.textureName},id),
  cooldown:LUe,
  startCooldown:vb,
  achievements:hN,
})`;

function references() {
  const found = [],
    locals = new Set();
  function visit(node, parent, key) {
    if (Array.isArray(node)) {
      for (const child of node) visit(child, parent, key);
      return;
    }
    if (!node?.type) return;
    if (node.type === "ArrowFunctionExpression")
      for (const { name } of node.params) locals.add(name);
    if (node.type === "Identifier") {
      const member =
        parent.type === "MemberExpression" &&
        key === "property" &&
        !parent.computed;
      const label = parent.type === "Property" && key === "key";
      if (!member && !label)
        found.push({ node, shorthand: parent.shorthand === true });
      return;
    }
    for (const [name, child] of Object.entries(node))
      if (child && typeof child === "object") visit(child, node, name);
  }
  visit(parseExpressionAt(source, 0, { ecmaVersion: "latest" }));
  return found.filter(
    ({ node }) => !locals.has(node.name) && node.name !== "Object",
  );
}

export const wanted = () => [
  ...new Set(references().map(({ node }) => node.name)),
];

export function bindings(names) {
  if (!names) return source;
  let text = "",
    end = 0;
  for (const { node, shorthand } of references()) {
    const name = names[node.name];
    if (!name) throw Error("No name for " + node.name + " in this build");
    text +=
      source.slice(end, node.start) + (shorthand ? node.name + ":" : "") + name;
    end = node.end;
  }
  return text + source.slice(end);
}
