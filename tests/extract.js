// Wyciąga wskazane funkcje (top-level `function nazwa(` / `async function nazwa(`) z index.html
// i zwraca ich kod źródłowy. Pozwala testować logikę bez przeglądarki i bez Supabase.
'use strict';
const fs = require('fs');
const path = require('path');

const SRC = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function extractFunction(name) {
  const re = new RegExp('(^|\\n)(async\\s+)?function\\s+' + name.replace(/\$/g, '\\$') + '\\s*\\(');
  const m = re.exec(SRC);
  if (!m) throw new Error('Brak funkcji w index.html: ' + name);
  const start = m.index + (m[1] ? m[1].length : 0);
  const open = SRC.indexOf('{', SRC.indexOf(')', start));
  let depth = 0, i = open, quote = null;
  for (; i < SRC.length; i++) {
    const c = SRC[i], prev = SRC[i - 1];
    if (quote) {
      if (c === '\\') { i++; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && SRC[i + 1] === '/') { i = SRC.indexOf('\n', i); continue; }
    if (c === '/' && SRC[i + 1] === '*') { i = SRC.indexOf('*/', i) + 1; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) break; }
  }
  return SRC.slice(start, i + 1);
}

function load(names, prelude) {
  const code = (prelude || '') + '\n' + names.map(extractFunction).join('\n\n') +
    '\nreturn {' + names.join(',') + '};';
  return new Function(code)();
}

module.exports = { extractFunction, load, SRC };
