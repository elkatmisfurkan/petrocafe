/**
 * PETROCAFE RESERVE — DİJİTAL MENÜ & MASA SİPARİŞ SİSTEMİ
 * Tüm bağlantı ve senkronizasyon işlemleri (Firebase Realtime Database + Bulut + Yerel Kasa)
 * müşteriye hiçbir teknik detay gösterilmeden %100 arka planda sessizce çalışır.
 */

const CLOUD_RELAY_BASE = 'https://ntfy.sh';
const urlParams = new URLSearchParams(window.location.search);
const CLOUD_STORE_CHANNEL = urlParams.get('kanal') || 'petrocafe_caglar_live_pos_2026';
const CLOUD_STATUS_CHANNEL = `${CLOUD_STORE_CHANNEL}_status`;

function getFirebaseBaseUrl() {
  const fromQuery = urlParams.get('fb');
  if (fromQuery && fromQuery.startsWith('https://')) {
    return fromQuery.replace(/\/+$/, '');
  }
  const cfg = window.PETROCAFE_FIREBASE_CONFIG;
  if (cfg && cfg.databaseURL && cfg.databaseURL.startsWith('https://')) {
    return cfg.databaseURL.replace(/\/+$/, '');
  }
  return '';
}

// Varsayılan Yüksek Çözünürlüklü Fotoğraflı Reserve Menü Kataloğu
const DEFAULT_RESERVE_CATALOG = [
  // İMZA KAHVELER
  {
    id: 'sig-spanish-latte',
    name: 'Reserve Spanish Velvet Latte',
    category: 'İmza Kahveler',
    price: 135,
    kcal: '210 kcal',
    prep: '4 dk',
    badge: 'BARİSTA İMZASI',
    isSignature: true,
    isAvailable: true,
    customType: 'coffee',
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=80',
    desc: 'Çift shot %100 Arabica Colombia espresso, yoğunlaştırılmış ipeksi süt kreması ve karamelize esmer şeker.'
  },
  {
    id: 'sig-pistachio-latte',
    name: 'Antep Fıstıklı Velvet Latte',
    category: 'İmza Kahveler',
    price: 145,
    kcal: '240 kcal',
    prep: '5 dk',
    badge: 'ÇOK SATAN',
    isSignature: true,
    isAvailable: true,
    customType: 'coffee',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
    desc: 'Gerçek Boz Antep fıstığı ezmesi, kadifemsi buharda ısıtılmış süt, espresso ve kavrulmuş fıstık parçacıkları.'
  },
  {
    id: 'sig-salted-caramel',
    name: 'Salted Caramel Reserve Macchiato',
    category: 'İmza Kahveler',
    price: 130,
    kcal: '220 kcal',
    prep: '4 dk',
    badge: 'ÖZEL KAVRUM',
    isSignature: false,
    isAvailable: true,
    customType: 'coffee',
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=900&q=80',
    desc: 'Deniz tuzu kristalli el yapımı karamel sos, vanilya özütü, mikro süt köpüğü ve ristretto shot.'
  },
  {
    id: 'coffee-cortado',
    name: 'Artisan Cortado & Badem Kurabiyesi',
    category: 'İmza Kahveler',
    price: 105,
    kcal: '95 kcal',
    prep: '3 dk',
    badge: '%100 ARABICA',
    isSignature: false,
    isAvailable: true,
    customType: 'coffee',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80',
    desc: 'Eşit oranda çift shot espresso ve ipeksi sıcak süt; yanında taze fırınlanmış bademli biscotti ile.'
  },
  {
    id: 'coffee-flat-white',
    name: 'Velvet Flat White',
    category: 'İmza Kahveler',
    price: 115,
    kcal: '120 kcal',
    prep: '3 dk',
    badge: 'KLASİK',
    isSignature: false,
    isAvailable: true,
    customType: 'coffee',
    image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=80',
    desc: 'Çift ristretto shot üzerine ince mikro-köpüklü süt sanatı, yoğun kahve gövdesi.'
  },
  {
    id: 'coffee-v60',
    name: 'V60 Single Origin Ethiopia',
    category: 'İmza Kahveler',
    price: 120,
    kcal: '5 kcal',
    prep: '5 dk',
    badge: 'FİLTRE DEMLEME',
    isSignature: false,
    isAvailable: true,
    customType: 'coffee',
    image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80',
    desc: 'Bergamot, yasemin ve şeftali notalarına sahip Ethiopia Yirgacheffe çekirdeklerinden el demlemesi.'
  },

  // SOĞUK & BUZLU
  {
    id: 'iced-white-mocha',
    name: 'Iced Belgian White Chocolate Mocha',
    category: 'Soğuk & Buzlu',
    price: 135,
    kcal: '260 kcal',
    prep: '4 dk',
    badge: 'FAVORİ SOĞUK',
    isSignature: true,
    isAvailable: true,
    customType: 'iced',
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80',
    desc: 'Belçika beyaz çikolata ganajı, soğuk süt, kristal buz, çift espresso ve taze krema tacı.'
  },
  {
    id: 'iced-cold-brew',
    name: '18 Saat Demleme Cold Brew Reserve',
    category: 'Soğuk & Buzlu',
    price: 120,
    kcal: '15 kcal',
    prep: '2 dk',
    badge: '18 SAAT DEMLEME',
    isSignature: false,
    isAvailable: true,
    customType: 'iced',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
    desc: 'Soğuk suda 18 saat boyunca damla damla demlenmiş düşük asiditeli, çikolata bitişli soğuk kahve.'
  },
  {
    id: 'iced-berry-hibiscus',
    name: 'Orman Meyveli Hibiscus Refresher',
    category: 'Soğuk & Buzlu',
    price: 115,
    kcal: '90 kcal',
    prep: '3 dk',
    badge: 'FERAHLATICI',
    isSignature: false,
    isAvailable: true,
    customType: 'iced',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
    desc: 'Gerçek böğürtlen, frambuaz, taze nane yaprakları ve soğuk demlenmiş hibiscus çiçeği özü.'
  },
  {
    id: 'iced-caramel-frappe',
    name: 'Caramel Crunch Ice Frappe',
    category: 'Soğuk & Buzlu',
    price: 135,
    kcal: '290 kcal',
    prep: '4 dk',
    badge: 'KREMALI',
    isSignature: false,
    isAvailable: true,
    customType: 'iced',
    image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=900&q=80',
    desc: 'Buzla harmanlanmış espresso, tereyağlı karamel şurubu, krema ve çıtır krokan parçaları.'
  },

  // ARTISAN TATLILAR
  {
    id: 'dessert-san-sebastian',
    name: 'San Sebastian Cheesecake (Sıcak Belçika Çikolatalı)',
    category: 'Artisan Tatlılar',
    price: 165,
    kcal: '380 kcal',
    prep: '3 dk',
    badge: 'ŞEFİN İMZASI',
    isSignature: true,
    isAvailable: true,
    customType: 'dessert',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80',
    desc: 'İçi akışkan kremsi dokuda pişirilmiş Bask usulü cheesecake; üzerinde sıcak eritilmiş Callebaut Belçika çikolatası ile.'
  },
  {
    id: 'dessert-lotus-magnolia',
    name: 'Lotus Biscoff & Çilekli Magnolia',
    category: 'Artisan Tatlılar',
    price: 140,
    kcal: '310 kcal',
    prep: '2 dk',
    badge: 'GÜNLÜK TAZE',
    isSignature: false,
    isAvailable: true,
    customType: 'dessert',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80',
    desc: 'Madagaskar vanilyalı pastacı kreması, taze çiftlik çilekleri, karamelize Lotus bisküvi kıtırı.'
  },
  {
    id: 'dessert-tiramisu',
    name: 'Mascarpone & Espresso İtalyan Tiramisu',
    category: 'Artisan Tatlılar',
    price: 150,
    kcal: '340 kcal',
    prep: '3 dk',
    badge: 'ARTISAN',
    isSignature: false,
    isAvailable: true,
    customType: 'dessert',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80',
    desc: 'Gerçek mascarpone peyniri, PetroCafe Reserve espresso ile ıslatılmış savoiardi ve Hollanda kakaosu.'
  },
  {
    id: 'dessert-croissant',
    name: 'Antep Fıstık Kremalı Fransız Kruvasan',
    category: 'Artisan Tatlılar',
    price: 135,
    kcal: '330 kcal',
    prep: '4 dk',
    badge: 'TAZE FIRIN',
    isSignature: false,
    isAvailable: true,
    customType: 'dessert',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
    desc: '%100 tereyağlı kat kat çıtır Fransız kruvasanı, içinde yoğun Antep fıstığı ganajı ve beyaz çikolata.'
  },

  // GURME MUTFAK & TOST
  {
    id: 'food-brioche-burger',
    name: 'PetroCafe Reserve Brioche Burger',
    category: 'Gurme Mutfak & Tost',
    price: 245,
    kcal: '590 kcal',
    prep: '12 dk',
    badge: 'SICAK MUTFAK',
    isSignature: true,
    isAvailable: true,
    customType: 'food',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
    desc: '160g dinlendirilmiş dana kaburga köftesi, tereyağlı brioche ekmeği, cheddar, karamelize soğan ve baharatlı patates.'
  },
  {
    id: 'food-bazlama-tost',
    name: 'Füme Antrikot & Cheddar Bazlama Tost',
    category: 'Gurme Mutfak & Tost',
    price: 165,
    kcal: '440 kcal',
    prep: '7 dk',
    badge: 'ÇOK SATAN',
    isSignature: true,
    isAvailable: true,
    customType: 'food',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80',
    desc: 'Taş fırın bazlama ekmeğinde füme dana antrikot, Kars kaşarı, erimiş cheddar, kuru domates sosu ve yeşillik.'
  },
  {
    id: 'food-avocado-croissant',
    name: 'Avokado & Füme Hindi Kruvasan Sandviç',
    category: 'Gurme Mutfak & Tost',
    price: 175,
    kcal: '380 kcal',
    prep: '6 dk',
    badge: 'GURME KAHVALTI',
    isSignature: false,
    isAvailable: true,
    customType: 'food',
    image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=900&q=80',
    desc: 'Taze fırınlanmış tereyağlı kruvasan içinde labne, taze avokado dilimleri, füme hindi ve mikro filizler.'
  },
  {
    id: 'food-caesar-wrap',
    name: 'Çıtır Tavuklu & Parmesanlı Sezar Wrap',
    category: 'Gurme Mutfak & Tost',
    price: 170,
    kcal: '420 kcal',
    prep: '8 dk',
    badge: 'ŞEFİN ÖNERİSİ',
    isSignature: false,
    isAvailable: true,
    customType: 'food',
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=80',
    desc: 'Tortilla ekmeğinde altın sarısı çıtır tavuk dilimleri, marul, parmesan, el yapımı sezar sos ve patates tava.'
  },

  // GELENEKSEL & ÇAY
  {
    id: 'trad-turkish-coffee',
    name: 'Közde Bakır Cezve Türk Kahvesi & Çifte Kavrulmuş Lokum',
    category: 'Geleneksel & Çay',
    price: 75,
    kcal: '15 kcal',
    prep: '4 dk',
    badge: 'GELENEKSEL',
    isSignature: false,
    isAvailable: true,
    customType: 'traditional',
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
    desc: 'Taş değirmende çekilmiş taze Türk kahvesi, bakır cezvede ağır ağır pişirilip Antep fıstıklı lokum ve şerbetle sunulur.'
  },
  {
    id: 'trad-dibek-coffee',
    name: 'Damla Sakızlı & Kakuleli Dibek Kahvesi',
    category: 'Geleneksel & Çay',
    price: 85,
    kcal: '45 kcal',
    prep: '4 dk',
    badge: 'AROMATİK',
    isSignature: false,
    isAvailable: true,
    customType: 'traditional',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
    desc: 'Sakız Adası damla sakızı, kakule ve sahlep aromalı yumuşak içimli geleneksel dibek kahvesi.'
  },
  {
    id: 'trad-rize-tea',
    name: 'Taze Demleme Özel Harmanı Rize Çayı (Fincan)',
    category: 'Geleneksel & Çay',
    price: 35,
    kcal: '0 kcal',
    prep: '2 dk',
    badge: 'TAZE DEM',
    isSignature: false,
    isAvailable: true,
    customType: 'traditional',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=80',
    desc: 'Mayıs sürgünü birinci sınıf Rize çay yapraklarından her 20 dakikada bir taze demlenen tavşan kanı çay.'
  },
  {
    id: 'trad-fresh-orange',
    name: 'Taze Sıkma Finike Portakal Suyu',
    category: 'Geleneksel & Çay',
    price: 95,
    kcal: '110 kcal',
    prep: '3 dk',
    badge: '%100 DOĞAL',
    isSignature: false,
    isAvailable: true,
    customType: 'traditional',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=80',
    desc: 'Sipariş anında soğuk sıkım hazırlanan katkısız, C vitamini deposu taze portakal suyu.'
  }
];

