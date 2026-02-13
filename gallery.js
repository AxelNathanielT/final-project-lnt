// Product Gallery JavaScript (Client Portal)
document.addEventListener('DOMContentLoaded', function() {
    // Initialize gallery
    initializeGallery();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize cart
    initializeCart();
    
    // Setup wishlist functionality
    setupWishlist();
    
    // Initialize search
    initializeSearch();
});

let cart = {
    items: [],
    total: 240.00
};

let wishlist = new Set();

const products = [
    {
        id: 1,
        name: 'Tactical Audio X7',
        description: 'Premium noise-cancelling',
        price: 299.00,
        rating: 4.8,
        category: 'Audio',
        image: 'headphones'
    },
    {
        id: 2,
        name: 'Aero Scout v2',
        description: 'Long-range surveillance',
        price: 1249.00,
        rating: 4.9,
        category: 'Security',
        image: 'binoculars'
    },
    {
        id: 3,
        name: 'Guardian Link',
        description: 'Biometric smartwatch',
        price: 149.00,
        rating: 4.7,
        category: 'Wearables',
        image: 'watch'
    },
    {
        id: 4,
        name: 'Eye-in-Sky Cam',
        description: '360° security surveillance',
        price: 159.00,
        originalPrice: 212.00,
        rating: 4.6,
        category: 'Security',
        image: 'camera'
    },
    {
        id: 5,
        name: 'Control Pad Pro',
        description: 'Centralized home control',
        price: 499.00,
        rating: 4.9,
        category: 'Smart Home',
        image: 'tablet'
    },
    {
        id: 6,
        name: 'Fortress Lock',
        description: 'Biometric smart door lock',
        price: 220.00,
        rating: 4.8,
        category: 'Security',
        image: 'lock'
    }
];

function initializeGallery() {
    console.log('Product gallery initialized with', products.length, 'products');
    updateCartDisplay();
}

function setupEventListeners() {
    // Add to Cart buttons
    const addToCartButtons = document.querySelectorAll('.fa-shopping-cart');
    addToCartButtons.forEach(btn => {
        const button = btn.closest('button');
        if (button && button.textContent.includes('Add to Cart')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const card = this.closest('.bg-white');
                const productName = card.querySelector('h3').textContent;
                const price = parseFloat(card.querySelector('.text-2xl').textContent.replace('$', ''));
                addToCart(productName, price);
            });
        }
    });
    
    // Wishlist buttons (heart icons)
    const wishlistButtons = document.querySelectorAll('.fa-heart');
    wishlistButtons.forEach(btn => {
        const button = btn.closest('button');
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const card = this.closest('.bg-white');
            const productName = card.querySelector('h3').textContent;
            toggleWishlist(productName, this);
        });
    });
    
    // Details buttons
    const detailButtons = document.querySelectorAll('button');
    detailButtons.forEach(btn => {
        if (btn.textContent.trim() === 'Details') {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const card = this.closest('.bg-white');
                const productName = card.querySelector('h3').textContent;
                showProductDetails(productName);
            });
        }
    });
    
    // Category filter
    const categoryFilter = document.querySelectorAll('select')[0];
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterByCategory);
    }
    
    // Sort filter
    const sortFilter = document.querySelectorAll('select')[1];
    if (sortFilter) {
        sortFilter.addEventListener('change', sortProducts);
    }
    
    // Cart button in header
    const cartButton = document.querySelector('.bg-blue-600.text-white');
    if (cartButton && cartButton.querySelector('.fa-shopping-cart')) {
        cartButton.addEventListener('click', openCart);
    }
    
    // Featured banner buttons
    const viewDetailsBtn = document.querySelector('.bg-blue-600');
    if (viewDetailsBtn) {
        viewDetailsBtn.addEventListener('click', () => showProductDetails('Sentinel X1 System'));
    }
}

function initializeCart() {
    // Load cart from localStorage
    const savedCart = localStorage.getItem('praetorian_cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartDisplay();
    }
}

function setupWishlist() {
    // Load wishlist from localStorage
    const savedWishlist = localStorage.getItem('praetorian_wishlist');
    if (savedWishlist) {
        wishlist = new Set(JSON.parse(savedWishlist));
        updateWishlistDisplay();
    }
}

function initializeSearch() {
    const searchInput = document.querySelector('input[placeholder*="Search for products"]');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function(e) {
            const searchTerm = e.target.value.toLowerCase();
            searchProducts(searchTerm);
        }, 300));
    }
}

