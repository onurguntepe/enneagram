/*
 * Enneagram Profil Envanteri — yorum metinleri
 * İçerik lisansı: CC BY 4.0. Tüm metinler bu proje için özgün yazılmıştır (K-03, K-04).
 * Metinler gelişim amaçlıdır; tanı, işe alım veya eleme kararı için kullanılmaz.
 */
(function (g) {
  'use strict';

  var centers = {
    beden: { name: 'Beden merkezi', short: 'Beden', types: [8, 9, 1], theme: 'Özerklik ve kontrol',
      text: 'Dünyaya önce sezgi ve bedensel tepkiyle yanıt verir. Ana mesele sınırlar, söz hakkı ve öfkenin nasıl yönetildiğidir.' },
    kalp: { name: 'Kalp merkezi', short: 'Kalp', types: [2, 3, 4], theme: 'Kimlik ve değer',
      text: 'Dünyaya önce ilişki ve imge üzerinden yanıt verir. Ana mesele görülmek, değer görmek ve kimliğin nasıl kurulduğudur.' },
    zihin: { name: 'Zihin merkezi', short: 'Zihin', types: [5, 6, 7], theme: 'Güvenlik ve yön',
      text: 'Dünyaya önce düşünce ve öngörüyle yanıt verir. Ana mesele belirsizlik, güvenlik ve kaygının nasıl yönetildiğidir.' }
  };

  var hornevian = {
    iddiali: { name: 'Talep eden', types: [3, 7, 8], text: 'İhtiyacını doğrudan ister ve harekete geçerek alır. Ekipte hız ve itki sağlar.' },
    uyumlu: { name: 'Görev bilen', types: [1, 2, 6], text: 'İhtiyacını sorumluluk ve beklentiler üzerinden karşılar. Ekipte süreklilik ve bağlılık sağlar.' },
    cekilen: { name: 'Geri çekilen', types: [4, 5, 9], text: 'İhtiyacını kendi iç alanına çekilerek karşılar. Ekipte derinlik ve sükûnet sağlar.' }
  };

  var harmonic = {
    olumlu: { name: 'Olumlu bakış', types: [2, 7, 9], text: 'Sorun karşısında önce iyi tarafa bakar, moral ve umut sağlar; zor konuları erteleyebilir.' },
    yetkinlik: { name: 'Yetkinlik', types: [1, 3, 5], text: 'Sorun karşısında duyguyu kenara alıp nesnel çözüme yönelir; duygusal ihtiyaçları atlayabilir.' },
    yogunluk: { name: 'Duygusal yoğunluk', types: [4, 6, 8], text: 'Sorun karşısında güçlü tepki verir ve karşısındakinden de tepki bekler; açık ve sahicidir.' }
  };

  var instincts = {
    KK: { name: 'Kendini koruma', short: 'KK',
      text: 'Enerji önce beden, kaynak, düzen ve güvenceye akar. Pratik, tedbirli ve kendine yeterlidir.',
      work: 'Bütçe, takvim, iş sağlığı ve sürdürülebilir tempo konularında güvenilir bir dengedir.' },
    SO: { name: 'Sosyal', short: 'SO',
      text: 'Enerji önce grup, rol, aidiyet ve itibara akar. Ortamın dinamiklerini okur ve ortak hedefe katkı arar.',
      work: 'Paydaş yönetimi, ekip içi uyum ve kurum kültürünü taşıma konularında güçlüdür.' },
    BB: { name: 'Birebir', short: 'BB',
      text: 'Enerji önce yoğun ikili bağlara, çekime ve tutkuya akar. Odaklı, canlı ve etkileyicidir.',
      work: 'Bire bir ilişki kurma, ikna, mentorluk ve yüksek enerji isteyen işlerde öne çıkar.' }
  };

  var types = {
    1: {
      name: 'İlkeli', center: 'beden',
      essence: 'Doğru olanı yapma ve işleri olması gereken hale getirme güdüsüyle hareket eder.',
      desire: 'Dürüst, sorumlu ve hatasız bir yaşam sürmek; iyi ve doğru olmak.',
      fear: 'Kusurlu, özensiz ya da ahlaken yanlış biri olarak görülmek.',
      focus: 'Hatalar, eksikler ve iyileştirilmesi gereken noktalar.',
      avoids: 'Kendi öfkesini ve "yanlış" bulduğu dürtülerini.',
      strengths: ['Yüksek kalite ve özen standardı', 'Tutarlılık ve güvenilirlik', 'Etik duruş ve hakkaniyet', 'Süreç kurma ve sistem geliştirme'],
      blind: ['Aşırı eleştirellik ve sabırsızlık', 'Esneklik eksikliği, siyah-beyaz düşünme', 'Dinlenmeyi ertelemek', 'Bastırılmış öfkenin gerginlik olarak sızması'],
      stress: 'Baskı altında içine kapanır, kendini anlaşılmamış ve yalnız hisseder; karamsarlık ve kırgınlık artar.',
      growth: 'Rahatladığında daha neşeli, kendiliğinden ve hoşgörülü olur; kusursuzluk yerine keyfe yer açar.',
      levels: {
        saglikli: 'Bilge ve adil, kendisini ve başkalarını kabul eden; ilkelerini katılık olmadan yaşayan bir rehber.',
        ortalama: 'Düzene ve kurala odaklı, sık sık düzelten ve eleştiren; işin yükünü kendi omzunda taşıyan.',
        zorlanan: 'Hoşgörüsüz ve yargılayıcı; kendisine ve başkalarına karşı cezalandırıcı, kuralları amacı unutacak kadar katı uygulayan.'
      },
      work: {
        contribution: 'Kaliteyi, süreç disiplinini ve etik çerçeveyi ekibe taşır.',
        environment: 'Net standartların, adil kuralların ve işin doğru yapılmasına zaman ayrılan ortamlar.',
        leadership: 'Örnek olarak yönetir; beklentileri açık, değerlendirmesi tutarlıdır.',
        communicate: 'Açık, gerekçeli ve düzenli iletişim kurun. Belirsiz söz ve yarım bilgi güvenini sarsar.',
        feedback: 'Önce emeğini ve özenini tanıyın, sonra somut ve çözüm odaklı konuşun; kişiliğine değil işe odaklanın.',
        conflict: 'Haksızlık sezdiğinde gerilir; doğrudan değil kısa ve sert cümlelerle tepki verebilir.'
      },
      develop: ['"Yeterince iyi" ölçütünü bilinçli olarak tanımlayın.', 'Öfkeyi erken fark edip sakin bir dille ifade edin.', 'Dinlenmeyi ödül değil ihtiyaç olarak planlayın.', 'Başkalarının farklı yöntemlerini de geçerli kabul etmeyi deneyin.']
    },
    2: {
      name: 'Destekleyici', center: 'kalp',
      essence: 'Sevgi ve yakınlığı, başkalarının ihtiyacına yanıt vererek kurar.',
      desire: 'Sevilmek, istenmek ve başkalarının hayatında yer edinmek.',
      fear: 'İstenmemek, sevgiye değer görülmemek, dışarıda kalmak.',
      focus: 'Başkalarının duyguları ve ihtiyaçları.',
      avoids: 'Kendi ihtiyacını kabul etmeyi ve yardım istemeyi.',
      strengths: ['Güçlü empati ve ilişki kurma', 'Cömertlik ve destek', 'İnsanları bir araya getirme', 'Ekip moralini yükseltme'],
      blind: ['Kendi ihtiyaçlarını ihmal etme', 'Takdir beklentisinin kırgınlığa dönmesi', 'Sınır koymakta zorlanma', 'Yardımın müdahaleye dönüşmesi'],
      stress: 'Baskı altında emeği görülmediğini düşünerek sertleşir; talepkâr ve suçlayıcı olabilir.',
      growth: 'Rahatladığında kendi duygularıyla temas kurar, ne istediğini bilir ve karşılıksız verebilir.',
      levels: {
        saglikli: 'Koşulsuz destek veren, kendi değerini bilen ve başkalarını özgür bırakan sıcak bir insan.',
        ortalama: 'Yakınlık kurmak için çok çaba gösteren, memnun etmeye çalışan, karşılık bekleyen.',
        zorlanan: 'Verdiklerinin hesabını soran, ilgiyi zorlayan, suçluluk duygusu üzerinden yönlendiren.'
      },
      work: {
        contribution: 'Ekipte ilişkileri, iş birliğini ve psikolojik güveni güçlendirir.',
        environment: 'İnsanların birbirine değer verdiği, katkının görüldüğü sıcak ortamlar.',
        leadership: 'İnsan odaklı yönetir; ekip üyelerinin gelişimini ve iyiliğini önemser.',
        communicate: 'Sıcak ve kişisel bir ton kullanın; katkısını adıyla anın.',
        feedback: 'Önce ilişkinin güvende olduğunu hissettirin; geri bildirimi kişisel bir reddediliş gibi sunmayın.',
        conflict: 'Doğrudan çatışmadan kaçınabilir, kırgınlığı birikince birden ve duygusal olarak dile getirir.'
      },
      develop: ['Yardım etmeden önce "istendi mi?" diye sorun.', 'Haftalık olarak kendi ihtiyaçlarınızı yazın ve birini dile getirin.', '"Hayır" demeyi küçük konularda pratik edin.', 'Takdiri dışarıda değil kendi değerlendirmenizde arayın.']
    },
    3: {
      name: 'Hedef Odaklı', center: 'kalp',
      essence: 'Değerini başarı, verim ve görünür sonuçlar üzerinden kurar.',
      desire: 'Başardıklarıyla saygı ve hayranlık uyandırmak.',
      fear: 'Başarısız ya da değersiz görünmek.',
      focus: 'Hedefler, performans ve başkalarının izlenimi.',
      avoids: 'Başarısızlığı ve işi yavaşlatan duyguları.',
      strengths: ['Hedefi somut sonuca dönüştürme', 'Uyum ve hızlı öğrenme', 'Verimlilik ve önceliklendirme', 'Motive etme ve temsil etme'],
      blind: ['İmajı gerçeğin önüne koyma', 'Duyguları erteleme', 'Aşırı çalışma ve tükenme', 'Rekabeti ilişkinin önüne koyma'],
      stress: 'Baskı altında motivasyonunu kaybeder, dağınık ve pasif hale gelir; kendini işe yaramaz hisseder.',
      growth: 'Rahatladığında başarıyı ekiple paylaşır, sadakat ve bağlılık gösterir; görünmekten çok katkıya odaklanır.',
      levels: {
        saglikli: 'Sahici, alçakgönüllü ve ilham veren; başarısını başkalarının gelişimine de adayan.',
        ortalama: 'Rekabetçi, imajına dikkat eden, sürekli bir sonraki hedefe koşan.',
        zorlanan: 'Görünüşü kurtarmak için gerçeği esneten, fırsatçı ve başkalarını araç olarak gören.'
      },
      work: {
        contribution: 'Ekibe hız, sonuç odaklılık ve görünürlük kazandırır.',
        environment: 'Hedeflerin net olduğu, başarının ölçülüp tanındığı dinamik ortamlar.',
        leadership: 'Hedef ve performans üzerinden yönetir; ekibi kazanmaya motive eder.',
        communicate: 'Kısa, hedef odaklı ve verimli konuşun; konuyu sonuca bağlayın.',
        feedback: 'Başarısızlık değil gelişim dili kullanın; somut ölçütler ve sonraki adım verin.',
        conflict: 'Çatışmayı verimlilik kaybı olarak görür; çabuk kapatmak ister, duyguyu atlayabilir.'
      },
      develop: ['Hedeflerinizin kime ve neye hizmet ettiğini sorgulayın.', 'Duygularınızı iş bittikten sonra değil, o an fark edin.', 'Başarısız bir denemeyi ekibinizle açıkça paylaşın.', 'Hedefsiz dinlenme zamanı planlayın.']
    },
    4: {
      name: 'Özgün', center: 'kalp',
      essence: 'Kim olduğunu sahici biçimde yaşama ve hayatına anlam katma güdüsüyle hareket eder.',
      desire: 'Kendi kimliğini ve anlamını bulmak, sahici olmak.',
      fear: 'Kimliksiz, sıradan ya da temelden eksik olmak.',
      focus: 'Duygular, anlam, estetik ve eksik olan.',
      avoids: 'Sıradanlığı ve yüzeyselliği.',
      strengths: ['Yaratıcılık ve özgün bakış', 'Duygusal derinlik ve sezgi', 'Estetik duyarlılık', 'Zor duygulara eşlik edebilme'],
      blind: ['Kıyaslama ve imrenme', 'Ruh hali dalgalanmaları', 'Kendini anlaşılmamış hissetme', 'Rutin işleri ihmal etme'],
      stress: 'Baskı altında onay ve yakınlık arar, başkalarına aşırı bağlanabilir ya da ilgiyi zorlayabilir.',
      growth: 'Rahatladığında disiplinli, ilkeli ve üretken olur; duygusunu somut işe dönüştürür.',
      levels: {
        saglikli: 'Duygusunu yaratıcılığa dönüştüren, kendini kabul eden ve başkalarına derinlik kazandıran.',
        ortalama: 'Kendine dönük, kıyaslayan, ruh haline göre çalışan ve farklı olmaya özen gösteren.',
        zorlanan: 'Kendini değersiz hissedip içine çekilen, kırgın ve kendine zarar veren düşüncelere kapılan.'
      },
      work: {
        contribution: 'Ekibe özgünlük, yaratıcı çözümler ve insanî derinlik getirir.',
        environment: 'Bireyselliğin değer gördüğü, anlamlı ve yaratıcı işlerin yapıldığı ortamlar.',
        leadership: 'Vizyon ve anlam üzerinden yönetir; ekipteki bireysel farklılıkları görür.',
        communicate: 'Samimi ve sahici olun; kalıp cümleler yerine gerçek ilgi gösterin.',
        feedback: 'Özgün katkısını tanıyın; eleştiriyi kimliğine değil işin somut kısmına yönlendirin.',
        conflict: 'Kırıldığında geri çekilir ya da yoğun duyguyla tepki verir; anlaşılmak ister.'
      },
      develop: ['Kıyaslamaya başladığınızda elinizdekini yazın.', 'Ruh halinden bağımsız bir günlük çalışma ritmi kurun.', 'Sıradan görevlerin de anlamlı bir parçası olduğunu görün.', 'Duygunuzu yaşadıktan sonra bir eyleme bağlayın.']
    },
    5: {
      name: 'Gözlemci', center: 'zihin',
      essence: 'Güvenliğini anlamak, bilmek ve kendine yetmek üzerinden kurar.',
      desire: 'Dünyayı kavrayıp kimseye muhtaç olmadan ayakta durmak.',
      fear: 'Yetersiz, çaresiz ya da başkalarının talepleriyle tükenmiş olmak.',
      focus: 'Bilgi, sistemler, mantık ve kişisel enerji.',
      avoids: 'Aşırı talep, duygusal yoğunluk ve bağımlılık.',
      strengths: ['Analitik düşünme ve derin uzmanlık', 'Nesnellik ve sakinlik', 'Bağımsız çalışma', 'Karmaşık sorunları çözme'],
      blind: ['Duygusal mesafe', 'Bilgiyi paylaşmama', 'Harekete geçmeyi geciktirme', 'Kendini izole etme'],
      stress: 'Baskı altında dağılır, zihni bir konudan diğerine atlar; sabırsız ve düşüncesiz kararlar verebilir.',
      growth: 'Rahatladığında kendine güvenir, bilgisini harekete döker ve kararlı bir duruş sergiler.',
      levels: {
        saglikli: 'Öngörülü, yenilikçi ve bilgisini cömertçe paylaşan; dünyaya hem merak hem katılımla bakan.',
        ortalama: 'Gözlemleyen, enerjisini koruyan, uzmanlığa çekilen ve duygusunu sonraya bırakan.',
        zorlanan: 'Dünyadan kopan, şüpheci ve yalıtılmış; talepleri tehdit olarak gören.'
      },
      work: {
        contribution: 'Ekibe derinlemesine analiz, uzmanlık ve nesnel bakış katar.',
        environment: 'Odaklanmaya izin veren, gereksiz toplantının az olduğu, bağımsızlık tanıyan ortamlar.',
        leadership: 'Uzmanlık ve strateji üzerinden yönetir; ekibe alan ve özerklik tanır.',
        communicate: 'Önceden bilgi ve gündem verin; düşünmesi için zaman tanıyın.',
        feedback: 'Yazılı ve gerekçeli verin; kalabalık önünde değil bire bir konuşun.',
        conflict: 'Geri çekilip düşünür; duygusal baskı arttıkça daha çok uzaklaşır.'
      },
      develop: ['Bilginizi henüz hazır hissetmeden paylaşmayı deneyin.', 'Kararlar için "yeterli bilgi" sınırı belirleyin.', 'Duygunuzu o an kısa bir cümleyle söyleyin.', 'Bedeninize ve hareketlerinize zaman ayırın.']
    },
    6: {
      name: 'Tedbirli', center: 'zihin',
      essence: 'Güvenliği öngörü, hazırlık ve güvenilir ilişkiler üzerinden kurar.',
      desire: 'Güvende olmak, destek ve yön bulmak.',
      fear: 'Desteksiz, rehbersiz ya da tehlikeye karşı hazırlıksız kalmak.',
      focus: 'Riskler, olası sorunlar ve kime güvenilebileceği.',
      avoids: 'Belirsizliği ve hazırlıksız yakalanmayı.',
      strengths: ['Risk öngörüsü ve hazırlık', 'Sadakat ve bağlılık', 'Sorumluluk ve süreklilik', 'Sorgulayıcı ve gerçekçi bakış'],
      blind: ['Kaygı ve şüphe sarmalı', 'Karar vermede kararsızlık', 'Otoriteye karşı ikircikli tutum', 'En kötü senaryoya takılma'],
      stress: 'Baskı altında aşırı çalışarak kaygısını bastırır; imaja ve hıza yönelebilir.',
      growth: 'Rahatladığında sakinleşir, kendine ve hayata güvenir; açık ve uyumlu olur.',
      levels: {
        saglikli: 'Cesur, güvenilir ve kendi iç rehberliğine güvenen; ekibi dayanışmayla bir arada tutan.',
        ortalama: 'Tedbirli, sorgulayan, onay arayan ve bazen kaygısıyla hareket eden.',
        zorlanan: 'Şüpheci ve tepkisel; tehditleri büyüten, güvensizlikten donup kalan ya da saldırıya geçen.'
      },
      work: {
        contribution: 'Ekibe risk yönetimi, sadakat ve sorunları önceden görme becerisi katar.',
        environment: 'Rollerin ve kuralların açık, liderliğin tutarlı olduğu güvenilir ortamlar.',
        leadership: 'Hazırlıklı ve koruyucu yönetir; ekibe güvence ve plan sunar.',
        communicate: 'Tutarlı ve şeffaf olun; sözünüzde durun, gizli gündem bırakmayın.',
        feedback: 'Net beklentilerle verin; belirsizlik bırakmayın ve güven ilişkisini koruyun.',
        conflict: 'Önce şüpheyle tartar; tehdit hissedince geri çekilebilir ya da sert karşılık verebilir.'
      },
      develop: ['Kaygı listesine bir de "olası iyi sonuçlar" sütunu ekleyin.', 'Küçük kararları danışmadan verip sonucu izleyin.', 'Kendi geçmiş başarılarınızı güven kanıtı olarak hatırlayın.', 'Bedeninizi sakinleştiren bir rutini düzenli uygulayın.']
    },
    7: {
      name: 'Keşifçi', center: 'zihin',
      essence: 'Özgürlüğü ve doyumu yeni deneyimler ve açık seçenekler üzerinden arar.',
      desire: 'Mutlu, özgür ve doyum içinde olmak.',
      fear: 'Kısıtlanmak, acı ve yoksunluk içinde kalmak.',
      focus: 'Olasılıklar, planlar, fırsatlar ve keyif.',
      avoids: 'Acıyı, sıkıntıyı ve sınırlanmayı.',
      strengths: ['Yaratıcı fikir üretme', 'İyimserlik ve enerji', 'Hızlı öğrenme ve çok yönlülük', 'Ekibi canlandırma'],
      blind: ['Odak dağınıklığı ve yarım bırakma', 'Zor duygulardan kaçma', 'Fazla taahhüt', 'Sorunları küçümseme'],
      stress: 'Baskı altında eleştirel, sabırsız ve katı olur; başkalarını kusurlu bulmaya başlar.',
      growth: 'Rahatladığında derinleşir, odaklanır ve tek bir işe bütünüyle dalabilir.',
      levels: {
        saglikli: 'Minnettar, derin ve neşeli; hem şimdiyi yaşayan hem işi tamamlayan.',
        ortalama: 'Çok yönlü, hareketli, planlarla dolu; sıkıntıyı yeni uyaranla dağıtan.',
        zorlanan: 'Dağınık ve dürtüsel; kaçmak için aşırılığa kayan, sorumluluktan uzaklaşan.'
      },
      work: {
        contribution: 'Ekibe yeni fikirler, iyimserlik ve çözümler için enerji getirir.',
        environment: 'Çeşitliliğin, yeniliğin ve esnekliğin olduğu, mikro yönetimin az olduğu ortamlar.',
        leadership: 'Vizyon ve heyecan üzerinden yönetir; ekibe olasılıkları gösterir.',
        communicate: 'Enerjik ve kısa tutun; büyük resmi ve fırsatları vurgulayın.',
        feedback: 'Olumlu bir çerçeve kurun ama zor kısmı da net söyleyin; takip adımı belirleyin.',
        conflict: 'Konuyu hafifletmek ya da geçiştirmek ister; kısıtlandığını hissederse sertleşebilir.'
      },
      develop: ['Yeni bir işe başlamadan önce mevcut birini kapatın.', 'Zor bir duyguyu on dakika boyunca kaçmadan izleyin.', 'Taahhütlerinizi takvim üzerinde sınırlayın.', 'Sıkıldığınız anı bir uyarı işareti olarak fark edin.']
    },
    8: {
      name: 'Kararlı', center: 'beden',
      essence: 'Gücü, bağımsızlığı ve kontrolü kendi elinde tutarak hareket eder.',
      desire: 'Kendi hayatına yön vermek, güçlü ve korunaklı olmak.',
      fear: 'Kontrol edilmek, zarar görmek ya da zayıf düşmek.',
      focus: 'Güç dengeleri, adalet ve doğrudanlık.',
      avoids: 'Kırılganlığı ve başkalarına muhtaç olmayı.',
      strengths: ['Kararlılık ve cesaret', 'Doğrudan iletişim', 'Kriz anında dümeni ele alma', 'Korumacılık ve adalet duygusu'],
      blind: ['Baskın ve sert görünme', 'Kırılganlığı saklama', 'Aşırılık ve yoğunluk', 'Başkalarının hızını görmezden gelme'],
      stress: 'Baskı altında içine çekilir, gizlenir ve sadece güvendiği bilgiyle hareket eder; şüphesi artar.',
      growth: 'Rahatladığında yumuşar, kalbini açar; gücünü başkalarını desteklemek için kullanır.',
      levels: {
        saglikli: 'Cömert ve koruyucu bir lider; gücünü adalet ve başkalarının gelişimi için kullanan.',
        ortalama: 'İddialı, kontrolü elinde tutan, doğrudan ve zaman zaman sert.',
        zorlanan: 'Hükmeden ve meydan okuyan; karşısındakini ezmeden rahat etmeyen.'
      },
      work: {
        contribution: 'Ekibe yön, kararlılık ve zor kararları alma cesareti getirir.',
        environment: 'Yetkinin ve sorumluluğun açık, dürüstlüğün ödüllendirildiği ortamlar.',
        leadership: 'Güçlü ve koruyucu yönetir; hızlı karar verir, ekibini savunur.',
        communicate: 'Doğrudan, dürüst ve kısa olun; dolaylı anlatım güvenini sarsar.',
        feedback: 'Açık ve net verin; sertliğe karşı dürüstlükle durun, geri adım atmayın.',
        conflict: 'Çatışmaya doğrudan girer; karşısındakinin gücünü ve samimiyetini sınar.'
      },
      develop: ['Karar vermeden önce en sessiz kişinin görüşünü alın.', 'Yoğunluğunuzun başkaları üzerindeki etkisini sorun.', 'Kırılganlığınızı güvendiğiniz biriyle paylaşın.', 'Gücü bırakmanın da bir güç olduğunu deneyin.']
    },
    9: {
      name: 'Uzlaştırıcı', center: 'beden',
      essence: 'İç huzuru ve çevresindeki uyumu korumak üzerinden hareket eder.',
      desire: 'İç huzur, bütünlük ve uyum içinde yaşamak.',
      fear: 'Ayrılık, çatışma ve huzurun bozulması.',
      focus: 'Başkalarının görüşleri, ortak zemin ve rahatlık.',
      avoids: 'Çatışmayı ve kendi önceliklerini öne koymayı.',
      strengths: ['Arabuluculuk ve kapsayıcılık', 'Sakinlik ve sabır', 'Farklı bakış açılarını anlama', 'Güven veren istikrar'],
      blind: ['Kendi gündemini başkalarınınkine bırakma', 'Çatışmadan kaçma', 'Pasif direnç ve inat', 'Önemli işi küçük işlerle erteleme'],
      stress: 'Baskı altında kaygılanır, şüphelenir ve kararsızlaşır; ne yapacağını bilemez.',
      growth: 'Rahatladığında enerjisini toplar, harekete geçer ve kendi hedeflerine yönelir.',
      levels: {
        saglikli: 'Kendi sesini bulmuş, kapsayıcı ve sakinleştirici; insanları gerçekten birleştiren.',
        ortalama: 'Uyumlu ve rahat, akışa bırakan; kendi isteğini başkalarınınkinin arkasına koyan.',
        zorlanan: 'Kopuk ve uyuşmuş; sorunları görmezden gelen, sessizce direnen.'
      },
      work: {
        contribution: 'Ekibe uyum, kapsayıcılık ve farklı görüşleri birleştirme becerisi katar.',
        environment: 'Saygılı, istikrarlı, baskının az ve iş birliğinin yüksek olduğu ortamlar.',
        leadership: 'Uzlaşma ve katılım üzerinden yönetir; herkesin sesini duyar.',
        communicate: 'Sakin ve saygılı olun; görüşünü açıkça sorun ve düşünmesi için zaman verin.',
        feedback: 'Baskı kurmadan, net önceliklerle verin; ne beklediğinizi somutlaştırın.',
        conflict: 'Çatışmadan kaçınır, gerekirse sessizce direnir; baskıyla daha da kapanır.'
      },
      develop: ['Günün en önemli işini sabah ilk iş yapın.', 'Bir toplantıda görüşünüzü ilk sırada söyleyin.', '"Ne istiyorum?" sorusunu küçük seçimlerde de sorun.', 'Öfkenizi bir bilgi olarak fark edin; o da sizin bir parçanız.']
    }
  };

  // Kanatlar: anahtar "1w9" biçiminde
  var wings = {
    '1w9': { name: 'Sakin ilkeli', text: 'İlkelerini daha sakin, mesafeli ve düşünceli bir tavırla yaşar. Tartışmadan çok örnek olmayı seçer; öfkesi daha derinde kalır.' },
    '1w2': { name: 'Sıcak ilkeli', text: 'Doğruyu insanlara yardım ederek yaşatmak ister. Daha sıcak, katılımcı ve yönlendiricidir; düzeltme isteği ilişkilere de uzanır.' },
    '2w1': { name: 'Görev bilen destekçi', text: 'Yardımı bir sorumluluk ve doğru davranış olarak görür. Daha ölçülü ve ilkelidir; kendine karşı da talepkâr olabilir.' },
    '2w3': { name: 'Parlayan destekçi', text: 'Sosyal, çekici ve etkileyicidir. Yardımını görünür kılmayı ve ilişkilerde öne çıkmayı daha çok önemser.' },
    '3w2': { name: 'İlişkisel hedefçi', text: 'Başarıya insanları kazanarak ulaşır. Sıcak, ikna edici ve popülerdir; takdir görmek ilişkilerle iç içedir.' },
    '3w4': { name: 'Derin hedefçi', text: 'Başarıyı özgün ve nitelikli bir işle kanıtlamak ister. Daha ciddi, işine gömülen ve kendine has bir profesyoneldir.' },
    '4w3': { name: 'Görünür özgün', text: 'Özgünlüğünü dünyaya sunmak ve tanınmak ister. Daha hırslı, dışa dönük ve imajına dikkat eden bir yaratıcıdır.' },
    '4w5': { name: 'İçe dönük özgün', text: 'Duygusal derinliği düşünsel bir iç dünyayla birleştirir. Daha mesafeli, alışılmadık ve kendi alanında yaratıcıdır.' },
    '5w4': { name: 'Yaratıcı gözlemci', text: 'Bilgiyi özgün ve sıra dışı fikirlere dönüştürür. Daha sezgisel, estetik duyarlılığı yüksek ve bağımsızdır.' },
    '5w6': { name: 'Sistemci gözlemci', text: 'Bilgiyi işe yarar sistemlere ve çözümlere dönüştürür. Daha metodik, tedbirli ve ekip içinde güvenilirdir.' },
    '6w5': { name: 'Düşünen tedbirli', text: 'Güvenliği bilgi ve hazırlıkla sağlar. Daha ciddi, analitik ve bağımsızdır; sadakati derindir ama gösterişsizdir.' },
    '6w7': { name: 'Sosyal tedbirli', text: 'Güvenliği sıcak ilişkiler ve paylaşılan keyifle sağlar. Daha esprili, dışa dönük ve hareketlidir; kaygıyı sosyallikle dağıtır.' },
    '7w6': { name: 'Bağlı keşifçi', text: 'Keşif isteğini insan ilişkileri ve sorumlulukla dengeler. Daha sıcak, eğlenceli ve ekip odaklıdır.' },
    '7w8': { name: 'Atak keşifçi', text: 'İstediği deneyimi kararlılıkla elde eder. Daha iddialı, pratik ve girişimcidir; hızı ve iştahı yüksektir.' },
    '8w7': { name: 'Hareketli kararlı', text: 'Güç ve enerjiyi dışa dönük bir atılganlıkla birleştirir. Daha girişimci, hızlı ve yaşam dolu bir liderdir.' },
    '8w9': { name: 'Sakin kararlı', text: 'Gücünü sakin ve ağır bir duruşla taşır. Daha sabırlı ve koruyucudur; az konuşur ama gerektiğinde sarsılmaz.' },
    '9w8': { name: 'Sağlam uzlaştırıcı', text: 'Uyum arayışını güçlü bir dayanıklılıkla birleştirir. Daha dışa dönük ve pratiktir; huzuru bozulduğunda net sınır koyar.' },
    '9w1': { name: 'İdealist uzlaştırıcı', text: 'Uyum arayışını ilke ve düzenle birleştirir. Daha düzenli, ölçülü ve ideallerine bağlıdır; içsel eleştirisi daha belirgindir.' }
  };

  // Alt tipler: anahtar "KK-1" biçiminde
  var subtypes = {
    'KK-1': { name: 'Tedbirli düzen', text: 'Doğruluk ihtiyacını kendi hayatının düzeni, sağlığı ve güvencesi üzerinde yoğunlaştırır. Hazırlıklı olmazsa rahat edemez, ayrıntıyı kaçırmamaya çalışır.' },
    'SO-1': { name: 'Örnek olan', text: 'Doğruyu toplum ve kurum içinde temsil etmek ister. Kurallara ve normlara bağlıdır, başkalarına model olmayı önemser.' },
    'BB-1': { name: 'Dönüştüren', text: 'Doğruluk isteğini yakın ilişkilerine yöneltir; yakınındakini geliştirmek ve iyileştirmek ister. Tutkulu ve yoğun bir reformcudur.' },
    'KK-2': { name: 'Sevimli yakınlık', text: 'Sevgiyi daha çok yakın çevrede ve kendi ihtiyaçlarının dolaylı karşılanmasıyla arar. Genç, sıcak ve ilgi çekici bir tavrı vardır.' },
    'SO-2': { name: 'Etkili destekçi', text: 'Yardımseverliğini grup içinde etki ve saygınlık kazanmak için kullanır. Lider rolleri ve geniş ağlar ona doğal gelir.' },
    'BB-2': { name: 'Çekici destekçi', text: 'Enerjisini belirli bir kişinin ilgisini ve yakınlığını kazanmaya yöneltir. Cazibesi yüksek, ilişkide yoğun ve kararlıdır.' },
    'KK-3': { name: 'Güvenilir üretici', text: 'Başarıyı maddi güvence ve sağlam bir düzen kurmak için kullanır. Çok çalışkandır; gösterişten çok verimliliğe ve öz yeterliğe odaklanır.' },
    'SO-3': { name: 'Görünür başarılı', text: 'Başarıyı toplumsal statü ve tanınırlıkla ilişkilendirir. Unvan, itibar ve doğru çevre onun için önemlidir.' },
    'BB-3': { name: 'Destekleyen yıldız', text: 'Başarısını yakın ilişkilerinde etkileyici olmak ve sevdiklerini öne çıkarmak için kullanır. Çekici, uyumlu ve destekleyicidir.' },
    'KK-4': { name: 'Sessiz dayanıklı', text: 'Acıyı içinde taşır ve dışarıya az yansıtır. Zorluklara katlanma ve kendi başına başa çıkma eğilimi belirgindir.' },
    'SO-4': { name: 'Kendini kıyaslayan', text: 'Eksiklik hissini toplum içinde kendini başkalarıyla kıyaslayarak yaşar. Duygusal derinliği yüksek, kendine karşı eleştireldir.' },
    'BB-4': { name: 'Tutkulu özgün', text: 'Eksiklik hissini dışa dönük bir yoğunluk ve rekabetle ifade eder. İstediğini talep eder; duyguları güçlü ve görünürdür.' },
    'KK-5': { name: 'Kale kuran', text: 'Kendi alanını, kaynaklarını ve sınırlarını titizlikle korur. Az ile yetinir, bağımsızlığı her şeyin önündedir.' },
    'SO-5': { name: 'Bilgi otoritesi', text: 'Bilgisini grubun değer verdiği alanlarda uzmanlaşarak kullanır. Fikir toplulukları ve ilkeler ona aidiyet sağlar.' },
    'BB-5': { name: 'Seçici yakın', text: 'Derin güven duyduğu az sayıda kişiyle bütünüyle paylaşmak ister. Dışarıdan mesafeli, içeriden yoğun bir bağ kurar.' },
    'KK-6': { name: 'Sıcak müttefik', text: 'Güvenliği sıcak, yakın ve güvenilir ilişkiler kurarak sağlar. Nazik ve dost canlısıdır; kaygısını yakınlıkla yatıştırır.' },
    'SO-6': { name: 'Görev bilinçli', text: 'Güvenliği kurallar, roller ve kurumsal çerçeve içinde arar. Sorumluluğunu ciddiye alır, belirsizliği yapıyla azaltır.' },
    'BB-6': { name: 'Korkuya meydan okuyan', text: 'Kaygısını güçlü ve cesur görünerek karşılar. Tehdide doğru yürür; dışarıdan atılgan, içeriden tetiktedir.' },
    'KK-7': { name: 'Pratik keşifçi', text: 'Keyif ve fırsatları güvenilir bir çevre ve iyi ilişkiler ağıyla güvenceye alır. Fırsatçı, uyanık ve ilişkilerinde pratiktir.' },
    'SO-7': { name: 'Gönüllü keşifçi', text: 'Kendi isteklerini grubun iyiliği için sınırlamaya özen gösterir. İdealist, katılımcı ve hizmet odaklıdır.' },
    'BB-7': { name: 'Hayalperest keşifçi', text: 'Dünyayı olduğundan daha parlak görme eğilimindedir. Coşkulu, ilham veren ve yeni olasılıklara kolayca kapılan biridir.' },
    'KK-8': { name: 'Doğrudan elde eden', text: 'İhtiyacını hızlı ve doğrudan karşılamak ister. Kaynaklarını ve alanını sert biçimde korur, sabırsız ve pratiktir.' },
    'SO-8': { name: 'Koruyucu lider', text: 'Gücünü grubunu, dostlarını ve haksızlığa uğrayanları korumak için kullanır. Sadakati ve dayanışmayı önemser.' },
    'BB-8': { name: 'Yoğun sahiplenen', text: 'Yakın ilişkilerinde yoğun, tutkulu ve sahiplenicidir. Karizması güçlüdür; çevresini etkisi altına alabilir.' },
    'KK-9': { name: 'Rahatına bağlı', text: 'Huzuru alışkanlıklar, rutinler ve fiziksel rahatlık içinde bulur. Sakin ve istikrarlıdır; konfor alanını korur.' },
    'SO-9': { name: 'Grupla bütünleşen', text: 'Huzuru grubun bir parçası olarak çalışarak bulur. Çalışkan ve fedakârdır; ekip için kendinden çok verir.' },
    'BB-9': { name: 'Yakınıyla bütünleşen', text: 'Huzuru yakın olduğu kişiyle bütünleşerek bulur. Kendi isteklerini partnerinin isteklerinde eritebilir.' }
  };

  // Hatlar
  var lines = {
    stress: { 1: 4, 2: 8, 3: 9, 4: 2, 5: 7, 6: 3, 7: 1, 8: 5, 9: 6 },
    growth: { 1: 7, 2: 4, 3: 6, 4: 1, 5: 8, 6: 9, 7: 5, 8: 2, 9: 3 }
  };

  var confidence = {
    net: { name: 'Net', text: 'Ana tip diğerlerinden belirgin biçimde ayrışıyor. Sonuç tutarlı bir motivasyon örüntüsüne işaret ediyor.' },
    orta: { name: 'Orta', text: 'Ana tip öne çıkıyor ancak ikinci tip yakın. Her iki tipin açıklamasını okuyup hangisinin "neden"ini daha çok paylaştığınızı değerlendirin.' },
    belirsiz: { name: 'Belirsiz', text: 'İlk iki ya da üç tip birbirine çok yakın. Bu durumda raporu kesin bir tip olarak değil, aday tipler olarak okuyun ve bir uzmanla görüşmeyi değerlendirin.' }
  };

  var disclaimer = 'Bu rapor bir öz-değerlendirme envanterinin sonucudur. Psikolojik tanı değildir; işe alım, terfi veya eleme kararında tek başına kullanılmamalıdır. Sonuçlar ipsatif bir profildir: kişinin tipleri kendi içinde karşılaştırılır, başkalarıyla kıyaslanmaz. Henüz Türkiye norm örneklemi bulunmamaktadır.';

  g.ENNEA_CONTENT = {
    version: '1.0.0',
    centers: centers, hornevian: hornevian, harmonic: harmonic,
    instincts: instincts, types: types, wings: wings, subtypes: subtypes,
    lines: lines, confidence: confidence, disclaimer: disclaimer
  };
})(typeof window !== 'undefined' ? window : globalThis);