const CUSTOMIZATION_GROUPS = {
  coffee: [
    {
      id: 'size',
      title: 'Bardak Boyutu',
      subtitle: 'Zorunlu Seçim',
      options: [
        { label: 'Tall (Standart)', priceDelta: 0 },
        { label: 'Grande (Büyük)', priceDelta: 15 },
        { label: 'Venti (Ekstra)', priceDelta: 25 }
      ]
    },
    {
      id: 'milk',
      title: 'Süt Tercihi',
      subtitle: 'Ücretsiz & Bitkisel Seçenekler',
      options: [
        { label: 'Tam Yağlı Süt', priceDelta: 0 },
        { label: 'Laktozsuz Süt', priceDelta: 0 },
        { label: 'Yulaf Sütü', priceDelta: 15 },
        { label: 'Badem Sütü', priceDelta: 15 }
      ]
    },
    {
      id: 'extra',
      title: 'Espresso & Tatlandırıcı',
      subtitle: 'Damak Tadınıza Göre',
      options: [
        { label: 'Standart', priceDelta: 0 },
        { label: 'Az Şekerli', priceDelta: 0 },
        { label: 'Ekstra Espresso Shot', priceDelta: 20 },
        { label: 'Karamel Şurubu', priceDelta: 15 }
      ]
    }
  ],
  iced: [
    {
      id: 'size',
      title: 'Bardak Boyutu',
      subtitle: 'Zorunlu Seçim',
      options: [
        { label: 'Grande (400 ml)', priceDelta: 0 },
        { label: 'Venti (550 ml)', priceDelta: 20 }
      ]
    },
    {
      id: 'ice',
      title: 'Buz & Krema Tercihi',
      subtitle: 'Servis Şekli',
      options: [
        { label: 'Normal Buzlu', priceDelta: 0 },
        { label: 'Az Buzlu', priceDelta: 0 },
        { label: 'Buzsuz', priceDelta: 0 },
        { label: 'Üzeri Taze Kremalı', priceDelta: 15 }
      ]
    }
  ],
  dessert: [
    {
      id: 'sauce',
      title: 'Sos & Sunum Tercihi',
      subtitle: 'Şefin Dokunuşu',
      options: [
        { label: 'Standart Sunum', priceDelta: 0 },
        { label: 'Ekstra Belçika Çikolatası', priceDelta: 25 },
        { label: 'Yanında Maraş Dondurması', priceDelta: 35 }
      ]
    }
  ],
  food: [
    {
      id: 'side',
      title: 'Pişirme & Eşlikçi',
      subtitle: 'Mutfak Tercihi',
      options: [
        { label: 'Standart Servis', priceDelta: 0 },
        { label: 'Ekstra Cheddar Peyniri', priceDelta: 25 },
        { label: 'Baharatlı Patates İlaveli', priceDelta: 35 }
      ]
    }
  ],
  traditional: [
    {
      id: 'sugar',
      title: 'Şeker Tercihi',
      subtitle: 'Damak Tadınız',
      options: [
        { label: 'Orta Şekerli', priceDelta: 0 },
        { label: 'Az Şekerli', priceDelta: 0 },
        { label: 'Sade (Şekersiz)', priceDelta: 0 },
        { label: 'Şekerli', priceDelta: 0 }
      ]
    }
  ]
};

