let allProducts = [];
let cart = JSON.parse(localStorage.getItem('cart')) || []; 
let userBalance = localStorage.getItem('userBalance') ? parseFloat(localStorage.getItem('userBalance')) : 1000;
const deliveryCharge = 50.00;
const shippingCharge = 20.00;
let discountPercent = 0;
let currentCategoryFilter = 'all';
let currentBannerSlide = 0;
let currentReviewSlide = 0;

const bannerSlides = document.querySelectorAll('.banner-slide');
const totalBannerSlides = bannerSlides.length;

let reviewsData = []; 

const body = document.body;
const html = document.documentElement;
const darkModeToggle = document.getElementById('dark-mode-toggle');
const sunIcon = document.getElementById('sun-icon');
const moonIcon = document.getElementById('moon-icon');

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileNavLinks = document.querySelectorAll('.nav-link-mobile');

const productGrid = document.getElementById('product-grid');
const productsLoader = document.getElementById('products-loader');
const searchBar = document.getElementById('search-bar');
const categoryFilters = document.getElementById('category-filters');

const openCartBtn = document.getElementById('open-cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartModal = document.getElementById('cart-modal');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartItemCount = document.getElementById('cart-item-count');
const cartItemsContainer = document.getElementById('cart-items');
const emptyCartMsg = document.getElementById('empty-cart-msg');

const cartSubtotal = document.getElementById('cart-subtotal');
const cartDelivery = document.getElementById('cart-delivery');
const cartShipping = document.getElementById('cart-shipping');
const cartDiscount = document.getElementById('cart-discount');
const cartTotal = document.getElementById('cart-total');

const couponInput = document.getElementById('coupon-input');
const applyCouponBtn = document.getElementById('apply-coupon-btn');
const couponFeedback = document.getElementById('coupon-feedback');

const currentBalance = document.getElementById('current-balance');
const addMoneyBtn = document.getElementById('add-money-btn');
const balanceWarning = document.getElementById('balance-warning');
const checkoutBtn = document.getElementById('checkout-btn');

const bannerSlider = document.getElementById('banner-slider');
const bannerPrev = document.getElementById('banner-prev');
const bannerNext = document.getElementById('banner-next');
const bannerDots = document.getElementById('banner-dots');

const reviewSlider = document.getElementById('review-slider');
const reviewPrev = document.getElementById('review-prev');
const reviewNext = document.getElementById('review-next');

const contactForm = document.getElementById('contact-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');
const nameError = document.getElementById('name-error');
const emailError = document.getElementById('email-error');
const messageError = document.getElementById('message-error');

const backToTopBtn = document.getElementById('back-to-top');

const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

const formatCurrency = (amount) => `${amount.toFixed(2)} BDT`;

function initDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        html.classList.add('dark');
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    } else {
        html.classList.remove('dark');
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    }
}

function toggleDarkMode() {
    html.classList.toggle('dark');
    const isDarkMode = html.classList.contains('dark');
    localStorage.setItem('darkMode', isDarkMode);
    initDarkMode();
}

function initBanner() {
    bannerDots.innerHTML = '';
    bannerSlides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('w-3', 'h-3', 'rounded-full', 'bg-white/50', 'hover:bg-white', 'transition');
        dot.dataset.index = index;
        dot.addEventListener('click', () => showBannerSlide(index, true));
        bannerDots.appendChild(dot);
    });
    showBannerSlide(currentBannerSlide);
    setInterval(() => showBannerSlide(currentBannerSlide + 1, true), 5000); 
}

function showBannerSlide(index, manual = false) {
    if (manual) bannerSlider.style.transition = 'transform 0.7s ease-in-out';
    else bannerSlider.style.transition = 'none';

    if (index >= totalBannerSlides) currentBannerSlide = 0;
    else if (index < 0) currentBannerSlide = totalBannerSlides - 1;
    else currentBannerSlide = index;

    const offset = currentBannerSlide * 100;
    bannerSlider.style.transform = `translateX(-${offset}%)`;

    document.querySelectorAll('#banner-dots button').forEach((dot, idx) => {
        if (idx === currentBannerSlide) {
            dot.classList.remove('bg-white/50');
            dot.classList.add('bg-white');
        } else {
            dot.classList.remove('bg-white');
            dot.classList.add('bg-white/50');
        }
    });

    if (!manual) setTimeout(() => { bannerSlider.style.transition = 'transform 0.7s ease-in-out'; }, 50);
}

function renderReviewSlides() {
    reviewSlider.innerHTML = reviewsData.map(review => `
        <div class="review-slide w-full flex-shrink-0 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-xl text-center">
            <div class="flex justify-center mb-3 text-yellow-500">
                ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
            </div>
            <p class="italic mb-4 text-gray-700 dark:text-gray-200">"${review.comment}"</p>
            <p class="font-semibold text-indigo-600 dark:text-indigo-400">- ${review.name}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${review.date}</p>
        </div>
    `).join('');
}

function initReviewCarousel() {
    renderReviewSlides();
    showReviewSlide(currentReviewSlide);
}

