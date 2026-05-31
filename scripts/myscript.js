// ==========================================================================
// 1. LEZZET AVI HAFIZA OYUNU MODÜLÜ - [Kılavuz Madde 8 & 12]
// ==========================================================================
const cardIcons = ['🌶️', '🍜', '🍚', '🍵', '🌶️', '🍜', '🍚', '🍵'];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let maxMoves = 7; // İstenen 9 hamle sınırı
let hasPlayedThisWeek = false;

const gameBoard = document.getElementById('game-board');
const moveCounter = document.getElementById('move-counter');
const gameRightCounter = document.getElementById('game-right-counter');
const restartBtn = document.getElementById('restart-btn');
const rewardBox = document.getElementById('reward-box');
const gameOverBox = document.getElementById('game-over-box');

if (restartBtn) {
    restartBtn.addEventListener('click', () => {
        if (hasPlayedThisWeek) {
            alert("Bu haftaki oynama hakkınızı zaten kullandınız!");
            return;
        }
        initGame();
    });
}

function initGame() {
    if (!gameBoard) return;
    gameBoard.innerHTML = '';
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    moveCounter.textContent = moves;
    if (rewardBox) rewardBox.style.display = 'none';
    if (gameOverBox) gameOverBox.style.display = 'none';

    cardIcons.sort(() => Math.random() - 0.5);

    cardIcons.forEach((icon, index) => {
        const card = document.createElement('div');
        card.classList.add('memory-card');
        card.dataset.icon = icon;
        card.dataset.index = index;
        card.textContent = '？';
        card.addEventListener('click', flipCard);
        gameBoard.appendChild(card);
    });
}

function flipCard() {
    if (flippedCards.length >= 2 || this.classList.contains('flipped') || this.classList.contains('matched')) return;

    this.classList.add('flipped');
    this.textContent = this.dataset.icon;
    flippedCards.push(this);

    if (flippedCards.length === 2) {
        moves++;
        moveCounter.textContent = moves;
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    if (card1.dataset.icon === card2.dataset.icon) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        flippedCards = [];

        if (matchedPairs === 4 && moves <= maxMoves) {
            if (rewardBox) rewardBox.style.display = 'block';
            setWeeklyLimit();
        }
    } else {
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.textContent = '？';
            card2.textContent = '？';
            flippedCards = [];
            
            if (moves >= maxMoves && matchedPairs < 4) {
                if (gameOverBox) gameOverBox.style.display = 'block';
                disableAllCards();
                setWeeklyLimit();
            }
        }, 1000);
    }
}

function disableAllCards() {
    const cards = document.querySelectorAll('.memory-card');
    cards.forEach(card => card.removeEventListener('click', flipCard));
}

function setWeeklyLimit() {
    hasPlayedThisWeek = true;
    if (gameRightCounter) gameRightCounter.textContent = "0";
}

if (gameBoard) initGame();


// ==========================================================================
// 1. LEZZET AVI HAFIZA OYUNU MODÜLÜ
// ==========================================================================
// ... (Buradaki oyun kodlarına dokunma, aynen kalsın) ...


// ==========================================================================
// 2. DİNAMİK SEPET YÖNETİMİ MODÜLÜ (İŞTE TAM BURAYI DEĞİŞTİRECEKSİN)
// ==========================================================================
// ESKİ SEPET KODLARININ TAMAMINI SİL VE SADECE AŞAĞIDAKİ YENİ BLOK KODU BURAYA YAPIŞTIR:

let cart = JSON.parse(localStorage.getItem('gurme_cart')) || [];
let isCouponApplied = false;

// KUPON KİLİDİ: Kuponun daha önce kullanılıp kullanılmadığını tarayıcı hafızasından kontrol ediyoruz
let isCouponUsedTotal = JSON.parse(localStorage.getItem('gurme_coupon_used')) || false; 
const couponDiscountAmount = 50; 

// --- ÜRÜNLER SAYFASINDA ÇALIŞACAK KODLAR ---
document.querySelectorAll('.btn-add').forEach(button => {
    button.addEventListener('click', function() {
        const productCard = this.closest('.product-card');
        const productName = productCard.querySelector('h3').textContent;
        const productPriceText = productCard.querySelector('.product-price').textContent;
        const productImgSrc = productCard.querySelector('.product-image img').getAttribute('src');
        
        const productPrice = parseFloat(productPriceText.replace(' TL', '').replace(',', '.'));

        const product = {
            name: productName,
            price: productPrice,
            image: productImgSrc
        };

        cart.push(product);
        localStorage.setItem('gurme_cart', JSON.stringify(cart));
        
        alert(`${productName} başarıyla sepete eklendi!`);
    });
});

