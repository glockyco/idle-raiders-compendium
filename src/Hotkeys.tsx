import { get } from "./index.ts";
import { Table } from "./Table";
import { Link } from "./ui";

const groups: [string, [string, string][]][] = [
  [
    "Windows",
    [
      ["E, K or U", "Equipment and stats"],
      ["I", "Inventory"],
      ["C", "Combat Meter"],
      ["Shift + C", "Income Meter"],
      ["R", "Raids"],
      ["J", "Quest Log"],
      ["G", "Guide"],
      ["M", "Trade with the visiting Merchant"],
      ["O", "Options"],
      ["H", "List of all hotkeys"],
      ["Esc", "Close the topmost window"],
    ],
  ],
  [
    "Camera",
    [
      ["W, A, S, D", "Move the camera"],
      ["Mouse wheel", "Zoom"],
      ["F", "Jump to your raiders"],
      ["Alt + F or Shift + F", "Follow your raiders"],
      ["B", "Show your town"],
      ["V", "Switch between overview and close-up"],
    ],
  ],
  [
    "Items and interface",
    [
      ["1 to 9, 0", "Use an item from the hotkey bar"],
      ["Delete", "Remove the selected stack from your inventory"],
      ["Ctrl + right-click", "Close all notifications"],
      ["Ctrl + M", "Mute music and sound"],
      ["Shift + U", "Hide or show the interface"],
      ["Alt + Enter", "Full screen"],
      ["F9", "Screenshot without the interface"],
      ["Shift + F9", "Screenshot of the whole map"],
      ["Ctrl + Shift + L", "Reset the interface size and window positions"],
    ],
  ],
];

export function Hotkeys() {
  return (
    <>
      <p>You can change most keys in the options under Interface → Hotkeys.</p>
      {groups.map(([title, keys]) => (
        <section key={title}>
          <h2>{title}</h2>
          <Table cols={["Key", "What it does"]}>
            {keys.map(([key, text]) => (
              <tr key={key}>
                <td>
                  <strong>{key}</strong>
                </td>
                <td>
                  {text.endsWith("Meter") ? (
                    <Link
                      plain
                      page={get("Mechanics", "Meters")}
                      label={text}
                    />
                  ) : (
                    text
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </section>
      ))}
    </>
  );
}
