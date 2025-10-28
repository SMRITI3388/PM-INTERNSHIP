// PMIS AI Smart Allocation Portal - JavaScript Functions

document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Initialize popovers
    var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });

    // Smooth scrolling for anchor links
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

    // Form validation
    const forms = document.querySelectorAll('.needs-validation');
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });

    // Auto-hide alerts
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });

    // Dashboard animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.card, .feature-card, .stats-card').forEach(el => {
        observer.observe(el);
    });

    // Skill tag functionality
    const skillInput = document.getElementById('skillInput');
    const skillTags = document.getElementById('skillTags');
    
    if (skillInput && skillTags) {
        skillInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSkillTag(this.value.trim());
                this.value = '';
            }
        });
    }

    // Progress bar animation
    const progressBars = document.querySelectorAll('.progress-bar');
    progressBars.forEach(bar => {
        const width = bar.getAttribute('aria-valuenow');
        bar.style.width = '0%';
        setTimeout(() => {
            bar.style.transition = 'width 1s ease-in-out';
            bar.style.width = width + '%';
        }, 500);
    });

    // Chart initialization (if Chart.js is loaded)
    if (typeof Chart !== 'undefined') {
        initializeCharts();
    }

    // Prevent chart resizing during scroll
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            // Only resize charts on actual window resize, not scroll
            if (window.skillsChart) {
                window.skillsChart.resize();
            }
            if (window.placementChart) {
                window.placementChart.resize();
            }
        }, 250);
    });

    // Disable chart resize on scroll
    let scrollTimeout;
    let isScrolling = false;
    
    window.addEventListener('scroll', function() {
        isScrolling = true;
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function() {
            isScrolling = false;
        }, 150);
    });

    // Prevent chart updates during scroll
    const originalUpdate = Chart.prototype.update;
    Chart.prototype.update = function(mode) {
        if (isScrolling && (this === window.skillsChart || this === window.placementChart)) {
            return;
        }
        return originalUpdate.call(this, mode);
    };

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const searchableElements = document.querySelectorAll('.searchable');
            
            searchableElements.forEach(element => {
                const text = element.textContent.toLowerCase();
                if (text.includes(searchTerm)) {
                    element.style.display = 'block';
                } else {
                    element.style.display = 'none';
                }
            });
        });
    }

    // File upload preview
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const preview = document.getElementById('filePreview');
                if (preview) {
                    preview.innerHTML = `
                        <div class="alert alert-info">
                            <i class="fas fa-file"></i> Selected: ${file.name} (${formatFileSize(file.size)})
                        </div>
                    `;
                }
            }
        });
    });

    // Notification system
    window.showNotification = function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    };

    // Loading state management
    window.showLoading = function(element) {
        const originalContent = element.innerHTML;
        element.innerHTML = '<div class="spinner-border spinner-border-sm me-2"></div>Loading...';
        element.disabled = true;
        
        return function() {
            element.innerHTML = originalContent;
            element.disabled = false;
        };
    };

    // API helper functions
    window.apiCall = async function(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        };
        
        const mergedOptions = { ...defaultOptions, ...options };
        
        try {
            const response = await fetch(url, mergedOptions);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'An error occurred');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            showNotification('An error occurred. Please try again.', 'danger');
            throw error;
        }
    };
});

// Utility functions
function addSkillTag(skill) {
    if (skill && !document.querySelector(`[data-skill="${skill}"]`)) {
        const tag = document.createElement('span');
        tag.className = 'badge bg-saffron me-2 mb-2';
        tag.setAttribute('data-skill', skill);
        tag.innerHTML = `
            ${skill}
            <button type="button" class="btn-close btn-close-white ms-2" onclick="removeSkillTag(this)"></button>
        `;
        document.getElementById('skillTags').appendChild(tag);
    }
}

function removeSkillTag(button) {
    button.parentElement.remove();
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function initializeCharts() {
    // Placement Statistics Chart (Pie/Doughnut)
    const placementCtx = document.getElementById('placementChart');
    if (placementCtx) {
        window.placementChart = new Chart(placementCtx, {
            type: 'doughnut',
            data: {
                labels: ['Placed', 'Pending', 'Rejected'],
                datasets: [{
                    data: [65, 25, 10],
                    backgroundColor: ['#138808', '#FF9933', '#dc3545'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: {
                    duration: 0
                },
                interaction: {
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        display: true
                    }
                },
                onResize: function(chart, size) {
                    // Prevent resize during scroll
                    return false;
                }
            }
        });
    }

    // Skills Distribution Chart
    const skillsCtx = document.getElementById('skillsChart');
    if (skillsCtx) {
        window.skillsChart = new Chart(skillsCtx, {
            type: 'bar',
            data: {
                labels: ['Technology', 'Business', 'Design', 'Marketing', 'Finance'],
                datasets: [{
                    label: 'Students',
                    data: [120, 80, 60, 45, 35],
                    backgroundColor: '#FF9933',
                    borderRadius: 5
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: {
                    duration: 0
                },
                interaction: {
                    intersect: false
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            display: true
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                onResize: function(chart, size) {
                    // Prevent resize during scroll
                    return false;
                }
            }
        });
    }
}

// Form submission handlers
function submitStudentProfile() {
    const form = document.getElementById('studentProfileForm');
    const formData = new FormData(form);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const hideLoading = showLoading(submitBtn);
    
    // Simulate API call
    setTimeout(() => {
        hideLoading();
        showNotification('Profile updated successfully!', 'success');
    }, 2000);
}

function submitInternshipApplication() {
    const form = document.getElementById('internshipApplicationForm');
    const formData = new FormData(form);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const hideLoading = showLoading(submitBtn);
    
    // Simulate API call
    setTimeout(() => {
        hideLoading();
        showNotification('Application submitted successfully!', 'success');
    }, 2000);
}

function submitInstitutionData() {
    const form = document.getElementById('institutionDataForm');
    const formData = new FormData(form);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const hideLoading = showLoading(submitBtn);
    
    // Simulate API call
    setTimeout(() => {
        hideLoading();
        showNotification('Student data uploaded successfully!', 'success');
    }, 2000);
}

function submitIndustryRequirement() {
    const form = document.getElementById('industryRequirementForm');
    const formData = new FormData(form);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const hideLoading = showLoading(submitBtn);
    
    // Simulate API call
    setTimeout(() => {
        hideLoading();
        showNotification('Internship requirement posted successfully!', 'success');
    }, 2002);
}
