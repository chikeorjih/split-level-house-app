// Source edits behind Debug mode's Delete button (served by scripts/serve.mjs).
//   removeElement(text, line, col)          removes the statement whose build call starts at line:col
//   removeOpening(text, line, col, index)   removes entry `index` of the ops:[...] list in the W({...}) call at line:col
// Both return { text, removed, line } or throw an Error whose message explains why the edit isn't safe. Every result is
// syntax-checked; a declaration such as `const p=T(...)` takes its whole block (and an emptied loop) with it so nothing is left dangling.
import vm from 'node:vm';

const OPEN = '([{', CLOSE = ')]}';
// matching bracket for every bracket outside strings, template text, comments and regex literals (m.comment marks comment characters)
function brackets(t) {
  const m = new Int32Array(t.length).fill(-1), st = []; m.comment = new Uint8Array(t.length);
  const prevSig = i => { for (let j = i - 1; j >= 0; j--) if (!/\s/.test(t[j])) return t[j]; return ''; };
  let i = 0;
  const template = () => { // i is just past a backtick, or just past the } that closes a ${...}
    while (i < t.length) {
      if (t[i] === '\\') { i += 2; continue; }
      if (t[i] === '`') { i++; return; }
      if (t[i] === '$' && t[i + 1] === '{') { st.push(-(i + 1) - 1); i += 2; return; } // negative marks a template hole
      i++;
    }
  };
  while (i < t.length) {
    const c = t[i], n = t[i + 1];
    if (c === '/' && n === '/') { let e = t.indexOf('\n', i); if (e < 0) e = t.length; m.comment.fill(1, i, e); i = e; continue; }
    if (c === '/' && n === '*') { let e = t.indexOf('*/', i + 2); e = e < 0 ? t.length : e + 2; m.comment.fill(1, i, e); i = e; continue; }
    if (c === '"' || c === "'") { i++; while (i < t.length && t[i] !== c && t[i] !== '\n') { if (t[i] === '\\') i++; i++; } i++; continue; }
    if (c === '`') { i++; template(); continue; }
    if (c === '/') {
      const p = prevSig(i);
      if (!p || '(,=:[!&|?{};+-*%<>~^'.includes(p)) {
        i++; let cls = false;
        while (i < t.length && t[i] !== '\n') { const d = t[i]; if (d === '\\') { i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; i++; }
        i++; continue;
      }
    }
    if (OPEN.includes(c)) st.push(i);
    else if (CLOSE.includes(c)) {
      const o = st.pop();
      if (o !== undefined && o < 0 && c === '}') { i++; template(); continue; } // end of a ${...} hole
      if (o !== undefined && o >= 0) { m[o] = i; m[i] = o; }
    }
    i++;
  }
  return m;
}
const offsetOf = (t, line, col) => { let o = 0; for (let l = 1; l < line; l++) { o = t.indexOf('\n', o) + 1; if (!o) throw new Error('line ' + line + ' is past the end of the file'); } return o + col - 1; };
const lineOf = (t, o) => t.slice(0, o).split('\n').length;
const ws = c => c === ' ' || c === '\t' || c === '\r' || c === '\n';
// the statement around offset p: climbs out of argument lists, stops at ; { } on the way back and ; or the enclosing } on the way forward
function statement(t, m, p) {
  let s = p - 1, open = -1;
  while (s >= 0) {
    const c = t[s];
    if (c === ';' || (c === '}' && m[s] >= 0) || m.comment[s]) break;
    if (CLOSE.includes(c) && m[s] >= 0) { s = m[s] - 1; continue; }
    if (c === '{') { open = s; break; }
    s--; // includes climbing out of an enclosing ( or [
  }
  let start = s + 1; while (start < t.length && ws(t[start])) start++;
  let e = p;
  while (e < t.length) {
    const c = t[e];
    if (OPEN.includes(c) && m[e] >= 0) { e = m[e] + 1; continue; }
    if (c === ';') { e++; break; }
    if (c === '}') break; // end of the enclosing block
    e++; // includes climbing out of an enclosing ) or ]
  }
  return { start, end: e, open };
}
// a { at `o`: is it a loop/if body, a plain block, or something we must not touch (function body, object)?
function blockKind(t, m, o) {
  let j = o - 1; while (j >= 0 && ws(t[j])) j--;
  if (j < 0 || ';{}'.includes(t[j])) return { kind: 'block', start: o };
  if (t[j] === ')' && m[j] >= 0) {
    let k = m[j] - 1; while (k >= 0 && ws(t[k])) k--;
    const kw = t.slice(0, k + 1).match(/(?:^|[^\w$.])(for|while|if)$/);
    if (kw) return { kind: kw[1], start: k + 1 - kw[1].length };
  }
  return { kind: 'other' };
}
function cut(t, start, end) {
  // take the whole line if nothing else is left on it
  let a = start; while (a > 0 && (t[a - 1] === ' ' || t[a - 1] === '\t')) a--;
  let b = end; while (b < t.length && (t[b] === ' ' || t[b] === '\t' || t[b] === '\r')) b++;
  if ((a === 0 || t[a - 1] === '\n') && (b >= t.length || t[b] === '\n')) return t.slice(0, a) + t.slice(b + 1);
  // otherwise drop one separating space: after it, or before it at the end of a line
  const ls = t.lastIndexOf('\n', start - 1) + 1, atIndent = !t.slice(ls, start).trim();
  if (t[end] === ' ' && (atIndent || t[start - 1] === ' ')) end++;
  else if ((t[end] === '\n' || t[end] === '\r') && t[start - 1] === ' ') start--;
  return t.slice(0, start) + t.slice(end);
}
function check(text, file) { try { new vm.Script(text, { filename: file || 'edited.js' }); } catch (e) { throw new Error('the edit would leave a syntax error (' + e.message + '), so nothing was changed'); } }

export function removeElement(text, line, col, file) {
  const m = brackets(text), p = offsetOf(text, line, col);
  let { start, end, open } = statement(text, m, p);
  const stmt = text.slice(start, end), decl = stmt.match(/^(?:const|let|var)\s+([\w$]+)\s*=/);
  if (decl) { // a declared piece is used by what follows it in the block: take the block
    if (open < 0) throw new Error(`"${decl[1]}" is declared outside a block, so removing it could break code that uses it`);
    const rest = text.slice(end, m[open]);
    if (new RegExp('(^|[^\\w$.])' + decl[1].replace(/\$/g, '\\$') + '(?![\\w$])').test(rest)) {
      const bk = blockKind(text, m, open);
      if (bk.kind === 'other') throw new Error('it is built inside a function or object body, so it has to be removed by hand');
      if (bk.kind === 'if') throw new Error('it is built inside an if statement, so it has to be removed by hand');
      start = bk.start; end = m[open] + 1;
    }
  }
  // an enclosing loop left with nothing in it goes too
  for (;;) {
    let o = start - 1; while (o >= 0 && ws(text[o])) o--;
    if (text[o] !== '{' || m[o] < 0) break;
    let c = end; while (c < text.length && ws(text[c])) c++;
    if (c !== m[o]) break;
    const bk = blockKind(text, m, o);
    if (bk.kind !== 'for' && bk.kind !== 'while' && bk.kind !== 'block') break;
    start = bk.start; end = m[o] + 1;
  }
  const removed = text.slice(start, end), out = cut(text, start, end);
  check(out, file);
  return { text: out, removed, line: lineOf(text, start) };
}

export function removeOpening(text, line, col, index, file) {
  const m = brackets(text), p = offsetOf(text, line, col), par = text.indexOf('(', p);
  if (par < 0 || m[par] < 0) throw new Error('could not find the wall call at line ' + line);
  const body = text.slice(par, m[par]), re = /\bops\s*:\s*\[/g; let hit, arr = -1;
  while ((hit = re.exec(body))) { arr = par + hit.index + hit[0].length - 1; break; }
  if (arr < 0 || m[arr] < 0) throw new Error('this wall gets its openings from elsewhere, so the opening has to be removed by hand');
  const items = []; let i = arr + 1, s = i;
  while (i < m[arr]) { const c = text[i]; if (OPEN.includes(c) && m[i] >= 0) { i = m[i] + 1; continue; } if (c === ',') { items.push([s, i]); s = i + 1; } i++; }
  if (text.slice(s, m[arr]).trim()) items.push([s, m[arr]]);
  if (index < 0 || index >= items.length) throw new Error(`the wall lists ${items.length} openings in its code, not ${index + 1}`);
  let [a, b] = items[index];
  if (index < items.length - 1) b = items[index + 1][0]; else if (index > 0) a = items[index - 1][1];
  const removed = text.slice(items[index][0], items[index][1]).trim(), out = text.slice(0, a) + text.slice(b);
  check(out, file);
  return { text: out, removed, line: lineOf(text, items[index][0]) };
}

// Arrange mode's Save to code: rewrite the position (x, z) and turn (ry) arguments of the T(tag,x,y,z,ry,name) call at line:col.
// x and z must be plain numbers in the source (a piece placed by a loop variable can't be moved on its own); ry may be any expression.
const NUM = /^\s*-?(\d+\.?\d*|\.\d+)\s*$/;
export function fmtNum(v) { const r = Math.round(v * 100) / 100; return String(r === 0 ? 0 : r).replace(/^(-?)0\./, '$1.'); }
// an angle as source text: a multiple of 15 degrees reads as a fraction of Math.PI, anything else as radians
export function fmtAngle(a) {
  const k = Math.round(a / (Math.PI / 12)), w = ((a % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI, kk = Math.round(w / (Math.PI / 12));
  if (Math.abs(a - k * Math.PI / 12) > 1e-4) return w.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  if (kk === 0) return '0';
  const g = (p, q) => q ? g(q, p % q) : p, d = g(Math.abs(kk), 12), n = kk / d, m = 12 / d;
  return (n < 0 ? '-' : '') + 'Math.PI' + (Math.abs(n) !== 1 ? '*' + Math.abs(n) : '') + (m !== 1 ? '/' + m : '');
}
// a wall piece's TW(tag,x,y,z,ry,name,rw) call (wall = {y, rw}) also gets its height y and its turn in the wall's plane rw (the 7th argument)
export function moveT(text, line, col, x, z, ry, file, wall) {
  const m = brackets(text), p = offsetOf(text, line, col), par = text.indexOf('(', p);
  if (!(wall ? /^TW\s*\(/ : /^T\s*\(/).test(text.slice(p, par + 1)) || m[par] < 0) throw new Error('the code at line ' + line + ' is not a ' + (wall ? 'TW' : 'T') + '(...) furniture call');
  const args = []; let i = par + 1, s = i;
  while (i < m[par]) { const c = text[i]; if ('([{'.includes(c) && m[i] >= 0) { i = m[i] + 1; continue; }
    if (c === "'" || c === '"' || c === '`') { i++; while (i < m[par] && text[i] !== c) i += text[i] === '\\' ? 2 : 1; i++; continue; }   // (a comma inside a name string isn't a separator)
    if (c === ','){ args.push([s, i]); s = i + 1; } i++; }
  args.push([s, m[par]]);
  if (args.length < 4) throw new Error('the T(...) call at line ' + line + ' has fewer than four arguments');
  for (const k of [1, 3]) if (!NUM.test(text.slice(...args[k]))) throw new Error('its position is set by code (' + text.slice(...args[k]).trim() + '), not a number, so it has to be moved by hand');
  const rep = [[1, fmtNum(x)], [3, fmtNum(z)]];
  let out = text;
  if (wall) { if (!NUM.test(text.slice(...args[2]))) throw new Error('its height is set by code, so it has to be moved by hand'); if (args.length < 6) throw new Error('the TW(...) call at line ' + line + ' needs its name argument');
    rep.push([2, fmtNum(wall.y)]); if (args.length >= 7) rep.push([6, fmtAngle(wall.rw)]); else out = out.slice(0, args[5][1]) + ',' + fmtAngle(wall.rw) + out.slice(args[5][1]); }
  if (args.length >= 5) rep.push([4, fmtAngle(ry)]);
  else if (Math.abs(ry) > 1e-6) out = out.slice(0, args[3][1]) + ',' + fmtAngle(ry) + out.slice(args[3][1]);
  for (const [k, v] of rep.sort((a, b) => b[0] - a[0])) { const [a0, a1] = args[k], lead = text.slice(a0, a1).match(/^\s*/)[0]; out = out.slice(0, a0) + lead + v + out.slice(a1); }
  check(out, file);
  return { text: out, line };
}
