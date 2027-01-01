// The word picker (what words.py did)
const toHiragana = text => text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const zip = (a, b) => [...a].map((c, i) => [c, b[i]]);
const VOICED = zip("うかきくけこさしすせそたちつてとはひふへほ", "ゔがぎぐげござじずぜぞだぢづでどばびぶべぼ");
const SEMI = zip("はひふへほ", "ぱぴぷぺぽ");
const SMALL = zip("ぁぃぅぇぉっゃゅょゎ", "あいうえおつやゆよわ");

function allowedKana(chosen, opts) {
  const allowed = new Set(toHiragana(chosen).replace(/[\s,、]/g, ""));
  if (opts.small_kana) {
    for (const [small, big] of SMALL)
      if (allowed.has(small) || allowed.has(big)) allowed.add(small).add(big);
  }
  if (opts.dakuten) {
    const base = new Set(allowed);
    for (const [plain, marked] of [...VOICED, ...SEMI])
      if (base.has(plain)) allowed.add(marked);
  }
  const layout = LAYOUTS[opts.layout] || LAYOUTS["Kinesis Advantage"];
  if (layout.longAsHo && allowed.has("ほ")) allowed.add("ー");
  return allowed;
}

let dictionary;
function loadDictionary() {
  const get = async name => {
    const response = await fetch(`data/${name}`);
    if (!response.ok) throw new Error(`Could not load data/${name}`);
    return response.json();
  };
  dictionary ||= get("index.json")
    .then(({ parts }) => Promise.all([...Array(parts).keys()].map(i => get(`words-${i}.json`))))
    .then(files => files.flat());
  return dictionary;
}

// count 0 means every match; at most one word per entry, in random order
async function pickWords(settings, count) {
  const allowed = allowedKana(settings.kana, settings);
  const matches = [];
  for (const [gloss, forms] of await loadDictionary()) {
    const found = [];
    for (const [term, reading, flags] of forms) {
      if (![...toHiragana(reading)].every(c => allowed.has(c))) continue;
      const asKana = !term || (settings.uk_as_kana && flags & 16);
      if (settings.skip_junk && (flags & 8 || (!asKana && flags & 4))) continue;
      if (settings.common_only && !(flags & (asKana ? 2 : 1))) continue;
      found.push({ target: asKana ? reading : term, reading: asKana ? null : reading, gloss });
    }
    if (found.length) matches.push(found[Math.random() * found.length | 0]);
  }
  for (let i = matches.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [matches[i], matches[j]] = [matches[j], matches[i]];
  }
  return count ? matches.slice(0, count) : matches;
}
