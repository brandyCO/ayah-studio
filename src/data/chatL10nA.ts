// Chat it out in more languages (chatItOut.ts loads the pack of the app's language). Same chats as the English, in
// each language's light everyday register; names kept. Compact: hadith → [who, opening lines, [reply, applies the
// hadith (1), the friend's reaction]]. '…' = typing. For a native speaker's read before a big launch.
export type Pack = Record<number, [string, string[], [string, 0 | 1, string[]][]][]>;
const T = '…';
export const C: Record<string, Pack> = {
  ur: {
    1: [
      ['کریم', ['ہیلو 👋', 'شیلٹر میں کھانا بانٹنے کی ویڈیو ابھی ڈالی', 'پہلے ہی 2 ہزار ویوز 😅🔥', 'سچ بتاؤں تو اسی لیے گیا تھا 😂'], [
        ['ماشاءاللہ تم گئے! 🤍 اگلی بار بس تمہارے اور اللہ کے بیچ رکھو؟', 1, ['…ہاں، ٹھیک کہتے ہو', 'ویسے بعد میں خالی سا لگا 😕', 'اگلی بار کیمرہ نہیں۔ بس میں اور وہ 🤲']],
        ['2 ہزار؟؟ اور ڈالو، 10 ہزار کرو 😂', 0, ['ہاہا پکا 😂', T, 'رکو۔ اگر ویوز کے لیے کیا… تو کیا وہ گنا بھی جائے گا؟ 🤔']],
        ['وجہ سے کیا فرق، کھانا تو کھانا ہے 🤷', 0, ['سچ ہے ان کی مدد ہوئی', 'پر میرا کیا… 🤔']]]],
      ['لیلیٰ', ['اف امتحان 😩', 'روز 6 گھنٹے پڑھ رہی ہوں بس تاکہ امی ابو مجھے کزن سے نہ ملائیں 🙄'], [
        ['اگر اللہ کے لیے بھی پڑھو؟ تاکہ لوگوں کے کام آ سکو 🌱', 1, ['ہمم، ایسا کبھی سوچا نہیں', 'وہی گھنٹے… پر کتنے زیادہ قیمتی ✨']],
        ['سیم 😂 بس کزن کو ہرا دو', 0, ['ہاہا', 'سچ میں تھکا دیتا ہے۔ لگتا ہے سب بیکار ہے 😮‍💨']]]],
      ['عمر', ['امی برتن دھلوانا چاہتی ہیں 🙄', 'کہا 5 روپے دو تو دھو دوں گا 😏'], [
        ['اللہ اور امی کے لیے کرو 🤍 اس کا اجر 5 روپے سے کہیں بڑا ہے', 1, ['…اچھا ٹھیک 😅', 'ابھی دھو رہا ہوں۔ مفت میں 🧽✨']],
        ['زبردست ڈیل 😂 10 مانگو', 0, ['ہاہا 😂', T, 'رکو… پھر تو مجھے بس 5 روپے ہی ملیں گے نا؟ 🤔']]]],
      ['سارہ', ['اسکول اسمبلی میں قرآن پڑھنے کے لیے مجھے چنا ہے 🎤', 'پر اگر لوگ سوچیں میں دکھاوا کر رہی ہوں 😬', 'شاید منع کر دوں'], [
        ['نیت ٹھیک کرو اور جاؤ 🤍 اگر اللہ کے لیے ہے تو لوگوں کی سوچ سے فرق نہیں پڑتا', 1, ['ٹھیک کہتی ہو', 'اس کے لیے نیت کر کے بس پڑھوں گی 🤲']],
        ['ہاں منع کر دو، کم ٹینشن', 0, ['ہمم…', 'پر پھر بھلائی بھی چھوٹ جائے گی 😕', 'اچھا نیت ٹھیک کر کے پڑھوں گی']]]]],
    2: [
      ['ہدیٰ خالہ', ['بیٹا 😅', 'آج کل تم نماز بہت جلدی پڑھتے ہو', 'جیسے باہر کوئی انتظار کر رہا ہو 🏃'], [
        ['آپ ٹھیک کہتی ہیں خالہ 🤍 آرام سے پڑھوں گا اور یاد رکھوں گا کہ اللہ دیکھ رہا ہے', 1, ['یہ میرا پسندیدہ جواب ہے 🥹', 'آج رات آزما کر بتانا کیسا لگا 🌙']],
        ['ہاہا مصروف ہوں، بس پڑھ لی ہو کافی ہے 🙈', 0, ['پڑھ لینا اور حاضر ہونا ایک نہیں بیٹا 💛', 'آج رات ایک بار آرام سے پڑھ کر دیکھو 🌙']]]],
      ['کریم', ['یار رات کے 2 بجے ہیں', 'کل کے کوئز کے جواب آن لائن مل گئے 👀', 'کسی کو پتا نہیں چلے گا'], [
        ['پر اللہ کو تو پتا ہوگا 🤍 بند کرو، تم کر لو گے', 1, ['…ہاں۔ ٹیب بند کر رہا ہوں', 'کل کے لیے دعا کرنا 🤞']],
        ['ہاہا مجھے بھیجو 😂', 0, ['😬', T, 'نہیں یار… یہ غلط لگا۔ چاہے کوئی نہ دیکھے']]]],
      ['سارہ', ['گروپ پروجیکٹ کا دن 😴', 'ٹیچر کلاس سے گئیں اور سب فون پر ہیں', 'میں بھی آرام کر لوں؟'], [
        ['اپنا حصہ اچھی طرح کرو 🤍 جیسے اللہ تمہیں دیکھ رہا ہے، کیونکہ وہ دیکھ رہا ہے', 1, ['اچھا اچھا 😅', 'ابھی سلائیڈز کھول رہی ہوں 💻']],
        ['آرام کرو، کوئی چیک نہیں کر رہا 😎', 0, ['سچ…', T, 'پر مجھے تو پتا ہوگا۔ اور اللہ کو بھی 😕 ابھی شروع کرتی ہوں']]]],
      ['عمر', ['میں سوئمنگ ٹیسٹ میں فیل ہو گیا 😭', 'ہر برا کام میرے ساتھ ہی کیوں ہوتا ہے'], [
        ['اللہ نے لکھا تھا، اور اس میں خیر ہے 🤍 پریکٹس کرو اور پھر کوشش کرو', 1, ['…ہاں', 'اگلے ہفتے پھر، ان شاءاللہ 💪🏊']],
        ['بس بدقسمتی ہے یار', 0, ['ہمم', 'قسمت؟ یا جو اللہ نے لکھا… 🤔', 'اچھا پھر کوشش کروں گا']]]]],
    3: [
      ['لیلیٰ', ['ہائے', 'میرا ہفتہ بہت مصروف ہے 😵', 'سوچ رہی ہوں اس ہفتے عصر اور مغرب چھوڑ دوں'], [
        ['چلو ہفتے کو نمازوں کے حساب سے پلان کرتے ہیں 🕌📅 میں مدد کروں گی', 1, ['ہاں یار 🥹', 'اپنا پلانر والا طریقہ بھیجو']],
        ['ہاں بعد میں کسی طرح پوری کر لینا', 0, ['ہمم…', 'پر نماز تو ان پانچ میں سے ہے جن پر اسلام کھڑا ہے 😕', 'اچھا میں جگہ نکالوں گی']]]],
      ['کریم', ['پہلی تنخواہ 🤑🤑', 'سب سے پہلے نیا فون لوں گا'], [
        ['ماشاءاللہ!! 🎉 اور زکوٰۃ کے بارے میں سیکھنا مت بھولنا 🤍', 1, ['ارے ہاں… مجھے تو پتا ہی نہیں زکوٰۃ کیسے ہوتی ہے', 'لسٹ میں لکھ لیا 📝']],
        ['پرو میکس لو 😎', 0, ['ہاہا 😎', T, '…شاید پہلے زکوٰۃ کے بارے میں سیکھ لوں 😅']]]],
      ['عمر', ['رمضان دو مہینے میں ہے 😟', 'اگر میں پورا دن روزہ نہ رکھ سکا تو؟'], [
        ['چلو پہلے سے مل کر پریکٹس کرتے ہیں 🤍 تھوڑے تھوڑے دن', 1, ['ڈن 🤝', 'سحری کے لیے تم مجھے اٹھانا 😅🌙']],
        ['آسان ہے، فکر نہ کرو', 0, ['تمہارے لیے آسان ہے 😅', 'پہلے مل کر پریکٹس کریں؟']]]],
      ['لیلیٰ', ['ایک پوسٹ دیکھی: ”شہادت بس الفاظ ہیں، اچھا انسان ہونا اصل ہے“ 🤔', 'کیا یہ سچ ہے؟'], [
        ['شہادت ان پانچ میں پہلی ہے جن پر اسلام بنا ہے 🤍 الفاظ بھی اور ان پر عمل بھی', 1, ['اوہ ہاں، یہ بنیاد ہے', 'الفاظ + عمل ساتھ ساتھ ✨']],
        ['پتا نہیں، اچھا لگتا ہے', 0, ['ہمم', T, 'پر حدیث تو شہادت سے شروع ہوتی ہے… دوبارہ دیکھتی ہوں 🤔']]]]],
  },
  id: {
    1: [
      ['Karim', ['woi 👋', 'barusan upload video aku bagi-bagi makanan di penampungan', 'udah 2rb views 😅🔥', 'jujur itu sebenernya alasan utama aku ke sana wkwk'], [
        ['MasyaAllah kamu dateng! 🤍 tapi yang berikutnya cukup antara kamu dan Allah aja?', 1, ['…iya. bener juga', 'abis itu malah kerasa kosong sih 😕', 'lain kali tanpa kamera. cuma aku dan Dia 🤲']],
        ['2rb?? upload lagi, kejar 10rb 😂', 0, ['wkwk siap 😂', T, 'eh bentar. kalau aku lakuin demi views… itu dihitung nggak sih? 🤔']],
        ['siapa peduli alasannya, makanan ya makanan 🤷', 0, ['iya sih itu bantu mereka', 'tapi buat aku gimana… 🤔']]]],
      ['Layla', ['duh ujian 😩', 'belajar 6 jam sehari biar ortu berhenti bandingin aku sama sepupu 🙄'], [
        ['gimana kalau belajarnya juga karena Allah? biar bisa bantu orang 🌱', 1, ['hmm. belum pernah kepikiran gitu', 'jamnya sama… tapi nilainya jauh lebih besar ✨']],
        ['sama 😂 kalahin aja sepupunya', 0, ['wkwk', 'jujur capek. kayak sia-sia semua 😮‍💨']]]],
      ['Omar', ['ibu nyuruh aku cuci piring 🙄', 'aku bilang mau asal dikasih 5 ribu 😏'], [
        ['lakuin karena Allah dan buat ibu 🤍 pahalanya jauh lebih gede dari 5 ribu', 1, ['…ya udah deh 😅', 'nyuci sekarang. gratis 🧽✨']],
        ['deal pinter 😂 minta 10 ribu', 0, ['wkwk 😂', T, 'eh… berarti aku cuma dapet 5 ribu doang ya? 🤔']]]],
      ['Sara', ['aku dipilih baca Quran di apel sekolah 🎤', 'tapi gimana kalau orang ngira aku pamer 😬', 'apa aku tolak aja'], [
        ['luruskan niat terus maju 🤍 kalau karena Allah, omongan orang nggak penting', 1, ['bener juga', 'aku niatin buat Dia dan baca aja 🤲']],
        ['iya tolak aja, biar nggak stres', 0, ['hmm…', 'tapi nanti kebaikannya juga hilang 😕', 'oke aku luruskan niat dan maju']]]]],
    2: [
      ['Tante Huda', ['nak 😅', 'sekarang salatmu cepet banget', 'kayak ada yang nungguin di luar 🏃'], [
        ['Tante bener 🤍 aku pelan-pelan dan inget Allah melihatku', 1, ['itu jawaban favorit Tante 🥹', 'coba malam ini, nanti cerita rasanya gimana 🌙']],
        ['hehe lagi sibuk, yang penting udah 🙈', 0, ['udah salat beda sama hadir di salat, nak 💛', 'coba sekali aja pelan-pelan malam ini 🌙']]]],
      ['Karim', ['bro udah jam 2 pagi', 'nemu jawaban kuis besok di internet 👀', 'nggak bakal ada yang tau'], [
        ['tapi Allah tau 🤍 tutup aja, kamu pasti bisa', 1, ['…iya. tutup tab.', 'doain aku besok ya 🤞']],
        ['wkwk kirim ke aku 😂', 0, ['😬', T, 'nggak deh… rasanya salah. walau nggak ada yang liat']]]],
      ['Sara', ['hari kerja kelompok 😴', 'guru keluar kelas dan semua main HP', 'aku santai juga aja?'], [
        ['kerjain bagianmu dengan bener 🤍 seolah Allah melihatmu, karena Dia memang melihat', 1, ['oke oke 😅', 'buka slide sekarang 💻']],
        ['santai, nggak ada yang ngecek 😎', 0, ['iya sih…', T, 'tapi aku tau. dan Allah juga 😕 mulai sekarang']]]],
      ['Omar', ['aku gagal tes renang 😭', 'kenapa semua yang jelek kejadian ke AKU'], [
        ['Allah yang menetapkan, dan pasti ada kebaikannya 🤍 latihan terus coba lagi', 1, ['…iya', 'minggu depan lagi, insyaAllah 💪🏊']],
        ['lagi sial aja bro', 0, ['hmm', 'sial? atau takdir Allah… 🤔', 'oke aku coba lagi']]]]],
    3: [
      ['Layla', ['haiii', 'mingguku GILA 😵', 'kepikiran skip Asar sama Magrib minggu ini'], [
        ['yuk atur minggumu di sekitar salat aja 🕌📅 aku bantu', 1, ['ya ampun iya 🥹', 'kirim trik planner-mu dong']],
        ['iya nanti diganti aja', 0, ['hmm…', 'tapi salat itu salah satu dari lima yang jadi dasar Islam 😕', 'oke aku selipin']]]],
      ['Karim', ['GAJI PERTAMA 🤑🤑', 'yang pertama dibeli: HP baru'], [
        ['MasyaAllah!! 🎉 jangan lupa belajar soal zakat juga ya 🤍', 1, ['eh iya… aku bahkan nggak tau zakat gimana', 'masuk daftar 📝']],
        ['ambil yang pro max 😎', 0, ['wkwk 😎', T, '…oke mungkin belajar zakat dulu 😅']]]],
      ['Omar', ['Ramadan 2 bulan lagi 😟', 'kalau aku nggak kuat puasa seharian gimana'], [
        ['yuk latihan bareng sebelum datang 🤍 beberapa hari dulu', 1, ['deal 🤝', 'kamu bangunin aku sahur ya 😅🌙']],
        ['gampang kok, santai', 0, ['gampang buat kamu 😅', 'latihan bareng dulu yuk?']]]],
      ['Layla', ['liat postingan: “syahadat cuma kata-kata, yang penting jadi orang baik” 🤔', 'emang bener?'], [
        ['syahadat itu yang pertama dari lima dasar Islam 🤍 diucapkan dan dijalani', 1, ['oh iya, itu fondasinya', 'kata + amal bareng ✨']],
        ['nggak tau, kedengerannya bagus', 0, ['hmm', T, 'tapi hadisnya mulai dari syahadat… aku cek lagi deh 🤔']]]]],
  },
  tr: {
    1: [
      ['Kerim', ['naber 👋', 'barınakta yemek dağıttığım videoyu attım', 'şimdiden 2 bin izlenme 😅🔥', 'açıkçası asıl gitme sebebim buydu 😂'], [
        ['Maşallah gitmişsin! 🤍 ama bir dahakini sadece seninle Allah arasında tut?', 1, ['…evet. haklısın', 'zaten sonra içim boş gibiydi 😕', 'bir dahakine kamera yok. sadece ben ve O 🤲']],
        ['2 bin mi?? devam, 10 bini yakala 😂', 0, ['haha tamam 😂', T, 'dur. izlenme için yaptıysam… sayılır mı ki? 🤔']],
        ['sebebi kimin umurunda, yemek yemektir 🤷', 0, ['doğru, onlara faydası oldu', 'ama ya ben… 🤔']]]],
      ['Leyla', ['of sınavlar 😩', 'günde 6 saat çalışıyorum sırf annemler beni kuzenimle kıyaslamasın diye 🙄'], [
        ['ya Allah için de çalışsan? insanlara faydalı olmak için 🌱', 1, ['hmm. hiç böyle düşünmemiştim', 'aynı saatler… ama çok daha değerli ✨']],
        ['aynen 😂 kuzeni geç yeter', 0, ['haha', 'açıkçası yoruyor. hepsi boşuna gibi 😮‍💨']]]],
      ['Ömer', ['annem bulaşıkları yıkamamı istiyor 🙄', '5 lira verirse yaparım dedim 😏'], [
        ['Allah için ve annen için yap 🤍 sevabı 5 liradan çok daha büyük', 1, ['…tamam peki 😅', 'şimdi yıkıyorum. ücretsiz 🧽✨']],
        ['akıllıca 😂 10 iste', 0, ['haha 😂', T, 'dur… o zaman sadece 5 lira alırım, değil mi? 🤔']]]],
      ['Sara', ['okul töreninde Kuran okumak için beni seçtiler 🎤', 'ama ya gösteriş yapıyorum sanarlarsa 😬', 'belki hayır demeliyim'], [
        ['niyetini düzelt ve git 🤍 Allah içinse insanların ne düşündüğü önemli değil', 1, ['haklısın', 'O’nun için niyet edip okuyacağım 🤲']],
        ['evet hayır de, daha az stres', 0, ['hmm…', 'ama o zaman hayrı da kaçırırım 😕', 'tamam niyetimi düzeltip okuyacağım']]]]],
    2: [
      ['Hüda teyze', ['yavrum 😅', 'bu aralar namazı çok hızlı kılıyorsun', 'sanki dışarıda biri bekliyor 🏃'], [
        ['haklısın teyze 🤍 yavaşlayacağım ve Allah’ın beni gördüğünü hatırlayacağım', 1, ['en sevdiğim cevap bu 🥹', 'bu gece dene, nasıl hissettirdi anlat 🌙']],
        ['haha meşgulüm, kılınmış olsun yeter 🙈', 0, ['kılmak ile orada olmak aynı değil yavrum 💛', 'bu gece bir kere yavaşça dene 🌙']]]],
      ['Kerim', ['kanka saat gece 2', 'yarınki quizin cevaplarını internette buldum 👀', 'kimse bilmez'], [
        ['ama Allah bilir 🤍 kapat, sen yaparsın', 1, ['…evet. sekmeyi kapatıyorum.', 'yarın için dua et 🤞']],
        ['haha bana da at 😂', 0, ['😬', T, 'yok aslında… yanlış geldi. kimse görmese bile']]]],
      ['Sara', ['grup ödevi günü 😴', 'öğretmen sınıftan çıktı, herkes telefonda', 'ben de takılayım mı?'], [
        ['kendi kısmını düzgün yap 🤍 Allah seni görüyormuş gibi, çünkü görüyor', 1, ['tamam tamam 😅', 'slaytları açıyorum 💻']],
        ['takıl, kimse kontrol etmiyor 😎', 0, ['doğru…', T, 'ama ben bilirim. Allah da bilir 😕 başlıyorum']]]],
      ['Ömer', ['yüzme sınavından kaldım 😭', 'neden her kötü şey BENİM başıma geliyor'], [
        ['Allah takdir etti, içinde hayır var 🤍 çalış ve tekrar dene', 1, ['…evet', 'haftaya yine, inşallah 💪🏊']],
        ['şanssızlık kanka', 0, ['hmm', 'şans mı? yoksa Allah’ın takdiri mi… 🤔', 'tamam tekrar deneyeceğim']]]]],
    3: [
      ['Leyla', ['selaaam', 'bu haftam ÇILGIN 😵', 'bu hafta ikindi ile akşamı atlamayı düşünüyorum'], [
        ['haftanı namazlara göre planlayalım 🕌📅 yardım ederim', 1, ['aaa evet 🥹', 'şu ajanda taktiğini at']],
        ['olur sonra kaza edersin', 0, ['hmm…', 'ama namaz İslam’ın üzerine kurulduğu beş şeyden biri 😕', 'tamam sığdıracağım']]]],
      ['Kerim', ['İLK MAAŞ 🤑🤑', 'ilk alacağım şey: yeni telefon'], [
        ['Maşallah!! 🎉 zekâtı öğrenmeyi de unutma 🤍', 1, ['aa evet… zekât nasıl oluyor bilmiyorum bile', 'listeye ekledim 📝']],
        ['pro max al 😎', 0, ['haha 😎', T, '…tamam belki önce zekâtı öğrenmeliyim 😅']]]],
      ['Ömer', ['Ramazan’a 2 ay var 😟', 'ya bütün gün oruç tutamazsam'], [
        ['gelmeden birlikte alışalım 🤍 birkaç gün birkaç gün', 1, ['anlaştık 🤝', 'sahura sen kaldır beni 😅🌙']],
        ['kolay, merak etme', 0, ['sana kolay 😅', 'önce birlikte alışsak mı?']]]],
      ['Leyla', ['bir paylaşım gördüm: “şehadet sadece sözdür, önemli olan iyi insan olmak” 🤔', 'doğru mu?'], [
        ['şehadet İslam’ın üzerine kurulduğu beşin ilki 🤍 hem söz hem onunla yaşamak', 1, ['ha doğru, temel o', 'söz + amel birlikte ✨']],
        ['bilmem, kulağa hoş geliyor', 0, ['hmm', T, 'ama hadis şehadetle başlıyor… bir daha bakayım 🤔']]]]],
  },
};
