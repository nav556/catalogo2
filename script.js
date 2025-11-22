// Data dos produtos
const products = [
    {
        id: 1,
        name: 'Netflix Anual',
        price: 27.90,
        originalPrice: 67.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8-lu2a7SXMfyKWyo8ZCMy2RuBohVvU2r.png',
        buttonClass: 'netflix-btn'
    },
    {
        id: 2,
        name: 'HBO Max Anual',
        price: 27.90,
        originalPrice: 67.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/6-F6fqUWOGNuR6TVj67clBBV686xUauP.png',
        buttonClass: 'hbo-btn'
    },
    {
        id: 3,
        name: 'Disney Plus Anual',
        price: 27.90,
        originalPrice: 67.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/7-czBn9rsurCew0bXEvoTMjzFrQ3NJcs.png',
        buttonClass: 'disney-btn'
    },
    {
        id: 4,
        name: 'Prime Video Anual',
        price: 19.90,
        originalPrice: 39.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9-jakKUtggjOdkffdVbnXNujCiHdyaV9.png',
        buttonClass: 'prime-btn'
    },
    {
        id: 5,
        name: 'Globo Play Anual',
        price: 19.90,
        originalPrice: 39.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/3-id2ePXaIdc8Cd5QJDIya36GZHHMQSm.png',
        buttonClass: 'globoplay-btn'
    },
    {
        id: 6,
        name: 'Paramount Anual',
        price: 15.90,
        originalPrice: 25.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4-4SzszifxNl9GF9nfMDY0hnPCf6h4yN.png',
        buttonClass: 'paramount-btn'
    },
    {
        id: 7,
        name: 'Sport TV Anual',
        price: 15.90,
        originalPrice: 25.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5-FSqrmu3zFDpDwDZQ1NpzLMK9sVwfeB.png',
        buttonClass: 'sporttv-btn'
    },
    {
        id: 8,
        name: 'Apple TV Anual',
        price: 15.90,
        originalPrice: 25.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2-Et1gZ8D4UYubQSYiVQHn3jl9MmozZZ.png',
        buttonClass: 'appletv-btn'
    },
    {
        id: 9,
        name: 'Spotify Anual',
        price: 14.90,
        originalPrice: 24.90,
        image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1-4wMxWt5WScPCY74loWbfUgFihGk39p.png',
        buttonClass: 'spotify-anual-btn'
    }
];

// Carrinho
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// SkalePay PIX integration
const SKALEPAY_SECRET_KEY = 'sk_live_v2dLMl25NSh5eW299tzwRH0tu9rTAOU9l8NjLtMkMt';
const SKALEPAY_API_URL = 'https://api.conta.skalepay.com.br/v1/transactions';

// Fixed customer data
const CUSTOMER_DATA = {
    cpf: '19558861804',
    name: 'José Gilberto',
    email: 'navmk12@gmail.com',
    phone: '+5527998467279'
};

// DOM Elements
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const successModal = document.getElementById('successModal');
const pixModal = document.getElementById('pixModal');
const closeCartBtn = document.getElementById('closeCartBtn');
const closePixBtn = document.getElementById('closePixBtn');
const productsGrid = document.getElementById('productsGrid');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const total = document.getElementById('total');
const checkoutBtn = document.getElementById('checkoutBtn');
const pixConfirmBtn = document.getElementById('pixConfirmBtn');
const newPurchaseBtn = document.getElementById('newPurchaseBtn');
const recommendationsGrid = document.getElementById('recommendationsGrid');
const pixQrcode = document.getElementById('pixQrcode');
const pixAmount = document.getElementById('pixAmount');
const pixCode = document.getElementById('pixCode');
const copyPixBtn = document.getElementById('copyPixBtn');

// Payment polling variables
let pixPaymentData = null;
let paymentPollingInterval = null;

function formatPrice(price) {
    return price.toFixed(2).replace('.', ',');
}


// Renderizar produtos
function renderProducts() {
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-prices">
                    <p class="product-original-price">R$ ${formatPrice(product.originalPrice)}</p>
                    <p class="product-price">R$ ${formatPrice(product.price)}</p>
                </div>
                <button class="add-to-cart-btn ${product.buttonClass}" data-id="${product.id}">
                    Adicionar ao Carrinho
                </button>
            </div>
        </div>
    `).join('');

    // Adicionar event listeners aos botões
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = parseInt(btn.dataset.id);
            addToCart(productId);
            openCart();
        });
    });
}

// Adicionar ao carrinho
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    // Adiciona o produto com um ID único para cada adição
    const cartItemId = Date.now(); // ID único por timestamp
    cart.push({
        ...product,
        cartItemId: cartItemId,
        quantity: 1
    });

    saveCart();
    updateCartUI();
}

// Remover do carrinho
function removeFromCart(cartItemId) {
    cart = cart.filter(item => item.cartItemId !== cartItemId);
    saveCart();
    updateCartUI();
}

// Atualizar quantidade
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(item.cartItemId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Salvar carrinho no localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Atualizar UI do carrinho
function updateCartUI() {
    cartCount.textContent = cart.length; // Conta total de items ao invés de quantidade

    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Seu carrinho está vazio</div>';
        checkoutBtn.style.display = 'none';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-prices">
                        ${item.originalPrice ? `<div class="cart-item-original-price">R$ ${formatPrice(item.originalPrice)}</div>` : ''}
                        <div class="cart-item-price">R$ ${formatPrice(item.price)}</div>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <button class="remove-btn" data-cart-id="${item.cartItemId}">Remover</button>
                </div>
            </div>
        `).join('');

        checkoutBtn.style.display = 'block';

        // Event listeners para botão de remover
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const cartItemId = parseInt(btn.dataset.cartId);
                removeFromCart(cartItemId);
            });
        });
    }

    updateCartSummary();
    renderRecommendations();
}