function showReviewSlide(index) {
    const reviewSlides = document.querySelectorAll('.review-slide');
    const totalReviewSlides = reviewSlides.length;
    if (totalReviewSlides === 0) return;

    if (index >= totalReviewSlides) currentReviewSlide = 0;
    else if (index < 0) currentReviewSlide = totalReviewSlides - 1;
    else currentReviewSlide = index;

    const slideWidth = reviewSlides[0] ? reviewSlides[0].offsetWidth : 0;
    const offset = currentReviewSlide * slideWidth;
    reviewSlider.style.transform = `translateX(-${offset}px)`;
}
window.addEventListener('resize', () => showReviewSlide(currentReviewSlide));

async function fetchProducts() {
    productsLoader.classList.remove('hidden');
    productGrid.innerHTML = '';
    
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        const data = await response.json();
        
        allProducts = data;
        productsLoader.classList.add('hidden');
        renderCategoryFilters();
        filterAndSearchProducts();

    } catch (error) {
        console.error("API product data load failed:", error);
        productsLoader.classList.add('hidden');
        productGrid.innerHTML = '<p class="col-span-4 text-center text-red-500 p-8">Failed to load products. Please try again later.</p>';
    }
}

function renderCategoryFilters() {
    const categories = ['all', ...new Set(allProducts.map(p => p.category))]; 
    categoryFilters.innerHTML = categories.map(category => `
        <button data-category="${category}" class="category-filter-btn px-4 py-1 rounded-full text-sm font-medium transition ${category === currentCategoryFilter ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-indigo-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-indigo-900'}">
            ${category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ')}
        </button>
    `).join('');

    document.querySelectorAll('.category-filter-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            currentCategoryFilter = e.target.dataset.category;
            filterAndSearchProducts();
        });
    });
}

function filterAndSearchProducts() {
    const searchTerm = searchBar.value.toLowerCase();
    
    const filteredProducts = allProducts.filter(product => {
        const matchesSearch = product.title.toLowerCase().includes(searchTerm);
        const matchesCategory = currentCategoryFilter === 'all' || product.category === currentCategoryFilter;
        return matchesSearch && matchesCategory;
    });

    document.querySelectorAll('.category-filter-btn').forEach(btn => {
        btn.classList.remove('bg-indigo-600', 'text-white', 'dark:bg-indigo-900');
        btn.classList.add('bg-gray-200', 'text-gray-700', 'hover:bg-indigo-200', 'dark:bg-gray-700', 'dark:text-gray-200', 'dark:hover:bg-indigo-900');
        if (btn.dataset.category === currentCategoryFilter) {
            btn.classList.remove('bg-gray-200', 'text-gray-700', 'hover:bg-indigo-200', 'dark:bg-gray-700', 'dark:text-gray-200', 'dark:hover:bg-indigo-900');
            btn.classList.add('bg-indigo-600', 'text-white');
        }
    });

    renderProducts(filteredProducts);
}

function renderProducts(products) {
    if (products.length === 0) {
        productGrid.innerHTML = '<p class="col-span-4 text-center text-gray-500 dark:text-gray-400 p-8">No products found matching your criteria.</p>';
        return;
    }

    productGrid.innerHTML = products.map(product => `
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition duration-300 overflow-hidden flex flex-col">
            <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-cover object-center">
            <div class="p-5 flex-grow flex flex-col justify-between">
                <div>
                    <span class="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">${product.category}</span>
                    <h3 class="text-xl font-bold mt-1 mb-2">${product.title}</h3>
                    <p class="text-gray-700 dark:text-gray-300 text-2xl font-bold">${formatCurrency(product.price)}</p>
                </div>
                <button data-id="${product.id}" class="add-to-cart-btn mt-4 w-full bg-indigo-600 text-white py-2 rounded-full font-semibold hover:bg-indigo-700 transition">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function addToCart(productId) {
    const id = parseInt(productId);
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    const cartItem = cart.find(item => item.id === id);

    if (cartItem) cartItem.quantity++;
    else cart.push({ ...product, quantity: 1 });
    
    updateCart();
}

function removeFromCart(productId) {
    const id = parseInt(productId);
    const cartItemIndex = cart.findIndex(item => item.id === id);

    if (cartItemIndex > -1) {
        const cartItem = cart[cartItemIndex];
        cartItem.quantity--;
        if (cartItem.quantity <= 0) cart.splice(cartItemIndex, 1);
    }

    discountPercent = 0;
    couponFeedback.classList.add('hidden');
    couponInput.value = '';

    updateCart();
}

function openCart() {
    cartModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    updateCart();
}

function closeCart() {
    cartModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function calculateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let total = subtotal + deliveryCharge + shippingCharge;
    let discountAmount = 0;

    if (discountPercent > 0) {
        discountAmount = total * (discountPercent / 100);
        total -= discountAmount;
    }

    return { subtotal, deliveryCharge, shippingCharge, discountAmount, total };
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));

    const totalItems = cart.reduce((count, item) => count + item.quantity, 0);
    cartItemCount.textContent = totalItems;

    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
        emptyCartMsg.classList.remove('hidden');
        checkoutBtn.disabled = true;
    } else {
        emptyCartMsg.classList.add('hidden');
        checkoutBtn.disabled = false;
        cart.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('flex', 'items-center', 'space-x-4', 'p-2', 'bg-gray-100', 'dark:bg-gray-700', 'rounded-lg');
            itemDiv.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="w-16 h-16 rounded-md object-cover">
                <div class="flex-grow">
                    <h4 class="font-semibold text-sm">${item.title}</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-400">${item.quantity} x ${formatCurrency(item.price)}</p>
                    <p class="text-sm font-bold">${formatCurrency(item.price * item.quantity)}</p>
                </div>
                <button data-id="${item.id}" class="remove-from-cart-btn text-red-500 hover:text-red-700 p-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            `;
            cartItemsContainer.appendChild(itemDiv);
        });
    }

    const { subtotal, total, discountAmount } = calculateCartTotals();
    cartSubtotal.textContent = formatCurrency(subtotal);
    cartDelivery.textContent = formatCurrency(deliveryCharge);
    cartShipping.textContent = formatCurrency(shippingCharge);
    cartDiscount.textContent = `-${formatCurrency(discountAmount)}`;
    cartTotal.textContent = formatCurrency(total);

    if (total > userBalance && cart.length > 0) {
        balanceWarning.classList.remove('hidden');
        checkoutBtn.disabled = true;
        checkoutBtn.textContent = 'Insufficient Balance';
    } else if (cart.length > 0) {
        balanceWarning.classList.add('hidden');
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = 'Proceed to Checkout';
    }
}

