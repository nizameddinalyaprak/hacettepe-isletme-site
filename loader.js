/* loader.js - Site Yükleyici */

(function () {
    if (window.LOADER_INITIALIZED) return;
    window.LOADER_INITIALIZED = true;


    // 0. FAILSAFE: Eger loader bir sebepten cokerse, 2.5 saniye sonra sayfayi zorla goster.
    setTimeout(function () {
        var antiFlicker = document.getElementById('anti-flicker-style');
        if (antiFlicker) antiFlicker.remove();
        document.documentElement.style.visibility = 'visible';
        document.documentElement.style.opacity = '1';
        document.body.style.visibility = 'visible';
        document.body.style.opacity = '1';
        document.documentElement.classList.remove('hi-loading');
        // ("Failsafe: Sayfa zorla görünür yapıldı.");
    }, 2500);

    // 1. HATA SUSTURUCU (V3 - kaynak bazli)
    //
    // Amac: HU-IYS'in eski scriptleri (jquery/bootstrap/swiper/template.js) biz
    // body'yi degistirdigimiz icin cokuyor ve konsolu doldurıyor. Bunlari
    // susturuyoruz.
    //
    // ONEMLI: Eskiden filtre mesaj metnine bakiyordu ("undefined" veya
    // "SyntaxError" gecen HER hata yutuluyordu) - bu kendi kodumuzun
    // hatalarini da gizliyordu. Artik once KAYNAK dosyaya bakiyoruz:
    // hata bizim dosyalarimizdan geliyorsa her zaman gosteriyoruz.
    var BIZIM_KAYNAKLAR = /loader\.js|github\.io/i;
    var CMS_KAYNAKLAR = /jquery|bootstrap|swiper|template|legacy|owl|slick|isotope|wow|counterup|waypoint|\/templates?\//i;
    var GURULTU_KALIPLARI = /reading '(top|offset|style|length)'|calc\(|is not a function|Cannot read propert/i;

    function bizimHatamizMi(source) {
        return !!(source && BIZIM_KAYNAKLAR.test(source));
    }

    var originalOnError = window.onerror;
    window.onerror = function (message, source, lineno, colno, error) {
        // Kendi kodumuzun hatasi -> asla susturma.
        if (!bizimHatamizMi(source)) {
            var cmsKaynakli = source && CMS_KAYNAKLAR.test(source);
            var bilinenGurultu = message && GURULTU_KALIPLARI.test(String(message));
            if (cmsKaynakli || (!source && bilinenGurultu)) {
                return true; // Yut
            }
        }
        if (originalOnError) return originalOnError(message, source, lineno, colno, error);
        return false;
    };

    var originalConsoleError = console.error;
    console.error = function () {
        var args = Array.from(arguments);
        var message = args.join(' ');
        // Sadece bilinen CMS gurultusunu yut; geri kalan her sey konsola dussun.
        if (message && GURULTU_KALIPLARI.test(message) && !BIZIM_KAYNAKLAR.test(message)) {
            return;
        }
        originalConsoleError.apply(console, args);
    };

    // GitHub Pages URL'nizi buraya yazacaksiniz (Otomatik bulmaya calisiyoruz)
    var scriptSrc = document.currentScript.src;
    var baseUrl = scriptSrc.substring(0, scriptSrc.lastIndexOf('/'));



    // --- SURUM / ONBELLEK ---------------------------------------------------
    // ONEMLI: Burasi eskiden '?v=' + Date.now() idi. Her istek benzersiz oldugu
    // icin tarayici HICBIR dosyayi onbellege alamiyordu; her sayfa acilisinda
    // ~185 KB (loader + 7 CSS + takvim JSON) yeniden iniyordu.
    //
    // Artik sabit bir surum etiketi kullaniyoruz:
    //   - Ayni surumde gezinen kullanici dosyalari onbellekten alir (0 bayt).
    //   - Yeni yayin yaptiginda ASAGIDAKI DEGERI ARTIR; herkes yeniyi ceker.
    //
    // Yayin akisi:  dosyalari duzenle -> SITE_VERSION'i guncelle -> commit & push
    var SITE_VERSION = '2026-09-17a';
    var cacheBuster = '?v=' + SITE_VERSION;

    // --- STIL DOSYALARINI YUKLE ---

    // 1. Calendar CSS
    var cssLink = document.createElement("link");
    cssLink.rel = "stylesheet";
    cssLink.href = baseUrl + "/calendar.css" + cacheBuster;
    document.head.appendChild(cssLink);

    // 2. Modern Header CSS
    var headerCssLink = document.createElement("link");
    headerCssLink.rel = "stylesheet";
    headerCssLink.href = baseUrl + "/modern-header.css" + cacheBuster;
    document.head.appendChild(headerCssLink);

    // 3. Announcements CSS
    var annCssLink = document.createElement("link");
    annCssLink.rel = "stylesheet";
    annCssLink.href = baseUrl + "/announcements.css" + cacheBuster;
    document.head.appendChild(annCssLink);

    // 4. Homepage CSS
    var homeCssLink = document.createElement("link");
    homeCssLink.rel = "stylesheet";
    homeCssLink.href = baseUrl + "/homepage.css" + cacheBuster;
    document.head.appendChild(homeCssLink);

    // 5. Footer CSS
    var footerCssLink = document.createElement("link");
    footerCssLink.rel = "stylesheet";
    footerCssLink.href = baseUrl + "/footer.css" + cacheBuster;
    document.head.appendChild(footerCssLink);

    // 5. Font Awesome (Eger yoksa)
    if (!document.querySelector('link[href*="font-awesome"]')) {
        var fa = document.createElement('link');
        fa.rel = 'stylesheet';
        fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css';
        document.head.appendChild(fa);
    }

    // 6. Responsive / Mobil Katmani — EN SON yuklenmeli ki cakismalarda kazansin.
    var responsiveCssLink = document.createElement("link");
    responsiveCssLink.rel = "stylesheet";
    responsiveCssLink.href = baseUrl + "/responsive.css" + cacheBuster;
    document.head.appendChild(responsiveCssLink);

    // --- VIEWPORT GUVENCESI ---
    // CMS sablonu viewport meta'sini veriyor ama bazi alt sayfalarda eksik
    // veya "user-scalable=no" ile geliyor. Erisilebilirlik icin yakinlastirmayi
    // kapatmiyoruz ve device-width'i garantiye aliyoruz.
    (function ayarlaViewport() {
        var vp = document.querySelector('meta[name="viewport"]');
        if (!vp) {
            vp = document.createElement('meta');
            vp.name = 'viewport';
            document.head.appendChild(vp);
        }
        vp.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
    })();

    // --- HTML ICERIGINI CEK ---
    // --- HTML ICERIGINI CEK ---
    // --- HTML ICERIGINI CEK ---
    // --- SAYFA TURU TESPITI ---
    // Anasayfa mi yoksa alt sayfa mi?
    // --- SAYFA TURU TESPITI (Guncellendi: Query Parametreleri Destegi) ---
    var fullUrl = window.location.href.toLowerCase();
    var path = window.location.pathname.toLowerCase().trim();

    // Kök dizin kontrolü ve /tr klasörüne otomatik yönlendirme
    if (path === '/' || path === '' || path === '/index.php' || path === '/index.html' || path === '/hacettepe-isletme-site/' || path === '/hacettepe-isletme-site/index.html') {
        var trPath = path.includes('hacettepe-isletme-site') ? '/hacettepe-isletme-site/tr' : '/tr';
        window.location.replace(window.location.origin + trPath);
        return;
    }

    // Query String kontrolu (Local Preview icin: ?page=yonetim gibi)
    var search = window.location.search.toLowerCase();

    // --- DIL TESPITI ---
    var isEnglish = path.startsWith('/en') || path.startsWith('/en/');
    var isTurkish = path.startsWith('/tr') || path.startsWith('/tr/');
    var contentFolder = isEnglish ? '/en' : (isTurkish ? '/tr' : '');

    // --- ANASAYFA TESPITI ---
    var isHomePage = path === '/tr' || path === '/tr/' || path === '/en' || path === '/en/' || path === '/' ||
        path.endsWith('/index.html') || path.endsWith('/index.php') ||
        fullUrl.includes('preview.html') || path.includes('denemesayfasi');
    // Spesifik bir sayfa isteniyorsa anasayfa degildir.
    if (search.includes('page=')) isHomePage = false;
    if (path.includes('preview_subpage')) isHomePage = false;

    // --- ROTA TABLOSU ------------------------------------------------------
    // Eskiden burasi 29 adet birbirinin kopyasi "else if (isXPage) { fetch(...) }"
    // blogundan olusuyordu (~450 satir). Yeni bir sayfa eklemek icin dosyanin
    // UC ayri yerine dokunmak gerekiyordu (tespit degiskeni + standalone
    // kontrolu + fetch blogu); biri unutuldugunda sayfa sessizce bos aciliyordu.
    //
    // Artik tek kaynak burasi: yeni sayfa eklemek = tabloya bir satir yazmak.
    //
    //   dosya         : contentFolder (/tr veya /en) altindaki HTML dosyasi
    //   yollar        : URL path'i icinde aranacak parcalar (CMS sayfa kimlikleri)
    //   sorgu         : yerel onizleme anahtarlari  ->  ?page=<deger>
    //   sabitTr       : true ise dilden bagimsiz her zaman /tr altindan cekilir
    //   loaderTemizle : cekilen HTML'deki enjeksiyon <img>'ini sil (sonsuz dongu onlemi)
    //   ozel          : ozel islem gerektiren sayfalar (ornegin duyuru listesi)
    //
    // SIRA ONEMLIDIR: ilk eslesen rota kazanir (eski if/else zinciriyle ayni sira).
    var ROTALAR = [
        { dosya: 'about.html', yollar: ['bolum_hakkinda-75', 'about_us-145'], sorgu: ['about', 'bolum_hakkinda'] },
        { dosya: 'management.html', yollar: ['yonetim-77', 'administration-147'], sorgu: ['management', 'yonetim'] },
        // NOT: Eskiden burada path.includes('211') vardi. URL'nin HERHANGI bir
        // yerinde 211 gecen sayfayi (ornegin -2114, -1211) yanlislikla ogretim
        // uyeleri listesine cevirdigi icin kaldirildi. Asil kimlik zaten
        // 'ogretim_uyelerigorevlileri' parcasiyla yakalaniyor.
        { dosya: 'academic_staff.html', yollar: ['ogretim_uyelerigorevlileri', 'ogretim-uyeleri-ve-gorevlileri', 'academic_staff-139'], sorgu: ['academic', 'ogretim_uyelerigorevlileri'] },
        // NOT: Eskiden burada path.includes('69') vardi; ayni sebeple kaldirildi.
        { dosya: 'research_assistants.html', yollar: ['arastirma_gorevlileri', 'research_assistants-141'], sorgu: ['research', 'arastirma_gorevlileri'] },
        { dosya: 'administrative_staff.html', yollar: ['idari_personel', 'department_staff-183'], sorgu: ['admin', 'idari_personel'] },
        { dosya: 'undergraduate.html', yollar: ['undergraduate-115'], sorgu: ['undergraduate'] },
        { dosya: 'graduate_thesis.html', yollar: ['tezli_yuksek_lisans-117'], sorgu: ['graduate_thesis'] },
        { dosya: 'graduate_non_thesis.html', yollar: ['tezsiz_yuksek_lisans-213'], sorgu: ['graduate_non_thesis'] },
        { dosya: 'phd.html', yollar: ['doktora-215'], sorgu: ['phd'] },
        { dosya: 'phd_program.html', yollar: ['doktora_programi-97', 'phd_program-135'], sorgu: ['phd_program'] },
        { dosya: 'minor_program.html', yollar: ['yan_dal_programi-99', 'minor_program-189'], sorgu: ['minor_program'] },
        { dosya: 'graduate_thesis_program.html', yollar: ['tezli_yuksek_lisans_programlari-93', 'graduate_programs_thesis-131'], sorgu: ['graduate_thesis_program'] },
        { dosya: 'graduate_nonthesis_program.html', yollar: ['tezsiz_yuksek_lisans_programlari-95', 'graduate_programs_nonthesis-133'], sorgu: ['graduate_nonthesis_program'] },
        { dosya: 'erasmus_program.html', yollar: ['erasmus-103', 'erasmus-193'], sorgu: ['erasmus'] },
        { dosya: 'farabi_program.html', yollar: ['farabi-105', 'farabi-195'], sorgu: ['farabi'] },
        { dosya: 'mevlana_program.html', yollar: ['mevlana-107', 'mevlana-197'], sorgu: ['mevlana'] },
        { dosya: 'internship.html', yollar: ['staj-111', 'internship-199'], sorgu: ['internship'] },
        { dosya: 'faq.html', yollar: ['lisans_programi_ogrencileri_icin_si-121', 'frequently_asked_questions_for_unde-179'], sorgu: ['faq'] },
        { dosya: 'midterm.html', yollar: ['midtermannouncement-1290'], sorgu: ['midterm'] },
        { dosya: 'final.html', yollar: ['finalannouncement'], sorgu: ['final'] },
        { dosya: 'butunleme-sinav-programi.html', yollar: ['butunleme'], sorgu: ['butunleme'], sabitTr: true, loaderTemizle: true },
        { dosya: 'lisansustu-giris-sinavlari.html', yollar: ['lisansustu-giris-sinavlari'], sorgu: ['lisansustu'], sabitTr: true, loaderTemizle: true },
        { dosya: 'required_forms.html', yollar: ['gerekli_formlar_ve_belgeler-173', 'required_forms_and_documents-175'], sorgu: ['required_forms'] },
        { dosya: 'events.html', yollar: ['etkinlikler-171', 'events-177'], sorgu: ['events'] },
        { dosya: 'announcements.html', yollar: ['duyurular', 'duyurudeneme'], sorgu: ['announcements'], ozel: 'duyurular' },
        { dosya: 'contact.html', yollar: ['iletisim-13', 'contact_us-149'], sorgu: ['contact'] },
        { dosya: 'bachelor_program.html', yollar: ['lisans_programi-91', 'undergraduate_program-129'], sorgu: ['bachelor_program'] },
        { dosya: 'academic_calendar.html', yollar: ['akademik_takvimler-119', 'academic_calendar-185'], sorgu: ['academic_calendar'] },
        { dosya: 'abikak.html', yollar: ['abikak_komisyonu-1510', 'abikak'], sorgu: ['abikak'] }
    ];

    function rotaEslesiyorMu(rota) {
        var i;
        for (i = 0; i < rota.yollar.length; i++) {
            if (path.includes(rota.yollar[i])) return true;
        }
        // Dosyanin kendisi dogrudan acildiysa (yerel onizleme).
        if (path.includes(rota.dosya)) return true;
        var sorgular = rota.sorgu || [];
        for (i = 0; i < sorgular.length; i++) {
            if (search.includes('page=' + sorgular[i])) return true;
        }
        return false;
    }

    var aktifRota = null;
    if (!isHomePage) {
        for (var rIdx = 0; rIdx < ROTALAR.length; rIdx++) {
            if (rotaEslesiyorMu(ROTALAR[rIdx])) { aktifRota = ROTALAR[rIdx]; break; }
        }
    }

    // STANDALONE: dosyanin kendisi acildiysa kendini tekrar fetch etmesin.
    var isStandalone = !!(aktifRota && path.endsWith(aktifRota.dosya));

    // --- ORTAK YARDIMCILAR -------------------------------------------------
    function sayfayiGoster() {
        var antiFlicker = document.getElementById('anti-flicker-style');
        if (antiFlicker) antiFlicker.remove();
        document.documentElement.style.visibility = 'visible';
        document.documentElement.style.opacity = '1';
        document.body.style.visibility = 'visible';
        document.body.style.opacity = '1';
        document.documentElement.classList.remove('hi-loading');
    }

    function hazirOlunca(fn) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
        else fn();
    }

    // Tek merkezden icerik cekme. Eskiden bu 8 satir 29 kez kopyalanmisti ve
    // buyuk kismi catch'siz oldugu icin ag hatasinda sayfa sessizce bos kaliyordu.
    function icerikCek(url, secenekler) {
        secenekler = secenekler || {};
        return fetch(url)
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.text();
            })
            .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                if (secenekler.loaderTemizle) {
                    var imgLoader = doc.querySelector('img[onerror*="loader.js"]');
                    if (imgLoader) imgLoader.remove();
                }
                baslat(doc, true);
            })
            .catch(function (err) {
                if (window.location.protocol.includes('file')) return;
                console.warn('[loader] Icerik cekilemedi:', url, err);
                document.body.innerHTML =
                    '<div class="container" style="margin-top:150px; text-align:center;">' +
                    '<h3>Yükleme Hatası</h3>' +
                    '<p>Sayfa içeriği yüklenemedi. Lütfen sayfayı yenileyin.<br>' +
                    '<small>' + err + '</small></p></div>';
                sayfayiGoster();
            });
    }

    // --- YONLENDIRME -------------------------------------------------------
    if (window.OFFLINE_MODE || isStandalone) {
        // Offline/Standalone: HTML cekme, mevcut belgeyi susle.
        hazirOlunca(function () { baslat(document, false); });
    } else if (isHomePage) {
        icerikCek(baseUrl + contentFolder + '/index.html' + cacheBuster);
    } else if (aktifRota && aktifRota.ozel === 'duyurular' && istenenDepoDuyurusu()) {
        hazirOlunca(depoDuyurusunuYukle);
    } else if (aktifRota && aktifRota.ozel === 'duyurular') {
        hazirOlunca(duyurularSayfasiniYukle);
    } else if (aktifRota) {
        var hedefKlasor = aktifRota.sabitTr ? '/tr' : contentFolder;
        icerikCek(baseUrl + hedefKlasor + '/' + aktifRota.dosya + cacheBuster,
            { loaderTemizle: aktifRota.loaderTemizle });
    } else {
        // ALT SAYFA: Mevcut CMS icerigini koru, sadece modernlestir.
        hazirOlunca(function () { baslat(document, false); });
    }

    // --- DEPODAKI DUYURULAR ------------------------------------------------
    // HU-IYS'ye girmeden, dogrudan GitHub'dan yayimlanan duyurular:
    //   duyurular/liste.json    -> [{ "dosya", "baslik", "tarih": "YYYY-MM-DD SS:DD:SS" }]
    //   duyurular/<dosya>.html  -> duyurunun icerigi
    // CMS'in /tr/duyurular listesine tarih sirasina gore satir olarak eklenirler;
    // ana sayfa, kayan bant ve duyurular sayfasi ayni listeyi okudugu icin ucunde
    // de gorunurler. liste.json okunamazsa CMS listesi oldugu gibi kalir.
    var DUYURU_ADRESI = '/tr/menu/duyurular-228?duyuru=';

    function istenenDepoDuyurusu() {
        var m = search.match(/[?&]duyuru=([a-z0-9-]+)(&|$)/);
        return m ? m[1] : null;
    }

    // Icerigi CMS sayfasinin icerik alanina koyar ve CMS'e yapistirilmis bir
    // duyuruyla ayni yoldan (alt sayfa) gecirir; boylece ikisi ayni gorunur.
    function depoDuyurusunuYukle() {
        fetch(baseUrl + '/duyurular/' + istenenDepoDuyurusu() + '.html' + cacheBuster)
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.text();
            })
            .then(function (html) {
                var icerik = document.querySelector('.icerik');
                icerik.innerHTML = html;
                var baslik = document.querySelector('.baslik');
                var h1 = icerik.querySelector('h1');
                if (baslik && h1) baslik.textContent = h1.textContent;
                baslat(document, false);
            })
            .catch(function (err) {
                console.warn('[loader] Duyuru acilamadi, liste gosteriliyor:', err);
                duyurularSayfasiniYukle();
            });
    }

    function duyuruListesiCek() {
        var depo = fetch(baseUrl + '/duyurular/liste.json' + cacheBuster)
            .then(function (res) { return res.ok ? res.json() : []; })
            .catch(function () { return []; });
        var cms = fetch('/tr/duyurular' + cacheBuster).then(function (res) { return res.text(); });

        return Promise.all([cms, depo]).then(function (sonuc) {
            var doc = new DOMParser().parseFromString(sonuc[0], 'text/html');
            try {
                depoDuyurulariniEkle(doc, sonuc[1]);
            } catch (err) {
                console.warn('[loader] Depodaki duyurular listeye eklenemedi:', err);
            }
            return doc;
        });
    }

    function depoDuyurulariniEkle(doc, duyurular) {
        var ilkTarih = doc.querySelector('tbody tr .tarih');
        if (!ilkTarih || !duyurular.length) return;
        var govde = ilkTarih.closest('tbody');

        duyurular.forEach(function (d) {
            var satir = doc.createElement('tr');
            var hucre = doc.createElement('td');
            var link = doc.createElement('a');
            var tarih = doc.createElement('span');
            link.setAttribute('href', DUYURU_ADRESI + d.dosya);
            link.textContent = d.baslik;
            tarih.className = 'tarih';
            tarih.textContent = d.tarih;
            hucre.append(link, ' ', tarih);
            satir.appendChild(hucre);

            // En yeni ustte: kendisinden eski ilk satirin onune gir.
            var sonraki = Array.from(govde.rows).find(function (r) {
                var t = r.querySelector('.tarih');
                return t && t.textContent.trim() <= d.tarih;
            });
            govde.insertBefore(satir, sonraki || null);
        });
    }

    // --- OZEL DURUM: DUYURULAR SAYFASI -------------------------------------
    // Duyuru listesi CMS'in kendi /tr/duyurular sayfasindan kazinarak (scrape)
    // aliniyor. Universite CMS temasini guncellerse secici tutmaz ve liste
    // sessizce bosalirdi; bu yuzden birden fazla secici sirayla deneniyor ve
    // hicbiri tutmazsa konsola GORUNUR bir uyari basiliyor.
    function duyuruKokBul(doc) {
        var seciciler = ['.col-lg-9', '.icerik', '.content', 'main', '#content', '.container'];
        for (var i = 0; i < seciciler.length; i++) {
            var el = doc.querySelector(seciciler[i]);
            if (el && el.querySelector('a')) {
                if (i > 0) console.warn('[loader] Duyuru secicisi degismis; yedek secici kullanildi: ' + seciciler[i]);
                return el;
            }
        }
        console.warn('[loader] Duyuru listesi bulunamadi. CMS sayfa yapisi degismis olabilir (/tr/duyurular).');
        return doc.body;
    }

    function duyurularSayfasiniYukle() {
        var annState = { data: [], currentPage: 1, itemsPerPage: 15, currentFilter: 'all' };

        function setupAnnUI() {
            document.querySelectorAll('.filter-btn').forEach(function (btn) {
                btn.onclick = function () {
                    document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
                    btn.classList.add('active');
                    annState.currentFilter = btn.getAttribute('data-filter');
                    annState.currentPage = 1;
                    updateAnnDisplay();
                };
            });
            updateAnnDisplay();
        }

        function updateAnnDisplay() {
            var filtered = annState.data.filter(function (item) {
                if (annState.currentFilter === 'all') return true;
                return item.tags.some(function (t) { return t.toUpperCase().includes(annState.currentFilter.toUpperCase()); });
            });

            var totalPages = Math.ceil(filtered.length / annState.itemsPerPage);
            var start = (annState.currentPage - 1) * annState.itemsPerPage;
            var paginated = filtered.slice(start, start + annState.itemsPerPage);

            var listEl = document.getElementById('ann-display-list');
            if (!listEl) return;

            if (paginated.length === 0) {
                listEl.innerHTML = '<div style="text-align:center; padding:40px; color:#64748b;">Duyuru bulunamadı.</div>';
            } else {
                listEl.innerHTML = paginated.map(function (item) {
                    var tagsHTML = item.tags.map(function (tag) {
                        var cls = 'tag-genel';
                        var t = tag.toUpperCase();
                        if (t.includes('ÖNEMLİ')) cls = 'tag-onemli';
                        else if (t.includes('LİSANS')) cls = 'tag-lisans';
                        else if (t.includes('TEZLİ')) cls = 'tag-tezli-yl';
                        else if (t.includes('TEZSİZ')) cls = 'tag-tezsiz-yl';
                        else if (t.includes('DOKTORA')) cls = 'tag-doktora';
                        return '<span class="ann-tag ' + cls + '">' + tag + '</span>';
                    }).join('');

                    return '<a href="' + item.url + '" class="ann-card">' +
                        '<div class="ann-card-left">' +
                        '<div class="ann-card-title">' + item.title + '</div>' +
                        '<div class="ann-card-meta">' +
                        '<span><i class="far fa-calendar-alt"></i> ' + item.date + '</span>' +
                        '<div style="display:flex; gap:5px;">' + tagsHTML + '</div>' +
                        '</div></div>' +
                        '<i class="fas fa-chevron-right" style="color:#cbd5e1;"></i></a>';
                }).join('');
            }
            renderAnnPagination(totalPages);
        }

        function renderAnnPagination(total) {
            var pagEl = document.getElementById('ann-pagination');
            if (!pagEl || total <= 1) { if (pagEl) pagEl.innerHTML = ''; return; }

            var html = '<button class="page-btn" id="ann-prev" ' + (annState.currentPage === 1 ? 'disabled' : '') + '><i class="fas fa-chevron-left"></i></button>';
            for (var i = 1; i <= total; i++) {
                if (i === 1 || i === total || (i >= annState.currentPage - 2 && i <= annState.currentPage + 2)) {
                    html += '<button class="page-btn ' + (i === annState.currentPage ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
                } else if (i === annState.currentPage - 3 || i === annState.currentPage + 3) {
                    html += '<span style="color:#cbd5e1">...</span>';
                }
            }
            html += '<button class="page-btn" id="ann-next" ' + (annState.currentPage === total ? 'disabled' : '') + '><i class="fas fa-chevron-right"></i></button>';
            pagEl.innerHTML = html;

            pagEl.querySelectorAll('[data-page]').forEach(function (btn) {
                btn.onclick = function () { annState.currentPage = parseInt(btn.dataset.page); updateAnnDisplay(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
            });
            var prev = document.getElementById('ann-prev'), next = document.getElementById('ann-next');
            if (prev) prev.onclick = function () { if (annState.currentPage > 1) { annState.currentPage--; updateAnnDisplay(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
            if (next) next.onclick = function () { if (annState.currentPage < total) { annState.currentPage++; updateAnnDisplay(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
        }

        duyuruListesiCek()
            .then(function (sourceDoc) {
                var anaIcerik = duyuruKokBul(sourceDoc);
                var items = anaIcerik.querySelectorAll('tr, li, .announcement-item');
                if (items.length === 0) items = anaIcerik.querySelectorAll('a');

                annState.data = [];
                var blackList = ["duyurular-1", "tezli_yuksek_lisans_programlar-33", "lisans_programi-35", "tezsiz_yuksek_lisans_programla-37", "doktora_programi-39", "/show/"];

                items.forEach(function (node) {
                    var link = node.tagName === 'A' ? node : node.querySelector('a');
                    if (!link) return;
                    var title = link.textContent.trim();
                    var url = link.getAttribute('href') || "";

                    if (!url || url.includes('javascript') || title.length < 5) return;
                    for (var j = 0; j < blackList.length; j++) {
                        if (url.includes(blackList[j])) return;
                    }

                    var date = "";
                    var tarihSpan = node.querySelector('.tarih, .date, .announcement-date');
                    if (tarihSpan) date = tarihSpan.textContent.trim().split(' ')[0];

                    if (!date) {
                        var m = node.textContent.match(/(\d{4})-(\d{2})-(\d{2})/) || node.textContent.match(/(\d{2})\.(\d{2})\.(\d{4})/);
                        if (m) date = m[0];
                    }

                    if (!date && url) {
                        var urlMatch = url.match(/\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//);
                        if (urlMatch) date = urlMatch[3] + "." + urlMatch[2] + "." + urlMatch[1];
                    }

                    var tags = [];
                    var lt = title.toLocaleLowerCase('tr-TR');

                    if (lt.includes('onemli') || lt.includes('önemli')) tags.push('ÖNEMLİ');

                    if (lt.includes('tezsiz')) tags.push('TEZSİZ YL');
                    else if (lt.includes('tezli') && (lt.includes('yüksek') || lt.includes('yl'))) tags.push('TEZLİ YL');
                    else if (lt.includes('doktora')) tags.push('DOKTORA');
                    else if (lt.includes('lisans') && !lt.includes('lisansüstü')) tags.push('LİSANS');

                    if (tags.length === 0) tags.push('Genel');

                    tags.forEach(function (t) {
                        var tagLower = t.toLocaleLowerCase('tr-TR');
                        if (title.toLocaleLowerCase('tr-TR').includes(tagLower)) {
                            var regex = new RegExp('\\b' + t.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\b', 'gi');
                            title = title.replace(regex, '').trim();
                            title = title.replace(/^-?\s*[-—–:]?\s*/, '').trim();
                            title = title.replace(/\s*[-—–:]?\s*$/, '').trim();
                        }
                    });

                    annState.data.push({ title: title, url: url, date: date, tags: tags });
                });

                if (annState.data.length === 0) {
                    console.warn('[loader] CMS duyuru sayfasindan hic kayit cikarilamadi.');
                }

                return fetch(baseUrl + contentFolder + '/announcements.html' + cacheBuster);
            })
            .then(function (res) { return res.text(); })
            .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                baslat(doc, true);
                setupAnnUI();
            })
            .catch(function (err) {
                console.warn('[loader] Duyuru sayfasi yuklenemedi:', err);
                sayfayiGoster();
            });
    }

    function baslat(doc, isFetchedContent) {
        // 1. Ortak İslemler: Stilleri Ekle
        if (isFetchedContent) {
            // Disaridan gelen doc icindeki stilleri al
            var styles = doc.querySelectorAll('style, link[rel="stylesheet"]');
            styles.forEach(function (style) {
                document.head.appendChild(style);
            });
        }

        // 2. KRITIK MUDAHALE: Eski CMS stillerini ve scriptlerini temizle (Her iki durumda da)
        temizleVeModernlestir(document, isFetchedContent);

        // 3. Body Icerigi Yonetimi
        if (isFetchedContent) {
            // --- SENARYO A: ANASAYFA (Body degisimi) ---
            document.body.innerHTML = '';
            doc.body.classList.add('hi-injected');
            document.body.appendChild(doc.body);

            // Scriptleri yeniden calistir
            // doc.body tasindigi icin doc icinde script kalmadi, bu yuzden document.body'de ariyoruz
            var scripts = document.body.querySelectorAll('script');
            scripts.forEach(function (oldScript) {
                // Loader.js'i tekrar yukleme (Recursive dongu ve 404 hatasini onle)
                if (oldScript.src && oldScript.src.includes('loader.js')) return;

                var newScript = document.createElement('script');
                if (oldScript.src) newScript.src = oldScript.src;
                else newScript.textContent = oldScript.textContent;

                // Eski scripti temizleyip yenisini ekliyoruz (calismasi icin)
                oldScript.remove();
                document.body.appendChild(newScript);
            });
        } else {
            // --- SENARYO B: ALT SAYFA (Icerik sarmalama) ---
            // CMS icerigi genellikle '.item-page', '.blog' veya benzeri bir div icindedir.
            // Biz bu icerigi alip kendi container'imiza koyacagiz.

            // Hedef Icerik Bulucu
            var contentSelectors = ['.item-page', '.blog', '[itemprop="articleBody"]', '.t3-content'];
            var mainContent = null;

            for (var i = 0; i < contentSelectors.length; i++) {
                mainContent = document.querySelector(contentSelectors[i]);
                if (mainContent) break;
            }

            // Eger spesifik bir icerik divi bulamazsak, body'nin icindeki her seyi (scriptler haric) alalim
            if (!mainContent) {
                // Body'deki tum cocuklari bir diziye al
                var children = Array.from(document.body.children);
                // Container olustur
                mainContent = document.createElement('div');
                // Script, Style ve Loader haric her seyi container'a tasi (Genel temizlik)
                children.forEach(function (child) {
                    if (child.tagName !== 'SCRIPT' && child.tagName !== 'STYLE' && child.tagName !== 'LINK') {
                        mainContent.appendChild(child);
                    }
                });
                document.body.innerHTML = ''; // Temizle
                document.body.appendChild(mainContent); // Container'i ekle
            }

            // Simdi bu mainContent'i guzellestirelim
            mainContent.classList.add('container', 'main-content');
            mainContent.style.marginTop = '40px';
            mainContent.style.marginBottom = '60px';
            mainContent.style.backgroundColor = '#fff';
            // Removed inline padding and border styles to let CSS handle responsiveness
            mainContent.classList.add('modern-subpage-container', 'hi-injected');

            // Font ayarlari (CMS'den gelen kalitesiz fontlari ezmek icin)
            // NOT: font-size/line-height artik responsive.css'teki akici olcek
            // tarafindan yonetiliyor; burada sabit px vermek mobilde yaziyi
            // buyuk birakiyordu.
            mainContent.style.fontFamily = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
            mainContent.style.color = "#333";

            // H elementlerini duzelt
            var headings = mainContent.querySelectorAll('h1, h2, h3');
            headings.forEach(function (h) {
                h.style.fontFamily = "system-ui, -apple-system, sans-serif";
                h.style.fontWeight = "700";
                
                // Eger basligin kendi inline stilinde color tanimlanmissa (ornegin beyaz veya baska renk basliklar), rengine dokunma
                var styleAttr = h.getAttribute('style') || '';
                var hasInlineColor = h.style.color || styleAttr.toLowerCase().indexOf('color') > -1;
                if (!hasInlineColor) {
                    h.style.color = "#ac232d";
                }
                
                h.style.marginTop = "30px";
                h.style.marginBottom = "20px";
            });

            // Linkleri duzelt
            var links = mainContent.querySelectorAll('a');
            links.forEach(function (a) {
                if (!a.classList.contains('btn')) {
                    a.style.color = "#ac232d";
                    a.style.fontWeight = "500";
                    a.style.textDecoration = "underline";
                }
            });

            // Eger container zaten body'de degilse (querySelector ile bulduysak)
            if (mainContent.parentNode !== document.body) {
                // Layout Onarimi: Eger mainContent bir col-lg-9 icindeyse, onu col-lg-12 yap
                var parentCol = mainContent.closest('.col-lg-9');
                if (parentCol) {
                    parentCol.classList.remove('col-lg-9');
                    parentCol.classList.add('col-lg-12');
                    parentCol.style.width = '100%';
                    parentCol.style.flex = '0 0 100%';
                    parentCol.style.maxWidth = '100%';
                }

                // Eger mainContent dogrudan bir container icindeyse ve ust bosluk varsa
                var mainContainer = mainContent.closest('.container');
                if (mainContainer) {
                    mainContainer.style.marginTop = '0';
                    mainContainer.style.paddingTop = '0';
                }

                // CMS'in verdigi ana container stili varsa onu ez
                if (mainContent.classList.contains('main-content')) {
                    mainContent.style.marginTop = '0';
                }

                // Once body'yi temizle (Header/Footer haric - ama onlar zaten henuz eklenmedi)
                // document.body.innerHTML = ''; // Tehlikeli olabilir, onceki scriptleri silebilir

                // Daha guvenli: Sadece gorunur elementleri gizle/sil
                var bodyChildren = Array.from(document.body.children);
                bodyChildren.forEach(c => {
                    if (c !== mainContent && c.tagName !== 'SCRIPT') c.style.display = 'none';
                });
                document.body.appendChild(mainContent);
                mainContent.style.display = 'block';
            }
        }

        // 3.5. MOBIL NORMALIZASYON
        // CMS'e yapistirilmis eski duyurular buyuk inline padding/font-size
        // degerleri iceriyor. Bunlari kaynaginda degistirmeden, sadece kucuk
        // ekranlarda gecerli olacak sekilde yeniden olcekliyoruz.
        hiIcerigiNormalize();

        // 4. Header ve Footer (Ortak)
        headerVeTakvimOlustur(isEnglish);
        duyurulariCek(); // Duyurular alt sayfalarda da gozuksun mu? Genelde alt sayfalarda sidebar olabilir.
        // Istege bagli: Alt sayfalarda duyuru listesi olmasin derseniz if(isFetchedContent) icine alin.

        footerOlustur(isEnglish);

        // 5. Takvim Verisi
        setTimeout(takvimVerisiniCek, 500);

        // Yukleme ekrani temizle
        var loading = document.getElementById('yukleniyor');
        if (loading) loading.style.display = 'none';

        // EK GUVENLIK: Body'nin gorunur oldugundan emin ol
        var antiFlicker = document.getElementById('anti-flicker-style');
        if (antiFlicker) antiFlicker.remove();
        document.documentElement.style.visibility = 'visible';
        document.documentElement.style.opacity = '1';
        document.body.style.visibility = 'visible';
        document.body.style.opacity = '1';
        document.documentElement.classList.remove('hi-loading');
    }

    /* =====================================================================
       MOBIL ICERIK NORMALIZASYONU
       ---------------------------------------------------------------------
       Sorun: Duyurular CMS'e dev inline stillerle yapistiriliyor
       (padding: 24px, font-size: 24px, min-width: 250px, width: 700px...).
       360px'lik bir ekranda ic ice gecmis bu padding'ler 100px'i asiyor,
       satira 3-4 kelime sigiyor ve sabit genislikler yatay tasma yapiyor.

       Cozum: Inline stilleri BOZMADAN, her sorunlu ogeye benzersiz bir
       data-hi-m niteligi verip, sadece @media (max-width: 767px) icinde
       gecerli olan !important kurallari uretiyoruz. Boylece:
         - Masaustu gorunum birebir korunur,
         - Ekran genisligi degisince JS'i tekrar calistirmaya gerek kalmaz,
         - Eski duyurulari CMS'te tek tek duzenlemek gerekmez.
       ===================================================================== */
    function hiIcerigiNormalize() {
        try {
            var kok = document.querySelector('.hi-injected') || document.body;
            if (!kok) return;

            // Kendi bilesenlerimiz (header/takvim/footer) zaten responsive.css
            // ile yonetiliyor; onlara dokunmuyoruz.
            var haricSecici = '.menu_ust, .menu_genel, #calendar-container, ' +
                '#announcement-ticker-container, #hi-custom-footer, #global-calendar-tooltip';

            var kurallar = [];
            var sayac = 0;

            // --- Yardimcilar ---------------------------------------------------
            function pxOku(deger) {
                if (!deger) return null;
                var m = String(deger).trim().match(/^(-?\d*\.?\d+)px$/);
                return m ? parseFloat(m[1]) : null;
            }

            // font-size icin px disindaki birimleri de (rem/em/pt/%) hesaba katar.
            // Inline'da bir font-size TANIMLI ise gercek (computed) degerini
            // dondurur; tanimli degilse null (kalitimla gelen degere dokunmayiz).
            function fontPxOku(el) {
                var ham = el.style.getPropertyValue('font-size');
                if (!ham) return null;
                var dogrudan = pxOku(ham);
                if (dogrudan !== null) return dogrudan;
                var hesaplanan = parseFloat(getComputedStyle(el).fontSize);
                return isNaN(hesaplanan) ? null : hesaplanan;
            }

            // Yatay bosluklar daha agresif, dikey bosluklar daha yumusak kisilir.
            function kucultYatay(v) {
                if (v <= 14) return null;          // zaten makul
                if (v >= 40) return 14;
                if (v >= 28) return 14;
                if (v >= 20) return 13;
                return 12;
            }

            function kucultDikey(v) {
                if (v <= 18) return null;
                if (v >= 40) return 20;
                if (v >= 28) return 18;
                return 16;
            }

            // Yazi boyutu: sadece kucultulur, asla 13.5px altina inilmez.
            function kucultFont(v) {
                if (v <= 17) return null;
                if (v >= 34) return 23;
                if (v >= 28) return 21;
                if (v >= 24) return 19;
                if (v >= 20) return 17.5;
                return 16;
            }

            // --- 1) Inline stil tasiyan ogeleri tara ---------------------------
            var adaylar = kok.querySelectorAll('[style]');

            adaylar.forEach(function (el) {
                if (el.closest(haricSecici)) return;

                var s = el.style;
                var ilan = [];

                // padding (kisayol) — "24px" veya "24px 16px" gibi
                var padKisa = s.getPropertyValue('padding');
                if (padKisa) {
                    var parcalar = padKisa.trim().split(/\s+/).map(pxOku);
                    if (parcalar.length && parcalar.every(function (p) { return p !== null; })) {
                        var ust, sag, alt, sol;
                        if (parcalar.length === 1) { ust = alt = parcalar[0]; sag = sol = parcalar[0]; }
                        else if (parcalar.length === 2) { ust = alt = parcalar[0]; sag = sol = parcalar[1]; }
                        else if (parcalar.length === 3) { ust = parcalar[0]; sag = sol = parcalar[1]; alt = parcalar[2]; }
                        else { ust = parcalar[0]; sag = parcalar[1]; alt = parcalar[2]; sol = parcalar[3]; }

                        var yUst = kucultDikey(ust), yAlt = kucultDikey(alt);
                        var ySag = kucultYatay(sag), ySol = kucultYatay(sol);

                        if (yUst !== null || yAlt !== null || ySag !== null || ySol !== null) {
                            ilan.push('padding:' +
                                (yUst !== null ? yUst : ust) + 'px ' +
                                (ySag !== null ? ySag : sag) + 'px ' +
                                (yAlt !== null ? yAlt : alt) + 'px ' +
                                (ySol !== null ? ySol : sol) + 'px !important');
                        }
                    }
                }

                // Tekil padding ozellikleri
                [['padding-left', kucultYatay], ['padding-right', kucultYatay],
                 ['padding-top', kucultDikey], ['padding-bottom', kucultDikey]
                ].forEach(function (ciftt) {
                    var v = pxOku(s.getPropertyValue(ciftt[0]));
                    if (v === null) return;
                    var yeni = ciftt[1](v);
                    if (yeni !== null) ilan.push(ciftt[0] + ':' + yeni + 'px !important');
                });

                // Yatay margin — negatif veya buyuk degerler tasma yapiyor
                ['margin-left', 'margin-right'].forEach(function (ozellik) {
                    var v = pxOku(s.getPropertyValue(ozellik));
                    if (v === null) return;
                    if (v > 12) ilan.push(ozellik + ':8px !important');
                    else if (v < 0) ilan.push(ozellik + ':0 !important');
                });

                // font-size (px, rem, em, pt, % — hepsi)
                var fs = fontPxOku(el);
                if (fs !== null) {
                    var yeniFs = kucultFont(fs);
                    if (yeniFs !== null) ilan.push('font-size:' + yeniFs + 'px !important');
                }

                // min-width — flex/grid ogelerinde tasmanin bir numarali sebebi
                var mwHam = s.getPropertyValue('min-width');
                if (mwHam && mwHam !== '0' && mwHam !== 'auto' && mwHam.indexOf('%') === -1) {
                    ilan.push('min-width:0 !important');
                }

                // Sabit piksel genislik
                var w = pxOku(s.getPropertyValue('width'));
                if (w !== null && w > 260) ilan.push('width:100% !important');

                // flex-basis sabit px ise akiskanlastir
                var fb = pxOku(s.getPropertyValue('flex-basis'));
                if (fb !== null && fb > 200) ilan.push('flex-basis:100% !important');

                // Sabit maks. genislik cok kucukse degil, cok buyukse sorun degil;
                // ama sabit yukseklikler icerigi kirpiyor.
                var h = pxOku(s.getPropertyValue('height'));
                if (h !== null && h > 60 && el.tagName !== 'IMG' && el.tagName !== 'IFRAME') {
                    ilan.push('height:auto !important');
                }

                // Tek satira zorlanan metinler
                if ((s.getPropertyValue('white-space') || '').indexOf('nowrap') > -1) {
                    ilan.push('white-space:normal !important');
                }

                // Iki yana yaslama mobilde okunaksiz
                if ((s.getPropertyValue('text-align') || '') === 'justify') {
                    ilan.push('text-align:left !important');
                }

                // Yatay flex → sarmalansin
                if ((s.getPropertyValue('display') || '').indexOf('flex') > -1) {
                    var yon = s.getPropertyValue('flex-direction');
                    if (yon !== 'column') {
                        ilan.push('flex-wrap:wrap !important');
                        ilan.push('gap:12px !important');
                    }
                }

                // Cok kolonlu grid → tek kolon
                var gtc = s.getPropertyValue('grid-template-columns');
                if (gtc && /\s/.test(gtc.trim())) {
                    ilan.push('grid-template-columns:1fr !important');
                }

                if (ilan.length) {
                    sayac++;
                    var anahtar = 'n' + sayac;
                    el.setAttribute('data-hi-m', anahtar);
                    kurallar.push('[data-hi-m="' + anahtar + '"]{' + ilan.join(';') + '}');
                }
            });

            // --- 2) Tablolari kaydirilabilir sarmalayiciya al -------------------
            kok.querySelectorAll('table').forEach(function (tablo) {
                if (tablo.closest(haricSecici)) return;
                if (tablo.parentNode && tablo.parentNode.classList &&
                    tablo.parentNode.classList.contains('hi-table-scroll')) return;

                var sarmal = document.createElement('div');
                sarmal.className = 'hi-table-scroll';
                tablo.parentNode.insertBefore(sarmal, tablo);
                sarmal.appendChild(tablo);

                // Gercekten tasiyorsa kaydirma ipucu golgesini goster
                requestAnimationFrame(function () {
                    if (tablo.scrollWidth > sarmal.clientWidth + 2) {
                        sarmal.classList.add('hi-scrollable');
                    }
                });
            });

            // --- 3) Gorsel ve iframe guvenligi ---------------------------------
            kok.querySelectorAll('img, iframe, video, embed, object').forEach(function (m) {
                if (m.closest(haricSecici)) return;
                m.removeAttribute('width');
                if (m.tagName === 'IMG') m.removeAttribute('height');
                if (m.tagName === 'IMG' && !m.getAttribute('loading')) {
                    m.setAttribute('loading', 'lazy');
                }
            });

            // --- 4) Uretilen kurallari sayfaya bas -----------------------------
            if (kurallar.length) {
                var stil = document.getElementById('hi-mobil-normalize');
                if (!stil) {
                    stil = document.createElement('style');
                    stil.id = 'hi-mobil-normalize';
                    document.head.appendChild(stil);
                }
                stil.textContent =
                    '@media (max-width: 767px){\n' + kurallar.join('\n') + '\n}';
            }
        } catch (e) {
            // Normalizasyon asla sayfayi cokertmemeli.
        }
    }

    function temizleVeModernlestir(doc, isFetchedContent) {
        // 0. ANINDA GIZLEME (Anti-Flicker & Layout Reset)
        // CMS'in kendi layout yapisini (sidebar, header, footer vb) CSS ile zorla gizle.
        // Bu, JS ile element silmekten daha hizli ve guvenilirdir.
        var style = document.createElement('style');
        style.type = 'text/css';
        style.innerHTML = `
            /* SKULET VE ESKI YAPIYI GIZLE */
            .header, .top-bar, #sp-header, #sp-top-bar, #sp-bottom, footer, #footer,
            #sp-left, #sp-right, .sidebar, .sidebar-nav, .module, .moduletable, .sp-module, .t3-module,
            #aside, .t3-sidebar, .t3-mainbody, #t3-mainbody, .t3-footer,
            .breadcrumb, .breadcrumbs, .sp-breadcrumb,
            /* User Reported Legacy Elements */
            .mobile-nav-toggle, .ust, .site_baslangic, .resimler, .mobile-nav,
            .mobile-nav-overly, #section_hu_footer, .menu_sol, .mobil_menu_logo, .menu_title_s,

            /* Ozel: CMS icerik wraperlari (Sadece bizim injected content kalsin) */
            /* Dikkat: .item-page veya .blog'u gizlersek kendi icerigimiz de gider. */
            /* O yuzden sadece onlari layouttan kurtarmaya calisiyoruz */

            /* GLOBAL SIFIRLAMA */
            body {
                background: #fff !important;
                padding: 0 !important;
                margin: 0 !important;
                display: block !important; /* Bazen flex/grid yapisi bozar */
            }

            /* Kapsayicilari Etkisizlestir */
            .t3-wrapper, .body-innerwrapper, #sp-page-builder, .sp-main-body {
                background: transparent !important;
                padding: 0 !important;
                margin: 0 !important;
                border: none !important;
                width: 100% !important;
                max-width: 100% !important;
                display: block !important;
            }

            /* Eger sidebar grid seklindeyse (col-md-3 vb) onlari gizle */
            .col-lg-3.d-none.d-sm-block, .col-lg-3 {
                display: none !important;
                width: 0 !important;
                flex: none !important;
                max-width: 0 !important;
            }

            /* Main Content genislemesi */
            .col-lg-9 {
                width: 100% !important;
                flex: 0 0 100% !important;
                max-width: 100% !important;
            }

            /* Ust bosluk temizligi */
            .container.main-content, .container.mt-5, .main-content {
                margin-top: 0 !important;
                padding-top: 20px !important; /* Hafif bir ic bosluk kalsin */
            }

            /* Body background reset (Beyaz yapmistik ama bazen container golgeli olsun istenir) */
            /* Burada sadece main content card yapisi olsun, arka plan hafif gri olabilir */
        `;
        document.head.appendChild(style);


        // CMS'in kendi stil ve scriptlerini engelle
        var blockedCssPatterns = ['templates/template3//css/style.css', 'templates/template3/css/style.css', 'animate.css'];
        var legacyStyles = document.querySelectorAll('link[rel="stylesheet"]');
        legacyStyles.forEach(function (link) {
            if (link.href && blockedCssPatterns.some(pattern => link.href.includes(pattern))) {
                link.remove();
            }
        });

        var blockedJsPatterns = ['templates/template3//js/main.js', 'templates/template3/js/main.js'];
        var legacyScripts = document.querySelectorAll('script');
        legacyScripts.forEach(function (script) {
            if (script.src && blockedJsPatterns.some(pattern => script.src.includes(pattern))) {
                script.remove();
            }
        });

        // Eski Header/Top Bar ve Sidebar Temizligi (DOM'dan silme)
        var elementsToRemove = [
            '.header', '.top-bar', '#sp-header', '#sp-top-bar',
            '#sp-left', '#sp-right', '#sp-bottom', '.sidebar', '.sidebar-nav',
            '.module', '.moduletable', '.sp-module', '.t3-module',
            '#aside', '#footer', 'footer',
            '.breadcrumb', '.breadcrumbs',
            // New user reported elements
            '.mobile-nav-toggle', '.ust', '.site_baslangic', '.resimler', '.mobile-nav',
            '.mobile-nav-overly', '#section_hu_footer', '.menu_sol', '.mobil_menu_logo'
        ];
        elementsToRemove.forEach(sel => {
            var els = doc.querySelectorAll(sel);
            els.forEach(el => el.remove());
        });

        // Wrapper temizligi
        var t3Wrapper = doc.querySelector('.t3-wrapper');
        if (t3Wrapper) {
            t3Wrapper.style.padding = '0';
            t3Wrapper.style.margin = '0';
            t3Wrapper.style.border = 'none';
            t3Wrapper.style.background = 'transparent';
        }
    }

    // --- HEADER VE TAKVIM OLUSTURMA ---
    function headerVeTakvimOlustur(isEN) {
        // ("Modern Header ve Takvim olusturuluyor...");

        // --- DİL BAZLI İÇERİK ---
        var langPrefix = isEN ? '/en' : '/tr';
        var langToggleHref = isEN ? 'https://isletme.hacettepe.edu.tr/tr' : 'https://isletme.hacettepe.edu.tr/en';
        var langToggleText = isEN ? 'TR' : 'EN';
        var universityName = isEN ? 'HACETTEPE UNIVERSITY' : 'HACETTEPE ÜNİVERSİTESİ';
        var departmentName = isEN ? 'Department of Business Administration' : 'İşletme Bölümü';
        var stickyUniName = isEN ? 'HACETTEPE' : 'HACETTEPE';
        var stickyDeptName = isEN ? 'BUSINESS' : 'İŞLETME';
        var menuBtnText = isEN ? 'MENU' : 'MENÜ';

        var menuUstHTML = `
            <div class="menu_ust" style="width: 100%; display: flex; justify-content: flex-end; background: #fafafa; border-bottom: none;">
                <div style="display: flex; justify-content: flex-end; align-items: center; width: 100%; max-width: 1200px; margin: 0 auto; padding: 3px 15px;">

                    <div class="top-links" style="display: flex; align-items: center;">
                        <a href="https://hacettepe.edu.tr" target="_blank" style="color:#666; text-decoration:none; font-size:13px;">Hacettepe</a>
                        <span style="color:#ddd; margin: 0 10px;">|</span>
                        <a href="https://bilsis.hacettepe.edu.tr" target="_blank" style="color:#666; text-decoration:none; font-size:13px;">BİLSİS</a>
                        <span style="color:#ddd; margin: 0 10px;">|</span>
                        <a href="${langToggleHref}" style="color:#666; text-decoration:none; font-size:13px;">${langToggleText}</a>
                    </div>


                    <div class="social-icons" style="display: flex; align-items: center;">
                        <a href="https://www.instagram.com/hacettepe_isletme/" target="_blank" style="margin-left: 20px; color:#ac232d;"><i class="fab fa-instagram"></i></a>
                        <a href="https://www.linkedin.com/company/hacettepe-university-department-of-business-administration/" target="_blank" style="margin-left: 15px; color:#ac232d;"><i class="fab fa-linkedin"></i></a>
                    </div>
                </div>
            </div>`;

        // 2. Takvim HTML (Arada)
        var calendarHTML = `
            <div id="calendar-container">
                <div id="calendar-strip"></div>
            </div>
            <div id="announcement-ticker-container">
                <div class="ticker-label">
                    <i class="fas fa-bullhorn"></i> <span id="ticker-label-text">${isEN ? 'ANNOUNCEMENTS' : 'SON 5 DUYURU'}</span>
                </div>
                <div class="ticker-content">
                    <div id="ticker-track" class="ticker-track">
                        <span class="ticker-loading">${isEN ? 'Loading announcements...' : 'Duyurular yükleniyor...'}</span>
                    </div>
                </div>
            </div>`;

        // 3. Menu Genel (Navigasyon) - Mobil icin basit bir stil eklendi
        // 3. Menu Genel (Navigasyon) - Logo ve Bolum Ismi Eklendi
        var menuGenelHTML;
        if (isEN) {
            menuGenelHTML = `
            <div class="menu_genel" style="width: 100%; border-bottom: none;">
                <div class="hi-nav-container">
                    <a href="https://isletme.hacettepe.edu.tr/en" class="hi-brand-logo" style="text-decoration: none; margin-right: auto;">
                        <div class="logo" role="img" aria-label="Hacettepe University 60th Anniversary" style="background-image: url('${baseUrl}/images/logo-60-hu-en.png');">
                            <div class="logo_yazi">
                                <div class="brand-normal">
                                    <div class="banner_uni_bolum brand-unit">Department of Business Administration</div>
                                </div>
                                <div class="brand-sticky" style="display: none;">
                                    <span class="banner_uni_bolum brand-unit" style="margin-top: 0;">BUSINESS</span>
                                </div>
                            </div>
                        </div>
                    </a>

                    <button class="mobile-menu-toggle d-lg-none" onclick="document.querySelector('.hi-main-nav').classList.toggle('active')">
                        <i class="fas fa-bars"></i> MENU
                    </button>

                    <nav class="hi-main-nav">
                        <div class="hi-nav-item"><a href="https://isletme.hacettepe.edu.tr/en" class="hi-nav-link">Home</a></div>
                        <div class="hi-nav-item">
                            <a href="#" class="hi-nav-link">ABOUT US <i class="fas fa-chevron-down"></i></a>
                            <div class="hi-dropdown-menu">
                                <div class="dropdown-header">INSTITUTIONAL</div>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/about_us-145" class="dropdown-item">About Us</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/administration-147" class="dropdown-item">Administration</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/promotion_film-181" class="dropdown-item">Promotion Film</a>
                                <div class="dropdown-divider"></div>
                                <div class="dropdown-header">PEOPLE</div>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/academic_staff-139" class="dropdown-item">Academic Staff</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/research_assistants-141" class="dropdown-item">Research Assistants</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/department_staff-183" class="dropdown-item">Department Staff</a>
                            </div>
                        </div>
                        <div class="hi-nav-item">
                            <a href="#" class="hi-nav-link">EDUCATION <i class="fas fa-chevron-down"></i></a>
                            <div class="hi-dropdown-menu">
                                <div class="dropdown-header">PROGRAMS</div>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/undergraduate_program-129" class="dropdown-item">Undergraduate Program</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/graduate_programs_thesis-131" class="dropdown-item">Graduate Programs (Thesis)</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/graduate_programs_nonthesis-133" class="dropdown-item">Graduate Programs (Non-Thesis)</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/phd_program-135" class="dropdown-item">PhD Program</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/minor_program-189" class="dropdown-item">Minor Program</a>
                                <div class="dropdown-divider"></div>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/academic_calendar-185" class="dropdown-header">ACADEMIC CALENDAR</a>
                            </div>
                        </div>
                        <div class="hi-nav-item">
                            <a href="#" class="hi-nav-link">STUDENT <i class="fas fa-chevron-down"></i></a>
                            <div class="hi-dropdown-menu">
                                <div class="dropdown-header">EXCHANGE PROGRAMS</div>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/erasmus-193" class="dropdown-item">ERASMUS</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/farabi-195" class="dropdown-item">FARABİ</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/mevlana-197" class="dropdown-item">MEVLANA</a>
                                <div class="dropdown-divider"></div>
                                <div class="dropdown-header">PROCEDURES & INFO</div>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/internship-199" class="dropdown-item">Internship</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/required_forms_and_documents-175" class="dropdown-item">Required Forms and Documents</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/frequently_asked_questions_for_unde-179" class="dropdown-item">FAQ</a>
                                <a href="https://isletme.hacettepe.edu.tr/en/menu/events-177" class="dropdown-item">Events</a>
                            </div>
                        </div>
                        <div class="hi-nav-item"><a href="https://isletme.hacettepe.edu.tr/en/announcements" class="hi-nav-link">ANNOUNCEMENTS</a></div>
                        <div class="hi-nav-item"><a href="https://isletme.hacettepe.edu.tr/en/menu/contact_us-149" class="hi-nav-link">CONTACT</a></div>


                    </nav>
                </div>
            </div>`;
        } else {
            menuGenelHTML = `
            <div class="menu_genel" style="width: 100%; border-bottom: none;">
                <div class="hi-nav-container">




                    <a href="https://isletme.hacettepe.edu.tr/tr" class="hi-brand-logo" style="text-decoration: none; margin-right: auto;">
                        <div class="logo" role="img" aria-label="Hacettepe Üniversitesi 60. Yıl">
                            <div class="logo_yazi">

                                <div class="brand-normal">
                                    <div class="banner_uni_bolum brand-unit">İşletme Bölümü</div>
                                </div>

                                <div class="brand-sticky" style="display: none;">
                                    <span class="banner_uni_bolum brand-unit" style="margin-top: 0;">İŞLETME</span>
                                </div>
                            </div>
                        </div>
                    </a>

                    <button class="mobile-menu-toggle d-lg-none" onclick="document.querySelector('.hi-main-nav').classList.toggle('active')">
                        <i class="fas fa-bars"></i> MENÜ
                    </button>

                    <nav class="hi-main-nav">
                        <div class="hi-nav-item"><a href="https://isletme.hacettepe.edu.tr/tr" class="hi-nav-link">Ana Sayfa</a></div>
                        <div class="hi-nav-item">
                            <a href="#" class="hi-nav-link">BÖLÜM <i class="fas fa-chevron-down"></i></a>
                            <div class="hi-dropdown-menu">
                                <div class="dropdown-header">KURUMSAL</div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/bolum_hakkinda-75" class="dropdown-item">Bölüm Hakkında</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/yonetim-77" class="dropdown-item">Yönetim</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/abikak_komisyonu-1510" class="dropdown-item">Akademik Birim Kalite Komisyonu (A-BİKAK)</a>
                                <div class="dropdown-divider"></div>
                                <div class="dropdown-header">PERSONEL</div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/ogretim_uyelerigorevlileri-211" class="dropdown-item">Öğretim Üyeleri/Görevlileri</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/arastirma_gorevlileri-69" class="dropdown-item"> Araştırma Görevlileri</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/idari_personel-71" class="dropdown-item">İdari Personel</a>
                            </div>
                        </div>
                        <div class="hi-nav-item">
                            <a href="#" class="hi-nav-link">AKADEMİK <i class="fas fa-chevron-down"></i></a>
                            <div class="hi-dropdown-menu">
                                <div class="dropdown-header">DERS PROGRAMLARI</div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/undergraduate-115" class="dropdown-item">Undergraduate</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/tezli_yuksek_lisans-117" class="dropdown-item">Tezli Yüksek Lisans</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/tezsiz_yuksek_lisans-213" class="dropdown-item">Tezsiz Yüksek Lisans</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/doktora-215" class="dropdown-item">Doktora</a>
                                <div class="dropdown-divider"></div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/akademik_takvimler-119" class="dropdown-header">AKADEMİK TAKVİMLER</a>
                                <div class="dropdown-divider"></div>
                                <div class="dropdown-header">ÖĞRETİM PROGRAMLARI</div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/lisans_programi-91" class="dropdown-item">Lisans Programı</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/tezli_yuksek_lisans_programlari-93" class="dropdown-item">Tezli Yüksek Lisans Programı</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/tezsiz_yuksek_lisans_programlari-95" class="dropdown-item">Tezsiz Yüksek Lisans Programı</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/doktora_programi-97" class="dropdown-item">Doktora Programı</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/yan_dal_programi-99" class="dropdown-item">Yan Dal Programı</a>
                            </div>
                        </div>
                        <div class="hi-nav-item">
                            <a href="#" class="hi-nav-link">ÖĞRENCİ <i class="fas fa-chevron-down"></i></a>
                            <div class="hi-dropdown-menu">
                                <div class="dropdown-header">DEĞİŞİM PROGRAMLARI</div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/erasmus-103" class="dropdown-item">ERASMUS</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/farabi-105" class="dropdown-item">FARABİ</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/mevlana-107" class="dropdown-item">MEVLANA</a>
                                <div class="dropdown-divider"></div>
                                <div class="dropdown-header">İŞLEMLER & BİLGİ</div>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/staj-111" class="dropdown-item">Staj</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/gerekli_formlar_ve_belgeler-173" class="dropdown-item">Gerekli Formlar ve Belgeler</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/lisans_programi_ogrencileri_icin_si-121" class="dropdown-item">Sıkça Sorulan Sorular</a>
                                <a href="https://isletme.hacettepe.edu.tr/tr/menu/etkinlikler-171" class="dropdown-item">Etkinlikler</a>
                            </div>
                        </div>
                        <div class="hi-nav-item"><a href="https://isletme.hacettepe.edu.tr/tr/menu/duyurular-228" class="hi-nav-link">DUYURULAR</a></div>
                        <div class="hi-nav-item"><a href="https://isletme.hacettepe.edu.tr/tr/menu/iletisim-13" class="hi-nav-link">İLETİŞİM</a></div>


                    </nav>
                </div>
            </div>`;
        }

        var fullHeaderHTML = `
        <div class="header-right-col" style="display: flex; flex-direction: column; width: 100%;">
            ${menuUstHTML}
            ${calendarHTML}
        </div>
        ${menuGenelHTML}`;

        // Varsa eski headeri gizle
        var oldHeader = document.querySelector('.header');
        if (oldHeader) oldHeader.style.display = 'none';

        // Yeni headeri body'nin en basina ekle
        document.body.insertAdjacentHTML('afterbegin', fullHeaderHTML);

        // --- STICKY HEADER LOGIC ---
        var menuElement = document.querySelector('.menu_genel');
        if (menuElement) {
            window.addEventListener('scroll', function () {
                // Toplam yukseklik (topbar + calendar) yaklasik 60-80px.
                // Biraz pay birakarak 60px diyelim.
                if (window.scrollY > 60) {
                    menuElement.classList.add('sticky-active');
                } else {
                    menuElement.classList.remove('sticky-active');
                }
            });
        }

        // --- MOBIL MENU DROPDOWN TIKLAMA MANTIGI ---
        // Mobilde hover sorunlu oldugu icin tiklama ile acilmasini sagliyoruz.
        var navItems = document.querySelectorAll('.hi-nav-item');
        navItems.forEach(function (item) {
            var dropdown = item.querySelector('.hi-dropdown-menu');
            var link = item.querySelector('.hi-nav-link');
            if (dropdown && link) {
                link.addEventListener('click', function (e) {
                    // Sadece mobilde (991px ve alti) devreye girsin
                    if (window.innerWidth < 992) {
                        e.preventDefault(); // Linke gitmesin (Bölüm, Akademik vb.)

                        // Opsiyonel: Diger acik menuleri kapatmak icin
                        /*
                        navItems.forEach(function(otherItem) {
                             if (otherItem !== item) {
                                 otherItem.classList.remove('dropdown-active');
                             }
                        });
                        */

                        item.classList.toggle('dropdown-active');
                    }
                });
            }
        });

        // --- MOBIL MENU: ERISILEBILIRLIK VE KAPANMA DAVRANISI ---
        var mobilBtn = document.querySelector('.mobile-menu-toggle');
        var mobilNav = document.querySelector('.hi-main-nav');

        if (mobilBtn && mobilNav) {
            mobilBtn.setAttribute('aria-label', isEN ? 'Open menu' : 'Menüyü aç');
            mobilBtn.setAttribute('aria-expanded', 'false');
            mobilBtn.setAttribute('type', 'button');

            // Inline onclick yerine kontrollu bir toggle kullaniyoruz
            mobilBtn.removeAttribute('onclick');
            mobilBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                var acik = mobilNav.classList.toggle('active');
                mobilBtn.setAttribute('aria-expanded', acik ? 'true' : 'false');
            });

            // Menuden bir sayfaya gidilince paneli kapat
            mobilNav.addEventListener('click', function (e) {
                var link = e.target.closest('a[href]');
                if (!link) return;
                var href = link.getAttribute('href');
                if (href && href !== '#') {
                    mobilNav.classList.remove('active');
                    mobilBtn.setAttribute('aria-expanded', 'false');
                }
            });

            // Disari tiklayinca kapat
            document.addEventListener('click', function (e) {
                if (window.innerWidth >= 992) return;
                if (!mobilNav.classList.contains('active')) return;
                if (e.target.closest('.hi-nav-container')) return;
                mobilNav.classList.remove('active');
                mobilBtn.setAttribute('aria-expanded', 'false');
            });

            // ESC ile kapat
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && mobilNav.classList.contains('active')) {
                    mobilNav.classList.remove('active');
                    mobilBtn.setAttribute('aria-expanded', 'false');
                    mobilBtn.focus();
                }
            });

            // Masaustune gecilince acik kalan paneli sifirla
            window.addEventListener('resize', function () {
                if (window.innerWidth >= 992) {
                    mobilNav.classList.remove('active');
                    mobilBtn.setAttribute('aria-expanded', 'false');
                    document.querySelectorAll('.hi-nav-item.dropdown-active')
                        .forEach(function (i) { i.classList.remove('dropdown-active'); });
                }
            });
        }

        // --- PRELOADER REMOVAL ---
        // CMS injection kodu ile eklenen 'hi-loading' sinifini kaldirip icerigi gosteriyoruz.
        document.documentElement.classList.remove('hi-loading');

        // Eger CSS ile body gizlendiyse, manuel olarak gosterelim (guvenlik onlemi)
        document.body.style.visibility = 'visible';
        document.body.style.opacity = '1';
    }

    function takvimVerisiniCek() {
        // --- OFFLINE MOD DESTEGI ---
        if (window.OFFLINE_CALENDAR_DATA) {
            renderCalendar(window.OFFLINE_CALENDAR_DATA);
            return;
        }

        // Veriyi Cek
        fetch(baseUrl + '/akademik_takvim.json' + cacheBuster)
            .then(res => res.json())
            .then(events => {
                renderCalendar(events);
            })
            .catch(err => { });
    }

    function renderCalendar(events) {
        var strip = document.getElementById('calendar-strip');
        if (!strip) return;

        // Global Tooltip Olustur (Eger yoksa)
        var globalTooltip = document.getElementById('global-calendar-tooltip');
        if (!globalTooltip) {
            globalTooltip = document.createElement('div');
            globalTooltip.id = 'global-calendar-tooltip';
            globalTooltip.className = 'event-tooltip';
            document.body.appendChild(globalTooltip);
        }

        var bugun = new Date();
        var gunlerHTML = '';
        var ayIsimleri = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
        var gunIsimleriEN = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

        var currentMonth = bugun.getMonth();
        var daysData = []; // Event listener eklemek icin datayi tutalim

        for (var i = 0; i < 30; i++) {
            var tempDate = new Date(bugun);
            tempDate.setDate(bugun.getDate() + i);

            var dayMonth = tempDate.getMonth();
            var dayDate = tempDate.getDate();
            var dayIndex = tempDate.getDay();

            // Ay degisimi kontrolu
            var monthLabelHTML = '';
            var isMonthStart = false;

            if (dayMonth !== currentMonth) { // Ay degisti
                currentMonth = dayMonth;
                isMonthStart = true;
                if (i !== 0 || dayDate === 1) {
                    monthLabelHTML = `<span class="month-label-floating">${ayIsimleri[dayMonth]}</span>`;
                }
            } else if (i === 0) { // Ilk gun (Bugun)
                // Bugun ayin 1'i ise veya baslangic oldugu icin label koyalim
                monthLabelHTML = `<span class="month-label-floating">${ayIsimleri[dayMonth]}</span>`;
            }

            // Gorsel ayirici cizgi icin class (Sadece gercekten ay degistiginde veya ayin 1'iyse)
            // Ama listenin en basina (bugun) cizgi cekmek cirkin olabilir, sadece i > 0 ise ekleyelim.
            var monthStartClass = (isMonthStart && i > 0) ? 'month-start' : '';

            var gununEtkinlikleri = events.filter(e => {
                var start = new Date(e.startDate);
                var end = new Date(e.endDate);
                start.setHours(0, 0, 0, 0);
                end.setHours(23, 59, 59, 999);
                tempDate.setHours(12, 0, 0, 0);
                return tempDate >= start && tempDate <= end;
            });

            var hasEvent = gununEtkinlikleri.length > 0;
            var hasCeremony = gununEtkinlikleri.some(e => e.type === 'ceremony' || e.level === 'ceremony');
            var eventClass = hasEvent ? 'has-event' : '';
            if (hasCeremony) {
                eventClass += ' has-ceremony';
            }
            var dayId = 'day-' + i;

            // Veriyi sakla
            if (hasEvent) {
                daysData.push({
                    id: dayId,
                    dateStr: `${dayDate} ${ayIsimleri[dayMonth]} ${tempDate.getFullYear()}`,
                    events: gununEtkinlikleri
                });
            }

            var hasUg = gununEtkinlikleri.some(e => e.level !== 'graduate' && e.level !== 'ceremony');
            var hasGr = gununEtkinlikleri.some(e => e.level === 'graduate');

            var dotsHTML = '';
            if (hasCeremony) {
                dotsHTML += '<i class="fas fa-graduation-cap ceremony-icon" style="color: #f59e0b; font-size: 11px; line-height: 1; transform: translateY(-1px);" title="Mezuniyet Töreni"></i>';
            }
            if (hasUg) {
                dotsHTML += '<div class="event-dot ug-dot"></div>';
            }
            if (hasGr) {
                dotsHTML += '<div class="event-dot gr-dot"></div>';
            }

            gunlerHTML += `
                <div id="${dayId}" class="calendar-day ${eventClass} ${monthStartClass}">
                    ${monthLabelHTML}
                    <span class="day-number">${dayDate}</span>
                    <span class="day-name">${gunIsimleriEN[dayIndex]}</span>
                    <div class="event-dots-container">
                        ${dotsHTML}
                    </div>
                </div>
            `;
        }

        strip.innerHTML = gunlerHTML;

        // Event Listenerlari Ekle (Mouse Over + Dokunmatik)
        daysData.forEach(function (data) {
            var el = document.getElementById(data.id);
            if (el) {
                var gosterTooltip = function () {
                    var rect = el.getBoundingClientRect();
                    var eventTitles = data.events.map(function (e) {
                        var prefix = '';
                        if (e.type !== 'holiday' && e.type !== 'ceremony' && e.level !== 'ceremony') {
                            if (e.level === 'graduate') {
                                prefix = '<span class="tooltip-level gr-level">[Lisansüstü]</span> ';
                            } else if (e.level === 'undergraduate') {
                                prefix = '<span class="tooltip-level ug-level">[Lisans]</span> ';
                            }
                        }
                        return prefix + e.title;
                    }).join('<br><br>');

                    globalTooltip.innerHTML = '<span class="tooltip-date">' + data.dateStr + '</span><span class="tooltip-title">' + eventTitles + '</span>';
                    globalTooltip.style.opacity = '1';
                    globalTooltip.style.visibility = 'visible';

                    // Pozisyonlama (Fixed: Mouse/Element konumuna gore viewport bazli)
                    // Elementin viewporta gore konumu
                    var rect = el.getBoundingClientRect();

                    // Tooltip'i elementin hemen ustune koyalim
                    var topPos = rect.top - globalTooltip.offsetHeight - 10;
                    var leftPos = rect.left + (rect.width / 2) - (globalTooltip.offsetWidth / 2);

                    // Eger ekranin cok sagina tasiyorsa duzelt
                    if (leftPos + globalTooltip.offsetWidth > window.innerWidth) {
                        leftPos = window.innerWidth - globalTooltip.offsetWidth - 10;
                    }
                    // Eger ekranin cok soluna tasiyorsa
                    if (leftPos < 10) leftPos = 10;

                    // Eger ekranin ustunden tasiyorsa (cok yukarda), alta al
                    if (topPos < 10) {
                        topPos = rect.bottom + 10;
                    }

                    globalTooltip.style.top = topPos + 'px';
                    globalTooltip.style.left = leftPos + 'px';
                    globalTooltip.style.transform = 'none'; // CSS transform'u iptal et

                    // Mobilde tooltip'i ekranin altina sabitle (responsive.css
                    // genisligi zaten tam ekrana yayiyor, konumu burada duzeltiyoruz)
                    if (window.innerWidth <= 767) {
                        globalTooltip.style.left = '';
                        globalTooltip.style.top = Math.min(
                            rect.bottom + 10,
                            window.innerHeight - globalTooltip.offsetHeight - 12
                        ) + 'px';
                    }
                };

                var gizleTooltip = function () {
                    globalTooltip.style.opacity = '0';
                    globalTooltip.style.visibility = 'hidden';
                };

                el.addEventListener('mouseenter', gosterTooltip);
                el.addEventListener('mouseleave', gizleTooltip);

                // Dokunmatik cihazlarda hover yok: dokununca ac, disari
                // dokununca kapat.
                el.addEventListener('click', function (e) {
                    if (window.matchMedia('(hover: hover)').matches) return;
                    e.stopPropagation();
                    var acikMi = globalTooltip.style.visibility === 'visible' &&
                        globalTooltip.dataset.hiGun === data.id;
                    if (acikMi) {
                        gizleTooltip();
                    } else {
                        globalTooltip.dataset.hiGun = data.id;
                        gosterTooltip();
                    }
                });
            }
        });

        if (!window.HI_TAKVIM_DIS_TIKLAMA) {
            window.HI_TAKVIM_DIS_TIKLAMA = true;
            document.addEventListener('click', function () {
                var tt = document.getElementById('global-calendar-tooltip');
                if (tt && !window.matchMedia('(hover: hover)').matches) {
                    tt.style.opacity = '0';
                    tt.style.visibility = 'hidden';
                }
            });
        }
    }

    // DUYURU CEKME FONKSIYONU
    function duyurulariCek() {

        // --- OFFLINE MOD DESTEGI ---
        if (window.OFFLINE_ANNOUNCEMENTS) {
            var listeHTML = "";
            var sayac = 0;
            var offlineList = [];
            window.OFFLINE_ANNOUNCEMENTS.forEach(d => {
                offlineList.push({ title: d.title, url: d.url, date: d.date });
                if (sayac < 15) {
                    // Basitce kategori belirle
                    var category = "Genel";
                    var lowerBaslik = d.title.toLowerCase();
                    if (lowerBaslik.includes("önemli")) category = "Önemli";
                    else if (lowerBaslik.includes("tez")) category = "Lisansüstü";

                    var html = '<li>';
                    html += '<a href="' + d.url + '" target="_blank" class="announcement-title">' + d.title + '</a>';
                    html += '<div class="announcement-footer">';
                    html += '<span class="announcement-date">' + d.date + '</span>';
                    html += '<span class="separator">|</span>';
                    html += '<span class="announcement-category">' + category + '</span>';
                    html += '</div></li>';

                    listeHTML += html;
                    sayac++;
                }
            });
            var hedefListe = document.getElementById('duyuru-listesi');
            if (hedefListe) hedefListe.innerHTML = listeHTML;
            guncelleKayarBant(offlineList);
            return;
        }

        duyuruListesiCek()
            .then(doc => {
                var anaIcerik = doc.querySelector('.col-lg-9') || doc.querySelector('.icerik');
                var duyuruSatirlari = [];

                if (anaIcerik) {
                    duyuruSatirlari = anaIcerik.querySelectorAll('ul li');
                } else {
                }



                var listeHTML = '';
                var sayac = 0;
                var onlineList = [];

                // URL'den Tarih Cikarma (Yedek)
                function urlTarihBul(url) {
                    var match = url.match(/\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//);
                    if (match) return match[3] + "." + match[2] + "." + match[1];
                    return "";
                }

                // Kategori Filtreleme Listesi (Text Bazli)
                var haricTutulacakBasliklar = [
                    "Duyurular",
                    "Tezli Yüksek Lisans Programları",
                    "Lisans Programı",
                    "Tezsiz Yüksek Lisans Programları",
                    "Doktora Programı",
                    "Show",
                    "Haberler",
                    "Etkinlikler",
                    "Tümü"
                ];

                // Kategori Filtreleme Listesi (URL Bazli - User Provided)
                var haricTutulacakURLler = [
                    "duyurular-1",
                    "tezli_yuksek_lisans_programlar-33",
                    "lisans_programi-35",
                    "tezsiz_yuksek_lisans_programla-37",
                    "doktora_programi-39"
                ];

                function filtreyeTakilirMi(text, href) {
                    if (!href) return true;
                    if (haricTutulacakBasliklar.includes(text.trim())) return true;
                    for (var i = 0; i < haricTutulacakURLler.length; i++) {
                        if (href.includes(haricTutulacakURLler[i])) return true;
                    }
                    return false;
                }

                // Eger LI bulunamadiysa (Fallback)
                if (!duyuruSatirlari || duyuruSatirlari.length === 0) {
                    // ("LI yapisi bulunamadi, dogrudan A linkleri taraniyor...");

                    var linkler = anaIcerik ? anaIcerik.querySelectorAll('a') : [];

                    linkler.forEach((link, index) => {
                        var text = link.innerText.trim();

                        // Ozel Filtreler
                        if (filtreyeTakilirMi(text, link.href)) return;

                        var tarih = "";

                        // 1. Link metninde tarih var mi? (YYYY-MM-DD)
                        var tarihMatch = text.match(/(\d{4})-(\d{2})-(\d{2})/);
                        if (tarihMatch) {
                            tarih = tarihMatch[3] + "." + tarihMatch[2] + "." + tarihMatch[1];
                        }

                        // 2. Linkin hemen yanindaki metinde (nextSibling) tarih var mi?
                        if (!tarih && link.nextSibling) {
                            var kardes = link.nextSibling;
                            var loopCount = 0;
                            while (kardes && loopCount < 3) {
                                if (kardes.nodeType === 3 && kardes.textContent.trim().length > 5) { // Text Node
                                    var yanMetin = kardes.textContent.trim();
                                    // YYYY-MM-DD
                                    tarihMatch = yanMetin.match(/(\d{4})-(\d{2})-(\d{2})/);
                                    if (tarihMatch) {
                                        tarih = tarihMatch[3] + "." + tarihMatch[2] + "." + tarihMatch[1];
                                        break;
                                    }
                                    // DD.MM.YYYY
                                    tarihMatch = yanMetin.match(/(\d{2})[./](\d{2})[./](\d{4})/);
                                    if (tarihMatch) {
                                        tarih = tarihMatch[0];
                                        break;
                                    }
                                }
                                kardes = kardes.nextSibling;
                                loopCount++;
                            }
                        }

                        // 3. Parent element icinde herhangi bir yerde tarih var mi?
                        if (!tarih && link.parentElement) {
                            var parentText = link.parentElement.innerText;
                            // YYYY-MM-DD
                            tarihMatch = parentText.match(/(\d{4})-(\d{2})-(\d{2})/);
                            if (tarihMatch) {
                                tarih = tarihMatch[3] + "." + tarihMatch[2] + "." + tarihMatch[1];
                            }
                            // DD.MM.YYYY
                            if (!tarih) {
                                tarihMatch = parentText.match(/(\d{2})[./](\d{2})[./](\d{4})/);
                                if (tarihMatch) {
                                    tarih = tarihMatch[0];
                                }
                            }
                        }

                        // 4. URL'den tarih
                        if (!tarih) {
                            tarih = urlTarihBul(link.href);
                        }

                        // Eger tarih yoksa ve kisa metinse ele (Guvenlik onlemi)
                        if (!tarih && text.length < 20) {
                            return;
                        }

                        // JavaScript linklerini ele
                        if (sayac < 15 && text.length > 5 && link.href && !link.href.includes('javascript')) {
                            listeHTML += olusturDuyuruHTML(tarih, text, link.href);
                            onlineList.push({ title: text, url: link.href, date: tarih });
                            sayac++;
                        }
                    });
                } else {
                    duyuruSatirlari.forEach((satir, index) => {
                        if (sayac >= 15) return;

                        var link = satir.querySelector('a');
                        if (!link) return;

                        var text = link.innerText.trim();
                        if (filtreyeTakilirMi(text, link.href)) return;

                        var url = link.href;
                        var satirMetni = satir.innerText.trim();
                        var tarih = "";

                        var tarihMatch = satirMetni.match(/(\d{4})-(\d{2})-(\d{2})/);
                        if (tarihMatch) {
                            tarih = tarihMatch[3] + "." + tarihMatch[2] + "." + tarihMatch[1];
                        }
                        if (!tarih) {
                            tarihMatch = satirMetni.match(/(\d{2})\.(\d{2})\.(\d{4})/);
                            if (tarihMatch) tarih = tarihMatch[0];
                        }
                        if (!tarih) {
                            tarih = urlTarihBul(url);
                        }

                        var baslik = link.innerText.trim();
                        listeHTML += olusturDuyuruHTML(tarih, baslik, url);
                        onlineList.push({ title: baslik, url: url, date: tarih });
                        sayac++;
                    });
                }

                if (sayac === 0) {
                    listeHTML = '<li>Henüz duyuru bulunmamaktadır.</li>';
                }

                var hedefListe = document.getElementById('duyuru-listesi');
                if (hedefListe) hedefListe.innerHTML = listeHTML;
                guncelleKayarBant(onlineList);
            })
            .catch(err => {
                var hedefListe = document.getElementById('duyuru-listesi');
                if (hedefListe) hedefListe.innerHTML = '<li>Duyurular yüklenirken hata oluştu.</li>';
            });
    }

    function guncelleKayarBant(duyurular) {
        var track = document.getElementById('ticker-track');
        if (!track) return;

        // Ilk 5 duyuruyu al
        var son5 = duyurular.slice(0, 5);
        if (son5.length === 0) {
            track.innerHTML = '<span>Henüz duyuru bulunmamaktadır.</span>';
            return;
        }

        // Marquee icin duyurulari olustur
        var itemsHTML = "";
        son5.forEach(d => {
            var temizBaslik = d.title.replace(/\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}/, '').trim();
            itemsHTML += `<a href="${d.url}" class="ticker-item" target="_blank">${temizBaslik}</a>`;
            itemsHTML += `<img src="${baseUrl}/images/logo.svg" class="ticker-logo-sep" alt="Hacettepe Logo">`;
        });

        // Cift render yapalim ki kesintisiz donsun
        track.innerHTML = itemsHTML + itemsHTML;
    }

    function olusturDuyuruHTML(tarih, baslik, url) {
        // Kategori belirleme (Basit text olarak)
        var category = "Diğer";
        var lowerBaslik = baslik.toLocaleLowerCase('tr-TR');

        // Tarih Temizligi
        baslik = baslik.replace(/\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}/, '').trim();
        baslik = baslik.replace(/\(\d{4}-\d{2}-\d{2}\)/, '').trim();
        baslik = baslik.replace(/\d{2}[./]\d{2}[./]\d{4}/, '').trim();

        if (lowerBaslik.includes('önemli') || lowerBaslik.includes('onemli')) category = "Önemli";
        else if (lowerBaslik.includes('doktora')) category = "Doktora";
        else if (lowerBaslik.includes('tezsiz')) category = "Tezsiz YL";
        else if (lowerBaslik.includes('tezli')) category = "Tezli YL";
        else if (lowerBaslik.includes('lisans') && !lowerBaslik.includes('lisansüstü')) category = "Lisans";
        else if (lowerBaslik.includes('sınav') || lowerBaslik.includes('sinav')) category = "Sınav";
        else if (lowerBaslik.includes('genel')) category = "Genel";
        else if (lowerBaslik.includes('etkinlik')) category = "Etkinlik";
        else if (lowerBaslik.includes('haber')) category = "Haber";

        var html = '<li>';

        // Title
        html += '<a href="' + url + '" target="_blank" class="announcement-title">' + baslik + '</a>';

        // Footer (Date | Category)
        html += '<div class="announcement-footer">';
        if (tarih) {
            html += '<span class="announcement-date">' + tarih + '</span>';
            html += '<span class="separator">|</span>';
        }
        html += '<span class="announcement-category">' + category + '</span>';
        html += '</div>';

        html += '</li>';
        return html;
    }

    function footerOlustur(isEN) {
        var footerHTML;
        if (isEN) {
            footerHTML = `
    <footer id="hi-custom-footer">
        <div class="hi-footer-container">
            <div class="hi-footer-brand">
                <img src="${baseUrl}/images/logo-60-hu-disi.png" alt="Hacettepe University 60th Anniversary" class="hi-footer-logo60">
                <h5>DEPARTMENT OF BUSINESS ADMINISTRATION</h5>
                <div class="hi-footer-address">
                    Beytepe Campus, 06800<br>
                    Cankaya / ANKARA, TURKEY
                </div>
                <div class="hi-footer-contact">
                    <a href="tel:+903122976350,112"><i class="fas fa-phone"></i> +90 (312) 297 63 50 - 112</a>
                    <a href="tel:+903122976351,112"><i class="fas fa-phone"></i> +90 (312) 297 63 51 - 112</a>
                </div>
            </div>
            <div class="hi-footer-col">
                <h3>Quick Links</h3>
                <ul class="hi-footer-links">
                    <li><a href="https://isletme.hacettepe.edu.tr/en/menu/undergraduate_program-129">Undergraduate Program</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/en/menu/graduate_programs_thesis-131">Thesis Graduate</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/en/menu/graduate_programs_nonthesis-133">Non-Thesis Graduate</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/en/menu/phd_program-135">PhD Program</a></li>
                    <li><a href="https://bilsis.hacettepe.edu.tr" target="_blank">BILSIS</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/en/menu/academic_calendar-185">Academic Calendar</a></li>
                </ul>
            </div>
            <div class="hi-footer-col">
                <h3>Links</h3>
                <ul class="hi-footer-links">
                    <li><a href="https://hacettepe.edu.tr" target="_blank">Hacettepe University</a></li>
                    <li><a href="https://sosyalbilimler.hacettepe.edu.tr" target="_blank">Inst. of Social Sciences</a></li>
                    <li><a href="https://oidb.hacettepe.edu.tr/" target="_blank">Student Affairs</a></li>
                    <li><a href="https://sksdb.hacettepe.edu.tr/bidbnew/index.php" target="_blank">Student Services</a></li>
                    <li><a href="https://library.hacettepe.edu.tr/" target="_blank">Library</a></li>
                </ul>
            </div>
            <div class="hi-footer-col">
                <h3>Follow Us</h3>
                <div class="hi-footer-social-icons">
                    <a href="https://www.instagram.com/hacettepe_isletme/" target="_blank"><i class="fab fa-instagram"></i></a>
                    <a href="https://www.linkedin.com/company/hacettepe-university-department-of-business-administration/" target="_blank"><i class="fab fa-linkedin"></i></a>
                    <a href="https://twitter.com/Hacettepe1967" target="_blank"><i class="fab fa-twitter"></i></a>
                </div>
            </div>
        </div>
        <div class="hi-footer-bottom">
            <div class="hi-footer-copyright">
                 ${new Date().getFullYear()} <strong>Hacettepe University Department of Business Administration</strong>. Designed by Nizameddin Alyaprak.
            </div>
            <div class="hi-footer-bottom-links">
                <a href="https://www.hacettepe.edu.tr/hakkinda/KVKK" target="_blank">Privacy Policy</a>
            </div>
        </div>
    </footer>`;
        } else {
            footerHTML = `
    <footer id="hi-custom-footer">
        <div class="hi-footer-container">
            <div class="hi-footer-brand">
                <img src="${baseUrl}/images/logo-60-hu-disi.png" alt="Hacettepe Üniversitesi 60. Yıl" class="hi-footer-logo60">
                <h5>İŞLETME BÖLÜMÜ</h5>
                <div class="hi-footer-address">
                    Beytepe Yerleşkesi, 06800<br>
                    Çankaya / ANKARA
                </div>
                <div class="hi-footer-contact">
                    <a href="tel:+903122976350,112"><i class="fas fa-phone"></i> +90 (312) 297 63 50 - 112</a>
                    <a href="tel:+903122976351,112"><i class="fas fa-phone"></i> +90 (312) 297 63 51 - 112</a>
                </div>
            </div>
            <div class="hi-footer-col">
                <h3>Hızlı Erişim</h3>
                <ul class="hi-footer-links">
                    <li><a href="https://isletme.hacettepe.edu.tr/tr/menu/lisans_programi-91">Lisans Programı</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/tr/menu/tezli_yuksek_lisans_programlari-93">Tezli Yüksek Lisans</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/tr/menu/tezsiz_yuksek_lisans_programlari-95">Tezsiz Yüksek Lisans</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/tr/menu/doktora_programi-97">Doktora Programı</a></li>
                    <li><a href="https://bilsis.hacettepe.edu.tr" target="_blank">BİLSİS</a></li>
                    <li><a href="https://isletme.hacettepe.edu.tr/tr/menu/akademik_takvimler-119">Akademik Takvim</a></li>
                </ul>
            </div>
            <div class="hi-footer-col">
                <h3>Bağlantılar</h3>
                <ul class="hi-footer-links">
                    <li><a href="https://hacettepe.edu.tr" target="_blank">Hacettepe Üniversitesi</a></li>
                    <li><a href="https://sosyalbilimler.hacettepe.edu.tr" target="_blank">Sosyal Bilimler Ens.</a></li>
                    <li><a href="https://oidb.hacettepe.edu.tr/" target="_blank">Öğrenci İşleri</a></li>
                    <li><a href="https://sksdb.hacettepe.edu.tr/bidbnew/index.php" target="_blank">SKS Daire Bşk.</a></li>
                    <li><a href="https://library.hacettepe.edu.tr/" target="_blank">Kütüphane</a></li>
                </ul>
            </div>
            <div class="hi-footer-col">
                <h3>Takip Edin</h3>
                <div class="hi-footer-social-icons">
                    <a href="https://www.instagram.com/hacettepe_isletme/" target="_blank"><i class="fab fa-instagram"></i></a>
                    <a href="https://www.linkedin.com/company/hacettepe-university-department-of-business-administration/" target="_blank"><i class="fab fa-linkedin"></i></a>
                    <a href="https://twitter.com/Hacettepe1967" target="_blank"><i class="fab fa-twitter"></i></a>
                </div>
            </div>
        </div>
        <div class="hi-footer-bottom">
            <div class="hi-footer-copyright">
                 ${new Date().getFullYear()} <strong>Hacettepe Üniversitesi İşletme Bölümü</strong>. Nizameddin Alyaprak Tarafından Tasarlanmıştır.
            </div>
            <div class="hi-footer-bottom-links">
                <a href="https://www.hacettepe.edu.tr/hakkinda/KVKK" target="_blank">KVKK ve Gizlilik</a>
            </div>
        </div>
    </footer>`;
        }

        document.body.insertAdjacentHTML('beforeend', footerHTML);
    }
})();

// MIDTERM GLOBAL EVENT DELEGATION (Capture Phase)
// CMS sistemleri icerige konulan JS kodlarini stopPropagation ile silebilir.
// Bu yuzden eventleri en ustte (sayfa yuklendikten hemen sonra) document uzerinden,
// CAPTURE (true) asamasinda dinliyoruz ki CMS araya giremesin.
document.addEventListener('click', function (e) {
    if (e.target.closest('#btnAcceptExam')) {
        e.preventDefault();
        e.stopPropagation();
        var modal = document.getElementById('examModalOverlay');
        if (modal) {
            modal.style.opacity = '0';
            setTimeout(function () { modal.style.display = 'none'; }, 300);
        }
    }

    var tabBtn = e.target.closest('.tab-btn');
    if (tabBtn) {
        e.preventDefault();
        e.stopPropagation();
        var tabId = tabBtn.getAttribute('data-target');
        if (tabId) {
            document.querySelectorAll('.tab-content').forEach(function (el) { el.classList.remove('active'); });
            document.querySelectorAll('.tab-btn').forEach(function (el) { el.classList.remove('active'); });

            var targetEl = document.getElementById(tabId);
            if (targetEl) targetEl.classList.add('active');
            tabBtn.classList.add('active');
        }
    }
}, true);