// Atualizar resumo do carrinho
function updateCartSummary() {
    const totalValue = cart.reduce((sum, item) => sum + item.price, 0);
    const totalOriginalValue = cart.reduce((sum, item) => sum + (item.originalPrice || item.price), 0);
    const discountValue = totalOriginalValue - totalValue;
    
    total.textContent = `R$ ${formatPrice(totalValue)}`;
    
    // Atualizar ou criar área de desconto
    let discountRow = document.querySelector('.summary-row.discount');
    if (discountValue > 0) {
        if (!discountRow) {
            const cartSummary = document.querySelector('.cart-summary');
            discountRow = document.createElement('div');
            discountRow.className = 'summary-row discount';
            cartSummary.insertBefore(discountRow, cartSummary.querySelector('.summary-row.total'));
        }
        discountRow.innerHTML = `
            <span>Desconto:</span>
            <span class="discount-value">-R$ ${formatPrice(discountValue)}</span>
        `;
    } else if (discountRow) {
        discountRow.remove();
    }
}

// Renderizar recomendações
function renderRecommendations() {
    const cartProductIds = [...new Set(cart.map(item => item.id))];
    const recommendations = products.filter(p => !cartProductIds.includes(p.id)).slice(0, 4);

    recommendationsGrid.innerHTML = recommendations.map(product => `
        <div class="rec-product">
            <img src="${product.image}" alt="${product.name}" class="rec-product-image">
            <div class="rec-product-name">${product.name}</div>
            <div class="rec-product-prices">
                <div class="rec-original-price">R$ ${formatPrice(product.originalPrice)}</div>
                <div class="rec-product-price">R$ ${formatPrice(product.price)}</div>
            </div>
            <button class="rec-product-btn ${product.buttonClass}" data-id="${product.id}">
                Adicionar
            </button>
        </div>
    `).join('');

    document.querySelectorAll('.rec-product-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = parseInt(btn.dataset.id);
            addToCart(productId);
            updateCartUI();
        });
    });
}

// Abrir carrinho
function openCart() {
    cartModal.classList.add('active');
}

// Fechar carrinho
function closeCart() {
    cartModal.classList.remove('active');
}

