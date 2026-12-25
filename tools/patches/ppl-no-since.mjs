// node tools/patches/ppl-no-since.mjs [--reverse] - האנשים שלי without 'how long since you spoke' (Asaf, 25 Dec: the app cannot
//   really know - the iPhone gives no call or message history, WhatsApp and Instagram expose no personal chats - so the reminder
//   is not trustworthy, and he does not want it). Nothing stored is deleted: lastContact, lastVia and contactFreq stay in the
//   records, unread. Removed from sight and use:
//   - pplOverdue() answers nobody: that alone ends the 'עברו N ימים' items in 'מה מחכה', the amber dot on a row, the 18:00
//     'מזמן לא דיברת עם…' notification (pplNudgeNative - the next sync cancels one already set), and the coach's 'overdue';
//   - the person page's 'דיברנו לפני N ימים' / 'עדיין לא דיברתם' line, the row's days column, the 'הכי מזמן' sort (the list
//     now opens by name), the 'כל כמה זמן תזכורת?' choice in both editors (the stored value is kept as it was), the contact
//     sheet's 'נרשום שדיברתם…', the coach's days_since_contact / contact_every, and the tour and welcome lines that promised it.
//   Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');
const edits = [
  ["function pplOverdue(people){\n  var out=[],i;\n",
   "function pplOverdue(people){\n  /* 25 Dec (Asaf): the app cannot know when they last spoke, so nobody is ever 'overdue'. The records keep lastContact\n     and contactFreq; nothing reads them for a reminder. */\n  return [];\n  var out=[],i;\n"],
  ["var _pplSort='recent',_pplQ='',_pplPlace='';\nvar PPL_SORTS;langOn(function(){PPL_SORTS=[\n  {v:'recent', t:''+_t('הכי מזמן')+''},\n",
   "var _pplSort='name',_pplQ='',_pplPlace='';\nvar PPL_SORTS;langOn(function(){PPL_SORTS=[\n"],
  ["  line.push(days===null?_t('עדיין לא דיברתם'):days===0?pplTodayLine(p):_t('דיברנו לפני {n} ימים',{n:days}));\n  h+='<span class=\"pp-face-x\">", "  h+='<span class=\"pp-face-x\">"],
  ["       '<span class=\"pp-row-w\">'+(days===null?'&mdash;':days===0?_t('היום'):days===1?_t('אתמול'):_t('{n} ימים',{n:days}))+'</span>'+\n       '</button>';\n  }\n  return h+'</div>';", "       '</button>';\n  }\n  return h+'</div>';"],
  ["  // Contact frequency\n  h+='<div class=\"pp-f\"><span class=\"pp-fl\">'+_t('כל כמה זמן תזכורת?')+'</div>';\n  var freqs=PEOPLE_FREQS;\n  h+='<div style=\"display:flex;gap:6px;flex-wrap:wrap\" id=\"freq-btns\">';\n  for(var fi=0;fi<freqs.length;fi++){\n    var f=freqs[fi];var isSelf=(p.contactFreq||'monthly')===f[0];\n    h+='<button type=\"button\" class=\"pp-chip'+(isSelf?' on':'')+'\" onclick=\"selectFreq(\\''+f[0]+'\\')\" id=\"freq-btn-'+f[0]+'\">'+_t(f[1])+'</button>';\n  }\n  h+='<input id=\"ep-freq\" type=\"hidden\" value=\"'+(p.contactFreq||'monthly')+'\"></div></div>';\n",
   "  // the stored rhythm is kept as it was; there is no reminder to choose it for (25 Dec)\n  h+='<input id=\"ep-freq\" type=\"hidden\" value=\"'+(p.contactFreq||'monthly')+'\">';\n"],
  ["    '<div class=\"dps-l\">'+_t('מאיפה אתם מכירים')+'</div>'+ppxEdChips(one(PEOPLE_PLACES),_ppxEd.place,'place',function(v){return _t(v);})+\n    '<div class=\"dps-l\">'+_t('כל כמה זמן תזכורת?')+'</div><div class=\"ppx-chips\">';\n  PEOPLE_FREQS.forEach(function(f){\n    h+='<button class=\"ppx-chip'+(_ppxEd.freq===f[0]?' on':'')+'\" onclick=\"ppxEdSet(\\'freq\\',\\''+f[0]+'\\')\">'+_t(f[1])+'</button>';});\n  h+='</div><button class=\"ppx-go ppx-ed-go\" onclick=\"ppxEditSave()\">'+_t('שמור')+'</button>'+\n",
   "    '<div class=\"dps-l\">'+_t('מאיפה אתם מכירים')+'</div>'+ppxEdChips(one(PEOPLE_PLACES),_ppxEd.place,'place',function(v){return _t(v);});\n  h+='<button class=\"ppx-go ppx-ed-go\" onclick=\"ppxEditSave()\">'+_t('שמור')+'</button>'+\n"],
  ["    h+='<div class=\"ppc-t\">'+esc(_t('לכתוב ל{name}',{name:p.name}))+'</div>'+\n       '<div class=\"ppc-s\">'+_t('נרשום שדיברתם רק אם תשתמש באחד מאלה.')+'</div>';\n",
   "    h+='<div class=\"ppc-t\">'+esc(_t('לכתוב ל{name}',{name:p.name}))+'</div>';\n"],
  ["      return {name:p.name,relationship:p.relationship||'',contact_every:p.contactFreq||'none',days_since_contact:daysSince(p.lastContact),\n        overdue:od.indexOf(i)>=0,dates_next_14_days:soon,\n",
   "      return {name:p.name,relationship:p.relationship||'',dates_next_14_days:soon,\n"],
  ["_t('כאן שומרים את מי שחשוב: מה קורה איתו, ימי הולדת, ומתי דיברתם לאחרונה.')", "_t('כאן שומרים את מי שחשוב: מה קורה איתו וימי הולדת.')"],
  ["_t('שם, מה הוא בשבילך, וכל כמה זמן לדבר איתו. כשעובר זמן, אני מזכיר.')", "_t('שם, מה הוא בשבילך ומאיפה אתם מכירים.')"],
  ["_t('לפי שם, מקום או תפקיד, או לפי מי שהכי הרבה זמן לא דיברתם.')", "_t('לפי שם, מקום או תפקיד.')"],
  ["_t('שם רושמים שיחה, זיכרונות ותאריכים חשובים.')", "_t('שם רושמים זיכרונות ותאריכים חשובים.')"],
  // the circle: whoever has something soonest first, then in the order they were added (it was: the last one spoken to)
  ["    return (people[b].lastContact||0)-(people[a].lastContact||0);\n  });\n  h+='<div class=\"ppx-strip\">';", "    return a-b;\n  });\n  h+='<div class=\"ppx-strip\">';"],
  ["_t('תזכורת עדינה כשמזמן לא דיברתם')", "_t('תזכורת לימי הולדת ולתאריכים חשובים')"],
];
for (const [x, y] of edits) {
  const [from, to] = REV ? [y, x] : [x, y];
  if (!from) throw new Error('empty anchor');
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
