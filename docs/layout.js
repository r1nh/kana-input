// Keyboard layouts and the shared builder for the setup and exercise screens.
// "label:col" is a kana key; col is 1-10 or pink (pink keys belong to no Roman row).
// A label without ":" is an inactive key, and "_" is an empty cell.
const COLORS = { pink: "#ff9ccf", 1: "#e06666", 2: "#ffd966", 3: "#93c47d", 4: "#6d9eeb",
  5: "#f6b26b", 6: "#f6b26b", 7: "#6d9eeb", 8: "#93c47d", 9: "#ffd966", 10: "#e06666" };
const ROMANS = ["I", "II", "III", "IV"];

const LAYOUTS = {
  "Kinesis Advantage": { longAsHo: true, rows: [
    "へ:pink ぬ:1 ふ:2 あ:3 う:4 え:5 お:6 や:7 ゆ:8 よ:9 わを:10 ほー:pink",
    "TAB た:1 て:2 い:3 す:4 か:5 ん:6 な:7 に:8 ら:9 せ:10 む:pink",
    "CAPS ち:1 と:2 し:3 は:4 き:5 く:6 ま:7 の:8 り:9 れ:10 け:pink",
    "SHIFT つ:1 さ:2 そ:3 ひ:4 こ:5 み:6 も:7 ね、:8 る。:9 め・:10 SHIFT",
    "_ ろ:pink む:pink _ _ _ _ _ _ ゛「 ゜」 _",
  ] },
  "Macbook": { longAsHo: true, rows: [
    "ろ:pink ぬ:1 ふ:2 あ:3 う:4 え:5 お:6 や:7 ゆ:8 よ:9 わを:10 ほー:pink へ:pink _",
    "TAB た:1 て:2 い:3 す:4 か:5 ん:6 な:7 に:8 ら:9 せ:10 ゛「 ゜」 む:pink",
    "CAPS ち:1 と:2 し:3 は:4 き:5 く:6 ま:7 の:8 り:9 れ:10 け:pink _ _",
    "SHIFT つ:1 さ:2 そ:3 ひ:4 こ:5 み:6 も:7 ね、:8 る。:9 め・:10 SHIFT _ _",
  ] },
};

// ー and punctuation are not kana keys of their own
const kanaOf = label => [...label].filter(c => /[ぁ-ゖ]/.test(c));

function parseKey(spec, rowIndex) {
  if (spec === "_") return null;
  const [label, col] = spec.split(":");
  if (!col) return { label, ignored: true };
  return { label, col: col === "pink" ? col : Number(col),
           row: col === "pink" ? null : ROMANS[rowIndex] ?? null };
}

// Builds the grid; the exercise screen hides .selector-cell with CSS
function buildKeyboard(board, name, clickable) {
  const rows = (LAYOUTS[name] || LAYOUTS["Kinesis Advantage"]).rows.map((line, i) => line.split(" ").map(s => parseKey(s, i)));
  const width = rows[0].length;
  const keys = [], selectors = [];
  board.textContent = "";
  board.style.setProperty("--cols", clickable ? width + 1 : width);

  const cell = (label, selector) => {
    const el = document.createElement(!label ? "span" : clickable ? "button" : "div");
    if (label) { el.textContent = label; if (clickable) el.type = "button"; }
    if (selector) el.className = "selector-cell" + (label ? " selector" : "");
    board.append(el);
    return el;
  };
  const addSelector = label => {
    const el = cell(label, true);
    if (label === "特") el.className += " sp";
    if (label === "全") el.className += " all";
    if (label) selectors.push({ el, label });
  };

  const top = ["消", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "特", "全"];
  for (let c = 0; c <= width; c++) addSelector(top[c] || "");

  rows.forEach((row, r) => {
    row.forEach(key => {
      const el = cell(key?.label || "", false);
      if (!key) return;
      if (key.ignored) {
        if (clickable) el.disabled = true; else el.className = "ignored";
        return;
      }
      el.style.setProperty("--on", COLORS[key.col]);
      keys.push({ el, ...key });
    });
    addSelector(ROMANS[r] || "");
  });
  return { keys, selectors };
}
