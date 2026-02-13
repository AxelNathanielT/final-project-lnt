// Users Management JavaScript with Full CRUD
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Sample users data (in real app, this would come from backend/API)
let usersData = [
    {
        id: 1,
        name: 'Alice Johnson',
        email: 'alice.j@emaildns.com',
        gender: 'Female',
        role: 'Admin',
        status: 'Active',
        registrationDate: 'Oct 24, 2023',
        avatar: 'AJ',
        avatarColor: 'bg-purple-500'
    },
    {
        id: 2,
        name: 'Mark Davis',
        email: 'mark.davis@example.com',
        gender: 'Male',
        role: 'Editor',
        status: 'Pending',
        registrationDate: 'Nov 02, 2023',
        avatar: 'MD',
        avatarColor: 'bg-blue-500'
    },
    {
        id: 3,
        name: 'Sarah Jenkins',
        email: 's.jenkins@domain.io',
        gender: 'Female',
        role: 'Viewer',
        status: 'Inactive',
        registrationDate: 'Sep 15, 2023',
        avatar: 'SJ',
        avatarColor: 'bg-green-500'
    },
    {
        id: 4,
        name: 'Michael Chen',
        email: 'm.chen@techco.io',
        gender: 'Male',
        role: 'Editor',
        status: 'Active',
        registrationDate: 'Dec 01, 2023',
        avatar: 'MC',
        avatarColor: 'bg-orange-500'
    },
    {
        id: 5,
        name: 'Emily Rodriguez',
        email: 'emily.r@company.com',
        gender: 'Female',
        role: 'Admin',
        status: 'Active',
        registrationDate: 'Nov 15, 2023',
        avatar: 'ER',
        avatarColor: 'bg-pink-500'
    },
    {
        id: 6,
        name: 'David Kim',
        email: 'david.kim@tech.io',
        gender: 'Male',
        role: 'Viewer',
        status: 'Active',
        registrationDate: 'Oct 30, 2023',
        avatar: 'DK',
        avatarColor: 'bg-indigo-500'
    }
];

let filteredUsers = [...usersData];
let currentEditId = null;
let currentDeleteId = null;
let currentPage = 1;
const usersPerPage = 5;

function initializeApp() {
    loadUsersFromStorage();
    setupEventListeners();
    renderUsers();
    updatePagination();
}

function loadUsersFromStorage() {
    const stored = localStorage.getItem('praetorian_users');
    if (stored) {
        usersData = JSON.parse(stored);
        filteredUsers = [...usersData];
    }
}

function saveUsersToStorage() {
    localStorage.setItem('praetorian_users', JSON.stringify(usersData));
}

function setupEventListeners() {
    // Add user button
    document.getElementById('addUserBtn').addEventListener('click', openAddModal);
    
    // Close modal buttons
    document.getElementById('closeModal').addEventListener('click', closeUserModal);
    document.getElementById('cancelBtn').addEventListener('click', closeUserModal);
    
    // Form submission
    document.getElementById('userForm').addEventListener('submit', handleFormSubmit);
    
    // Search
    document.getElementById('searchInput').addEventListener('input', debounce(handleSearch, 300));
    
    // Filters
    document.getElementById('genderFilter').addEventListener('change', applyFilters);
    document.getElementById('roleFilter').addEventListener('change', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);
    document.getElementById('clearFilters').addEventListener('click', clearAllFilters);
    
    // Delete modal
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDelete').addEventListener('click', handleDelete);
    
    // Close modals on background click
    document.getElementById('userModal').addEventListener('click', function(e) {
        if (e.target === this) closeUserModal();
    });
    
    document.getElementById('deleteModal').addEventListener('click', function(e) {
        if (e.target === this) closeDeleteModal();
    });
}

// CRUD Operations

function openAddModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Add New User';
    document.getElementById('userForm').reset();
    clearValidationErrors();
    document.getElementById('userModal').classList.remove('hidden');
    document.getElementById('userModal').classList.add('flex');
}

function openEditModal(userId) {
    currentEditId = userId;
    const user = usersData.find(u => u.id === userId);
    
    if (!user) return;
    
    document.getElementById('modalTitle').textContent = 'Edit User';
    document.getElementById('userId').value = user.id;
    document.getElementById('userName').value = user.name;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userGender').value = user.gender;
    document.getElementById('userRole').value = user.role;
    document.getElementById('userStatus').value = user.status;
    
    clearValidationErrors();
    document.getElementById('userModal').classList.remove('hidden');
    document.getElementById('userModal').classList.add('flex');
}

