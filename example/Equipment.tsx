import { useState, useRef } from "react";
import { Table } from "../src/Table";
import { DirectoryFilters, FilterSelect } from "../src/DirectoryFilters";
import { cardTier, inTierRange } from "../src/gearTier";

const roles = ["Sentinel", "Herbalist", "Scout"];
const gear = [
  ["Sunwell brooch", 0, 1, 6],
  ["Copperleaf clasp", 1, 1, 4],
  ["Tideglass pin", 2, 2, 9],
  ["Dawnwatch crest", 0, 2, 12],
  ["Starling pendant", 2, 3, 14],
  ["Thornbloom locket", 1, 3, 18],
  ["Traveler’s charm", 0, 0, 3],
] as const;
const levels = ["1", "2", "3"];

function Gem({ role }: { role: number }) {
  const color = ["#ffd47f", "#85dfba", "#c5a4ff"][role];
  return (
    <svg
      aria-hidden="true"
      width="32"
      height="32"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
    >
      <path
        d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"
        fill="#584964"
      />
      <path d="M6 2h4v2h2v2h2v4h-2v2h-2v2H6v-2H4v-2H2V6h2V4h2z" fill={color} />
      <path d="M6 5h4v2h2v3h-2v2H6v-2H4V7h2z" fill="#201a36" />
      <path
        d={["M7 6h2v5H7z", "M5 9h2V7h3v2H8v2H5z", "M6 6h4v2H8v2H6z"][role]}
        fill={color}
      />
      <path d="M5 4h3v1H5z" fill="white" />
    </svg>
  );
}

export default function Equipment() {
  const input = useRef<HTMLInputElement>(null);
  const [query, search] = useState("");
  const [role, choose] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const rows = gear.filter(
    ([name, index, tier]) =>
      name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!role || roles[index] === role) &&
      inTierRange(
        tier
          ? cardTier({ part: "head", text: "Raid Tier " + tier + " Item" })
          : undefined,
        min,
        max,
      ),
  );
  return (
    <>
      <DirectoryFilters
        ready
        input={input}
        active={Boolean(query || role || min || max)}
        clear={() => {
          search("");
          choose("");
          setMin("");
          setMax("");
        }}
        extra={[
          {
            label: "Minimum raid tier",
            value: min,
            options: levels,
            change: setMin,
          },
          {
            label: "Maximum raid tier",
            value: max,
            options: levels,
            change: setMax,
          },
        ]}
      >
        <input
          ref={input}
          type="search"
          aria-label="Search gear"
          placeholder="Search gear"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <FilterSelect
          empty="All classes"
          choice={{
            label: "Class",
            value: role,
            options: roles,
            change: choose,
          }}
        />
      </DirectoryFilters>
      <Table
        directory
        rowName="item"
        emptyMessage="No matching equipment."
        cols={["Equipment", "Class", "Raid tier", "Bonus"]}
      >
        {rows.map(([name, index, tier, hp]) => (
          <tr key={name}>
            <td style={{ flexBasis: "100%" }}>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <Gem role={index} />
                <strong>{name}</strong>
              </span>
            </td>
            <td data-label="Class">{roles[index]}</td>
            <td data-label="Raid tier">{tier || "—"}</td>
            <td data-label="Bonus">+{hp} max HP</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