const state = {
  tableName: '',
  tableConfirmed: false,
  pendingActionAfterTable: null,
  catalog: [...DEFAULT_RESERVE_CATALOG],
  selectedCategory: 'Tümü',
  searchQuery: '',
  cart: [],
  quickNotes: new Set(),
  activeModalProduct: null,
  modalSelections: {},
  modalQty: 1,
  spotlightProductId: 'sig-spanish-latte',
  cloudEventSource: null,
  firebaseMenuEventSource: null
};

// Masa Bilgisini URL'den Oku (?masa=Masa%205 veya ?masa=5 veya ?masa=Bahçe%202)
// Tek Sabit Genel QR Kod ile girildiyse müşteri doğrudan menüyü görür;
// masa seçimi sipariş verirken / garson çağırırken / hesap isterken tek dokunuşla açılır.
function detectInitialTable() {
  const masaRaw = (urlParams.get('masa') || urlParams.get('table') || '').trim();
  if (masaRaw.length > 0) {
    const lower = masaRaw.toLowerCase();
    if (lower === 'paket' || lower === '0' || lower.includes('gel-al')) {
      state.tableName = 'Gel-Al Paket';
    } else if (lower.includes('bahçe') || lower.includes('bahce')) {
      const m = masaRaw.match(/(\d+)/);
      state.tableName = `Bahçe ${m ? parseInt(m[1], 10) : 1}`;
    } else {
      const m = masaRaw.match(/(\d+)/);
      state.tableName = `Masa ${m ? parseInt(m[1], 10) : 1}`;
    }
    state.tableConfirmed = true;
  } else {
    state.tableName = '';
    state.tableConfirmed = false;
  }
  updateTableBadges();
}

function updateTableBadges() {
  const hasTable = state.tableConfirmed && Boolean(state.tableName);
  const label = hasTable ? state.tableName : 'Masa Seç';
  const elActive = document.getElementById('activeTableName');
  const elSidebarTitle = document.getElementById('sidebarTableTitle');
  const elSidebarTarget = document.getElementById('sidebarServiceTarget');
  const elMobileSub = document.getElementById('mobileCartTableSub');
  const elSheetTitle = document.getElementById('mSheetTableTitle');

  if (elActive) elActive.textContent = label;
  if (elSidebarTitle) elSidebarTitle.textContent = hasTable ? `${state.tableName} Siparişiniz` : 'Sepetiniz';
  if (elSidebarTarget) elSidebarTarget.textContent = hasTable ? state.tableName : 'Siparişte Seçilecek';
  if (elMobileSub) elMobileSub.textContent = hasTable ? state.tableName : 'Siparişte Masa Seçimi';
  if (elSheetTitle) elSheetTitle.textContent = hasTable ? `${state.tableName} Adisyonu` : 'Sipariş Sepetiniz';
}