function updateBalanceDOM() {
    currentBalance.textContent = formatCurrency(userBalance);
    localStorage.setItem('userBalance', userBalance);
    updateCart();
}

function addMoney() {
    const amountToAdd = 10000;
    userBalance += amountToAdd;
    updateBalanceDOM();
    alert(`Successfully added ${formatCurrency(amountToAdd)} to your wallet!`);
}

function applyCoupon() {
    const code = couponInput.value.trim().toUpperCase();
    
    discountPercent = 0;
    couponFeedback.classList.add('hidden');
    
    if (code === 'DISCOUNT20') {
        discountPercent = 20;
        couponFeedback.textContent = 'Coupon applied successfully! 20% discount applied.';
        couponFeedback.classList.remove('hidden');
    } else if (code === 'SMART10') { 
        discountPercent = 10;
        couponFeedback.textContent = 'Coupon applied successfully! 10% discount applied.';
        couponFeedback.classList.remove('hidden');
    } else {
        discountPercent = 0;
        couponFeedback.textContent = 'Invalid coupon code.';
        couponFeedback.classList.remove('hidden');
    }
    
    updateCart();
}

function validateInput(inputEl, errorEl, validatorFn, errorMsg) {
    if (!validatorFn(inputEl.value.trim())) {
        errorEl.textContent = errorMsg;
        return false;
    } else {
        errorEl.textContent = '';
        return true;
    }
}

function isValidEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
}

function handleContactForm(e) {
    e.preventDefault();

    const isNameValid = validateInput(nameInput, nameError, (v) => v.length > 0, 'Please enter your name.');
    const isEmailValid = validateInput(emailInput, emailError, isValidEmail, 'Please enter a valid email address.');
    const isMessageValid = validateInput(messageInput, messageError, (v) => v.length > 10, 'Message must be at least 10 characters.');
    
    if (isNameValid && isEmailValid && isMessageValid) {
        alert('Message sent successfully!');
        contactForm.reset(); 
    }
}

searchBar.addEventListener('input', filterAndSearchProducts);
backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();

    fetchProducts();

    fetch('./data/reviews.json')
        .then(res => res.json())
        .then(data => {
            reviewsData = data;
            initReviewCarousel();
        })
        .catch(err => console.error("Reviews load failed:", err));

    initBanner();
    updateBalanceDOM();
    updateCart();
});

darkModeToggle.addEventListener('click', toggleDarkMode);

mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
mobileNavLinks.forEach(link => link.addEventListener('click', () => mobileMenu.classList.add('hidden')));

openCartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

productGrid.addEventListener('click', e => {
    if (e.target.classList.contains('add-to-cart-btn')) addToCart(e.target.dataset.id);
});

cartItemsContainer.addEventListener('click', e => {
    if (e.target.closest('.remove-from-cart-btn')) {
        const productId = e.target.closest('.remove-from-cart-btn').dataset.id;
        removeFromCart(productId);
    }
});

addMoneyBtn.addEventListener('click', addMoney);
applyCouponBtn.addEventListener('click', applyCoupon);
contactForm.addEventListener('submit', handleContactForm);

bannerPrev.addEventListener('click', () => showBannerSlide(currentBannerSlide - 1, true));
bannerNext.addEventListener('click', () => showBannerSlide(currentBannerSlide + 1, true));

reviewPrev.addEventListener('click', () => showReviewSlide(currentReviewSlide - 1));
reviewNext.addEventListener('click', () => showReviewSlide(currentReviewSlide + 1));