// Shared keyboard layout and colours (from program.docx); "_" marks an empty cell
const LAYOUT = [
  "へ ぬ ふ あ う え お や ゆ よ わを ほー",
  "TAB た て い す か ん な に ら せ む",
  "CAPS ち と し は き く ま の り れ け",
  "SHIFT つ さ そ ひ こ み も ね、 る。 め・ SHIFT",
  "_ ろ む _ _ _ _ _ _ ゛「 ゜」 _",
].map(row => row.split(" ").map(label => label === "_" ? "" : label));
const COLORS = ["#ff9ccf", "#e06666", "#ffd966", "#93c47d", "#6d9eeb", "#f6b26b",
                "#f6b26b", "#6d9eeb", "#93c47d", "#ffd966", "#e06666", "#ff9ccf"];
const IGNORED = ["TAB", "CAPS", "SHIFT", "゛「", "゜」"];
// ー and punctuation are not kana keys of their own
const kanaOf = label => [...label].filter(c => /[ぁ-ゖ]/.test(c));
