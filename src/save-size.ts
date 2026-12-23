// Count UTF-16 units before lz-string allocates the decoded text.
// Each dictionary entry needs only its length. A literal creates one
// entry of its own, then each phrase extends the preceding phrase by one.
export function saveLength(bytes: Uint8Array, limit = 12000000) {
  let bit = 0;
  const read = (width: number) => {
    if (bit + width > bytes.length * 8) throw Error("Truncated save");
    let value = 0;
    for (let i = 0; i < width; i++, bit++) {
      value |= ((bytes[bit >>> 3] >>> (7 - (bit & 7))) & 1) << i;
    }
    return value;
  };
  const first = read(2);
  if (first > 1) throw Error("Invalid save header");
  read(first === 0 ? 8 : 16);
  const lengths = [0, 0, 0, 1];
  let width = 3,
    previous = 1,
    total = 1;
  for (;;) {
    const code = read(width);
    if (code === 2) return total;
    if (code > lengths.length) throw Error("Invalid save dictionary");
    let size;
    if (code < 2) {
      read(code === 0 ? 8 : 16);
      lengths.push(1);
      size = 1;
    } else size = code === lengths.length ? previous + 1 : lengths[code];
    total += size;
    if (total >= limit) throw Error("Invalid save size");
    lengths.push(previous + 1);
    previous = size;
    if (lengths.length >= 2 ** width) width++;
  }
}
