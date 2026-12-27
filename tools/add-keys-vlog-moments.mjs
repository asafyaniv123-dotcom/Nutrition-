// node tools/add-keys-vlog-moments.mjs - the renewed daily vlog: several clips a day, the day in a polaroid, the month's film
// (27 Dec). '{n} רגעים מהיום' comes back with the answers it had before the 'לזכור' tile left.
import fs from 'fs';
import { execSync } from 'child_process';
const K=['היום שלך','הסרט של {month}','הסרטון ארוך מהזמן שנשאר היום, אז הוא לא יישמר. אפשר לקחת ממנו תמונה ללוח השנה.','להפעיל קול','להשתיק','לצלם עוד רגע','לראות מההתחלה','לשמור לגלריה','נשארו {n} שניות','סרטון מהגלריה','תמונה ללוח השנה'];
const A={
en:['Your day','The {month} film','This video is longer than the time left today, so it won’t be saved. You can take a picture from it for the calendar.','Turn sound on','Mute','Film another moment','Watch from the start','Save to gallery',{one:'{n} second left',other:'{n} seconds left'},'A video from the gallery','Calendar picture'],
de:['Dein Tag','Dein {month}-Film','Das Video ist länger als die Zeit, die heute noch übrig ist, und wird deshalb nicht gespeichert. Du kannst daraus ein Bild für den Kalender nehmen.','Ton einschalten','Stummschalten','Noch einen Moment filmen','Von vorn ansehen','In der Galerie sichern',{one:'Noch {n} Sekunde',other:'Noch {n} Sekunden'},'Ein Video aus der Galerie','Kalenderbild'],
es:['Tu día','La película de {month}','El vídeo dura más que el tiempo que queda hoy, así que no se guardará. Puedes sacar de él una imagen para el calendario.','Activar el sonido','Silenciar','Grabar otro momento','Ver desde el principio','Guardar en la galería',{one:'Queda {n} segundo',other:'Quedan {n} segundos'},'Un vídeo de la galería','Imagen del calendario'],
fr:['Ta journée','{month} en film','La vidéo dure plus longtemps que le temps restant aujourd’hui, elle ne sera donc pas enregistrée. Tu peux en tirer une image pour le calendrier.','Activer le son','Couper le son','Filmer un autre moment','Revoir depuis le début','Enregistrer dans la galerie',{one:'Il reste {n} seconde',other:'Il reste {n} secondes'},'Une vidéo de la galerie','Image du calendrier'],
it:['La tua giornata','Il film di {month}','Il video dura più del tempo rimasto oggi, quindi non verrà salvato. Puoi prenderne un’immagine per il calendario.','Attiva l’audio','Disattiva l’audio','Filma un altro momento','Guarda dall’inizio','Salva nella galleria',{one:'Resta {n} secondo',other:'Restano {n} secondi'},'Un video dalla galleria','Immagine del calendario'],
pt:['Seu dia','O filme de {month}','O vídeo é mais longo que o tempo que resta hoje, então não será salvo. Você pode tirar dele uma imagem para o calendário.','Ativar o som','Silenciar','Filmar outro momento','Ver desde o início','Salvar na galeria',{one:'Resta {n} segundo',other:'Restam {n} segundos'},'Um vídeo da galeria','Imagem do calendário'],
ja:['あなたの一日','{month}のムービー','この動画は今日の残り時間より長いため、保存されません。カレンダー用の画像を取り出すことはできます。','音を出す','消音','もう一つ撮る','最初から見る','ギャラリーに保存',{other:'残り{n}秒'},'ギャラリーの動画','カレンダーの画像'],
'zh-Hans':['你的一天','{month}的影片','这段视频比今天剩下的时间长，所以不会保存。可以从中选一张图片放到日历上。','打开声音','静音','再拍一个瞬间','从头观看','保存到相册',{other:'还剩 {n} 秒'},'相册里的视频','日历图片'],
'zh-Hant':['你的一天','{month}的影片','這段影片比今天剩下的時間長，所以不會儲存。可以從中選一張圖片放到日曆上。','開啟聲音','靜音','再拍一個瞬間','從頭觀看','儲存到相簿',{other:'還剩 {n} 秒'},'相簿裡的影片','日曆圖片'],
ar:['يومك','فيلم {month}','الفيديو أطول من الوقت المتبقي اليوم، لذلك لن يُحفظ. يمكنك أخذ صورة منه للتقويم.','تشغيل الصوت','كتم الصوت','تصوير لحظة أخرى','المشاهدة من البداية','الحفظ في المعرض',{zero:'لم يتبقَّ وقت',one:'بقيت ثانية واحدة',two:'بقيت ثانيتان',few:'بقيت {n} ثوانٍ',many:'بقيت {n} ثانية',other:'بقيت {n} ثانية'},'فيديو من المعرض','صورة التقويم']};
const M='{n} רגעים מהיום';
for(const l in A){const f=`data/lang/${l}.json`,raw=fs.readFileSync(f,'utf8'),ind=(raw.match(/\n( +)"/)||[0,'  '])[1].length,d=JSON.parse(raw);
  K.forEach((k,i)=>{d[k]=A[l][i];});
  if(!d[M])d[M]=JSON.parse(execSync(`git show 8307ed9c:${f}`,{maxBuffer:1e9}))[M];
  fs.writeFileSync(f,JSON.stringify(d,null,ind)+(raw.endsWith('\n')?'\n':''));}