function closeUserModal() {
    document.getElementById('userModal').classList.add('hidden');
    document.getElementById('userModal').classList.remove('flex');
    document.getElementById('userForm').reset();
    currentEditId = null;
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const formData = {
        name: document.getElementById('userName').value.trim(),
        email: document.getElementById('userEmail').value.trim(),
        gender: document.getElementById('userGender').value,
        role: document.getElementById('userRole').value,
        status: document.getElementById('userStatus').value,
    };
    
    if (currentEditId) {
        // Update existing user
        const index = usersData.findIndex(u => u.id === currentEditId);
        if (index !== -1) {
            usersData[index] = {
                ...usersData[index],
                ...formData
            };
            showNotification('User updated successfully!', 'success');
        }
    } else {
        // Add new user
        const newUser = {
            id: Date.now(),
            ...formData,
            registrationDate: new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            }),
            avatar: formData.name.split(' ').map(n => n[0]).join('').toUpperCase(),
            avatarColor: getRandomColor()
        };
        usersData.unshift(newUser);
        showNotification('User added successfully!', 'success');
    }
    
    saveUsersToStorage();
    filteredUsers = [...usersData];
    renderUsers();
    updatePagination();
    closeUserModal();
}

function validateForm() {
    let isValid = true;
    clearValidationErrors();
    
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const gender = document.getElementById('userGender').value;
    const role = document.getElementById('userRole').value;
    const status = document.getElementById('userStatus').value;
    
    if (!name || name.length < 3) {
        showError('nameError', 'Name must be at least 3 characters');
        isValid = false;
    }
    
    if (!email || !isValidEmail(email)) {
        showError('emailError', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Check for duplicate email (except when editing current user)
    const existingUser = usersData.find(u => 
        u.email.toLowerCase() === email.toLowerCase() && u.id !== currentEditId
    );
    if (existingUser) {
        showError('emailError', 'This email is already registered');
        isValid = false;
    }
    
    if (!gender) {
        showError('genderError', 'Please select a gender');
        isValid = false;
    }
    
    if (!role) {
        showError('roleError', 'Please select a role');
        isValid = false;
    }
    
    if (!status) {
        showError('statusError', 'Please select a status');
        isValid = false;
    }
    
    return isValid;
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
}

function clearValidationErrors() {
    ['nameError', 'emailError', 'genderError', 'roleError', 'statusError'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function openDeleteModal(userId) {
    currentDeleteId = userId;
    const user = usersData.find(u => u.id === userId);
    
    if (!user) return;
    
    document.getElementById('deleteUserName').textContent = user.name;
    document.getElementById('deleteModal').classList.remove('hidden');
    document.getElementById('deleteModal').classList.add('flex');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
    document.getElementById('deleteModal').classList.remove('flex');
    currentDeleteId = null;
}

function handleDelete() {
    if (!currentDeleteId) return;
    
    const index = usersData.findIndex(u => u.id === currentDeleteId);
    if (index !== -1) {
        const deletedUser = usersData[index];
        usersData.splice(index, 1);
        saveUsersToStorage();
        filteredUsers = [...usersData];
        renderUsers();
        updatePagination();
        showNotification(`User "${deletedUser.name}" deleted successfully`, 'success');
    }
    
    closeDeleteModal();
}

// Render Functions

function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    const start = (currentPage - 1) * usersPerPage;
    const end = start + usersPerPage;
    const pageUsers = filteredUsers.slice(start, end);
    
    if (pageUsers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-8 text-center text-gray-500">
                    <i class="fas fa-users text-4xl mb-2"></i>
                    <p>No users found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    pageUsers.forEach(user => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50 transition-colors';
        row.innerHTML = `
            <td class="py-4 px-6">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 ${user.avatarColor} rounded-full flex items-center justify-center text-white font-semibold">
                        ${user.avatar}
                    </div>
                    <div>
                        <div class="font-semibold text-gray-800">${user.name}</div>
                        <div class="text-sm text-gray-500">${user.email}</div>
                    </div>
                </div>
            </td>
            <td class="py-4 px-6">
                <span class="text-gray-700">${user.gender}</span>
            </td>
            <td class="py-4 px-6">
                <span class="flex items-center gap-2 text-gray-700">
                    <i class="fas fa-${getRoleIcon(user.role)} text-${getRoleColor(user.role)}-600"></i>
                    ${user.role}
                </span>
            </td>
            <td class="py-4 px-6">
                <span class="px-3 py-1 ${getStatusColor(user.status)} rounded-full text-sm font-medium">
                    ${user.status}
                </span>
            </td>
            <td class="py-4 px-6 text-gray-600">${user.registrationDate}</td>
            <td class="py-4 px-6">
                <div class="flex gap-2">
                    <button onclick="openEditModal(${user.id})" 
                            class="p-2 hover:bg-blue-50 rounded-lg text-blue-600 hover:text-blue-700 transition-all button-hover" 
                            title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="openDeleteModal(${user.id})" 
                            class="p-2 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-700 transition-all button-hover" 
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
    const start = Math.min((currentPage - 1) * usersPerPage + 1, filteredUsers.length);
    const end = Math.min(start + usersPerPage - 1, filteredUsers.length);
    
    document.getElementById('showingStart').textContent = filteredUsers.length > 0 ? start : 0;
    document.getElementById('showingEnd').textContent = end;
    document.getElementById('totalUsers').textContent = filteredUsers.length;
}

function updatePagination() {
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
    const container = document.getElementById('paginationContainer');
    container.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevBtn = createPaginationButton('‹', currentPage > 1, () => {
        if (currentPage > 1) {
            currentPage--;
            renderUsers();
            updatePagination();
        }
    });
    container.appendChild(prevBtn);
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            const pageBtn = createPaginationButton(i, true, () => {
                currentPage = i;
                renderUsers();
                updatePagination();
            }, i === currentPage);
            container.appendChild(pageBtn);
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            const dots = document.createElement('span');
            dots.className = 'px-3 py-2 text-gray-500';
            dots.textContent = '...';
            container.appendChild(dots);
        }
    }
    
    // Next button
    const nextBtn = createPaginationButton('›', currentPage < totalPages, () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderUsers();
            updatePagination();
        }
    });
    container.appendChild(nextBtn);
}

function createPaginationButton(text, enabled, onClick, active = false) {
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.className = `px-4 py-2 rounded-lg font-medium transition-all ${
        active 
            ? 'bg-blue-600 text-white' 
            : enabled 
                ? 'border border-gray-300 text-gray-700 hover:bg-gray-50 button-hover' 
                : 'border border-gray-200 text-gray-400 cursor-not-allowed'
    }`;
    btn.disabled = !enabled;
    if (enabled) btn.addEventListener('click', onClick);
    return btn;
}

// Filter and Search

function handleSearch(e) {
    // Just trigger applyFilters without passing searchTerm
    // Let applyFilters read from the input directly
    applyFilters();
}

function applyFilters() {
    const search = document.getElementById('searchInput').value.toLowerCase().trim();
    const genderFilter = document.getElementById('genderFilter').value.trim();
    const roleFilter = document.getElementById('roleFilter').value.trim();
    const statusFilter = document.getElementById('statusFilter').value.trim();
    
    console.log('Applying filters:', { search, genderFilter, roleFilter, statusFilter });
    
    filteredUsers = usersData.filter(user => {
        // Search filter
        const matchesSearch = !search || 
            user.name.toLowerCase().includes(search) || 
            user.email.toLowerCase().includes(search);
        
        // Gender filter - empty string means show all
        const matchesGender = genderFilter === '' || user.gender === genderFilter;
        
        // Role filter - empty string means show all
        const matchesRole = roleFilter === '' || user.role === roleFilter;
        
        // Status filter - empty string means show all
        const matchesStatus = statusFilter === '' || user.status === statusFilter;
        
        const passes = matchesSearch && matchesGender && matchesRole && matchesStatus;
        
        return passes;
    });
    
    console.log(`Filtered ${filteredUsers.length} users from ${usersData.length} total`);
    
    currentPage = 1;
    renderUsers();
    updatePagination();
    
    // Show filter feedback
    const activeFilters = [];
    if (genderFilter) activeFilters.push(`Gender: ${genderFilter}`);
    if (roleFilter) activeFilters.push(`Role: ${roleFilter}`);
    if (statusFilter) activeFilters.push(`Status: ${statusFilter}`);
    
    if (activeFilters.length > 0) {
        console.log('Active filters:', activeFilters.join(', '));
        showNotification(`Filtered by: ${activeFilters.join(', ')}`, 'info');
    }
}

function clearAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('genderFilter').value = '';
    document.getElementById('roleFilter').value = '';
    document.getElementById('statusFilter').value = '';
    
    filteredUsers = [...usersData];
    currentPage = 1;
    renderUsers();
    updatePagination();
    
    showNotification('Filters cleared', 'info');
}

// Utility Functions

function getRandomColor() {
    const colors = [
        'bg-purple-500', 'bg-blue-500', 'bg-green-500', 
        'bg-orange-500', 'bg-pink-500', 'bg-indigo-500',
        'bg-red-500', 'bg-teal-500', 'bg-yellow-500'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

function getRoleIcon(role) {
    const icons = {
        'Admin': 'shield-alt',
        'Editor': 'pen',
        'Viewer': 'eye'
    };
    return icons[role] || 'user';
}

function getRoleColor(role) {
    const colors = {
        'Admin': 'blue',
        'Editor': 'green',
        'Viewer': 'gray'
    };
    return colors[role] || 'gray';
}

function getStatusColor(status) {
    const colors = {
        'Active': 'bg-green-100 text-green-700',
        'Pending': 'bg-yellow-100 text-yellow-700',
        'Inactive': 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const bgColor = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
        warning: 'bg-yellow-500'
    }[type] || 'bg-blue-500';
    
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-[60] ${bgColor} text-white flex items-center gap-2 modal-enter`;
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

// Make functions globally accessible for onclick handlers
window.openEditModal = openEditModal;
window.openDeleteModal = openDeleteModal;

console.log('%cPraetorian User Management System', 'color: #3B82F6; font-size: 18px; font-weight: bold;');
console.log(`%cManaging ${usersData.length} users`, 'color: #6B7280;');