// --- SEPET SAYFASINDA ÇALIŞACAK KODLAR ---
const cartItemsContainer = document.getElementById('cart-items-container');
const subtotalPriceEl = document.getElementById('subtotal-price');
const totalPriceEl = document.getElementById('total-price');
const discountDisplay = document.getElementById('discount-display');
const discountAmountEl = document.getElementById('discount-amount');
const applyCouponBtn = document.getElementById('apply-coupon-btn');
const couponInput = document.getElementById('coupon-input');
const couponMessage = document.getElementById('coupon-message');
const checkoutBtn = document.getElementById('checkout-btn');

function renderCart() {
    if (!cartItemsContainer) return; 

    cartItemsContainer.innerHTML = ''; 

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="empty-cart-message">Sepetinizde ürün bulunmamaktadır.</div>`;
        subtotalPriceEl.textContent = '0,00 TL';
        totalPriceEl.textContent = '0,00 TL';
        if (discountDisplay) discountDisplay.style.display = 'none';
        return;
    }

    let subtotal = 0;

    cart.forEach((item, index) => {
        subtotal += item.price;

        const itemCard = document.createElement('div');
        itemCard.classList.add('cart-item-card');
        itemCard.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>${item.price.toFixed(2).replace('.', ',')} TL</p>
            </div>
            <button class="cart-item-remove-btn" onclick="removeFromCart(${index})">Kaldır</button>
        `;
        cartItemsContainer.appendChild(itemCard);
    });

    subtotalPriceEl.textContent = `${subtotal.toFixed(2).replace('.', ',')} TL`;
    
    let finalTotal = subtotal;
    if (isCouponApplied) {
        finalTotal = subtotal - couponDiscountAmount;
        if (finalTotal < 0) finalTotal = 0; 
        if (discountDisplay) discountDisplay.style.display = 'flex';
        if (discountAmountEl) discountAmountEl.textContent = `-${couponDiscountAmount},00 TL`;
    } else {
        if (discountDisplay) discountDisplay.style.display = 'none';
    }

    totalPriceEl.textContent = `${finalTotal.toFixed(2).replace('.', ',')} TL`;
}

window.removeFromCart = function(index) {
    cart.splice(index, 1); 
    localStorage.setItem('gurme_cart', JSON.stringify(cart)); 
    renderCart(); 
};

// --- YENİLENEN KUPON UYGULAMA MANTIĞI ---
if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', function() {
        const enteredCode = couponInput.value.trim();

        if (cart.length === 0) {
            alert("Kupon uygulayabilmek için sepetinizde ürün olmalıdır!");
            return;
        }

        // KONTROL: Eğer kupon kodu 'GURME50' ise ve bu kupon daha önce kullanıldıysa uyarı ver
        if (enteredCode === 'GURME50' && isCouponUsedTotal === true) {
            couponMessage.style.color = '#c62828'; // Uyarı kırmızısı
            couponMessage.textContent = '× Kullanılacak kupon yok veya bu kupon zaten kullanıldı!';
            return;
        }

        if (enteredCode === 'GURME50' && !isCouponUsedTotal) {
            isCouponApplied = true;
            couponMessage.style.color = '#2e7d32'; // Başarı yeşili
            couponMessage.textContent = '✓ 50 TL İndirim Kuponu Başarıyla Uygulandı!';
            renderCart();
        } else {
            couponMessage.style.color = '#c62828';
            couponMessage.textContent = '× Geçersiz Kupon Kodu!';
        }
    });
}

// --- YENİLENEN SATIN ALMA MANTIĞI ---
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            alert("Sepetinizde ürün yok! Lütfen önce ürün ekleyin.");
            return;
        }

        alert("🎉 Siparişiniz başarıyla alındı! Bizi tercih ettiğiniz için teşekkür ederiz.");
        
        // Satın alma yapıldığı an eğer kupon kullanılmışsa kalıcı olarak kilitle
        if (isCouponApplied) {
            isCouponUsedTotal = true;
            localStorage.setItem('gurme_coupon_used', JSON.stringify(true)); 
        }

        cart = []; 
        localStorage.removeItem('gurme_cart'); 
        isCouponApplied = false;
        if (couponInput) couponInput.value = '';
        if (couponMessage) couponMessage.textContent = '';
        
        renderCart(); 
    });
}

renderCart();


// ==========================================================================
// 3. DİNAMİK ÜRÜN DETAY SAYFASI MODÜLÜ
// ==========================================================================
// ... (En altta yer alan ürün detay kodlarına da dokunma, aynen kalsın) ...
// ==========================================================================
// 3. DİNAMİK ÜRÜN DETAY SAYFASI MODÜLÜ - [Kılavuz Madde 14 & 22]
// ==========================================================================

