// Products Management JavaScript with Full CRUD
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Sample products data
let productsData = [
    {
        id: 1,
        name: 'Praetorian Smart Watch Gen 2',
        sku: 'PR-SW-0239-08',
        category: 'Electronics',
        price: 329.00,
        stock: 250,
        status: 'In Stock',
        dateAdded: 'Oct 14, 2023',
        icon: 'watch',
        iconColor: 'bg-purple-100 text-purple-600'
    },
    {
        id: 2,
        name: 'Noise Cancelling Headphones',
        sku: 'PR-ANC-0013-09',
        category: 'Audio',
        price: 149.50,
        stock: 12,
        status: 'Low Stock',
        dateAdded: 'Oct 23, 2023',
        icon: 'headphones',
        iconColor: 'bg-blue-100 text-blue-600'
    },
    {
        id: 3,
        name: 'Minimalist Cotton Shoes',
        sku: 'PR-MIN-7020-B',
        category: 'Apparel',
        price: 89.99,
        stock: 845,
        status: 'In Stock',
        dateAdded: 'Oct 25, 2023',
        icon: 'shoe-prints',
        iconColor: 'bg-green-100 text-green-600'
    },
    {
        id: 4,
        name: 'Lumina Desk Lamp',
        sku: 'PR-LMP-8322-W',
        category: 'Home & Office',
        price: 45.00,
        stock: 0,
        status: 'Out of Stock',
        dateAdded: 'Oct 18, 2023',
        icon: 'lightbulb',
        iconColor: 'bg-yellow-100 text-yellow-600'
    },
    {
        id: 5,
        name: 'Praetorian Elite Watch',
        sku: 'PR-EW-7022-18',
        category: 'Electronics',
        price: 499.00,
        stock: 8,
        status: 'Low Stock',
        dateAdded: 'Oct 12, 2023',
        icon: 'watch',
        iconColor: 'bg-purple-100 text-purple-600'
    },
    {
        id: 6,
        name: 'Retro Instant Camera',
        sku: 'PR-CAM-0328-RD',
        category: 'Electronics',
        price: 129.00,
        stock: 84,
        status: 'In Stock',
        dateAdded: 'Oct 10, 2023',
        icon: 'camera',
        iconColor: 'bg-blue-100 text-blue-600'
    },
    {
        id: 7,
        name: 'Air Flow Runners',
        sku: 'PR-AFR-0920-GRY',
        category: 'Apparel',
        price: 110.00,
        stock: 315,
        status: 'In Stock',
        dateAdded: 'Oct 08, 2023',
        icon: 'running',
        iconColor: 'bg-gray-100 text-gray-600'
    }
];

let filteredProducts = [...productsData];
let currentEditId = null;
let currentDeleteId = null;
let currentPage = 1;
const productsPerPage = 5;

function initializeApp() {
    loadProductsFromStorage();
    setupEventListeners();
    renderProducts();
    updatePagination();
}

function loadProductsFromStorage() {
    const stored = localStorage.getItem('praetorian_products');
    if (stored) {
        productsData = JSON.parse(stored);
        filteredProducts = [...productsData];
    }
}

function saveProductsToStorage() {
    localStorage.setItem('praetorian_products', JSON.stringify(productsData));
}

function setupEventListeners() {
    // Add product button (both in header)
    const addButtons = document.querySelectorAll('.bg-blue-600');
    addButtons.forEach(btn => {
        if (btn.textContent.includes('Add Product')) {
            btn.addEventListener('click', openAddModal);
        }
    });
    
    // Export button
    const exportButtons = document.querySelectorAll('.fa-download');
    exportButtons.forEach(btn => {
        const button = btn.closest('button');
        if (button && button.textContent.includes('Export')) {
            button.addEventListener('click', exportProducts);
        }
    });
    
    // Search
    const searchInput = document.querySelector('input[placeholder*="Search by product"]');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    // Category filter
    const categoryFilter = document.querySelectorAll('select')[0];
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }
    
    // Status filter
    const statusFilter = document.querySelectorAll('select')[1];
    if (statusFilter) {
        statusFilter.addEventListener('change', applyFilters);
    }
    
    // Modal close buttons
    const closeModal = document.getElementById('closeProductModal');
    const cancelBtn = document.getElementById('cancelProductBtn');
    if (closeModal) closeModal.addEventListener('click', closeProductModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeProductModal);
    
    // Form submission
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Delete modal buttons
    const cancelDelete = document.getElementById('cancelDeleteProduct');
    const confirmDelete = document.getElementById('confirmDeleteProduct');
    if (cancelDelete) cancelDelete.addEventListener('click', closeDeleteModal);
    if (confirmDelete) confirmDelete.addEventListener('click', handleDelete);
    
    // Close modals on background click
    const productModal = document.getElementById('productModal');
    if (productModal) {
        productModal.addEventListener('click', function(e) {
            if (e.target === this) closeProductModal();
        });
    }
    
    const deleteModal = document.getElementById('deleteProductModal');
    if (deleteModal) {
        deleteModal.addEventListener('click', function(e) {
            if (e.target === this) closeDeleteModal();
        });
    }
}

