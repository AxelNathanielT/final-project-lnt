// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Demographics Chart
    initDemographicsChart();
    
    // Add hover effects for cards
    addCardAnimations();
    
    // Initialize tooltips
    initTooltips();
});

function initDemographicsChart() {
    const canvas = document.getElementById('demographicsChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;
    const lineWidth = 25;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background circle (gray)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    
    // Draw male percentage (blue) - 60%
    const malePercentage = 0.6;
    const endAngle = -Math.PI / 2 + (2 * Math.PI * malePercentage);
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, endAngle);
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();
}

function addCardAnimations() {
    const cards = document.querySelectorAll('.bg-white');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.transition = 'transform 0.3s ease';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

function initTooltips() {
    // Add tooltips for action buttons
    const tooltipElements = document.querySelectorAll('[title]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function(e) {
            const tooltip = document.createElement('div');
            tooltip.className = 'absolute bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50';
            tooltip.textContent = this.getAttribute('title');
            tooltip.style.top = `${e.clientY + 10}px`;
            tooltip.style.left = `${e.clientX}px`;
            tooltip.id = 'custom-tooltip';
            document.body.appendChild(tooltip);
        });
        
        element.addEventListener('mouseleave', function() {
            const tooltip = document.getElementById('custom-tooltip');
            if (tooltip) {
                tooltip.remove();
            }
        });
    });
}

// Simulate real-time updates
function simulateRealtimeUpdates() {
    setInterval(() => {
        const activeSessionsElement = document.querySelector('.text-orange-600');
        if (activeSessionsElement) {
            // Simulate random percentage change
            const change = (Math.random() * 10 - 5).toFixed(1);
            const isPositive = change >= 0;
            activeSessionsElement.className = isPositive ? 'text-green-600 flex items-center' : 'text-red-600 flex items-center';
            activeSessionsElement.innerHTML = `
                <i class="fas fa-arrow-${isPositive ? 'up' : 'down'} mr-1"></i> ${Math.abs(change)}%
            `;
        }
    }, 5000);
}

// Export data functionality
function exportReport() {
    alert('Exporting report... This feature would download a CSV/PDF report of the dashboard data.');
}

// Add Product functionality
function addNewProduct() {
    alert('Add New Product modal would open here.');
}

// Console welcome message
console.log('%cPraetorian Admin Dashboard', 'color: #3B82F6; font-size: 20px; font-weight: bold;');
console.log('%cVersion 1.0.0', 'color: #6B7280; font-size: 12px;');