// ============================================================================
// ARKA PLAN SESSİZ MENÜ SENKRONİZASYONU (FIREBASE REALTIME DB + YEREL SUNUCU)
// PetroCafe Masaüstü Uygulamasından yapılan fiyat/ürün/fotoğraf değişikliklerini
// anında web sitesine yansıtır.
// ============================================================================
async function syncMenuSilently() {
  let loadedFromFirebase = false;
  const fbBase = getFirebaseBaseUrl();

  // 1. Öncelik: Firebase Realtime Database (/menu.json)
  if (fbBase) {
    try {
      const res = await fetch(`${fbBase}/menu.json`, { cache: 'no-store' });
      if (res.ok) {
        const fbData = await res.json();
        if (fbData) {
          const items = Array.isArray(fbData) ? fbData.filter(Boolean) : Object.values(fbData);
          if (items.length > 0) {
            applyRemoteCatalog(items);
            loadedFromFirebase = true;
          }
        }
      }
      startFirebaseLiveMenuStream(fbBase);
    } catch (_) {}
  }

  // 2. Öncelik: Yerel PetroCafe Sunucusu (/api/menu)
  if (!loadedFromFirebase && window.location.protocol.startsWith('http')) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1800);
      const res = await fetch('/api/menu', { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.products) ? data.products : (Array.isArray(data) ? data : []);
        if (list.length > 0) {
          applyRemoteCatalog(list);
        }
      }
    } catch (_) {}
  }

  refreshAllViews();
  connectSilentStatusListener();
}

// Firebase üzerinde PetroCafe masasından menü güncellendiği an sayfa yenilemeden canlı günceller
function startFirebaseLiveMenuStream(fbBase) {
  try {
    if (state.firebaseMenuEventSource) state.firebaseMenuEventSource.close();
    const es = new EventSource(`${fbBase}/menu.json`);
    es.addEventListener('put', async () => {
      try {
        const res = await fetch(`${fbBase}/menu.json`, { cache: 'no-store' });
        if (res.ok) {
          const fbData = await res.json();
          if (fbData) {
            const items = Array.isArray(fbData) ? fbData.filter(Boolean) : Object.values(fbData);
            if (items.length > 0) {
              applyRemoteCatalog(items);
              refreshAllViews();
            }
          }
        }
      } catch (_) {}
    });
    state.firebaseMenuEventSource = es;
  } catch (_) {}
}

function applyRemoteCatalog(remoteItems) {
  // PetroCafe masaüstü uygulamasından gelen ürünleri zengin fotoğraflı katalogla birleştir
  const defaultByName = new Map(
    DEFAULT_RESERVE_CATALOG.map(item => [item.name.toLowerCase(), item])
  );

  const merged = [];
  const seenNames = new Set();

  remoteItems.forEach((raw, idx) => {
    if (!raw || !raw.name) return;
    const isAvail = raw.isAvailable === undefined ? true : Boolean(Number(raw.isAvailable) || raw.isAvailable === true);
    if (!isAvail) {
      seenNames.add(String(raw.name).toLowerCase());
      return; // Tükendi / Pasif işaretlenen ürünü menüden gizle
    }

    const nameKey = String(raw.name).toLowerCase();
    seenNames.add(nameKey);
    const preset = defaultByName.get(nameKey);
    const priceVal = Number(raw.price ?? raw.sellPrice ?? (preset ? preset.price : 95));
    const catVal = normalizeCategoryName(raw.category || (preset ? preset.category : 'İmza Kahveler'));

    merged.push({
      id: raw.webId || (preset ? preset.id : `item-${raw.id || idx}`),
      dbId: raw.id,
      name: raw.name,
      category: catVal,
      price: priceVal > 0 ? priceVal : 95,
      kcal: raw.kcal || (preset ? preset.kcal : '180 kcal'),
      prep: raw.prep || (preset ? preset.prep : '4 dk'),
      badge: raw.badge || (preset ? preset.badge : 'ÖZEL SEÇKİ'),
      isSignature: raw.isSignature !== undefined ? Boolean(raw.isSignature) : (preset ? preset.isSignature : idx < 6),
      isAvailable: true,
      customType: determineCustomType(catVal),
      image:
        (raw.imageUrl && String(raw.imageUrl).trim().startsWith('http'))
          ? String(raw.imageUrl).trim()
          : (raw.image && String(raw.image).trim().startsWith('http'))
            ? String(raw.image).trim()
            : (preset ? preset.image : getFallbackImageForCategory(catVal)),
      desc:
        (raw.description && String(raw.description).trim().length > 0)
          ? String(raw.description).trim()
          : (raw.desc && String(raw.desc).trim().length > 0)
            ? String(raw.desc).trim()
            : (preset ? preset.desc : 'PetroCafe baristaları ve mutfak ekibimiz tarafından taze hazırlanır.')
    });
  });

  // Eğer veritabanında sadece birkaç temel ürün varsa, zengin Reserve menüsündeki diğer ürünleri de koru
  if (merged.length < 10) {
    DEFAULT_RESERVE_CATALOG.forEach(defItem => {
      if (!seenNames.has(defItem.name.toLowerCase())) {
        merged.push({ ...defItem });
      }
    });
  }

  if (merged.length > 0) {
    state.catalog = merged;
  }
}

function normalizeCategoryName(rawCat) {
  const c = String(rawCat || '').toLowerCase();
  if (c.includes('soğuk') || c.includes('buzlu')) return 'Soğuk & Buzlu';
  if (c.includes('tatlı') || c.includes('atıştırmalık')) return 'Artisan Tatlılar';
  if (c.includes('yiyecek') || c.includes('tost') || c.includes('mutfak') || c.includes('burger')) return 'Gurme Mutfak & Tost';
  if (c.includes('geleneksel') || c.includes('çay') || c.includes('türk')) return 'Geleneksel & Çay';
  return 'İmza Kahveler';
}

function determineCustomType(category) {
  if (category === 'Soğuk & Buzlu') return 'iced';
  if (category === 'Artisan Tatlılar') return 'dessert';
  if (category === 'Gurme Mutfak & Tost') return 'food';
  if (category === 'Geleneksel & Çay') return 'traditional';
  return 'coffee';
}

function getFallbackImageForCategory(category) {
  if (category === 'Soğuk & Buzlu') {
    return 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80';
  }
  if (category === 'Artisan Tatlılar') {
    return 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80';
  }
  if (category === 'Gurme Mutfak & Tost') {
    return 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80';
  }
  return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80';
}

function refreshAllViews() {
  updateHeroSpotlight();
  renderSignatureCarousel();
  renderCategoryTabs();
  renderProductGrid();
  renderCartEverywhere();
}