// CRUD Operations

function openAddModal() {
    currentEditId = null;
    document.getElementById('productModalTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    clearValidationErrors();
    document.getElementById('productModal').classList.remove('hidden');
    document.getElementById('productModal').classList.add('flex');
}

function openEditModal(productId) {
    currentEditId = productId;
    const product = productsData.find(p => p.id === productId);
    
    if (!product) return;
    
    document.getElementById('productModalTitle').textContent = 'Edit Product';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productSKU').value = product.sku;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    
    clearValidationErrors();
    document.getElementById('productModal').classList.remove('hidden');
    document.getElementById('productModal').classList.add('flex');
}

function closeProductModal() {
    document.getElementById('productModal').classList.add('hidden');
    document.getElementById('productModal').classList.remove('flex');
    document.getElementById('productForm').reset();
    currentEditId = null;
}

function openDeleteModal(productId) {
    currentDeleteId = productId;
    const product = productsData.find(p => p.id === productId);
    
    if (!product) return;
    
    document.getElementById('deleteProductName').textContent = product.name;
    document.getElementById('deleteProductModal').classList.remove('hidden');
    document.getElementById('deleteProductModal').classList.add('flex');
}

function closeDeleteModal() {
    document.getElementById('deleteProductModal').classList.add('hidden');
    document.getElementById('deleteProductModal').classList.remove('flex');
    currentDeleteId = null;
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const formData = {
        name: document.getElementById('productName').value.trim(),
        sku: document.getElementById('productSKU').value.trim(),
        category: document.getElementById('productCategory').value,
        price: parseFloat(document.getElementById('productPrice').value),
        stock: parseInt(document.getElementById('productStock').value)
    };
    
    // Determine status based on stock
    if (formData.stock === 0) {
        formData.status = 'Out of Stock';
    } else if (formData.stock < 20) {
        formData.status = 'Low Stock';
    } else {
        formData.status = 'In Stock';
    }
    
    if (currentEditId) {
        // Update existing product
        const index = productsData.findIndex(p => p.id === currentEditId);
        if (index !== -1) {
            productsData[index] = {
                ...productsData[index],
                ...formData
            };
            showNotification('Product updated successfully!', 'success');
        }
    } else {
        // Add new product
        const newProduct = {
            id: Date.now(),
            ...formData,
            dateAdded: new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            }),
            icon: getCategoryIcon(formData.category),
            iconColor: getCategoryIconColor(formData.category)
        };
        productsData.unshift(newProduct);
        showNotification('Product added successfully!', 'success');
    }
    
    saveProductsToStorage();
    filteredProducts = [...productsData];
    applyFilters();
    closeProductModal();
}

function handleDelete() {
    if (!currentDeleteId) return;
    
    const index = productsData.findIndex(p => p.id === currentDeleteId);
    if (index !== -1) {
        const productName = productsData[index].name;
        productsData.splice(index, 1);
        saveProductsToStorage();
        filteredProducts = [...productsData];
        applyFilters();
        showNotification(`Product "${productName}" deleted successfully!`, 'success');
    }
    
    closeDeleteModal();
}

