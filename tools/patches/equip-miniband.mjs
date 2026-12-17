// usage: node tools/patches/equip-miniband.mjs [--reverse]
// The library learns מיני-בנד as equipment (17 Dec, L-l100-w1 21 Banded Plank Jacks, approved by Asaf 18:25). The app was already
//   ready for it: the generator's gym list and home-kit chip (GEN_EQUIP, TMZ), its line icon (EQ_ICONS) and a translation in every
//   language file - only build-exercises.mjs refused it ("unknown equipment"). Same shape as BOSU on 15 Dec. A mini-band is not
//   a long band: filed as גומייה it would be handed to someone who owns only a long one.
import fs from 'node:fs';
const F = 'tools/build-exercises.mjs', REV = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8'); const NL = s.includes('\r\n') ? '\r\n' : '\n';
const P = [
  [`  bosu:'BOSU'   /* 15 Dec: the half ball of the vJCex3OdKtE class */`, `  bosu:'BOSU',   /* 15 Dec: the half ball of the vJCex3OdKtE class */\n  miniband:'מיני-בנד'   /* 17 Dec: L-l100-w1 21; the app already draws and translates it */`],
  [`Q.trx,Q.box,Q.sled,Q.rope,Q.medball,Q.bosu];`, `Q.trx,Q.box,Q.sled,Q.rope,Q.medball,Q.bosu,Q.miniband];`],
];
for (const [a, b] of P) { const [x, y] = (REV ? [b, a] : [a, b]).map((z) => z.replace(/\r?\n/g, NL)); const k = s.split(x).length - 1; if (k !== 1) throw new Error(`anchor x${k}: ${x.slice(0, 60)}`); s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied', P.length);