function updateHeroSpotlight() {
  const imgEl = document.getElementById('heroSpotlightImg');
  if (!imgEl) return;
  const spot = state.catalog.find(i => i.isSignature) || state.catalog[0];
  if (!spot) return;
  state.spotlightProductId = spot.id;
  imgEl.src = spot.image;
  const priceEl = document.getElementById('heroSpotlightPrice');
  const kcalEl = document.getElementById('heroSpotlightKcal');
  const prepEl = document.getElementById('heroSpotlightPrep');
  const titleEl = document.getElementById('heroSpotlightTitle');
  const descEl = document.getElementById('heroSpotlightDesc');
  if (priceEl) priceEl.textContent = `${spot.price.toFixed(0)} ₺`;
  if (kcalEl) kcalEl.textContent = spot.kcal;
  if (prepEl) prepEl.textContent = spot.prep;
  if (titleEl) titleEl.textContent = spot.name;
  if (descEl) descEl.textContent = spot.desc;
}

window.openSpotlightProduct = function () {
  window.openProductModalById(state.spotlightProductId);
};

// Render Chef & Barista Signature Carousel (if present)
function renderSignatureCarousel() {
  const track = document.getElementById('signatureCarousel');
  if (!track) return;
  const signatures = state.catalog.filter(item => item.isSignature);
  const list = signatures.length > 0 ? signatures : state.catalog.slice(0, 6);

  track.innerHTML = list
    .map(
      item => `
      <article class="sig-card" onclick="window.openProductModalById('${item.id}')">
        <div class="sig-card-media">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />
        </div>
        <div class="sig-card-body">
          <h4>${escapeHtml(item.name)}</h4>
          <span class="sig-price">${item.price.toFixed(0)} ₺</span>
        </div>
      </article>
    `
    )
    .join('');
}

window.scrollSignatureCarousel = function (dir) {
  const track = document.getElementById('signatureCarousel');
  if (track) track.scrollBy({ left: dir * 340, behavior: 'smooth' });
};

// Sade kategori etiketleri
function getShortCategoryLabel(cat) {
  const map = {
    'Tümü': 'Tümü',
    'İmza Kahveler': 'Kahveler',
    'Soğuk & Buzlu': 'Soğuk',
    'Artisan Tatlılar': 'Tatlılar',
    'Gurme Mutfak & Tost': 'Mutfak',
    'Geleneksel & Çay': 'Çay & Türk'
  };
  return map[cat] || cat;
}

// Render Category Pills
function renderCategoryTabs() {
  const categories = ['Tümü', ...new Set(state.catalog.map(i => i.category))];
  const track = document.getElementById('categoryTabsTrack');
  if (!track) return;
  track.innerHTML = categories
    .map(cat => {
      const active = cat === state.selectedCategory ? 'active' : '';
      return `<button type="button" role="tab" aria-selected="${cat === state.selectedCategory}" class="cat-pill-btn ${active}" onclick="window.selectCategory('${cat}')">${escapeHtml(getShortCategoryLabel(cat))}</button>`;
    })
    .join('');
}

window.selectCategory = function (cat) {
  state.selectedCategory = cat;
  const titleEl = document.getElementById('currentCategoryTitle');
  if (titleEl) titleEl.textContent = cat === 'Tümü' ? 'Menü' : getShortCategoryLabel(cat);
  renderCategoryTabs();
  renderProductGrid();
};

