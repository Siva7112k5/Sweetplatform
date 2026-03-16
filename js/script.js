// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });
}

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Update cart count
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Add to cart functionality
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-to-cart')) {
        const button = e.target;
        const menuItem = button.closest('.menu-item');
        
        if (menuItem) {
            const itemId = menuItem.dataset.id;
            const itemName = menuItem.querySelector('h3').textContent.replace('🌱', '').trim();
            const weightSelect = menuItem.querySelector('.weight-select');
            const weight = weightSelect.options[weightSelect.selectedIndex].text;
            const weightValue = weightSelect.value;
            const basePrice = parseInt(weightSelect.options[weightSelect.selectedIndex].dataset.price);
            const itemImage = menuItem.querySelector('img') ? menuItem.querySelector('img').src : '';
            
            // Check if item already in cart
            const existingItem = cart.find(item => 
                item.id === itemId && item.weight === weightValue
            );
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: itemId,
                    name: itemName,
                    weight: weightValue,
                    weightText: weight,
                    price: basePrice,
                    image: itemImage,
                    quantity: 1
                });
            }
            
            // Save to localStorage
            localStorage.setItem('cart', JSON.stringify(cart));
            
            // Update cart count
            updateCartCount();
            
            // Show animation
            button.textContent = 'Added! ✓';
            button.style.background = '#D2691E';
            setTimeout(() => {
                button.textContent = 'Add to Cart';
                button.style.background = '';
            }, 1000);
            
            // Show notification
            showNotification('Item added to cart!');
        }
    }
});

// Update price when weight changes
document.addEventListener('change', (e) => {
    if (e.target.classList.contains('weight-select')) {
        const select = e.target;
        const priceElement = select.closest('.item-details').querySelector('.price');
        const selectedOption = select.options[select.selectedIndex];
        const price = selectedOption.dataset.price;
        priceElement.textContent = `₹${price}`;
    }
});

// Notification function
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Filter menu items
const filterButtons = document.querySelectorAll('.filter-btn');
const menuItems = document.querySelectorAll('.menu-item');

if (filterButtons.length > 0) {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filter = button.dataset.filter;
            
            menuItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 10);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Cart page functionality
