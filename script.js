// JavaScript for MARC PEREZ - Shopping Cart & WhatsApp Order System

// =====================
// BASE DE DONNÉES (localStorage)
// =====================

// Initialize cart from localStorage or empty array
let cart = JSON.parse(localStorage.getItem('marcPerezCart')) || [];

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('marcPerezCart', JSON.stringify(cart));
    updateCartUI();
}

// =====================
// FONCTIONS DU PANIER
// =====================

// Add item to cart
function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    saveCart();
    showNotification(`${name} ajouté au panier!`);
}

// Remove item from cart
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
}

// Update item quantity
function updateQuantity(name, change) {
    const item = cart.find(item => item.name === name);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(name);
        } else {
            saveCart();
        }
    }
}

// Calculate total
function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// =====================
// INTERFACE UTILISATEUR
// =====================

// Toggle Dark/Light Theme
function toggleTheme() {
    const body = document.body;
    const themeToggle = document.getElementById('themeToggle');
    
    // Toggle dark mode class
    body.classList.toggle('dark-mode');
    
    // Save preference to localStorage
    const isDarkMode = body.classList.contains('dark-mode');
    localStorage.setItem('marcPerezDarkMode', isDarkMode);
    
    // Update icon
    if (isDarkMode) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

// Load saved theme on page load
function loadTheme() {
    const isDarkMode = localStorage.getItem('marcPerezDarkMode') === 'true';
    const themeToggle = document.getElementById('themeToggle');
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
}

// Toggle cart panel
function toggleCart() {
    const cartPanel = document.getElementById('cartPanel');
    cartPanel.classList.toggle('active');
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    // Update count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update total
    cartTotal.textContent = `€${getCartTotal().toLocaleString()}`;
    
    // Update items list
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">€${item.price.toLocaleString()}</p>
                </div>
                <div class="cart-item-controls">
                    <button onclick="updateQuantity('${item.name}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${item.name}', 1)">+</button>
                    <button onclick="removeFromCart('${item.name}')" class="remove-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// =====================
// COMMANDE WHATSAPP
// =====================

// Checkout via WhatsApp
function checkout() {
    if (cart.length === 0) {
        alert('Votre panier est vide!');
        return;
    }
    
    // Generate WhatsApp message
    let message = '🕐 *Nouvelle Commande MARC PEREZ*\n\n';
    message += '━━━━━━━━━━━━━━━━━━━━━━\n';
    message += '*Articles commandés:*\n';
    
    cart.forEach(item => {
        message += `• ${item.name}\n`;
        message += `  Quantité: ${item.quantity} | Prix: €${(item.price * item.quantity).toLocaleString()}\n`;
    });
    
    message += '━━━━━━━━━━━━━━━━━━━━━━\n';
    message += `*Total: €${getCartTotal().toLocaleString()}*\n\n`;
    message += '*Mode de paiement:* Paiement à la livraison\n\n';
    message += 'Merci pour votre commande!';
    
    // Encode message for WhatsApp
    const encodedMessage = encodeURIComponent(message);
    
    // WhatsApp number for Cameroon (+237)
    const whatsappNumber = '237675091499';
    
    // Open WhatsApp
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
    
    // Clear cart after order
    // cart = [];
    // saveCart();
    toggleCart();
}

// Submit order from contact form
function submitOrder(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const notes = document.getElementById('notes').value;
    
    // Get cart items or use custom order
    let orderItems = [];
    if (cart.length > 0) {
        orderItems = cart;
    } else {
        // If cart is empty, ask for product details
        const product = prompt('Quelle montre souhaitez-vous commander?');
        if (!product) {
            alert('Veuillez spécifier le produit!');
            return;
        }
        const price = prompt('Prix de la montre?');
        orderItems = [{ name: product, quantity: 1, price: parseInt(price) || 0 }];
    }
    
    // Generate WhatsApp message
    let message = '🕐 *Nouvelle Commande MARC PEREZ*\n\n';
    message += '━━━━━━━━━━━━━━━━━━━━━━\n';
    message += '*Informations Client:*\n';
    message += `Nom: ${name}\n`;
    message += `Email: ${email}\n`;
    message += `Téléphone: ${phone}\n`;
    message += `Adresse: ${address}\n`;
    if (notes) message += `Notes: ${notes}\n`;
    message += '━━━━━━━━━━━━━━━━━━━━━━\n';
    message += '*Articles commandés:*\n';
    
    orderItems.forEach(item => {
        message += `• ${item.name}\n`;
        message += `  Quantité: ${item.quantity} | Prix: €${(item.price * item.quantity).toLocaleString()}\n`;
    });
    
    message += '━━━━━━━━━━━━━━━━━━━━━━\n';
    message += `*Total: €${getCartTotal().toLocaleString()}*\n\n`;
    message += '*Mode de paiement:* Paiement à la livraison\n\n';
    message += 'Merci pour votre commande!';
    
    // Encode message for WhatsApp
    const encodedMessage = encodeURIComponent(message);
    
    // WhatsApp number for Cameroon (+237)
    const whatsappNumber = '237675091499';
    
    // Open WhatsApp
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
    
    // Show success message
    alert('Commande envoyée! Vous allez être redirigé vers WhatsApp.');
    
    // Reset form
    document.getElementById('orderForm').reset();
}

// =====================
// AUTRES FONCTIONNALITÉS
// =====================

document.addEventListener('DOMContentLoaded', function() {
    // Update cart UI on page load
    updateCartUI();
    
    // Load saved theme
    loadTheme();
    
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Filter functionality for collection page
    const categoryFilter = document.getElementById('category');
    const priceFilter = document.getElementById('price');
    
    if (categoryFilter && priceFilter) {
        const watchItems = document.querySelectorAll('.watch-item');
        
        function filterWatches() {
            const categoryValue = categoryFilter.value;
            const priceValue = priceFilter.value;
            
            watchItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                const itemPrice = parseInt(item.getAttribute('data-price'));
                
                let categoryMatch = categoryValue === 'all' || itemCategory === categoryValue;
                let priceMatch = true;
                
                if (priceValue === 'under1000') {
                    priceMatch = itemPrice < 1000;
                } else if (priceValue === '1000-2000') {
                    priceMatch = itemPrice >= 1000 && itemPrice <= 2000;
                } else if (priceValue === 'over2000') {
                    priceMatch = itemPrice > 2000;
                }
                
                if (categoryMatch && priceMatch) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        }
        
        categoryFilter.addEventListener('change', filterWatches);
        priceFilter.addEventListener('change', filterWatches);
    }

    // Parallax effect for hero section
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            hero.style.backgroundPositionY = rate + 'px';
        });
    }

    // Lazy loading for images
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('load', function() {
            this.style.opacity = '1';
        });
        if (img.complete) {
            img.style.opacity = '1';
        }
    });

    // Mobile menu toggle
    function initMobileMenu() {
        const menuToggle = document.createElement('button');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        menuToggle.className = 'menu-toggle';
        menuToggle.style.display = 'none';
        
        const navContainer = document.querySelector('.nav-container');
        if (navContainer) {
            navContainer.appendChild(menuToggle);
            
            menuToggle.addEventListener('click', function() {
                const navMenu = document.querySelector('.nav-menu');
                navMenu.classList.toggle('active');
            });
            
            function checkMobile() {
                if (window.innerWidth <= 768) {
                    menuToggle.style.display = 'block';
                } else {
                    menuToggle.style.display = 'none';
                    const navMenu = document.querySelector('.nav-menu');
                    navMenu.classList.remove('active');
                }
            }
            
            checkMobile();
            window.addEventListener('resize', checkMobile);
        }
    }
    
    initMobileMenu();
});

// Close cart panel when clicking outside
document.addEventListener('click', function(e) {
    const cartPanel = document.getElementById('cartPanel');
    const cartIcon = document.querySelector('.cart-icon');
    
    if (cartPanel && cartPanel.classList.contains('active')) {
        if (!cartPanel.contains(e.target) && !cartIcon.contains(e.target)) {
            cartPanel.classList.remove('active');
        }
    }
});