// Render Modern Mobile-First Product Cards
function renderProductGrid() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = state.catalog.filter(item => {
    const catOk = state.selectedCategory === 'Tümü' || item.category === state.selectedCategory;
    const searchOk =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const countEl = document.getElementById('menuCountBadge');
  if (countEl) countEl.textContent = `${filtered.length} ürün`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">Aramanıza uygun ürün bulunamadı.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(item => {
      const inCartQty = state.cart
        .filter(ci => ci.product.id === item.id)
        .reduce((acc, ci) => acc + ci.qty, 0);

      return `
        <article class="menu-card" onclick="window.openProductModalById('${item.id}')">
          <div class="mc-info">
            <div class="mc-head">
              <div class="mc-title-row">
                <h3 class="mc-title">${escapeHtml(item.name)}</h3>
                ${item.isSignature ? '<span class="mc-sig-tag">★ İmza</span>' : ''}
              </div>
              <p class="mc-desc">${escapeHtml(item.desc)}</p>
            </div>
            <div class="mc-price-row">
              <span class="mc-price">${item.price.toFixed(0)} ₺</span>
              ${inCartQty > 0 ? `<span class="mc-in-cart">Sepette ${inCartQty}</span>` : ''}
            </div>
          </div>
          <div class="mc-media">
            <img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />
            <button
              type="button"
              class="mc-add-btn ${inCartQty > 0 ? 'has-qty' : ''}"
              aria-label="${escapeHtml(item.name)} ekle"
              onclick="event.stopPropagation(); window.quickAddProduct('${item.id}')"
            >
              ${inCartQty > 0 ? inCartQty : '+'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

// Product Customization Modal
window.openProductModalById = function (productId) {
  const product = state.catalog.find(p => p.id === productId);
  if (!product) return;

  state.activeModalProduct = product;
  state.modalQty = 1;
  state.modalSelections = {};

  document.getElementById('pModalImg').src = product.image;
  document.getElementById('pModalCategoryBadge').textContent = getShortCategoryLabel(product.category).toUpperCase();
  document.getElementById('pModalMetaBadge').textContent = product.prep || '';
  document.getElementById('pModalTitle').textContent = product.name;
  document.getElementById('pModalBasePrice').textContent = `${product.price.toFixed(0)} ₺`;
  document.getElementById('pModalDesc').textContent = product.desc;
  document.getElementById('pModalItemNote').value = '';
  document.getElementById('pModalQty').textContent = '1';

  const groups = CUSTOMIZATION_GROUPS[product.customType] || CUSTOMIZATION_GROUPS.coffee;
  groups.forEach(g => {
    state.modalSelections[g.id] = g.options[0];
  });

  renderModalCustomOptions(groups);
  updateModalComputedPrice();

  document.getElementById('productModalBackdrop').classList.remove('hidden');
  document.getElementById('productModalSheet').classList.remove('hidden');
};

function renderModalCustomOptions(groups) {
  const container = document.getElementById('pModalCustomOptions');
  container.innerHTML = groups
    .map(group => {
      const selected = state.modalSelections[group.id];
      return `
        <div class="p-custom-group">
          <div class="pcg-header">
            <strong>${escapeHtml(group.title)}</strong>
            <span>${escapeHtml(group.subtitle)}</span>
          </div>
          <div class="pcg-options-grid">
            ${group.options
              .map((opt, idx) => {
                const isSel = selected && selected.label === opt.label ? 'selected' : '';
                const priceTag = opt.priceDelta > 0 ? `+${opt.priceDelta} ₺` : 'Standart';
                return `
                  <button
                    type="button"
                    class="pcg-option-btn ${isSel}"
                    onclick="window.selectModalOption('${group.id}', ${idx})"
                  >
                    <strong>${escapeHtml(opt.label)}</strong>
                    <span>${priceTag}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    })
    .join('');
}

window.selectModalOption = function (groupId, optionIdx) {
  const product = state.activeModalProduct;
  if (!product) return;
  const groups = CUSTOMIZATION_GROUPS[product.customType] || CUSTOMIZATION_GROUPS.coffee;
  const group = groups.find(g => g.id === groupId);
  if (!group) return;

  state.modalSelections[groupId] = group.options[optionIdx];
  renderModalCustomOptions(groups);
  updateModalComputedPrice();
};

window.adjustModalQty = function (delta) {
  state.modalQty = Math.max(1, state.modalQty + delta);
  document.getElementById('pModalQty').textContent = String(state.modalQty);
  updateModalComputedPrice();
};

function getModalUnitPrice() {
  const p = state.activeModalProduct;
  if (!p) return 0;
  const extra = Object.values(state.modalSelections).reduce(
    (sum, opt) => sum + (opt ? opt.priceDelta : 0),
    0
  );
  return p.price + extra;
}

function updateModalComputedPrice() {
  const total = getModalUnitPrice() * state.modalQty;
  document.getElementById('pModalComputedTotal').textContent = `${total.toFixed(2)} ₺`;
}

window.closeProductModal = function () {
  document.getElementById('productModalBackdrop').classList.add('hidden');
  document.getElementById('productModalSheet').classList.add('hidden');
};

window.confirmProductModalAdd = function () {
  const product = state.activeModalProduct;
  if (!product) return;

  const unitPrice = getModalUnitPrice();
  const chosenMods = Object.values(state.modalSelections)
    .filter(opt => opt && !opt.label.includes('Standart'))
    .map(opt => opt.label);

  const itemNote = document.getElementById('pModalItemNote').value.trim();
  if (itemNote) chosenMods.push(itemNote);

  const modsText = chosenMods.join(' · ');
  addCartEntry(product, state.modalQty, unitPrice, modsText);
  window.closeProductModal();
  showToast('✦', `${product.name} sipariş tepsinize eklendi`);
};

window.quickAddProduct = function (productId) {
  const product = state.catalog.find(p => p.id === productId);
  if (!product) return;
  addCartEntry(product, 1, product.price, '');
  showToast('☕', `${product.name} tepsiye eklendi`);
};

function addCartEntry(product, qty, unitPrice, modsText) {
  const cartKey = `${product.id}__${modsText}`;
  const existing = state.cart.find(item => item.cartKey === cartKey);
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({
      cartKey,
      product,
      qty,
      unitPrice,
      modsText
    });
  }
  renderProductGrid();
  renderCartEverywhere();
}

window.changeCartQty = function (cartKey, delta) {
  const idx = state.cart.findIndex(i => i.cartKey === cartKey);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  renderProductGrid();
  renderCartEverywhere();
};

function renderCartEverywhere() {
  const totalCount = state.cart.reduce((sum, i) => sum + i.qty, 0);
  const totalAmount = state.cart.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);

  const sidebarList = document.getElementById('sidebarCartList');
  if (state.cart.length === 0) {
    sidebarList.innerHTML = `
      <div class="empty-tray-box">
        <span class="empty-tray-icon">☕</span>
        <p>Henüz ürün seçmediniz.<br/>Menüden dilediğiniz lezzete dokunarak özelleştirebilirsiniz.</p>
      </div>
    `;
  } else {
    sidebarList.innerHTML = state.cart.map(renderCartItemRowHtml).join('');
  }

  document.getElementById('sidebarTotalAmount').textContent = `${totalAmount.toFixed(2)} ₺`;
  document.getElementById('sidebarSubmitBtn').disabled = state.cart.length === 0;

  const dock = document.getElementById('mobileCartDock');
  if (totalCount > 0) {
    dock.classList.remove('hidden');
  } else {
    dock.classList.add('hidden');
    window.closeMobileCartSheet();
  }

  document.getElementById('mobileCartCount').textContent = String(totalCount);
  document.getElementById('mobileCartTotal').textContent = `${totalAmount.toFixed(2)} ₺`;
  document.getElementById('mobileSheetGrandTotal').textContent = `${totalAmount.toFixed(2)} ₺`;

  const mobileList = document.getElementById('mobileCartItemsContainer');
  if (mobileList) {
    mobileList.innerHTML = state.cart.map(renderCartItemRowHtml).join('');
  }
}

function renderCartItemRowHtml(item) {
  const safeKey = item.cartKey.replace(/'/g, "\\'");
  return `
    <div class="tray-item-row">
      <div class="tir-info">
        <div class="tir-title">${escapeHtml(item.product.name)}</div>
        ${item.modsText ? `<div class="tir-mods">${escapeHtml(item.modsText)}</div>` : ''}
        <div class="tir-price">${(item.unitPrice * item.qty).toFixed(2)} ₺</div>
      </div>
      <div class="tir-controls">
        <button type="button" class="tir-btn" onclick="window.changeCartQty('${safeKey}', -1)">−</button>
        <span class="tir-qty">${item.qty}</span>
        <button type="button" class="tir-btn" onclick="window.changeCartQty('${safeKey}', 1)">+</button>
      </div>
    </div>
  `;
}

window.toggleQuickNote = function (btnEl, noteText) {
  if (state.quickNotes.has(noteText)) {
    state.quickNotes.delete(noteText);
    btnEl.classList.remove('active');
  } else {
    state.quickNotes.add(noteText);
    btnEl.classList.add('active');
  }
};

window.openMobileCartSheet = function () {
  if (state.cart.length === 0) return;
  document.getElementById('mobileCartBackdrop').classList.remove('hidden');
  document.getElementById('mobileCartSheet').classList.remove('hidden');
};

window.closeMobileCartSheet = function () {
  document.getElementById('mobileCartBackdrop').classList.add('hidden');
  document.getElementById('mobileCartSheet').classList.add('hidden');
};

// =========================================================================
// SESSİZ ARKA PLAN SİPARİŞ İLETİMİ (FIREBASE REALTIME DB + BULUT + YEREL)
// =========================================================================
async function transmitPayloadSilently(endpointPath, cloudActionType, payload) {
  const orderUid = payload.orderUid || `QR-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
  const enrichedPayload = {
    ...payload,
    orderUid,
    cloudActionType,
    status: 'pending',
    timestamp: new Date().toISOString()
  };

  const fbBase = getFirebaseBaseUrl();

  // 1. Firebase Realtime Database'e Yaz (Kalıcı Kurumsal Bulut Veritabanı)
  const firebasePromise = (async () => {
    if (!fbBase) return false;
    try {
      const node = cloudActionType === 'call' ? 'calls' : 'orders';
      const res = await fetch(`${fbBase}/${node}/${orderUid}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enrichedPayload)
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  })();

  // 2. Anlık Bulut Bildirim Kanalı
  const cloudPromise = (async () => {
    try {
      const res = await fetch(`${CLOUD_RELAY_BASE}/${CLOUD_STORE_CHANNEL}`, {
        method: 'POST',
        body: JSON.stringify(enrichedPayload)
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  })();

  // 3. Yerel Kasa Sunucusu
  const localPromise = (async () => {
    if (!window.location.protocol.startsWith('http')) return null;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch(endpointPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enrichedPayload),
        signal: ctrl.signal
      });
      clearTimeout(t);
      if (res.ok) return await res.json();
    } catch (_) {}
    return null;
  })();

  const [, , localRes] = await Promise.all([firebasePromise, cloudPromise, localPromise]);
  return { orderUid, localRes };
}

window.submitOrder = async function () {
  if (state.cart.length === 0) return;

  if (!state.tableConfirmed || !state.tableName) {
    state.pendingActionAfterTable = { type: 'order' };
    window.openTableModal('Siparişinizi masanıza getirebilmemiz için bulunduğunuz masayı seçin — tek dokunuşla siparişiniz baristamıza iletilecek.');
    return;
  }

  const sidebarBtn = document.getElementById('sidebarSubmitBtn');
  const mobileBtn = document.getElementById('mobileSubmitBtn');
  if (sidebarBtn) sidebarBtn.disabled = true;
  if (mobileBtn) mobileBtn.disabled = true;

  const guestName =
    (document.getElementById('sidebarGuestName').value ||
      document.getElementById('mobileGuestName').value ||
      '').trim();

  const typedNote =
    (document.getElementById('sidebarOrderNote').value ||
      document.getElementById('mobileOrderNote').value ||
      '').trim();

  const combinedNotes = [...state.quickNotes, typedNote].filter(Boolean).join(' · ');

  const itemsPayload = state.cart.map(ci => ({
    id: ci.product.dbId || ci.product.id,
    name: ci.modsText ? `${ci.product.name} (${ci.modsText})` : ci.product.name,
    category: ci.product.category,
    qty: ci.qty,
    price: ci.unitPrice
  }));

  const payload = {
    tableNumber: state.tableName,
    tableLabel: state.tableName,
    customerName: guestName,
    note: combinedNotes,
    items: itemsPayload
  };

  const result = await transmitPayloadSilently('/api/order', 'order', payload);

  state.cart = [];
  renderProductGrid();
  renderCartEverywhere();
  window.closeMobileCartSheet();

  const displayId =
    result.localRes && result.localRes.orderId
      ? `#${result.localRes.orderId}`
      : `#${result.orderUid.slice(-4)}`;

  activateLiveOrderTracker(displayId);
  playCustomerConfirmationTone();
  showToast('✦', `${state.tableName} siparişiniz baristamıza iletildi.`);
};

function activateLiveOrderTracker(codeText) {
  const tracker = document.getElementById('sidebarLiveTracker');
  if (tracker) tracker.classList.remove('hidden');
  const codeEl = document.getElementById('trackerOrderCode');
  const headEl = document.getElementById('trackerStatusHeadline');
  if (codeEl) codeEl.textContent = codeText;
  if (headEl) headEl.textContent = 'Siparişiniz Alındı';

  const s1 = document.getElementById('tsStep1');
  const s2 = document.getElementById('tsStep2');
  const s3 = document.getElementById('tsStep3');
  if (s1) s1.classList.add('active');
  if (s2) s2.classList.remove('active');
  if (s3) s3.classList.remove('active');

  const mTracker = document.getElementById('mobileLiveTracker');
  const mCode = document.getElementById('mTrackerOrderCode');
  const mHead = document.getElementById('mTrackerStatusHeadline');
  if (mTracker) mTracker.classList.remove('hidden');
  if (mCode) mCode.textContent = codeText;
  if (mHead) mHead.textContent = 'Siparişiniz Alındı';
}

function connectSilentStatusListener() {
  try {
    if (state.cloudEventSource) state.cloudEventSource.close();
    const es = new EventSource(`${CLOUD_RELAY_BASE}/${CLOUD_STATUS_CHANNEL}/sse`);
    es.onmessage = evt => {
      try {
        const wrapper = JSON.parse(evt.data);
        if (!wrapper || !wrapper.message) return;
        const statusData = JSON.parse(wrapper.message);
        if (!state.tableName) return;
        if (String(statusData.tableName || '').toLowerCase() === state.tableName.toLowerCase()) {
          const headEl = document.getElementById('trackerStatusHeadline');
          const mHead = document.getElementById('mTrackerStatusHeadline');
          const s2 = document.getElementById('tsStep2');
          const s3 = document.getElementById('tsStep3');
          if (statusData.status === 'preparing') {
            if (s2) s2.classList.add('active');
            if (headEl) headEl.textContent = 'Hazırlanıyor ☕';
            if (mHead) mHead.textContent = 'Hazırlanıyor ☕';
            showToast('☕', `${state.tableName}: Hazırlanıyor.`);
          } else if (statusData.status === 'ready') {
            if (s2) s2.classList.add('active');
            if (s3) s3.classList.add('active');
            if (headEl) headEl.textContent = 'Serviste ✨';
            if (mHead) mHead.textContent = 'Serviste ✨';
            showToast('✨', `${state.tableName}: Siparişiniz yolda.`);
          }
        }
      } catch (_) {}
    };
    state.cloudEventSource = es;
  } catch (_) {}
}

window.triggerQuickCall = async function (type) {
  if (!state.tableConfirmed || !state.tableName) {
    state.pendingActionAfterTable = { type: 'call', callType: type };
    window.openTableModal('Garsonumuzu yönlendirebilmemiz için bulunduğunuz masayı seçin.');
    return;
  }
  const labels = {
    waiter: { callType: 'waiter', note: 'Garson Çağrısı' },
    water: { callType: 'waiter', note: 'Su & Peçete Talebi' },
    charcoal: { callType: 'waiter', note: 'Masa Servisi Talebi' }
  };
  const chosen = labels[type] || labels.waiter;
  await transmitPayloadSilently('/api/call-waiter', 'call', {
    tableNumber: state.tableName,
    tableLabel: state.tableName,
    callType: chosen.callType,
    note: chosen.note
  });
  playCustomerConfirmationTone();
  showToast('🛎️', `${state.tableName} için "${chosen.note}" talebiniz iletildi.`);
};

window.openBillModal = function () {
  if (!state.tableConfirmed || !state.tableName) {
    state.pendingActionAfterTable = { type: 'bill' };
    window.openTableModal('Hesap talebiniz için bulunduğunuz masayı seçin.');
    return;
  }
  document.getElementById('billModalBackdrop').classList.remove('hidden');
  document.getElementById('billModalCard').classList.remove('hidden');
};

window.closeBillModal = function () {
  document.getElementById('billModalBackdrop').classList.add('hidden');
  document.getElementById('billModalCard').classList.add('hidden');
};

window.openQrModal = function () {
  document.getElementById('qrModalBackdrop').classList.remove('hidden');
  document.getElementById('qrModalCard').classList.remove('hidden');
};

window.closeQrModal = function () {
  document.getElementById('qrModalBackdrop').classList.add('hidden');
  document.getElementById('qrModalCard').classList.add('hidden');
};

window.shareMenuLink = async function () {
  const shareUrl = window.location.origin + window.location.pathname;
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'PETRO CAFE by Çağlar',
        text: 'Dijital Menü & Sipariş',
        url: shareUrl
      });
      return;
    } catch (_) {}
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('✦', 'Menü bağlantısı kopyalandı.');
  } catch (_) {
    showToast('✦', shareUrl);
  }
};

window.sendBillRequest = async function (paymentTypeLabel) {
  window.closeBillModal();
  await transmitPayloadSilently('/api/call-waiter', 'call', {
    tableNumber: state.tableName,
    tableLabel: state.tableName,
    callType: 'bill',
    note: `Hesap İstendi (${paymentTypeLabel})`
  });
  playCustomerConfirmationTone();
  showToast('💳', `${state.tableName} için hesap talebiniz (${paymentTypeLabel}) iletildi.`);
};

// Masa Seçici (Salon 1..12, Bahçe 1..6 ve Gel-Al Paket — Müşteri ve Garson Kullanımı İçin)
window.openTableModal = function (customPrompt) {
  const container = document.getElementById('tableSelectorGrid');
  let html = '';
  if (customPrompt) {
    html += `
      <div style="margin-bottom: 14px; padding: 11px 14px; border-radius: 12px; background: rgba(212, 163, 89, 0.14); border: 1px solid rgba(245, 214, 138, 0.45); color: #f6e2ab; font-size: 13px; line-height: 1.45; font-weight: 600;">
        ✦ ${customPrompt}
      </div>
    `;
  }
  html += `
    <div style="margin-bottom: 14px;">
      <div class="pref-label" style="margin-bottom:8px; color: var(--gold-light);">SALON MASALARI</div>
      <div class="table-selector-grid">
  `;
  for (let i = 1; i <= 12; i++) {
    const tName = `Masa ${i}`;
    const active = state.tableName === tName ? 'active' : '';
    html += `
      <button type="button" class="table-choice-tile ${active}" onclick="window.selectTable('${tName}')">
        <span>🪑</span>
        <span>${tName}</span>
      </button>
    `;
  }
  html += `
      </div>
    </div>
    <div style="margin-bottom: 14px;">
      <div class="pref-label" style="margin-bottom:8px; color: #34d399;">BAHÇE & TERAS MASALARI</div>
      <div class="table-selector-grid">
  `;
  for (let i = 1; i <= 6; i++) {
    const tName = `Bahçe ${i}`;
    const active = state.tableName === tName ? 'active' : '';
    html += `
      <button type="button" class="table-choice-tile ${active}" onclick="window.selectTable('${tName}')">
        <span>🌿</span>
        <span>${tName}</span>
      </button>
    `;
  }
  html += `
      </div>
    </div>
    <div>
      <div class="pref-label" style="margin-bottom:8px;">PAKET & GEL-AL</div>
      <div class="table-selector-grid">
        <button type="button" class="table-choice-tile ${state.tableName === 'Gel-Al Paket' ? 'active' : ''}" onclick="window.selectTable('Gel-Al Paket')">
          <span>🛍️</span>
          <span>Gel-Al Paket</span>
        </button>
      </div>
    </div>
  `;

  container.innerHTML = html;
  document.getElementById('tableModalBackdrop').classList.remove('hidden');
  document.getElementById('tableModalCard').classList.remove('hidden');
};

window.closeTableModal = function () {
  state.pendingActionAfterTable = null;
  document.getElementById('tableModalBackdrop').classList.add('hidden');
  document.getElementById('tableModalCard').classList.add('hidden');
};

window.selectTable = function (tableName) {
  state.tableName = tableName;
  state.tableConfirmed = true;
  updateTableBadges();

  const pending = state.pendingActionAfterTable;
  state.pendingActionAfterTable = null;

  document.getElementById('tableModalBackdrop').classList.add('hidden');
  document.getElementById('tableModalCard').classList.add('hidden');

  if (pending) {
    if (pending.type === 'order') {
      window.submitOrder();
      return;
    }
    if (pending.type === 'call') {
      window.triggerQuickCall(pending.callType);
      return;
    }
    if (pending.type === 'bill') {
      window.openBillModal();
      return;
    }
  }
  showToast('🪑', `Servis masası ${state.tableName} olarak seçildi.`);
};

function setupSearchInput() {
  const input = document.getElementById('menuSearchInput');
  const clearBtn = document.getElementById('clearSearchBtn');
  input.addEventListener('input', e => {
    state.searchQuery = e.target.value;
    if (state.searchQuery.length > 0) {
      clearBtn.classList.remove('hidden');
    } else {
      clearBtn.classList.add('hidden');
    }
    renderProductGrid();
  });
}

window.clearSearch = function () {
  state.searchQuery = '';
  document.getElementById('menuSearchInput').value = '';
  document.getElementById('clearSearchBtn').classList.add('hidden');
  renderProductGrid();
};

function playCustomerConfirmationTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.13 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.13);
      osc.stop(ctx.currentTime + idx * 0.13 + 0.36);
    });
  } catch (_) {}
}

let toastTimer = null;
function showToast(icon, msg) {
  const toast = document.getElementById('luxuryToast');
  document.getElementById('toastIcon').textContent = icon;
  document.getElementById('toastMessage').textContent = msg;
  toast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  detectInitialTable();
  setupSearchInput();
  syncMenuSilently();
});