function renderCartPage() {
    const cartContainer = document.querySelector('.cart-items');
    const subtotalElement = document.querySelector('.subtotal');
    const deliveryFee = 40;
    const totalElement = document.querySelector('.total-amount');
    
    if (cartContainer) {
        if (cart.length === 0) {
            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <a href="menu.html" class="btn btn-primary">Browse Menu</a>
                </div>
            `;
            if (subtotalElement) subtotalElement.textContent = '₹0';
            if (totalElement) totalElement.textContent = '₹0';
            return;
        }
        
        let cartHTML = '';
        let subtotal = 0;
        
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            cartHTML += `
                <div class="cart-item" data-index="${index}">
                    <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${item.name}">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>${item.weightText || ''}</p>
                    </div>
                    <div class="cart-item-price">₹${itemTotal}</div>
                    <div class="cart-item-actions">
                        <button class="quantity-btn minus" data-index="${index}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-index="${index}">+</button>
                        <i class="fas fa-trash remove-item" data-index="${index}"></i>
                    </div>
                </div>
            `;
        });
        
        cartContainer.innerHTML = cartHTML;
        
        const total = subtotal + deliveryFee;
        
        if (subtotalElement) subtotalElement.textContent = `₹${subtotal}`;
        if (totalElement) totalElement.textContent = `₹${total}`;
        
        // Add event listeners for cart actions
        attachCartActions();
    }
}

// Attach cart action listeners
function attachCartActions() {
    // Plus button
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            cart[index].quantity += 1;
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCartPage();
            updateCartCount();
        });
    });
    
    // Minus button
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            } else {
                cart.splice(index, 1);
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCartPage();
            updateCartCount();
        });
    });
    
    // Remove button
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            cart.splice(index, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCartPage();
            updateCartCount();
            showNotification('Item removed from cart');
        });
    });
}

// ==================== CHECKOUT MODAL ====================

const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');

// Close modal function
function closeCheckoutModal() {
    if (checkoutModal) {
        checkoutModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty!');
            return;
        }
        
        // Check if user is logged in
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (!isLoggedIn) {
            showNotification('Please login to checkout');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }
        
        // Calculate totals
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryFee = 40;
        const total = subtotal + deliveryFee;
        
        // Update modal with correct totals
        const modalSubtotal = document.getElementById('modalSubtotal');
        const modalTotal = document.getElementById('modalTotal');
        
        if (modalSubtotal) modalSubtotal.textContent = `₹${subtotal}`;
        if (modalTotal) modalTotal.textContent = `₹${total}`;
        
        // Show modal
        if (checkoutModal) {
            checkoutModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    });
}

// Close modal when clicking X
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('close-modal')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }
    
    // Cancel button in checkout modal
    if (e.target.classList.contains('cancel-btn')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Checkout form submission
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('fullName').value;
        const phoneNumber = document.getElementById('phoneNumber').value;
        const address = document.getElementById('address').value;
        const paymentMethod = document.getElementById('paymentMethod').value;
        
        // Validate phone number (exactly 10 digits)
        if (!/^\d{10}$/.test(phoneNumber)) {
            showNotification('Please enter a valid 10-digit phone number');
            return;
        }
        
        // Calculate total
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryFee = 40;
        const total = subtotal + deliveryFee;
        
        // Generate order number
        const orderNumber = 'SWT' + Date.now().toString().slice(-8);
        
        // Get all orders from localStorage
        let allOrders = JSON.parse(localStorage.getItem('allOrders')) || [];
        
        // Create order object
        const orderDetails = {
            orderNumber,
            fullName,
            phoneNumber,
            address,
            paymentMethod,
            subtotal,
            deliveryFee,
            total,
            items: cart,
            date: new Date().toISOString(),
            status: 'pending'
        };
        
        // Add to orders array
        allOrders.unshift(orderDetails);
        
        // Save to localStorage
        localStorage.setItem('lastOrder', JSON.stringify(orderDetails));
        localStorage.setItem('allOrders', JSON.stringify(allOrders));
        
        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        
        // Close modal
        if (checkoutModal) {
            checkoutModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        
        // Show success message
        showNotification('Order placed successfully!');
        
        // Redirect to confirmation page after 1 second
        setTimeout(() => {
            window.location.href = 'confirmation.html';
        }, 1000);
    });
}

// ==================== CONFIRMATION PAGE ====================

function loadConfirmationPage() {
    const lastOrder = JSON.parse(localStorage.getItem('lastOrder'));
    
    if (!lastOrder) {
        window.location.href = 'index.html';
        return;
    }
    
    // Set order details
    const orderNumberEl = document.getElementById('orderNumber');
    const confirmNameEl = document.getElementById('confirmName');
    const confirmPhoneEl = document.getElementById('confirmPhone');
    const confirmAddressEl = document.getElementById('confirmAddress');
    const confirmPaymentEl = document.getElementById('confirmPayment');
    const confirmTotalEl = document.getElementById('confirmTotal');
    
    if (orderNumberEl) orderNumberEl.textContent = lastOrder.orderNumber;
    if (confirmNameEl) confirmNameEl.textContent = lastOrder.fullName;
    if (confirmPhoneEl) confirmPhoneEl.textContent = lastOrder.phoneNumber;
    if (confirmAddressEl) confirmAddressEl.textContent = lastOrder.address;
    if (confirmPaymentEl) confirmPaymentEl.textContent = lastOrder.paymentMethod;
    if (confirmTotalEl) confirmTotalEl.textContent = `₹${lastOrder.total}`;
    
    // Display ordered items
    const itemsList = document.getElementById('itemsList');
    if (itemsList && lastOrder.items) {
        let itemsHTML = '';
        lastOrder.items.forEach(item => {
            itemsHTML += `
                <div class="order-item">
                    <span>${item.name} x${item.quantity}</span>
                    <span>₹${item.price * item.quantity}</span>
                </div>
            `;
        });
        itemsList.innerHTML = itemsHTML;
    }
}

// ==================== ORDERS PAGE ====================

function loadOrdersPage() {
    const ordersList = document.getElementById('ordersList');
    const allOrders = JSON.parse(localStorage.getItem('allOrders')) || [];
    
    if (!ordersList) return;
    
    if (allOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="no-orders">
                <i class="fas fa-box-open"></i>
                <h3>No orders yet</h3>
                <p>Looks like you haven't placed any orders yet.</p>
                <a href="menu.html" class="btn btn-primary">Start Shopping</a>
            </div>
        `;
        return;
    }
    
    let ordersHTML = '';
    allOrders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Status colors
        const statusClass = order.status === 'pending' ? 'status-pending' : 
                           order.status === 'delivered' ? 'status-delivered' : 'status-cancelled';
        
        ordersHTML += `
            <div class="order-card" data-order='${JSON.stringify(order).replace(/'/g, "&apos;")}'>
                <div class="order-header">
                    <span class="order-id">${order.orderNumber}</span>
                    <span class="order-status ${statusClass}">${order.status.toUpperCase()}</span>
                </div>
                <div class="order-date">${date}</div>
                <div class="order-items-preview">
                    ${order.items.slice(0, 3).map(item => `
                        <div>${item.name} x${item.quantity}</div>
                    `).join('')}
                    ${order.items.length > 3 ? `<div>+${order.items.length - 3} more</div>` : ''}
                </div>
                <div class="order-total">
                    <span>Total:</span>
                    <span>₹${order.total}</span>
                </div>
                <button class="view-details-btn" onclick="viewOrderDetails('${order.orderNumber}')">View Details</button>
            </div>
        `;
    });
    
    ordersList.innerHTML = ordersHTML;
}

