/* VYCTORY — English Game verileri
   YENİ HİKÂYE EKLEMEK: VY.STORIES listesine aynı yapıda yeni bir nesne ekleyin.
   - level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' (A2–B1 gibi aralık da yazılabilir; levels listesine iki seviyeyi de koyun)
   - nodes: her sahne { scene, lines: [[konuşan, İngilizce, Türkçe]], choices: [[İngilizce, Türkçe, hedef sahne]] }
   - son sahneler: { ending: { title, tr, type, text } } ve satırlar
   - İngilizce metinde {kelime} ya da {çekimli|sözlük} yazılan kelimeler tıklanabilir olur ve sözlükte bulunmalıdır. */
window.VY = window.VY || {};

VY.STORIES = [{
  id: 'last-signal',
  title: 'The Last Signal',
  level: 'A2–B1', levels: ['A2', 'B1'],
  genre: 'Bilim kurgu · Gizem',
  minutes: 15,
  art: 'signal',
  desc: 'Fırtınalı bir gecede, kuzeydeki küçük bir araştırma istasyonunda eski telsiz tuhaf bir sinyal yakalıyor. Kim, ya da ne çağırıyor? Senin kararların hikâyeyi değiştirecek.',
  cast: {
    NARR: { name: 'Narrator', tr: 'Anlatıcı' },
    YOU: { name: 'You', tr: 'Sen · telsiz operatörü' },
    SAM: { name: 'Sam', tr: 'İstasyon mühendisi' },
    LENA: { name: 'Dr. Lena Ortiz', tr: 'Bilim insanı' },
    ECHO: { name: 'Lantern-7', tr: 'Kayıp uzay sondası' },
    HQ: { name: 'Headquarters', tr: 'Merkez' },
    BOAT: { name: 'Captain, Aurora', tr: 'Aurora teknesinin kaptanı' }
  },
  start: 'n1',
  nodes: {
    n1: { scene: 'Nadir Station · 02:14 · Storm', lines: [
      ['NARR', 'It is two in the morning. A {storm} is hitting Nadir Station, a small research base on a cold island in the north.', 'Saat gece ikiyi gösteriyor. Kuzeyde soğuk bir adadaki küçük araştırma üssü Nadir İstasyonu’nu bir fırtına dövüyor.'],
      ['NARR', 'You are the radio operator. Everyone is asleep. Only the old radio is awake, full of {static}.', 'Sen telsiz operatörüsün. Herkes uyuyor. Sadece eski telsiz uyanık, cızırtıyla dolu.'],
      ['NARR', 'Suddenly, through the noise, you hear a {signal}: three short beeps, three long, three short.', 'Aniden gürültünün arasından bir sinyal duyuyorsun: üç kısa bip, üç uzun, üç kısa.'],
      ['YOU', 'That’s strange. Nobody uses this {frequency} anymore.', 'Bu garip. Artık kimse bu frekansı kullanmıyor.'],
      ['NARR', 'Sam, the station’s engineer, walks in with messy hair.', 'İstasyonun mühendisi Sam, dağınık saçlarıyla içeri giriyor.'],
      ['SAM', 'I couldn’t sleep with this wind. Hey… what is that sound?', 'Bu rüzgârda uyuyamadım. Hey… bu ses ne?'],
      ['YOU', 'I don’t know. It repeats every two minutes.', 'Bilmiyorum. Her iki dakikada bir tekrar ediyor.'],
      ['SAM', 'Three short, three long, three short… That’s SOS! Someone is asking for help.', 'Üç kısa, üç uzun, üç kısa… Bu SOS! Biri yardım istiyor.']],
      choices: [
        ['Wake up Dr. Lena. She knows old radio systems.', 'Dr. Lena’yı uyandır. Eski telsiz sistemlerini bilir.', 'n2'],
        ['Record the signal and try to find where it comes from.', 'Sinyali kaydet ve nereden geldiğini bulmaya çalış.', 'n3']] },

    n2: { scene: 'Laboratory · 02:30', lines: [
      ['NARR', 'Dr. Lena Ortiz comes in with a cup of coffee. She listens carefully.', 'Dr. Lena Ortiz elinde bir fincan kahveyle içeri giriyor. Dikkatle dinliyor.'],
      ['LENA', 'This is not a normal SOS. Listen, there is more information inside it.', 'Bu normal bir SOS değil. Dinle, içinde daha fazla bilgi var.'],
      ['LENA', 'Give me ten minutes. I think I can {decode} it.', 'Bana on dakika ver. Sanırım şifresini çözebilirim.'],
      ['NARR', 'Ten minutes later, she turns the screen to you. There are numbers, {coordinates}, and a name: LANTERN-7.', 'On dakika sonra ekranı sana çeviriyor. Sayılar var, koordinatlar ve bir isim: LANTERN-7.'],
      ['SAM', 'Lantern-7? That’s a space {probe}! It was {launched|launch} in 1998, and it was {lost} two years later.', 'Lantern-7 mi? Bu bir uzay sondası! 1998’de fırlatıldı ve iki yıl sonra kayboldu.'],
      ['LENA', 'And now it is calling us, from an {orbit} very close to Earth.', 'Ve şimdi bizi çağırıyor, Dünya’ya çok yakın bir yörüngeden.']],
      choices: [
        ['Send a {reply} to the probe.', 'Sondaya bir cevap gönder.', 'n4'],
        ['Call {headquarters} and report everything.', 'Merkezi ara ve her şeyi bildir.', 'n5']] },

    n3: { scene: 'Radio room · 02:40', lines: [
      ['NARR', 'You press the record button. The signal is {faint}, but your computer finds its direction.', 'Kayıt düğmesine basıyorsun. Sinyal zayıf ama bilgisayarın yönünü buluyor.'],
      ['YOU', 'It’s not coming from the sky. It’s coming from the north… from the sea.', 'Gökyüzünden gelmiyor. Kuzeyden geliyor… denizden.'],
      ['NARR', 'Then the beeps change. Now they spell a word in Morse code: H-E-L-P.', 'Sonra bipler değişiyor. Şimdi Mors alfabesiyle bir kelime yazıyorlar: H-E-L-P.'],
      ['SAM', 'Somebody is out there in this storm. But the old {antenna} on the hill is broken. We can’t send anything.', 'Bu fırtınada dışarıda biri var. Ama tepedeki eski anten bozuk. Hiçbir şey gönderemeyiz.'],
      ['YOU', 'Maybe I can repair it. It’s only two hundred meters.', 'Belki tamir edebilirim. Sadece iki yüz metre.'],
      ['SAM', 'Two hundred meters in this wind? Are you crazy?', 'Bu rüzgârda iki yüz metre mi? Deli misin?']],
      choices: [
        ['Take a lamp and go to the antenna on the hill.', 'Bir fener al ve tepedeki antene git.', 'n6'],
        ['Wait for the morning and tell Dr. Lena.', 'Sabahı bekle ve Dr. Lena’ya anlat.', 'n7']] },

    n4: { scene: 'Satellite dish · 03:05', lines: [
      ['NARR', 'Lena connects the big dish. You type a short message: “This is Nadir Station. We hear you.”', 'Lena büyük çanak anteni bağlıyor. Kısa bir mesaj yazıyorsun: “Burası Nadir İstasyonu. Sizi duyuyoruz.”'],
      ['NARR', 'For a long minute, there is only {static}. Then the screen lights up.', 'Uzun bir dakika boyunca yalnızca cızırtı var. Sonra ekran aydınlanıyor.'],
      ['ECHO', 'Hello, Nadir. I am Lantern-7. My mission ended long ago, but I did not stop listening.', 'Merhaba Nadir. Ben Lantern-7. Görevim uzun zaman önce bitti ama dinlemeyi bırakmadım.'],
      ['ECHO', 'I am very tired. My batteries are almost empty. I have one last {recording} to share.', 'Çok yorgunum. Pillerim neredeyse bitti. Paylaşacak son bir kaydım var.'],
      ['SAM', 'It’s talking like a person… That’s impossible.', 'Bir insan gibi konuşuyor… Bu imkânsız.'],
      ['LENA', 'It’s a very clever program. But it needs our help to decide.', 'Çok akıllı bir program. Ama karar vermek için yardımımıza ihtiyacı var.']],
      choices: [
        ['Send the probe safe coordinates so it can come home.', 'Sondanın eve dönebilmesi için güvenli koordinatlar gönder.', 'e1'],
        ['Ask the probe what it found out there.', 'Sondaya orada ne bulduğunu sor.', 'e2']] },

    n5: { scene: 'Office · 03:10', lines: [
      ['NARR', 'You call {headquarters}. A calm voice listens to the whole story. Then it says only one sentence.', 'Merkezi arıyorsun. Sakin bir ses tüm hikâyeyi dinliyor. Sonra yalnızca tek bir cümle söylüyor.'],
      ['HQ', 'Do not answer the signal. A team is coming to you.', 'Sinyale cevap vermeyin. Size bir ekip geliyor.'],
      ['NARR', 'At six in the morning, a helicopter lands next to the station. Three people in grey jackets take every {recording}.', 'Sabah altıda istasyonun yanına bir helikopter iniyor. Gri ceketli üç kişi bütün kayıtları alıyor.'],
      ['NARR', 'Lena {whispers|whisper} so that only you can hear.', 'Lena sadece senin duyabileceğin şekilde fısıldıyor.'],
      ['LENA', 'They didn’t say thank you. They didn’t say anything.', 'Teşekkür etmediler. Hiçbir şey söylemediler.']],
      choices: [['Watch the helicopter leave.', 'Helikopterin gidişini izle.', 'e3']] },

    n6: { scene: 'The hill · 03:00', lines: [
      ['NARR', 'The wind is very strong. You walk up the hill with a lamp in your hand. You {shiver} with cold.', 'Rüzgâr çok sert. Elinde bir fenerle tepeye tırmanıyorsun. Soğuktan titriyorsun.'],
      ['NARR', 'At the {antenna}, a cable is loose. You fix it with your cold fingers.', 'Antenin yanında bir kablo gevşemiş. Donmuş parmaklarınla onu onarıyorsun.'],
      ['SAM', 'It works! I can hear them clearly now!', 'Çalışıyor! Artık onları net duyabiliyorum!'],
      ['BOAT', 'This is the fishing boat Aurora. Our engine is dead. We are near the rocks. Please help!', 'Burası Aurora balıkçı teknesi. Motorumuz durdu. Kayalıklara yakınız. Lütfen yardım edin!'],
      ['SAM', 'They are using an old emergency {beacon}. That’s why the signal sounded so strange.', 'Eski bir acil durum işaret vericisi kullanıyorlar. Sinyalin bu kadar tuhaf gelmesinin nedeni bu.']],
      choices: [['Talk to the captain and call the coast guard for a {rescue}.', 'Kaptanla konuş ve kurtarma için sahil güvenliği ara.', 'e4']] },

    n7: { scene: 'Kitchen · 07:30 · The storm is over', lines: [
      ['NARR', 'In the morning, the {storm} is over. You play the {recording} for Dr. Lena.', 'Sabah fırtına dinmiş. Kaydı Dr. Lena’ya dinletiyorsun.'],
      ['LENA', 'Play it again… slowly. Yes. This is very old technology. It’s not from a ship.', 'Tekrar çal… yavaşça. Evet. Bu çok eski bir teknoloji. Bir gemiden gelmiyor.'],
      ['NARR', 'She works for an hour. Then she shows you the screen: {coordinates} and a name, LANTERN-7.', 'Bir saat çalışıyor. Sonra sana ekranı gösteriyor: koordinatlar ve bir isim, LANTERN-7.'],
      ['SAM', 'That’s a space {probe}. It was {lost} more than twenty-five years ago!', 'Bu bir uzay sondası. Yirmi beş yıldan uzun süre önce kaybolmuştu!'],
      ['LENA', 'It is still sending. It’s waiting for an answer.', 'Hâlâ gönderiyor. Bir cevap bekliyor.']],
      choices: [
        ['Send a {reply} to the probe.', 'Sondaya bir cevap gönder.', 'n4'],
        ['Call {headquarters} and report everything.', 'Merkezi ara ve her şeyi bildir.', 'n5']] },

    e1: { scene: 'Sunrise', ending: { title: 'Homecoming', tr: 'Eve Dönüş', type: 'Mutlu son' }, lines: [
      ['NARR', 'You send the coordinates. Lantern-7 answers with two words: “Thank you.”', 'Koordinatları gönderiyorsun. Lantern-7 iki kelimeyle cevap veriyor: “Teşekkür ederim.”'],
      ['NARR', 'At sunrise, a small bright light falls slowly into the sea, near the island.', 'Gün doğarken küçük, parlak bir ışık adanın yakınında yavaşça denize düşüyor.'],
      ['LENA', 'Twenty-eight years in space, and it came home to us.', 'Uzayda yirmi sekiz yıl ve eve, bize döndü.'],
      ['SAM', 'Let’s go and find it. I’ll get the boat!', 'Hadi gidip bulalım. Tekneyi ben hazırlarım!']] },

    e2: { scene: 'Deep space', ending: { title: 'The Listener', tr: 'Dinleyici', type: 'Gizemli son' }, lines: [
      ['NARR', 'Lantern-7 sends its last {recording}. It is not a voice. It is a pattern, like music made of numbers.', 'Lantern-7 son kaydını gönderiyor. Bu bir ses değil. Sayılardan yapılmış bir müzik gibi bir düzen.'],
      ['ECHO', 'I heard this from very far away. It is not from Earth. It is not from me.', 'Bunu çok uzaklardan duydum. Dünya’dan değil. Benden de değil.'],
      ['NARR', 'Then the probe goes silent forever.', 'Sonra sonda sonsuza dek susuyor.'],
      ['LENA', 'If this is real… we are not alone.', 'Eğer bu gerçekse… yalnız değiliz.'],
      ['NARR', 'You put on your headphones. From now on, you are the listener.', 'Kulaklıklarını takıyorsun. Bundan sonra dinleyici sensin.']] },

    e3: { scene: 'Years later', ending: { title: 'Silence', tr: 'Sessizlik', type: 'Açık uçlu son' }, lines: [
      ['NARR', 'The helicopter leaves. The station is quiet again.', 'Helikopter gidiyor. İstasyon yeniden sessiz.'],
      ['NARR', 'Many years later, on a cold night, your old radio wakes up. Three short, three long, three short…', 'Yıllar sonra soğuk bir gecede eski telsizin uyanıyor. Üç kısa, üç uzun, üç kısa…'],
      ['YOU', 'Hello again, old friend.', 'Yeniden merhaba, eski dostum.']] },

    e4: { scene: 'Dawn · The coast', ending: { title: 'Storm Rescue', tr: 'Fırtınada Kurtarma', type: 'Mutlu son' }, lines: [
      ['NARR', 'You stay on the radio for three hours. You tell the captain where the rocks are.', 'Üç saat telsizin başında kalıyorsun. Kaptana kayalıkların nerede olduğunu anlatıyorsun.'],
      ['NARR', 'At dawn, the coast guard arrives. All five sailors are safe.', 'Şafakta sahil güvenlik geliyor. Beş denizcinin hepsi güvende.'],
      ['BOAT', 'Nadir Station, you saved our lives. Thank you!', 'Nadir İstasyonu, hayatımızı kurtardınız. Teşekkürler!'],
      ['SAM', 'So the last signal wasn’t from space. It was from people who needed us.', 'Demek son sinyal uzaydan gelmiyormuş. Bize ihtiyacı olan insanlardan geliyormuş.']] }
  },

  /* Sözlük: anahtar: [Türkçe, tür, okunuş (IPA), örnek cümle] */
  words: {
    storm: ['fırtına', 'noun', '/stɔːrm/', 'The storm stopped in the morning.'],
    'static': ['cızırtı, parazit', 'noun', '/ˈstætɪk/', 'I can’t hear you. There is too much static.'],
    signal: ['sinyal, işaret', 'noun', '/ˈsɪɡnəl/', 'My phone has no signal here.'],
    frequency: ['frekans', 'noun', '/ˈfriːkwənsi/', 'Change the radio to a different frequency.'],
    decode: ['şifresini çözmek', 'verb', '/diːˈkoʊd/', 'It took two days to decode the message.'],
    coordinates: ['koordinatlar', 'noun', '/koʊˈɔːrdɪnəts/', 'Send me the coordinates of the ship.'],
    probe: ['uzay sondası', 'noun', '/proʊb/', 'The probe took photos of Mars.'],
    launch: ['fırlatmak', 'verb', '/lɔːntʃ/', 'They will launch the rocket tomorrow.'],
    lost: ['kayıp, kaybolmuş', 'adjective', '/lɔːst/', 'We found the lost dog in the park.'],
    orbit: ['yörünge', 'noun', '/ˈɔːrbɪt/', 'The Moon is in orbit around the Earth.'],
    reply: ['cevap; cevap vermek', 'noun / verb', '/rɪˈplaɪ/', 'I sent an email, but there was no reply.'],
    headquarters: ['merkez, genel merkez', 'noun', '/ˈhedkwɔːrtərz/', 'The company’s headquarters is in Istanbul.'],
    faint: ['zayıf, belli belirsiz', 'adjective', '/feɪnt/', 'I heard a faint sound from the kitchen.'],
    antenna: ['anten', 'noun', '/ænˈtenə/', 'The antenna is on the roof.'],
    recording: ['kayıt', 'noun', '/rɪˈkɔːrdɪŋ/', 'Listen to the recording again.'],
    whisper: ['fısıldamak', 'verb', '/ˈwɪspər/', 'She whispered the answer to me.'],
    shiver: ['titremek', 'verb', '/ˈʃɪvər/', 'I shiver when I am cold.'],
    beacon: ['işaret vericisi, fener', 'noun', '/ˈbiːkən/', 'The beacon helps ships in the dark.'],
    rescue: ['kurtarma; kurtarmak', 'noun / verb', '/ˈreskjuː/', 'The rescue team arrived quickly.']
  },

  /* Anlama testi: [soru (İngilizce), Türkçesi, seçenekler, doğru cevap] */
  comprehension: [
    ['Where does the story begin?', 'Hikâye nerede başlıyor?', ['At a research station on a cold island', 'On a big ship', 'In a city hospital', 'On the Moon'], 0],
    ['What does the first signal sound like?', 'İlk sinyal nasıl duyuluyor?', ['Three short, three long, three short beeps', 'A woman singing', 'A long alarm', 'Nothing, it is silent'], 0],
    ['What is Sam’s job?', 'Sam’in mesleği ne?', ['Engineer', 'Doctor', 'Pilot', 'Teacher'], 0],
    ['What does SOS mean?', 'SOS ne anlama geliyor?', ['Someone is asking for help', 'Good morning', 'The storm is over', 'The radio is broken'], 0],
    ['What is Lantern-7?', 'Lantern-7 nedir?', ['A lost space probe', 'A fishing boat', 'A lighthouse', 'A helicopter'], 0]
  ]
}];

/* Seviye listesi: hikâye eklendikçe burada otomatik görünür */
VY.EN_LEVELS = [
  ['A1', 'Başlangıç'], ['A2', 'Temel'], ['B1', 'Orta'], ['B2', 'Orta üstü'], ['C1', 'İleri'], ['C2', 'Ustalık']
];
