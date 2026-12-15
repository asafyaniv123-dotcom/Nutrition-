// node tools/patches/bosu-tag.mjs [--undo] - the library's equipment tag BOSU (15 Dec, the vJCex3OdKtE class: x458-x471). The
//   trainer's own name for the half ball, the same word in every language; the eleven answers are in data/lang (key 'BOSU').
//   Not in GEN_EQUIP or TMZ_EQ: the generator and the builder do not reach for a BOSU, the picker's filter row offers it.
import fs from 'node:fs';
const f = 'tools/build-exercises.mjs', undo = process.argv.includes('--undo'); let s = fs.readFileSync(f, 'utf8');
const E = /\r\n/.test(s) ? '\r\n' : '\n';   // the file is CRLF in this checkout
const P = [["medball:'כדור כוח'" + E + '};', "medball:'כדור כוח'," + E + "  bosu:'BOSU'   /* 15 Dec: the half ball of the vJCex3OdKtE class */" + E + '};'],
           ['Q.rope,Q.medball];', 'Q.rope,Q.medball,Q.bosu];']];
for (const [a, b] of P) { const [x, y] = undo ? [b, a] : [a, b]; if (s.split(x).length !== 2) throw new Error('anchor ' + x.slice(0, 40)); s = s.replace(x, y); }
fs.writeFileSync(f, s); console.log(undo ? 'removed' : 'added');