// View order details
function viewOrderDetails(orderNumber) {
    const allOrders = JSON.parse(localStorage.getItem('allOrders')) || [];
    const order = allOrders.find(o => o.orderNumber === orderNumber);
    
    if (!order) return;
    
    const modal = document.getElementById('orderDetailsModal');
    const modalBody = document.getElementById('orderDetailsBody');
    
    if (!modal || !modalBody) return;
    
    const date = new Date(order.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    let itemsHTML = '';
    order.items.forEach(item => {
        itemsHTML += `
            <div class="order-item">
                <span>${item.name} x${item.quantity}</span>
                <span>₹${item.price * item.quantity}</span>
            </div>
        `;
    });
    
    const statusClass = order.status === 'pending' ? 'status-pending' : 
                       order.status === 'delivered' ? 'status-delivered' : 'status-cancelled';
    
    modalBody.innerHTML = `
        <div class="order-details">
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Name:</strong> ${order.fullName}</p>
            <p><strong>Phone:</strong> ${order.phoneNumber}</p>
            <p><strong>Address:</strong> ${order.address}</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
            <p><strong>Status:</strong> <span class="order-status ${statusClass}">${order.status.toUpperCase()}</span></p>
            
            <h4 style="margin: 1rem 0 0.5rem;">Items:</h4>
            <div class="items-list" style="max-height: 200px; overflow-y: auto; background: var(--dark-cream); padding: 1rem; border-radius: 8px;">
                ${itemsHTML}
            </div>
            
            <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--dark-cream);">
                <p><strong>Subtotal:</strong> ₹${order.subtotal}</p>
                <p><strong>Delivery Fee:</strong> ₹${order.deliveryFee}</p>
                <p style="font-size: 1.2rem; color: var(--primary-chocolate);"><strong>Total:</strong> ₹${order.total}</p>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Order filter
const orderFilterBtns = document.querySelectorAll('.orders-filter .filter-btn');
if (orderFilterBtns.length > 0) {
    orderFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            orderFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.dataset.filter;
            const allOrders = JSON.parse(localStorage.getItem('allOrders')) || [];
            const ordersList = document.getElementById('ordersList');
            
            if (!ordersList) return;
            
            if (filter === 'all') {
                loadOrdersPage();
                return;
            }
            
            const filteredOrders = allOrders.filter(order => order.status === filter);
            
            if (filteredOrders.length === 0) {
                ordersList.innerHTML = `
                    <div class="no-orders">
                        <i class="fas fa-box-open"></i>
                        <h3>No ${filter} orders</h3>
                        <p>You don't have any ${filter} orders yet.</p>
                    </div>
                `;
                return;
            }
            
            let ordersHTML = '';
            filteredOrders.forEach(order => {
                const date = new Date(order.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                const statusClass = order.status === 'pending' ? 'status-pending' : 
                                   order.status === 'delivered' ? 'status-delivered' : 'status-cancelled';
                
                ordersHTML += `
                    <div class="order-card" data-order='${JSON.stringify(order).replace(/'/g, "&apos;")}'>
                        <div class="order-header">
                            <span class="order-id">${order.orderNumber}</span>
                            <span class="order-status ${statusClass}">${order.status.toUpperCase()}</span>
                        </div>
                        <div class="order-date">${date}</div>
                        <div class="order-items-preview">
                            ${order.items.slice(0, 3).map(item => `
                                <div>${item.name} x${item.quantity}</div>
                            `).join('')}
                            ${order.items.length > 3 ? `<div>+${order.items.length - 3} more</div>` : ''}
                        </div>
                        <div class="order-total">
                            <span>Total:</span>
                            <span>₹${order.total}</span>
                        </div>
                        <button class="view-details-btn" onclick="viewOrderDetails('${order.orderNumber}')">View Details</button>
                    </div>
                `;
            });
            
            ordersList.innerHTML = ordersHTML;
        });
    });
}

// ==================== LOGIN / REGISTER ====================

// Login form submission
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        // Simple validation
        if (username && password) {
            showNotification('Login successful! Redirecting...');
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', username);
            updateLoginStatus();
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
    });
}

// Register form submission
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const phone = document.getElementById('register-phone').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm').value;
        
        if (password !== confirmPassword) {
            showNotification('Passwords do not match!');
            return;
        }
        
        if (name && email && phone && password) {
            showNotification('Registration successful! Please login.');
            localStorage.setItem('userData', JSON.stringify({ name, email, phone }));
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }
    });
}

// ==================== LOGOUT FUNCTIONALITY ====================

const logoutBtn = document.getElementById('logoutBtn');
const loginNavBtn = document.getElementById('loginNavBtn');

function updateLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (logoutBtn && loginNavBtn) {
        if (isLoggedIn) {
            loginNavBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';
            const username = localStorage.getItem('username') || 'Account';
            logoutBtn.textContent = `Logout (${username})`;
        } else {
            loginNavBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
        }
    }
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        updateLoginStatus();
        showNotification('Logged out successfully');
        
        // Redirect to home page if on protected page
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'cart.html' || currentPage === 'tracking.html' || currentPage === 'confirmation.html' || currentPage === 'orders.html') {
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
    });
}

// ==================== ORDER TRACKING ====================

const trackForm = document.getElementById('track-form');
const orderStatus = document.querySelector('.order-status');

if (trackForm) {
    trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const phone = document.getElementById('phone').value;
        const orderId = document.getElementById('order-id').value;
        
        if (username && phone && orderId) {
            // Show order status
            if (orderStatus) orderStatus.style.display = 'block';
            
            // Update delivery address from last order if available
            const lastOrder = JSON.parse(localStorage.getItem('lastOrder'));
            const deliveryAddress = document.getElementById('deliveryAddress');
            if (deliveryAddress && lastOrder && lastOrder.phoneNumber === phone) {
                deliveryAddress.textContent = lastOrder.address;
            }
            
            // Initialize map
            initMap();
            
            // Show delivery partner
            const deliveryPartner = document.getElementById('deliveryPartner');
            if (deliveryPartner) deliveryPartner.style.display = 'flex';
            
            // Simulate order tracking
            const steps = document.querySelectorAll('.step');
            steps.forEach((step, index) => {
                setTimeout(() => {
                    step.classList.add('completed');
                    if (index < steps.length - 1) {
                        steps[index + 1].classList.add('active');
                    }
                    
                    // Update status messages
                    if (index === 1) {
                        showNotification('Your order is being prepared');
                    } else if (index === 2) {
                        showNotification('Your order is out for delivery');
                    } else if (index === 3) {
                        showNotification('Order delivered! Enjoy your sweets');
                    }
                }, (index + 1) * 3000);
            });
            
            showNotification('Order found! Tracking started.');
        }
    });
}

// Initialize map function
function initMap() {
    const mapContainer = document.getElementById('map');
    if (mapContainer && !mapContainer._leaflet_id && typeof L !== 'undefined') {
        // Default location (Mumbai)
        const map = L.map('map').setView([19.0760, 72.8777], 13);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        
        // Add markers for shop and delivery location
        const shopIcon = L.divIcon({
            className: 'custom-div-icon',
            html: '<div style="background-color: #8B4513; width: 20px; height: 20px; border-radius: 50%; border: 3px solid #FFF8E7;"></div>',
            iconSize: [20, 20]
        });
        
        const deliveryIcon = L.divIcon({
            className: 'custom-div-icon',
            html: '<div style="background-color: #D2691E; width: 20px; height: 20px; border-radius: 50%; border: 3px solid #FFF8E7;"></div>',
            iconSize: [20, 20]
        });
        
        // Shop location
        L.marker([19.0760, 72.8777], { icon: shopIcon })
            .bindPopup('SweetDelight Shop')
            .addTo(map);
        
        // Delivery location (slightly offset for demo)
        L.marker([19.0860, 72.8877], { icon: deliveryIcon })
            .bindPopup('Your Delivery Location')
            .addTo(map);
        
        // Draw route line
        const latlngs = [
            [19.0760, 72.8777],
            [19.0810, 72.8827],
            [19.0860, 72.8877]
        ];
        
        L.polyline(latlngs, { color: '#8B4513', weight: 4 }).addTo(map);
        
        // Add moving delivery icon
        let step = 0;
        const deliveryVehicle = L.marker(latlngs[0], {
            icon: L.divIcon({
                className: 'custom-div-icon',
                html: '<div style="background-color: #D2691E; width: 15px; height: 15px; border-radius: 50%; border: 2px solid #FFF8E7; animation: pulse 1s ease infinite;"></div>',
                iconSize: [15, 15]
            })
        }).addTo(map);
        
        const interval = setInterval(() => {
            step++;
            if (step < latlngs.length) {
                deliveryVehicle.setLatLng(latlngs[step]);
            } else {
                clearInterval(interval);
            }
        }, 3000);
    }
}

// ==================== INITIALIZATION ====================

// Highlight active nav link
function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    setActiveNavLink();
    updateLoginStatus();
    
    // Render cart page if on cart page
    if (window.location.pathname.includes('cart.html')) {
        renderCartPage();
    }
    
    // Load confirmation page if on confirmation page
    if (window.location.pathname.includes('confirmation.html')) {
        loadConfirmationPage();
    }
    
    // Load orders page if on orders page
    if (window.location.pathname.includes('orders.html')) {
        loadOrdersPage();
    }
    
    // Check URL parameters for category filter
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        const filterBtn = document.querySelector(`[data-filter="${category}"]`);
        if (filterBtn) {
            filterBtn.click();
        }
    }
    
    // Initialize map if on tracking page
    if (window.location.pathname.includes('tracking.html')) {
        setTimeout(() => {
            if (document.getElementById('map') && !document.getElementById('map')._leaflet_id && typeof L !== 'undefined') {
                initMap();
            }
        }, 500);
    }
    
    // Add click handlers for all close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Add click handlers for cancel buttons
    document.querySelectorAll('.cancel-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    });
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.section-title, .offer-card, .category-card, .menu-item').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
});