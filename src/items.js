/*
 * Enneagram Profil Envanteri — madde bankası
 * İçerik lisansı: CC BY 4.0 (bkz. LICENSE-CONTENT). Tüm maddeler bu proje için özgün yazılmıştır (K-03, K-04).
 *
 * Bölüm A: 108 motivasyon maddesi (9 tip x 12), alt boyutlar: arzu, korku, dikkat, ifade. rev = ters kodlu.
 *          + 6 tutarlılık maddesi (pair: eşlendiği madde) + 2 dikkat maddesi (expect: beklenen yanıt).
 * Bölüm B: 36 zorunlu seçim çifti (her tip çifti bir kez, her tip 8 kez).
 * Bölüm C: 27 içgüdü maddesi (KK, SO, BB x 9).
 */
(function (g) {
  'use strict';

  var FACETS = { a: 'Temel arzu', k: 'Temel korku', d: 'Dikkat odağı', i: 'Davranışsal ifade' };

  // [tip, alt boyut, ters, metin]
  var L = [
    [1,'a',0,'İçimde, işlerin olması gereken doğru biçimini bilen bir ölçü vardır ve ona uymadan rahat edemem.'],
    [1,'a',0,'Bir işi yalnızca bitirmek bana yetmez; doğru yapılmış olması gerekir.'],
    [1,'a',0,'Kendimi iyi hissetmem, ilkelerime uygun davrandığımı bilmeme bağlıdır.'],
    [1,'k',0,'Bir hatamın başkaları tarafından fark edilmesi bende uzun süre geçmeyen bir rahatsızlık bırakır.'],
    [1,'k',0,'Kontrolsüz bir öfke göstermek, kendimde en az onaylayacağım şeylerden biridir.'],
    [1,'k',0,'Özensiz ya da sorumsuz biri olarak görülme düşüncesi beni rahatsız eder.'],
    [1,'d',0,'Bir ortama girdiğimde ilk dikkatimi çeken, düzeltilmesi gereken şeyler olur.'],
    [1,'d',0,'Kafamın içinde yaptıklarımı sürekli değerlendiren, eleştiren bir ses vardır.'],
    [1,'d',1,'Kurallar bana ters geldiğinde onları esnetmekte hiç zorlanmam.'],
    [1,'i',0,'Başkalarının işi gelişigüzel yapması, dile getirmesem de içimde gerginlik yaratır.'],
    [1,'i',0,'Dinlenmeye ancak yapılması gerekenler bittiğinde kendime izin veririm.'],
    [1,'i',1,'Küçük kusurlar ve eksikler gözüme pek çarpmaz.'],

    [2,'a',0,'Birinin hayatında gerçekten fark yarattığımı hissetmek bana en derin tatmini verir.'],
    [2,'a',0,'İnsanlara yakın olmanın en doğal yolu bana onların ihtiyacını karşılamak gibi gelir.'],
    [2,'a',0,'Sevildiğimi en çok, birine gerekli olduğumda hissederim.'],
    [2,'k',0,'Verdiğim emeğin karşılıksız ya da görünmez kalması beni beklediğimden fazla incitir.'],
    [2,'k',0,'İstenmediğimi ya da dışarıda bırakıldığımı hissetmek beni derinden sarsar.'],
    [2,'k',0,'Kendi ihtiyacım için birinden yardım istemek bana bencilce gelir.'],
    [2,'d',0,'Bir odaya girdiğimde kimin neye ihtiyacı olduğunu hemen sezerim.'],
    [2,'d',0,'İnsanlarla ilişkimi, onlar için ne yapabileceğim üzerinden kurarım.'],
    [2,'d',1,'Başkalarının duygusal ihtiyaçları dikkatimi pek çekmez; daha çok işin kendisine bakarım.'],
    [2,'i',0,'İstenmeden yardıma koştuğum, sonra bunun fazla olduğunu fark ettiğim olur.'],
    [2,'i',0,'Kendi yorgunluğumu, başkalarına destek olurken çoğu zaman sonradan fark ederim.'],
    [2,'i',1,'İlişkilerde kendi ihtiyaçlarımı açıkça söyler, karşılanmasını beklerim.'],

    [3,'a',0,'Bir alanda öne çıkan, başarılı biri olarak tanınmak beni güçlü biçimde harekete geçirir.'],
    [3,'a',0,'Kendimi değerli hissetmem büyük ölçüde ulaştığım sonuçlara bağlıdır.'],
    [3,'a',0,'Hedefi olmayan bir dönem bana boşa geçmiş zaman gibi gelir.'],
    [3,'k',0,'Başkalarının önünde başarısız görünmek, yaşayabileceğim en rahatsız edici durumlardandır.'],
    [3,'k',0,'Sıradan bir performans sergilediğimde kendimi olduğumdan daha az değerli hissederim.'],
    [3,'k',0,'Yavaşladığımda ya da durduğumda geride kalacakmışım gibi bir tedirginlik duyarım.'],
    [3,'d',0,'Yeni bir ortamda neyin takdir edildiğini hızla çözer, ona göre öne çıkarım.'],
    [3,'d',0,'Duygularımı çoğu zaman işim bitene kadar beklemeye alırım.'],
    [3,'d',0,'Kendimi tanıtırken karşımdakinin beklentisine göre vurguladığım yönleri değiştiririm.'],
    [3,'i',0,'Ortaya koyduğum işin başkalarında bırakacağı izlenimi sık sık hesaba katarım.'],
    [3,'i',1,'Amaçsız, verimsiz geçen bir günden sonra kendimi hiç suçlu hissetmem.'],
    [3,'i',1,'Başkalarının başarılarımı bilip bilmemesi benim için pek fark etmez.'],

    [4,'a',0,'Kim olduğumu yansıtan, başkalarınınkine benzemeyen bir hayat sürmek benim için vazgeçilmezdir.'],
    [4,'a',0,'Yaşadıklarımın derin bir anlam taşıdığını hissetmeye ihtiyaç duyarım.'],
    [4,'a',0,'Duygularımı olduğu gibi ve sahici biçimde ifade edebilmek benim için çok önemlidir.'],
    [4,'k',0,'Sıradan, kimliksiz biri olup kalabalığın içinde kaybolmaktan korkarım.'],
    [4,'k',0,'Bende temel bir şeyin eksik olduğu hissi zaman zaman içime çöker.'],
    [4,'k',0,'Gerçek duygularımın anlaşılmaması beni insanlardan uzaklaştırır.'],
    [4,'d',0,'Başkalarında olup bende olmayana dikkatim kolayca kayar.'],
    [4,'d',0,'Hüzün gibi ağır duygulardan kaçmam; onları anlamaya çalışırım.'],
    [4,'d',0,'Bir yerde kendimi farklı hissettiğimde bunu hem acı hem değerli bulurum.'],
    [4,'i',0,'Ruh halim gün içinde belirgin biçimde iniş çıkış gösterir.'],
    [4,'i',1,'Duygularımı uzun uzun düşünmek yerine pratik işlere geçmeyi tercih ederim.'],
    [4,'i',1,'Başkalarıyla aynı tarzda olmak beni hiç rahatsız etmez.'],

    [5,'a',0,'Bir konuyu derinlemesine kavramak, bana dünyada sağlam durduğumu hissettirir.'],
    [5,'a',0,'Kendi başıma yetebilmek, kimseye muhtaç olmamak benim için temel bir ihtiyaçtır.'],
    [5,'a',0,'Düşünebileceğim, kimsenin benden bir şey beklemediği bir zaman ve alan bana hayat verir.'],
    [5,'k',0,'Hazırlığım eksikken bir işe girişmek bana açık verdiğimi düşündürür.'],
    [5,'k',0,'İnsanların zamanımdan ve enerjimden beklediğimden fazlasını istemesi beni tedirgin eder.'],
    [5,'k',0,'Beceriksiz ya da yetersiz görünmek benim için kaygı vericidir.'],
    [5,'d',0,'Olaylara katılmadan önce bir süre kenardan izleyip anlamaya çalışırım.'],
    [5,'d',0,'Duygularımı o an yaşamaktan çok sonra, yalnızken düşünerek işlerim.'],
    [5,'d',0,'Enerjimi, gerçekten gerekli olan sosyal temaslara saklarım.'],
    [5,'i',0,'Kalabalık bir günden sonra kimseyle konuşmadan toparlanmaya ihtiyaç duyarım.'],
    [5,'i',1,'Yeterince bilmediğim konularda da rahatça fikir söylerim.'],
    [5,'i',1,'İnsanların özel alanıma ve zamanıma girmesi beni hiç yormaz.'],

    [6,'a',0,'Ayağımı basacağım zeminin sağlam olduğunu bilmek benim için her şeyden önce gelir.'],
    [6,'a',0,'Güvenebileceğim insanlar ve yapılar içinde olmak bana huzur verir.'],
    [6,'a',0,'Bir karar vermeden önce onu güvendiğim birine danışmak bana iyi gelir.'],
    [6,'k',0,'Beklenmedik bir gelişmeye hazırlıksız yakalanma düşüncesi beni tedirgin eder.'],
    [6,'k',0,'Desteksiz ve yalnız kalmak, en çok çekindiğim durumlardandır.'],
    [6,'k',0,'Güvendiğim birinin beni yarı yolda bırakma ihtimali zihnimi meşgul eder.'],
    [6,'d',0,'Bir plan duyduğumda aklıma önce neyin ters gidebileceği gelir.'],
    [6,'d',0,'Bir otoriteye güvenmeden önce niyetini sınarım.'],
    [6,'d',0,'Kendi kararımdan bile çoğu zaman bir süre sonra şüphe duymaya başlarım.'],
    [6,'i',0,'Kaygılandığımda olası senaryoları zihnimde tekrar tekrar gözden geçiririm.'],
    [6,'i',1,'Belirsiz durumlarda içim rahattır; olacak olan olur diye düşünürüm.'],
    [6,'i',1,'İnsanlara ve kurumlara ilk andan sorgusuz güvenirim.'],

    [7,'a',0,'Hayatın sunduğu deneyimlerin olabildiğince çoğunu yaşamak isterim.'],
    [7,'a',0,'Önümde birden fazla seçenek olduğunu bilmek bana özgürlük hissi verir.'],
    [7,'a',0,'Heyecan verecek yeni bir şeyin peşinde olmak beni canlı tutar.'],
    [7,'k',0,'Uzun süre tek bir şeye mahkûm kalma düşüncesi beni daraltır.'],
    [7,'k',0,'Acı veren bir duygunun içinde kalakalmaktan çekinirim.'],
    [7,'k',0,'Bir şeyleri kaçırıyor olma hissi kararlarımı sıklıkla etkiler.'],
    [7,'d',0,'Canım sıkıldığında zihnim hemen yeni bir plana ya da fikre kayar.'],
    [7,'d',0,'Zor bir olayı kısa sürede olumlu bir çerçeveye oturtup yoluma devam ederim.'],
    [7,'d',0,'Bir işin keyifli kısmı bitince sonrasını sürdürmekte zorlanırım.'],
    [7,'i',0,'Gündemim çoğu zaman yetişebileceğimden fazla planla doludur.'],
    [7,'i',1,'Aynı rutini uzun süre sürdürmek bana hiç ağır gelmez.'],
    [7,'i',1,'Sıkıntı veren duygularla, dikkatimi dağıtmadan uzun süre kalabilirim.'],

    [8,'a',0,'Hayatımın yönünü başkalarının değil, benim belirlemem gerekir.'],
    [8,'a',0,'Güçlü olmak ve kendi ayaklarım üzerinde durmak benim için temel bir değerdir.'],
    [8,'a',0,'Sevdiklerimi ve yanımdakileri korumak, üstlendiğim doğal bir sorumluluktur.'],
    [8,'k',0,'Başkalarının kontrolüne girmek ya da yönlendirilmek bana dayanılmaz gelir.'],
    [8,'k',0,'Kırılganlığımın görülmesine pek izin vermem.'],
    [8,'k',0,'Birinin beni kullanmaya çalıştığını sezdiğimde hemen tetikte olurum.'],
    [8,'d',0,'Bir ortama girdiğimde gücün kimde olduğunu hızla fark ederim.'],
    [8,'d',0,'Bir sorunla karşılaşınca beklemek yerine doğrudan üzerine giderim.'],
    [8,'d',0,'Haksızlık gördüğümde, bedeli olsa da müdahale ederim.'],
    [8,'i',0,'Öfkem çabuk yükselir ve çoğu zaman bunu açıkça gösteririm.'],
    [8,'i',1,'Çatışma çıktığında geri çekilip ortamın sakinleşmesini beklemeyi tercih ederim.'],
    [8,'i',1,'Başkalarının benim adıma karar vermesi beni pek rahatsız etmez.'],

    [9,'a',0,'İçimde ve çevremde huzurun sürmesi benim için en önemli şeylerden biridir.'],
    [9,'a',0,'Herkesin kendini dahil hissettiği, uyumlu bir ortamda en iyi halimdeyim.'],
    [9,'a',0,'Rahat, kendi temposunda akan bir hayat bana iyi gelir.'],
    [9,'k',0,'Ortamda gerginlik olduğunda, kendimle ilgisi olmasa bile huzursuzlanırım.'],
    [9,'k',0,'Kendi isteğimi dile getirmenin bir ilişkiyi bozabileceği düşüncesi beni durdurur.'],
    [9,'k',0,'Birinin bana kızması ihtimali, sesimi kısmama yol açar.'],
    [9,'d',0,'Farklı görüşlerin her birinde haklı bir yan görmek bana kolay gelir.'],
    [9,'d',0,'Önemli bir işi, daha küçük ve rahat işlerle ertelediğim olur.'],
    [9,'d',1,'Kendi önceliklerimi her zaman net bilirim ve günümü onlara göre yönlendiririm.'],
    [9,'i',0,'Bir grupta karar vermeyi çoğu zaman başkalarına bırakırım.'],
    [9,'i',0,'Baskı arttığında inatla yerimden kıpırdamadığım olur.'],
    [9,'i',1,'Bir konuda ne düşündüğümü, karşımdakinin tepkisini düşünmeden hemen söylerim.']
  ];

  var likert = L.map(function (r, idx) {
    return { id: 'L' + String(idx + 1).padStart(3, '0'), type: r[0], facet: r[1], rev: !!r[2], text: r[3] };
  });

  // Tutarlılık maddeleri: aynı içeriğin farklı ifadesi. Puanlamaya girmez; yalnız geçerlilik.
  var consistency = [
    { id: 'V01', pair: 'L008', text: 'Yaptıklarımı içimden sürekli denetleyen eleştirel bir düşünce akışı vardır.' },
    { id: 'V02', pair: 'L019', text: 'Çevremdekilerin neye ihtiyaç duyduğunu çoğu zaman onlar söylemeden anlarım.' },
    { id: 'V03', pair: 'L046', text: 'Duygusal durumum gün içinde kolayca ve belirgin şekilde değişir.' },
    { id: 'V04', pair: 'L058', text: 'Yoğun sosyal temastan sonra yalnız kalarak enerjimi yeniden toplamam gerekir.' },
    { id: 'V05', pair: 'L079', text: 'Sıkıldığım anda aklım hemen yapılabilecek yeni bir şeye gider.' },
    { id: 'V06', pair: 'L100', text: 'Bir ortamdaki gerilim, beni doğrudan ilgilendirmese de içimi huzursuz eder.' }
  ];

  var attention = [
    { id: 'D01', expect: 3, text: 'Dikkat kontrolü: Bu ifade için lütfen "Kısmen yansıtıyor" (3) yanıtını verin.' },
    { id: 'D02', expect: 1, text: 'Dikkat kontrolü: Bu ifade için lütfen "Beni hiç yansıtmıyor" (1) yanıtını verin.' }
  ];

  // Zorunlu seçim: [tipA, ifadeA, tipB, ifadeB]
  var F = [
    [1,'İşin doğru yapılmasını önemserim.',2,'Çevremdekilerin yanlarında biri olduğunu bilmesini önemserim.'],
    [1,'Bir işte benim için asıl ölçü, ilkeye uygunluktur.',3,'Bir işte benim için asıl ölçü, ulaşılan sonuçtur.'],
    [1,'Duygularımı denetim altında tutmayı doğru bulurum.',4,'Duygularımı olduğu gibi yaşamayı doğru bulurum.'],
    [1,'Bir sorunu görünce düzeltmek için harekete geçerim.',5,'Bir sorunu görünce önce nasıl işlediğini anlamaya çalışırım.'],
    [1,'Kendi doğru bildiğime güvenirim.',6,'Önemli bir adımda güvendiğim birinin onayı içimi rahatlatır.'],
    [1,'Önce görevimi bitiririm, keyif sonra gelir.',7,'Keyif aldığım işte çok daha verimli olurum.'],
    [1,'Öfkemi genellikle içimde tutar, kontrollü davranırım.',8,'Öfkemi genellikle doğrudan ve açıkça gösteririm.'],
    [1,'Yanlış bulduğum bir şeyi açıkça dile getiririm.',9,'Ortamın huzurunu bozmamak için bazı şeyleri dile getirmem.'],
    [2,'İnsanlar beni sıcaklığımla hatırlasın isterim.',3,'İnsanlar beni başarılarımla hatırlasın isterim.'],
    [2,'Zor bir günde başkasının derdine yönelirim.',4,'Zor bir günde kendi iç dünyama yönelirim.'],
    [2,'Kalabalık bir sohbetin içinde enerjim yükselir.',5,'Kendi başıma kaldığımda enerjim yerine gelir.'],
    [2,'İlişkilerde vermeyi, almaktan daha rahat bulurum.',6,'İlişkilerde güvenin karşılıklı olarak kanıtlanmasını önemserim.'],
    [2,'Bir sohbette karşımdakinin nasıl hissettiğine odaklanırım.',7,'Bir sohbette konuşulacak ilginç fikirlere odaklanırım.'],
    [2,'Birini korurken nazik ve yumuşak davranırım.',8,'Birini korurken sert ve kararlı davranırım.'],
    [2,'Yakın olduğum insanların hayatına etkin biçimde katılırım.',9,'Yakın olduğum insanları kendi hallerine bırakmayı tercih ederim.'],
    [3,'Ortama uyum sağlayarak etkili olurum.',4,'Ortama uymak pahasına kendimden ödün vermem.'],
    [3,'Hızla harekete geçip sonucu görmeyi severim.',5,'Harekete geçmeden önce konuyu iyice anlamayı severim.'],
    [3,'Kendime güvenip risk alırım.',6,'Riskleri önceden hesaplayıp tedbir alırım.'],
    [3,'Bir hedefi bitirene kadar odağımı korurum.',7,'Yeni bir fırsat çıktığında rotamı kolayca değiştiririm.'],
    [3,'İnsanları etkileyerek ikna ederim.',8,'İnsanlara net bir tavırla yön veririm.'],
    [3,'Rekabet beni canlandırır.',9,'Rekabet beni yorar.'],
    [4,'Bir deneyimi önce duygularımla kavrarım.',5,'Bir deneyimi önce aklımla çözümlerim.'],
    [4,'Beni en çok anlaşılmamak yaralar.',6,'Beni en çok güvendiğim birinin desteğini çekmesi yaralar.'],
    [4,'Hüzünlü bir anın içinde kalıp onu anlamaya değer veririm.',7,'Hüzünlü bir anı geride bırakıp hayata dönmeye değer veririm.'],
    [4,'Kırılganlığımı göstermekten çekinmem.',8,'Kırılganlığımı yalnızca çok yakınlarıma gösteririm.'],
    [4,'Bir ilişkide duyguların açıkça konuşulmasını isterim.',9,'Bir ilişkide sakinliğin korunmasını isterim.'],
    [5,'Bir tehlikeye karşı en iyi korunma, onu iyice anlamaktır.',6,'Bir tehlikeye karşı en iyi korunma, güvenilir bir destek ağıdır.'],
    [5,'Tek bir konunun dibine inmek beni doyurur.',7,'Pek çok konunun tadına bakmak beni doyurur.'],
    [5,'Bir anlaşmazlıkta geri çekilip düşünürüm.',8,'Bir anlaşmazlıkta öne çıkıp yüzleşirim.'],
    [5,'Kendi zihnimin içinde bağımsız kalmayı isterim.',9,'Çevremle uyum içinde akıp gitmeyi isterim.'],
    [6,'Yeni bir fikre önce olası sorunlarıyla bakarım.',7,'Yeni bir fikre önce olası fırsatlarıyla bakarım.'],
    [6,'Bir tehdit sezdiğimde önce durumu tartarım.',8,'Bir tehdit sezdiğimde hemen karşı koyarım.'],
    [6,'Belirsizlik zihnimi alarma geçirir.',9,'Belirsizlikte sakin kalıp akışa bırakırım.'],
    [7,'İstediğimi elde etmek için çekici ve esnek davranırım.',8,'İstediğimi elde etmek için ısrarcı ve doğrudan davranırım.'],
    [7,'Boş bir günü dolu dolu planlarla geçirmek isterim.',9,'Boş bir günü sakin ve plansız geçirmek isterim.'],
    [8,'Bir anlaşmazlıkta kendi pozisyonumu sonuna kadar savunurum.',9,'Bir anlaşmazlıkta orta yolu bulmaya çalışırım.']
  ];

  var forced = F.map(function (r, idx) {
    // Ekranda hangi ifadenin solda çıkacağı sabit ve dengelidir (çift numaralılarda yer değiştirir).
    var swap = idx % 2 === 1;
    var A = { type: r[0], text: r[1] }, B = { type: r[2], text: r[3] };
    return { id: 'F' + String(idx + 1).padStart(2, '0'), a: swap ? B : A, b: swap ? A : B };
  });

  // İçgüdü: [kod, ters, metin]
  var I = [
    ['KK',0,'Maddi güvencemin (birikim, ev, düzenli gelir) yerinde olduğunu bilmek beni rahatlatır.'],
    ['KK',0,'Uyku, beslenme ve dinlenme düzenim bozulduğunda bunu hemen hissederim.'],
    ['KK',0,'Yeni bir yere gittiğimde önce kendi rahatımı ve konforumu düzenlerim.'],
    ['KK',0,'Enerjimi ve kaynaklarımı ileride gerekecekleri düşünerek idareli kullanırım.'],
    ['KK',0,'Kendi evim ve kişisel düzenim, bana en çok güven veren yerdir.'],
    ['KK',0,'Sağlığımı ve fiziksel iyiliğimi korumaya özen gösteririm.'],
    ['KK',0,'Faturalar, alışveriş, bakım gibi gündelik işler aksadığında huzurum kaçar.'],
    ['KK',0,'Risk almadan önce, kaybedersem elimde neyin kalacağını hesaplarım.'],
    ['KK',1,'Yarın ne olacağını düşünmeden bugünü yaşamak bana kolay gelir.'],
    ['SO',0,'Bir grupta nerede durduğumu ve nasıl görüldüğümü bilmek isterim.'],
    ['SO',0,'Bir topluluğa, ekibe ya da davaya ait olmak bana anlam verir.'],
    ['SO',0,'Bir ortamda kimin kimi etkilediğini ve ilişki ağlarını çabuk okurum.'],
    ['SO',0,'Toplumsal konular ve grubun ortak geleceği zihnimi meşgul eder.'],
    ['SO',0,'Bir ekipte üstlendiğim rol ve sorumluluk, kimliğimin önemli bir parçasıdır.'],
    ['SO',0,'Bir grubun yazılı olmayan kurallarını ve normlarını hızla öğrenirim.'],
    ['SO',0,'Tanıdık bir çevreden uzak kaldığımda kendimi eksik hissederim.'],
    ['SO',0,'İtibarım ve insanların bana duyduğu güven benim için çok değerlidir.'],
    ['SO',1,'Bir grubun parçası olmak ya da olmamak benim için pek fark etmez.'],
    ['BB',0,'Tek bir kişiyle kurduğum yoğun ve derin bağ, bana en çok enerji veren şeydir.'],
    ['BB',0,'Biriyle gerçekten bağ kurduğumda zamanın nasıl geçtiğini fark etmem.'],
    ['BB',0,'Beni etkileyen birine karşı ilgim çok yoğun ve odaklı olabilir.'],
    ['BB',0,'İlişkilerde kimya ve çekim, benim için güvenceden daha belirleyicidir.'],
    ['BB',0,'Bir ortamda en çok dikkatimi çeken kişiye doğal olarak yönelirim.'],
    ['BB',0,'Yüzeysel tanışıklıklar yerine az sayıda yoğun ilişkiyi tercih ederim.'],
    ['BB',0,'Tutku duymadığım bir işte ya da ilişkide uzun süre kalmakta zorlanırım.'],
    ['BB',0,'Yakın olduğum kişinin ilgisinin azaldığını hemen hissederim.'],
    ['BB',1,'Yakın ilişkilerimde bile ölçülü bir mesafe bana daha iyi gelir.']
  ];

  var instinct = I.map(function (r, idx) {
    return { id: 'I' + String(idx + 1).padStart(2, '0'), inst: r[0], rev: !!r[1], text: r[2] };
  });

  var SCALE = [
    { v: 1, label: 'Beni hiç yansıtmıyor' },
    { v: 2, label: 'Pek yansıtmıyor' },
    { v: 3, label: 'Kısmen yansıtıyor' },
    { v: 4, label: 'Büyük ölçüde yansıtıyor' },
    { v: 5, label: 'Tamamen yansıtıyor' }
  ];

  // Zorunlu seçim yanıtı: -2 (kesinlikle sol), -1, +1, +2 (kesinlikle sağ)
  var FC_SCALE = [
    { v: -2, label: 'Kesinlikle soldaki' },
    { v: -1, label: 'Biraz soldaki' },
    { v: 1, label: 'Biraz sağdaki' },
    { v: 2, label: 'Kesinlikle sağdaki' }
  ];

  g.ENNEA_ITEMS = {
    version: '1.0.0',
    facets: FACETS,
    likert: likert,
    consistency: consistency,
    attention: attention,
    forced: forced,
    instinct: instinct,
    scale: SCALE,
    fcScale: FC_SCALE
  };
})(typeof window !== 'undefined' ? window : globalThis);