function addToCart(productName, price) {
    const existingItem = cart.items.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.items.push({
            name: productName,
            price: price,
            quantity: 1
        });
    }
    
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Save to localStorage
    localStorage.setItem('praetorian_cart', JSON.stringify(cart));
    
    updateCartDisplay();
    showNotification(`${productName} added to cart!`, 'success');
    
    // Animate cart button
    const cartButton = document.querySelector('.fa-shopping-cart').closest('button');
    cartButton.classList.add('animate-bounce');
    setTimeout(() => cartButton.classList.remove('animate-bounce'), 500);
}

function updateCartDisplay() {
    const cartButton = document.querySelector('.fa-shopping-cart').closest('button');
    if (cartButton) {
        const priceSpan = cartButton.querySelector('span');
        if (priceSpan) {
            priceSpan.textContent = `$${cart.total.toFixed(2)}`;
        }
    }
}

function toggleWishlist(productName, button) {
    const icon = button.querySelector('i');
    
    if (wishlist.has(productName)) {
        wishlist.delete(productName);
        icon.classList.remove('fas');
        icon.classList.add('far');
        button.classList.remove('text-red-600');
        showNotification(`${productName} removed from wishlist`, 'info');
    } else {
        wishlist.add(productName);
        icon.classList.remove('far');
        icon.classList.add('fas');
        button.classList.add('text-red-600');
        showNotification(`${productName} added to wishlist!`, 'success');
    }
    
    // Save to localStorage
    localStorage.setItem('praetorian_wishlist', JSON.stringify([...wishlist]));
}

function updateWishlistDisplay() {
    const wishlistButtons = document.querySelectorAll('.fa-heart');
    wishlistButtons.forEach(btn => {
        const button = btn.closest('button');
        const card = button.closest('.bg-white');
        const productName = card.querySelector('h3').textContent;
        
        if (wishlist.has(productName)) {
            btn.classList.remove('far');
            btn.classList.add('fas');
            button.classList.add('text-red-600');
        }
    });
}

function showProductDetails(productName) {
    showNotification(`Loading details for ${productName}...`, 'info');
    console.log('Show product details:', productName);
    // Modal with product details would open here
}

function filterByCategory() {
    const categoryFilter = document.querySelectorAll('select')[0];
    const selectedCategory = categoryFilter.value;
    
    const productCards = document.querySelectorAll('.grid .bg-white');
    
    productCards.forEach(card => {
        if (selectedCategory === 'All Categories') {
            card.style.display = '';
        } else {
            // In a real app, you'd check the product's category
            card.style.display = '';
        }
    });
    
    console.log('Filtered by category:', selectedCategory);
}

function sortProducts() {
    const sortFilter = document.querySelectorAll('select')[1];
    const selectedSort = sortFilter.value;
    
    console.log('Sorting by:', selectedSort);
    showNotification(`Sorting by ${selectedSort}...`, 'info');
    // Sort logic would go here
}

function searchProducts(searchTerm) {
    const productCards = document.querySelectorAll('.grid .bg-white');
    let visibleCount = 0;
    
    productCards.forEach(card => {
        const productName = card.querySelector('h3').textContent.toLowerCase();
        const description = card.querySelector('p').textContent.toLowerCase();
        
        if (productName.includes(searchTerm) || description.includes(searchTerm)) {
            card.style.display = '';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    console.log(`Found ${visibleCount} products matching "${searchTerm}"`);
}

function openCart() {
    if (cart.items.length === 0) {
        showNotification('Your cart is empty', 'info');
        return;
    }
    
    console.log('Opening cart with', cart.items.length, 'items');
    showNotification('Opening cart...', 'info');
    // Cart modal/page would open here
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const bgColor = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
        warning: 'bg-yellow-500'
    }[type] || 'bg-blue-500';
    
    notification.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ${bgColor} text-white flex items-center gap-2 animate-slide-up`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Utility: Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Product card hover effects
function addCardHoverEffects() {
    const cards = document.querySelectorAll('.grid .bg-white');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
            this.style.transition = 'transform 0.3s ease';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// Initialize card effects
addCardHoverEffects();

console.log('%cPraetorian Product Gallery', 'color: #3B82F6; font-size: 18px; font-weight: bold;');
console.log(`%c${products.length} products available`, 'color: #6B7280;');
console.log(`%cCart total: $${cart.total.toFixed(2)}`, 'color: #10B981;');