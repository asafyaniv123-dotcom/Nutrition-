// node tools/add-keys-vlog-cam.mjs - the vlog's one new line: the picture opened and the microphone did not (27 Dec)
import fs from 'fs';
const k='המיקרופון לא זמין כרגע, אז הסרטון יוקלט בלי קול.';
const A={en:'The microphone isn’t available right now, so the video will be recorded without sound.',
de:'Das Mikrofon ist gerade nicht verfügbar, deshalb wird das Video ohne Ton aufgenommen.',
es:'El micrófono no está disponible ahora, así que el vídeo se grabará sin sonido.',
fr:'Le micro n’est pas disponible pour le moment, la vidéo sera donc enregistrée sans le son.',
it:'Il microfono non è disponibile al momento, quindi il video verrà registrato senza audio.',
pt:'O microfone não está disponível agora, então o vídeo será gravado sem som.',
ja:'今はマイクを使えないため、動画は音声なしで録画されます。',
'zh-Hans':'麦克风暂时无法使用，所以视频会没有声音。','zh-Hant':'麥克風暫時無法使用，所以影片會沒有聲音。',
ar:'الميكروفون غير متاح الآن، لذلك سيُسجَّل الفيديو بلا صوت.'};
for(const l in A){const f=`data/lang/${l}.json`,raw=fs.readFileSync(f,'utf8'),ind=(raw.match(/\n( +)"/)||[0,'  '])[1].length,d=JSON.parse(raw);d[k]=A[l];fs.writeFileSync(f,JSON.stringify(d,null,ind)+(raw.endsWith('\n')?'\n':''));}
