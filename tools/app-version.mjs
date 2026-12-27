// Checks app-version.json, which tells installed apps whether to update. It is edited by hand,
// so every problem names its line. The app passes over a file it cannot read, and unknown fields:
// without this check a typing mistake would go unnoticed. Messages are in Vietnamese for the
// person editing the file.
const MAX_BYTES = 64 * 1024;
const MAX_NOTE = 200;
const LEVELS = ['force', 'remind', 'none'];
const PLATFORMS = ['android', 'ios'];
const NOTE_LANGUAGES = ['vi', 'en'];

class Problem extends Error {
  constructor(line, message) {
    super(message);
    this.line = line;
  }
}

/** JSON as { line, value } nodes. Objects are Maps, so that a repeated name is caught. */
function parse(text) {
  const token = /[ \t\r\n]*(?:([{}[\]:,])|("(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*")|(-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null))/y;
  let at = 0;
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  const broken = (index) => new Problem(lineOf(index), 'sai cú pháp JSON (thường do thiếu hoặc thừa dấu phẩy, ngoặc, dấu nháy kép)');
  const next = () => {
    token.lastIndex = at;
    const found = token.exec(text);
    const start = at + text.slice(at).match(/^[ \t\r\n]*/)[0].length;
    if (!found) throw broken(start);
    at = token.lastIndex;
    const [, mark, string, other] = found;
    return { mark, string, other, start, line: lineOf(start) };
  };
  const value = (first, depth = 0) => {
    if (depth > 8) throw broken(first.start);
    if (first.string) return { line: first.line, value: JSON.parse(first.string) };
    if (first.other) return { line: first.line, value: JSON.parse(first.other) };
    const list = first.mark === '[';
    if (!list && first.mark !== '{') throw broken(first.start);
    const end = list ? ']' : '}';
    const out = list ? [] : new Map();
    let item = next();
    while (item.mark !== end) {
      if (list) out.push(value(item, depth + 1));
      else {
        if (!item.string) throw broken(item.start);
        const name = JSON.parse(item.string);
        if (out.has(name)) throw new Problem(item.line, `trường "${name}" viết hai lần`);
        const colon = next();
        if (colon.mark !== ':') throw broken(colon.start);
        out.set(name, { ...value(next(), depth + 1), nameLine: item.line });
      }
      const after = next();
      if (after.mark === end) break;
      if (after.mark !== ',') throw broken(after.start);
      item = next();
      if (item.mark === end) throw broken(after.start);
    }
    return { line: first.line, value: out };
  };
  const root = value(next());
  const rest = text.slice(at).search(/[^ \t\r\n]/);
  if (rest >= 0) throw broken(at + rest);
  return root;
}

const isObject = (node) => node?.value instanceof Map;
const compare = (a, b) => a.map((n, i) => n - b[i]).find(Boolean) ?? 0;

/** Problems of the file's text, one string each; none when it can be published. */
export function checkAppVersion(text) {
  if (Buffer.byteLength(text) >= MAX_BYTES) return ['file phải nhỏ hơn 64 KB'];
  if (text.startsWith('\uFEFF')) return ['dòng 1: file có dấu BOM ở đầu, lưu lại dạng UTF-8 không BOM'];
  let root;
  try {
    root = parse(text);
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    return [`dòng ${error.line}: ${error.message}`];
  }
  const problems = [];
  const say = (line, message) => problems.push(`dòng ${line}: ${message}`);
  if (text.includes('\uFFFD')) say(1, 'có chữ bị hỏng mã, lưu lại file dạng UTF-8');

  /** True for an object; reports what is not one, what is missing and what is not known. */
  const object = (node, what, required, optional = []) => {
    if (!isObject(node)) {
      say(node.line, `${what} phải là một nhóm { }`);
      return false;
    }
    for (const name of required) if (!node.value.has(name)) say(node.line, `${what} thiếu "${name}"`);
    for (const [name, child] of node.value) {
      if (!required.includes(name) && !optional.includes(name)) say(child.nameLine, `${what} có trường lạ "${name}" (gõ sai tên?)`);
    }
    return true;
  };

  if (!object(root, 'file', ['format', ...PLATFORMS])) return problems;
  const format = root.value.get('format');
  if (format && format.value !== 1) say(format.line, '"format" phải là số 1');

  for (const platform of PLATFORMS) {
    const node = root.value.get(platform);
    if (!node || !object(node, `"${platform}"`, ['releases'])) continue;
    const releases = node.value.get('releases');
    if (!releases) continue;
    if (!Array.isArray(releases.value)) {
      say(releases.line, `"releases" của ${platform} phải là một danh sách [ ]`);
      continue;
    }
    let last = null;
    for (const release of releases.value) {
      if (!object(release, `một bản của ${platform}`, ['version', 'update'], ['note'])) continue;
      const { version, update, note } = Object.fromEntries(release.value);
      if (version) {
        const written = typeof version.value === 'string' && version.value.match(/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/);
        if (!written) say(version.line, '"version" phải có ba số, ví dụ "1.6.0"');
        else {
          const parts = written.slice(1).map(Number);
          if (last && compare(parts, last.parts) === 0) say(version.line, `bản ${version.value} viết hai lần`);
          else if (last && compare(parts, last.parts) < 0) say(version.line, `bản ${version.value} phải đứng trước bản ${last.text}: xếp từ cũ đến mới`);
          last = { parts, text: version.value };
        }
      }
      if (update && !LEVELS.includes(update.value)) say(update.line, '"update" chỉ được là "force", "remind" hoặc "none"');
      if (note && object(note, '"note"', NOTE_LANGUAGES)) {
        for (const [language, words] of note.value) {
          if (!NOTE_LANGUAGES.includes(language)) continue;
          if (typeof words.value !== 'string' || !words.value.trim()) say(words.line, `"note.${language}" phải là chữ, không để trống`);
          else if (words.value.length > MAX_NOTE) say(words.line, `"note.${language}" dài ${words.value.length} ký tự, tối đa ${MAX_NOTE}`);
        }
      }
    }
  }
  return problems;
}