// Ürünlerin detaylı bilgilerini tutan geniş veri havuzu [Kılavuz Madde 16 - Satır satır bilinmeli]
const productDetailsData = {
    "Geleneksel Biber Salçası": {
        mutfak: "Türk Mutfağı",
        aciklama: "Yaz güneşinde haftalarca bekletilerek geleneksel yöntemlerle yoğunlaştırılan hakiki Türk biber salçası. Yemeklerinize o çok aranan koyu kırmızı rengi, yoğun kıvamı ve asırlık tencere yemeği aromasını katmanın en saf yoludur. Hiçbir katkı maddesi ve koruyucu içermez.",
        fiyat: "90,00 TL",
        resim: "../img/salca.png"
    },
    "Anadolu Özel Baharat Karışımı": {
        mutfak: "Türk Mutfağı",
        aciklama: "Pul biber, kekik, sumak, zerdeçal ve kimyon gibi Anadolu topraklarının en taze tohumlarının ideal oranlarda harmanlanmasıyla elde edilen şef karışımı. Et, sebze ve tencere yemeklerinde gurme bir imza bırakmak isteyenler için özel olarak öğütülmüştür.",
        fiyat: "120,00 TL",
        resim: "../img/baharat_seti.png"
    },
    "Orijinal Garam Masala": {
        mutfak: "Hint Mutfağı",
        aciklama: "Ayurveda felsefesine uygun olarak kakule, kişniş, kimyon ve karanfil tohumlarının doğru ısıda kavrulup çekilmesiyle hazırlanan mistik Hint çeşnisi. Yemeklerinize sıcak, hafif tatlı ve egzotik bir koku şöleni kazandırır.",
        fiyat: "95,00 TL",
        resim: "../img/garam_masala.png"
    },
    "Kokulu Basmati Pirinç": {
        mutfak: "Hint Mutfağı",
        aciklama: "Kendine has fındıksı kokusu, düşük glisemik indeksi ve pişerken iki katına uzayan ince taneleriyle birinci sınıf orijinal Hint pirinci. Tabaklarda asla lapa olmayan, tane tane dökülen lüks pilav tariflerinin gizli kahramanıdır.",
        fiyat: "110,00 TL",
        resim: "../img/basmati.png"
    },
    "Geleneksel Kore Kimçisi": {
        mutfak: "Kore Mutfağı",
        aciklama: "Probiyotik ve vitamin deposu olan, tam kıvamında acılı fermente Çin lahanası. Kore mutfağının asırlık mayalama sanatını ve dengeli yaşam tarzını yansıtan bu lezzet, Uzak Doğu tabaklarının yanına mükemmel bir eşlikçidir.",
        fiyat: "140,00 TL",
        resim: "../img/kimchi.png"
    },
    "Kore Salçası (Gochujang)": {
        mutfak: "Kore Mutfağı",
        aciklama: "Geleneksel kil küplerde aylarca fermente edilen acı, tatlı ve tuzlu dengesine sahip ünlü Kore biber salçası. Wok tavalarında, et marinasyonlarında ve Uzak Doğu soslarında derin bir umami karakteri yakalamanızı sağlar.",
        fiyat: "185,00 TL",
        resim: "../img/gochujang.png"
    },
    "Taş Değirmen Tahini": {
        mutfak: "Arap Mutfağı",
        aciklama: "Özenle seçilen yerli susam tanelerinin geleneksel taş değirmenlerde yavaşça ezilmesiyle üretilen yoğun kıvamlı, pürüzsüz tahin. Mezopotamya ve Orta Doğu mutfağının humus gibi imza mezelerinde ve tatlılarında başroldedir.",
        fiyat: "135,00 TL",
        resim: "../img/tahin.png"
    },
    "Doğal Tane Sumak": {
        mutfak: "Arap Mutfağı",
        aciklama: "Güneydoğu ve Orta Doğu dağlarından taze toplanan, salatalara, mezelere ve kebaplara kendine has gurme bir ekşilik katan mor-kırmızı renkli hakiki tane sumak. Yemeklerin lezzetini hafifleterek ferah bir dokunuş sunar.",
        fiyat: "75,00 TL",
        resim: "../img/tane_sumak.png"
    },
    "Doğal Fermente Soya Sosu": {
        mutfak: "Çin Mutfağı",
        aciklama: "Soya fasulyelerinin doğal yöntemlerle aylarca mayalanmasıyla elde edilen saf umami kaynağı zengin Çin sosu. Yüksek ateşli wok yemeklerinde, eriştelerde ve sebze sotelemelerinde tuz yerine derin bir lezzet dengesi kurar.",
        fiyat: "120,00 TL",
        resim: "../img/soya_sosu.png"
    },
    "Çin Tarzı Wok Eriştesi (Noodle)": {
        mutfak: "Çin Mutfağı",
        aciklama: "Uzak Doğu geleneklerine uygun olarak uzun ömrü simgelemesi amacıyla koparılmadan incelikle kesilen yumurtalı Çin eriştesi. Soya soslu, sebzeli veya etli Uzak Doğu wok tarifleri için mükemmel bir dokuya sahiptir.",
        fiyat: "80,00 TL",
        resim: "../img/eriste.png"
    },
    "Ceremonial Matcha Tozu": {
        mutfak: "Japon Mutfağı",
        aciklama: "Zen felsefesinden ve Budist rahiplerin çay seremonilerinden miras kalan, hasat öncesi gölgede dinlendirilen çay yapraklarından üretilmiş zümrüt yeşili premium Matcha. Hem lüks içeceklerde hem de modern tatlı tariflerinde kullanılır.",
        fiyat: "320,00 TL",
        resim: "../img/matcha.png"
    },
    "Panko (Japon Çıtır Ekmek Kırıntısı)": {
        mutfak: "Japon Mutfağı",
        aciklama: "Panelenen yiyeceklere yağ çekmeyen, hafif, pullu ve olağanüstü çıtır bir doku kazandıran özel Japon tarzı ekmek kırıntısı. Deniz ürünleri, tavuk şinitzel ve çıtır sebze kızartmalarında şeflerin gizli sırrıdır.",
        fiyat: "55,00 TL",
        resim: "../img/panko.png"
    }
};