function validateForm() {
    let isValid = true;
    clearValidationErrors();
    
    const name = document.getElementById('productName').value.trim();
    const sku = document.getElementById('productSKU').value.trim();
    const category = document.getElementById('productCategory').value;
    const price = document.getElementById('productPrice').value;
    const stock = document.getElementById('productStock').value;
    
    if (!name || name.length < 3) {
        showError('nameError', 'Product name must be at least 3 characters');
        isValid = false;
    }
    
    if (!sku || sku.length < 5) {
        showError('skuError', 'SKU must be at least 5 characters');
        isValid = false;
    }
    
    if (!category) {
        showError('categoryError', 'Please select a category');
        isValid = false;
    }
    
    if (!price || parseFloat(price) <= 0) {
        showError('priceError', 'Price must be greater than 0');
        isValid = false;
    }
    
    if (stock === '' || parseInt(stock) < 0) {
        showError('stockError', 'Stock must be 0 or greater');
        isValid = false;
    }
    
    return isValid;
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
}

function clearValidationErrors() {
    const errorElements = document.querySelectorAll('[id$="Error"]');
    errorElements.forEach(element => {
        element.classList.add('hidden');
        element.textContent = '';
    });
}

// Render Functions

function renderProducts() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;
    const pageProducts = filteredProducts.slice(start, end);
    
    if (pageProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-8 text-center text-gray-500">
                    <i class="fas fa-inbox text-4xl mb-2"></i>
                    <p>No products found</p>
                </td>
            </tr>
        `;
        updateResultsInfo();
        return;
    }
    
    pageProducts.forEach(product => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50';
        row.innerHTML = `
            <td class="py-4 px-6">
                <div class="flex items-center gap-3">
                    <div class="w-12 h-12 ${product.iconColor} rounded-lg flex items-center justify-center">
                        <i class="fas fa-${product.icon} text-lg"></i>
                    </div>
                    <div>
                        <div class="font-semibold text-gray-800">${product.name}</div>
                        <div class="text-sm text-gray-500">SKU: ${product.sku}</div>
                    </div>
                </div>
            </td>
            <td class="py-4 px-6">
                <span class="text-gray-700">${product.category}</span>
            </td>
            <td class="py-4 px-6">
                <span class="font-semibold text-gray-800">$${product.price.toFixed(2)}</span>
            </td>
            <td class="py-4 px-6">
                <span class="px-3 py-1 ${getStockStatusColor(product.status)} rounded-full text-sm font-medium flex items-center gap-1 w-fit">
                    <i class="fas fa-${getStockStatusIcon(product.status)}"></i> ${product.status}${product.status !== 'Out of Stock' ? ` (${product.stock})` : ''}
                </span>
            </td>
            <td class="py-4 px-6 text-gray-600">${product.dateAdded}</td>
            <td class="py-4 px-6">
                <div class="flex gap-2">
                    <button onclick="openEditModal(${product.id})" 
                            class="p-2 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-blue-600 transition-all" 
                            title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="openDeleteModal(${product.id})" 
                            class="p-2 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-red-600 transition-all" 
                            title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    updateResultsInfo();
}

function updateResultsInfo() {
    const start = Math.min((currentPage - 1) * productsPerPage + 1, filteredProducts.length);
    const end = Math.min(start + productsPerPage - 1, filteredProducts.length);
    
    const resultsText = document.querySelector('.text-sm.text-gray-600');
    if (resultsText) {
        resultsText.innerHTML = `Showing <span class="font-semibold">${filteredProducts.length > 0 ? start : 0} to ${end}</span> of <span class="font-semibold">${filteredProducts.length}</span> results`;
    }
}

function updatePagination() {
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const container = document.querySelector('.flex.items-center.gap-2');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevBtn = createPaginationButton('<i class="fas fa-chevron-left"></i>', currentPage > 1, () => {
        if (currentPage > 1) {
            currentPage--;
            renderProducts();
            updatePagination();
        }
    });
    container.appendChild(prevBtn);
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            const pageBtn = createPaginationButton(i, true, () => {
                currentPage = i;
                renderProducts();
                updatePagination();
            }, i === currentPage);
            container.appendChild(pageBtn);
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            const dots = document.createElement('button');
            dots.className = 'px-3 py-2 border border-gray-300 rounded-lg text-gray-600';
            dots.textContent = '...';
            dots.disabled = true;
            container.appendChild(dots);
        }
    }
    
    // Next button
    const nextBtn = createPaginationButton('<i class="fas fa-chevron-right"></i>', currentPage < totalPages, () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderProducts();
            updatePagination();
        }
    });
    container.appendChild(nextBtn);
}

