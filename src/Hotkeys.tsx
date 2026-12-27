import { hotkeys } from "./hotkeyList.ts";
import { get } from "./index.ts";
import { Table } from "./Table";
import { Link } from "./ui";

export function Hotkeys() {
  return (
    <>
      <p>To change a key, open Options → Controls and click Hotkeys.</p>
      {hotkeys.map(([title, keys]) => (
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
