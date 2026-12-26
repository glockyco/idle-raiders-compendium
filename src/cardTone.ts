// Two of the game's text colours are too dark to read on a web page.
const lighter: Record<string, string> = {
  "#7d7dff": "#a8a8ff",
  "#05c807": "#67df6b",
};
export const tone = (color?: string) => (color && lighter[color]) ?? color;