function createPaginationButton(text, enabled, onClick, active = false) {
    const btn = document.createElement('button');
    btn.innerHTML = text;
    btn.className = `px-${typeof text === 'number' ? '4' : '3'} py-2 rounded-lg transition-all ${
        active 
            ? 'bg-blue-600 text-white' 
            : enabled 
                ? 'border border-gray-300 text-gray-600 hover:bg-gray-50' 
                : 'border border-gray-200 text-gray-400 cursor-not-allowed'
    }`;
    btn.disabled = !enabled;
    if (enabled) btn.addEventListener('click', onClick);
    return btn;
}

// Filter and Search

function handleSearch(e) {
    applyFilters();
}

function applyFilters() {
    const searchInput = document.querySelector('input[placeholder*="Search by product"]');
    const categoryFilter = document.querySelectorAll('select')[0];
    const statusFilter = document.querySelectorAll('select')[1];
    
    const search = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const category = categoryFilter ? categoryFilter.value : 'All Categories';
    const status = statusFilter ? statusFilter.value : 'Stock Status';
    
    filteredProducts = productsData.filter(product => {
        const matchesSearch = !search || 
            product.name.toLowerCase().includes(search) || 
            product.sku.toLowerCase().includes(search);
        
        const matchesCategory = category === 'All Categories' || product.category === category;
        
        let matchesStatus = true;
        if (status !== 'Stock Status') {
            matchesStatus = product.status === status;
        }
        
        return matchesSearch && matchesCategory && matchesStatus;
    });
    
    currentPage = 1;
    renderProducts();
    updatePagination();
    
    // Show filter feedback
    const activeFilters = [];
    if (category !== 'All Categories') activeFilters.push(`Category: ${category}`);
    if (status !== 'Stock Status') activeFilters.push(`Status: ${status}`);
    
    if (activeFilters.length > 0) {
        console.log('Active filters:', activeFilters.join(', '));
    }
}

// Export Function

function exportProducts() {
    showNotification('Exporting products data...', 'info');
    console.log('Exporting products...');
    
    setTimeout(() => {
        const csvContent = convertToCSV(productsData);
        downloadFile(csvContent, 'products_export.csv', 'text/csv');
        showNotification('Products exported successfully!', 'success');
    }, 1000);
}

function convertToCSV(data) {
    if (data.length === 0) return '';
    
    const headers = ['ID', 'Name', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Date Added'];
    const rows = data.map(product => [
        product.id,
        `"${product.name}"`,
        product.sku,
        product.category,
        product.price,
        product.stock,
        product.status,
        product.dateAdded
    ].join(','));
    
    return [headers.join(','), ...rows].join('\n');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Utility Functions

function getCategoryIcon(category) {
    const icons = {
        'Electronics': 'laptop',
        'Audio': 'headphones',
        'Apparel': 'tshirt',
        'Home & Office': 'home',
        'Wearables': 'watch'
    };
    return icons[category] || 'box';
}

function getCategoryIconColor(category) {
    const colors = {
        'Electronics': 'bg-purple-100 text-purple-600',
        'Audio': 'bg-blue-100 text-blue-600',
        'Apparel': 'bg-green-100 text-green-600',
        'Home & Office': 'bg-yellow-100 text-yellow-600',
        'Wearables': 'bg-pink-100 text-pink-600'
    };
    return colors[category] || 'bg-gray-100 text-gray-600';
}

function getStockStatusColor(status) {
    const colors = {
        'In Stock': 'bg-green-100 text-green-700',
        'Low Stock': 'bg-red-100 text-red-700',
        'Out of Stock': 'bg-gray-100 text-gray-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
}

function getStockStatusIcon(status) {
    const icons = {
        'In Stock': 'check-circle',
        'Low Stock': 'exclamation-circle',
        'Out of Stock': 'times-circle'
    };
    return icons[status] || 'circle';
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const bgColor = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
        warning: 'bg-yellow-500'
    }[type] || 'bg-blue-500';
    
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-[60] ${bgColor} text-white flex items-center gap-2`;
    notification.style.animation = 'slideIn 0.3s ease-out';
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

// Make functions globally accessible
window.openEditModal = openEditModal;
window.openDeleteModal = openDeleteModal;

console.log('%cPraetorian Product Management System', 'color: #3B82F6; font-size: 18px; font-weight: bold;');
console.log(`%cManaging ${productsData.length} products`, 'color: #6B7280;');