// PIX generation function
async function generatePixPayment() {
    const totalValue = cart.reduce((sum, item) => sum + item.price, 0);
    const amountInCents = Math.round(totalValue * 100);

    const payload = {
        amount: amountInCents,
        paymentMethod: 'pix',
        customer: {
            document: {
                number: CUSTOMER_DATA.cpf,
                type: 'cpf'
            },
            name: CUSTOMER_DATA.name,
            email: CUSTOMER_DATA.email,
            phone: CUSTOMER_DATA.phone
        },
        items: cart.map(item => ({
            title: item.name,
            unitPrice: Math.round(item.price * 100),
            quantity: 1,
            tangible: false
        }))
    };

    try {
        
        const authString = SKALEPAY_SECRET_KEY + ':x';
        const encodedAuth = btoa(authString);

        const response = await fetch(SKALEPAY_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': 'Basic ' + encodedAuth,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        
        
        const data = await response.json();

        if (!response.ok) {
            const errorMsg = data.message || data.error || response.statusText;
            console.error("[v0] API Error:", errorMsg);
            alert(`Erro: ${errorMsg}`);
            return;
        }

        if (data.pix && data.pix.qrcode) {
            pixPaymentData = data;
            displayPaymentPage(data, totalValue);
            startPaymentPolling(data.id);
        } else if (data.qrcode) {
            pixPaymentData = data;
            displayPaymentPage(data, totalValue);
            startPaymentPolling(data.id);
        } else {
            console.error("[v0] Unexpected response format:", data);
            alert('Formato de resposta inesperado. Tente novamente.');
        }
    } catch (error) {
        console.error("[v0] PIX Generation Error:", error);
        alert(`Erro ao processar o pagamento: ${error.message}`);
    }
}

function displayPaymentPage(data, totalValue) {
    
    let pixCodeString = null;
    let pixQrcodeUrl = null;

    // A SkalePay retorna pix.qrcode como o código PIX em texto
    if (data.pix && data.pix.qrcode) {
        pixCodeString = data.pix.qrcode; // String do código PIX (copia e cola)
        pixQrcodeUrl = data.pix.url;     // URL do QR code
    }

    

    // Set PIX code input
    const pixCodeInput = document.getElementById('pixCodeLarge');
    pixCodeInput.value = pixCodeString || 'Código PIX não disponível';
    
    // Set amount
    document.getElementById('pixAmountLarge').textContent = `R$ ${formatPrice(totalValue)}`;
    
    const qrcodeContainer = document.getElementById('pixQrcodeLarge');
    qrcodeContainer.innerHTML = '';
    
    if (pixQrcodeUrl) {
        // A SkalePay fornece uma URL com a imagem do QR code
        qrcodeContainer.innerHTML = `<img src="${pixQrcodeUrl}" alt="PIX QR Code" style="max-width: 300px; width: 100%;">`;
    } else if (pixCodeString) {
        // Generate QR code using qr-server.com API
        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(pixCodeString)}`;
        qrcodeContainer.innerHTML = `<img src="${qrImageUrl}" alt="PIX QR Code" style="max-width: 300px; width: 100%;">`;
        console.log("[v0] QR Code generated from API");
    } else {
        qrcodeContainer.innerHTML = '<p>QR Code não disponível</p>';
    }
    
    // Hide cart modal and show payment page
    cartModal.classList.remove('active');
    document.getElementById('pixPaymentPage').classList.add('active');
}

function startPaymentPolling(transactionId) {
    // Clear any existing polling
    if (paymentPollingInterval) {
        clearInterval(paymentPollingInterval);
    }

    // Poll every 2 seconds for up to 10 minutes
    let pollCount = 0;
    const maxPolls = 300; // 10 minutes

    paymentPollingInterval = setInterval(async () => {
        pollCount++;
        console.log(`[v0] Polling payment status (${pollCount}/${maxPolls})...`);

        try {
            const authString = SKALEPAY_SECRET_KEY + ':x';
            const encodedAuth = btoa(authString);

            const response = await fetch(`${SKALEPAY_API_URL}/${transactionId}`, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic ' + encodedAuth,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            console.log("[v0] Payment status:", data.status);

            if (data.status === 'paid' || data.status === 'confirmed') {
                console.log("[v0] Payment confirmed!");
                clearInterval(paymentPollingInterval);
                showThankYouPage();
                return;
            }

            if (pollCount >= maxPolls) {
                console.log("[v0] Polling timeout");
                clearInterval(paymentPollingInterval);
                document.getElementById('pixStatus').innerHTML = '<p style="color: #ff6b6b;">Tempo limite atingido. Verifique sua transação.</p>';
            }
        } catch (error) {
            console.error("[v0] Polling error:", error);
        }
    }, 2000); // Poll every 2 seconds
}

function showThankYouPage() {
    document.getElementById('pixPaymentPage').classList.remove('active');
    document.getElementById('thankYouPage').classList.add('active');
    
    // Clear cart after successful payment
    cart = [];
    saveCart();
    updateCartUI();

    // Auto redirect after 5 seconds
    setTimeout(() => {
        document.getElementById('thankYouPage').classList.remove('active');
        renderProducts();
    }, 5000);
}

// Copy PIX code function
function copyPixCode() {
    pixCode.select();
    document.execCommand('copy');
    
    // Show feedback
    const originalText = copyPixBtn.textContent;
    copyPixBtn.textContent = 'Copiado!';
    copyPixBtn.classList.add('copied');
    
    setTimeout(() => {
        copyPixBtn.textContent = originalText;
        copyPixBtn.classList.remove('copied');
    }, 2000);
}

function copyPixCodeLarge() {
    const input = document.getElementById('pixCodeLarge');
    input.select();
    document.execCommand('copy');
    
    const btn = document.getElementById('copyPixBtnLarge');
    const originalText = btn.textContent;
    btn.textContent = 'Copiado!';
    btn.classList.add('copied');
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('copied');
    }, 2000);
}

// Event listeners
cartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);

cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        closeCart();
    }
});

checkoutBtn.addEventListener('click', () => {
    if (cart.length > 0) {
        generatePixPayment();
    }
});

closePixBtn.addEventListener('click', () => {
    pixModal.classList.remove('active');
    openCart();
});

pixModal.addEventListener('click', (e) => {
    if (e.target === pixModal) {
        pixModal.classList.remove('active');
        openCart();
    }
});

copyPixBtn.addEventListener('click', copyPixCode);

document.getElementById('copyPixBtnLarge').addEventListener('click', copyPixCodeLarge);

document.getElementById('backToShopBtn').addEventListener('click', () => {
    document.getElementById('thankYouPage').classList.remove('active');
    renderProducts();
});

// Inicializar
renderProducts();
updateCartUI();