// --- ÜRÜNLER SAYFASINDAKİ AKSİYON ---
// "Ürünü İncele" butonlarına tıklanınca hangi ürüne tıklandığını hafızaya kaydetme
document.querySelectorAll('.btn-view').forEach(button => {
    button.addEventListener('click', function() {
        const productCard = this.closest('.product-card');
        const productName = productCard.querySelector('h3').textContent;
        
        // Tıklanan ürünün adını detay sayfasına aktarmak üzere geçici hafızaya yazıyoruz
        localStorage.setItem('selected_product_name', productName);
    });
});

// --- DETAY SAYFASI AÇILDIĞINDA ÇALIŞACAK KODLAR ---
const targetImgEl = document.getElementById('target-product-img');
const targetMutfakEl = document.getElementById('target-product-mutfak');
const targetAdEl = document.getElementById('target-product-ad');
const targetFiyatEl = document.getElementById('target-product-fiyat');
const targetAciklamaEl = document.getElementById('target-product-aciklama');
const detailAddToCartBtn = document.getElementById('detail-add-to-cart');
const qtyInput = document.getElementById('prod-qty');

function loadProductDetail() {
    if (!targetAdEl) return; // Eğer detay sayfasında değilsek fonksiyonu çalıştırma

    // Hafızadan seçilen ürünün adını al, eğer boşsa varsayılan olarak ilk ürünü göster
    const selectedName = localStorage.getItem('selected_product_name') || "Geleneksel Biber Salçası";
    const productData = productDetailsData[selectedName];

    if (productData) {
        // HTML elemanlarını seçilen ürünün gerçek bilgileriyle doldurma
        targetAdEl.textContent = selectedName;
        targetImgEl.setAttribute('src', productData.resim);
        targetImgEl.setAttribute('alt', selectedName);
        targetMutfakEl.textContent = productData.mutfak;
        targetFiyatEl.textContent = productData.fiyat;
        targetAciklamaEl.textContent = productData.aciklama;
    }
}

// Detay sayfasındaki özel "Sepete Ekle" butonunun çalışması
if (detailAddToCartBtn) {
    detailAddToCartBtn.addEventListener('click', function() {
        const productName = targetAdEl.textContent;
        const productPrice = parseFloat(targetFiyatEl.textContent.replace(' TL', '').replace(',', '.'));
        const productImgSrc = targetImgEl.getAttribute('src');
        const quantity = parseInt(qtyInput.value) || 1;

        // Seçilen adet miktarı kadar ürünü döngüyle sepete ekleme
        for(let i = 0; i < quantity; i++) {
            const productObj = {
                name: productName,
                price: productPrice,
                image: productImgSrc
            };
            cart.push(productObj);
        }

        // Ana sepet hafızasını güncelleme
        localStorage.setItem('gurme_cart', JSON.stringify(cart));
        alert(`🎉 ${quantity} adet ${productName} başarıyla sepete eklendi!`);
    });
}

// Sayfa yüklendiğinde detayları basması için fonksiyonu tetikliyoruz
loadProductDetail();