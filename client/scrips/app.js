// API Configuration
const API_BASE_URL = 'http://localhost:5252/api';

// Global State
let currentUser = null;
let lessons = [];
let teachers = [];
let bookings = [];
let currentBooking = null;
let quarterlyRevenueData = [];
let revenueChart = null;
let acquisitionSourceData = [];
let acquisitionSourceChart = null;
let instrumentPopularityData = [];
let instrumentPopularityChart = null;
let lessonBookingsData = [];
let teacherProfile = null;
let teacherLessons = [];
let teacherEarnings = null;
let teacherAvailability = [];
let teacherBookedLessons = [];
let studentProfile = null;
let availableTeachers = [];
let selectedTeacher = null;
let teacherAvailability = [];
let selectedAvailability = null;
let studentBookings = [];
let adminCalendarLessons = [];
let currentCalendarView = 'month';
let currentCalendarDate = new Date();

// DOM Elements
const loading = document.getElementById('loading');
const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
const teacherProfileModal = new bootstrap.Modal(document.getElementById('teacherProfileModal'));
const createLessonModal = new bootstrap.Modal(document.getElementById('createLessonModal'));
const availabilityModal = new bootstrap.Modal(document.getElementById('availabilityModal'));
const studentProfileModal = new bootstrap.Modal(document.getElementById('studentProfileModal'));
const studentBookingModal = new bootstrap.Modal(document.getElementById('studentBookingModal'));
const bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));
const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setupLessonFormListeners();
    showSection('home');
    loadLessons();
    loadTeachers();
});

// Event Listeners
function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', handleProfileUpdate);
    
    // Show/hide acquisition source field based on role selection
    document.getElementById('registerRole').addEventListener('change', function() {
        const acquisitionField = document.getElementById('acquisitionSourceField');
        if (this.value === '2') { // Student
            acquisitionField.classList.remove('hidden');
        } else {
            acquisitionField.classList.add('hidden');
        }
    });
}

// Navigation Functions
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('[id$="Section"]').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show selected section
    const section = document.getElementById(sectionName + 'Section');
    if (section) {
        section.classList.remove('hidden');
    }
    
    // Update navigation
    updateNavigation();
    
    // Load section-specific data
    switch(sectionName) {
        case 'dashboard':
            loadDashboard();
            if (currentUser && currentUser.role === 2) {
                loadStudentProfile();
            }
            break;
        case 'bookings':
            loadBookings();
            break;
        case 'studentbooking':
            showSection('studentCalendarSection');
            loadStudentCalendar();
            break;
        case 'profile':
            loadProfile();
            break;
        case 'admin':
            loadAdminDashboard();
            break;
        case 'teacher':
            loadTeacherDashboard();
            break;
    }
}

function updateNavigation() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const adminMenuItem = document.getElementById('adminMenuItem');
    const teacherDashboardLink = document.getElementById('teacherDashboardLink');
    
    if (currentUser) {
        authButtons.classList.add('hidden');
        userMenu.classList.remove('hidden');
        document.getElementById('userName').textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        
        // Show admin menu item for admin users
        if (currentUser.role === 0) { // Admin role
            adminMenuItem.classList.remove('hidden');
        } else {
            adminMenuItem.classList.add('hidden');
        }
        
        // Show teacher dashboard link for teacher users
        if (currentUser.role === 1) { // Teacher role
            teacherDashboardLink.classList.remove('hidden');
        } else {
            teacherDashboardLink.classList.add('hidden');
        }
        
        // Show student booking link for student users
        const studentBookingLink = document.getElementById('studentBookingLink');
        if (currentUser.role === 2) { // Student role
            studentBookingLink.classList.remove('hidden');
        } else {
            studentBookingLink.classList.add('hidden');
        }
    } else {
        authButtons.classList.remove('hidden');
        userMenu.classList.add('hidden');
        adminMenuItem.classList.add('hidden');
        teacherDashboardLink.classList.add('hidden');
    }
}

// Authentication Functions
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        if (response.ok) {
            currentUser = await response.json();
            loginModal.hide();
            showNotification('Login successful!', 'success');
            updateNavigation();
            showSection('dashboard');
        } else {
            const error = await response.json();
            showNotification(error.message || 'Login failed', 'error');
        }
    } catch (error) {
        showNotification('Login failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const userData = {
        firstName: document.getElementById('registerFirstName').value,
        lastName: document.getElementById('registerLastName').value,
        email: document.getElementById('registerEmail').value,
        phoneNumber: document.getElementById('registerPhone').value,
        password: document.getElementById('registerPassword').value,
        role: parseInt(document.getElementById('registerRole').value),
        acquisitionSource: document.getElementById('registerAcquisitionSource').value
    };
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        if (response.ok) {
            currentUser = await response.json();
            registerModal.hide();
            showNotification('Registration successful!', 'success');
            updateNavigation();
            showSection('dashboard');
        } else {
            const error = await response.json();
            showNotification(error.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showNotification('Registration failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

function logout() {
    currentUser = null;
    updateNavigation();
    showSection('home');
    showNotification('Logged out successfully', 'success');
}

// Modal Functions
function showLoginModal() {
    loginModal.show();
}

function showRegisterModal() {
    registerModal.show();
}

// Data Loading Functions
async function loadLessons() {
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/lessons`);
        if (response.ok) {
            lessons = await response.json();
            renderLessons();
        }
    } catch (error) {
        console.error('Error loading lessons:', error);
        showNotification('Failed to load lessons', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadTeachers() {
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/teachers`);
        if (response.ok) {
            teachers = await response.json();
            renderTeachers();
        }
    } catch (error) {
        console.error('Error loading teachers:', error);
        showNotification('Failed to load teachers', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadDashboard() {
    if (!currentUser) return;
    
    // Load user statistics
    document.getElementById('totalBookings').textContent = bookings.length;
    document.getElementById('totalSpent').textContent = `$${bookings.reduce((sum, booking) => sum + booking.totalAmount, 0).toFixed(2)}`;
    document.getElementById('completedLessons').textContent = bookings.filter(b => b.status === 'Completed').length;
}

async function loadBookings() {
    if (!currentUser) return;
    
    // This would typically fetch from the API
    // For now, we'll use the local bookings array
    renderBookings();
}

async function loadProfile() {
    if (!currentUser) return;
    
    document.getElementById('profileFirstName').value = currentUser.firstName;
    document.getElementById('profileLastName').value = currentUser.lastName;
    document.getElementById('profileEmail').value = currentUser.email;
    document.getElementById('profilePhone').value = currentUser.phoneNumber;
}

// Rendering Functions
function renderLessons() {
    const grid = document.getElementById('lessonsGrid');
    if (!grid) return;
    
    grid.innerHTML = lessons.map(lesson => `
        <div class="col-md-4 mb-4">
            <div class="card lesson-card">
            <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h5 class="card-title">${lesson.title}</h5>
                        <span class="badge ${lesson.type === 0 ? 'virtual-badge' : 'inperson-badge'}">
                            ${lesson.type === 0 ? 'Virtual' : 'In-Person'}
                        </span>
                    </div>
                    <p class="card-text">${lesson.description}</p>
                    <div class="mb-3">
                        <span class="badge instrument-badge me-2">${lesson.instrument}</span>
                        <span class="badge bg-secondary">${lesson.skillLevel}</span>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <strong>$${lesson.price}</strong>
                            <small class="text-muted"> / ${lesson.durationMinutes} min</small>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="bookLesson(${lesson.id})">
                            <i class="fas fa-calendar-plus me-1"></i>Book
                        </button>
                    </div>
                    <div class="mt-2">
                        <small class="text-muted">
                            <i class="fas fa-user me-1"></i>${lesson.teacher.user.firstName} ${lesson.teacher.user.lastName}
                        </small>
                    </div>
                        </div>
                    </div>
                </div>
    `).join('');
}

function renderTeachers() {
    const grid = document.getElementById('teachersGrid');
    if (!grid) return;
    
    grid.innerHTML = teachers.map(teacher => `
        <div class="col-md-4 mb-4">
            <div class="card teacher-card">
                <div class="card-body">
                    <div class="d-flex align-items-center mb-3">
                        <div class="me-3">
                            <i class="fas fa-user-circle fa-3x text-muted"></i>
            </div>
                        <div>
                            <h5 class="card-title mb-1">${teacher.user.firstName} ${teacher.user.lastName}</h5>
                            <p class="text-muted mb-0">$${teacher.hourlyRate}/hour</p>
                        </div>
                    </div>
                    <p class="card-text">${teacher.bio}</p>
                    <div class="mb-3">
                        ${teacher.instruments.map(instrument => 
                            `<span class="badge instrument-badge me-1">${instrument}</span>`
                        ).join('')}
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">
                            <i class="fas fa-map-marker-alt me-1"></i>${teacher.location}
                        </small>
                        <small class="text-muted">
                            <i class="fas fa-star me-1"></i>${teacher.experienceYears} years exp.
                        </small>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderBookings() {
    const list = document.getElementById('bookingsList');
    if (!list) return;
    
    if (bookings.length === 0) {
        list.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-calendar-times fa-4x text-muted mb-3"></i>
                <h3 class="text-muted">No bookings yet</h3>
                <p class="text-muted">Book your first lesson to get started!</p>
        </div>
    `;
        return;
    }
    
    list.innerHTML = bookings.map(booking => `
        <div class="card mb-3">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h5 class="card-title">${booking.lesson.title}</h5>
                        <p class="card-text">
                            <i class="fas fa-user me-2"></i>${booking.teacher.user.firstName} ${booking.teacher.user.lastName}<br>
                            <i class="fas fa-calendar me-2"></i>${new Date(booking.scheduledDateTime).toLocaleDateString()}<br>
                            <i class="fas fa-clock me-2"></i>${new Date(booking.scheduledDateTime).toLocaleTimeString()}
                        </p>
                    </div>
                    <div class="col-md-4 text-end">
                        <span class="badge ${getStatusBadgeClass(booking.status)}">${booking.status}</span>
                        <div class="mt-2">
                            <strong>$${booking.totalAmount}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function getStatusBadgeClass(status) {
    switch(status) {
        case 'Pending': return 'bg-warning';
        case 'Confirmed': return 'bg-info';
        case 'Completed': return 'bg-success';
        case 'Cancelled': return 'bg-danger';
        default: return 'bg-secondary';
    }
}

// Booking Functions
function bookLesson(lessonId) {
    if (!currentUser) {
        showLoginModal();
        return;
    }
    
    const lesson = lessons.find(l => l.id === lessonId);
    if (!lesson) return;
    
    currentBooking = {
        lesson: lesson,
        studentId: currentUser.id,
        teacherId: lesson.teacherId,
        lessonId: lessonId,
        totalAmount: lesson.price,
        durationMinutes: lesson.durationMinutes
    };
    
    // Populate lesson details
    document.getElementById('lessonDetails').innerHTML = `
        <div class="card">
            <div class="card-body">
                <h6>${lesson.title}</h6>
                <p class="text-muted">${lesson.description}</p>
                <div class="d-flex justify-content-between">
                    <span><strong>$${lesson.price}</strong></span>
                    <span class="text-muted">${lesson.durationMinutes} min</span>
                </div>
            </div>
        </div>
    `;
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('bookingDate').min = today;
    
    bookingModal.show();
}

function proceedToPayment() {
    const date = document.getElementById('bookingDate').value;
    const time = document.getElementById('bookingTime').value;
    const notes = document.getElementById('bookingNotes').value;
    
    if (!date || !time) {
        showNotification('Please select date and time', 'error');
        return;
    }
    
    const scheduledDateTime = new Date(`${date}T${time}`);
    if (scheduledDateTime <= new Date()) {
        showNotification('Please select a future date and time', 'error');
        return;
    }
    
    currentBooking.scheduledDateTime = scheduledDateTime;
    currentBooking.notes = notes;
    
    // Populate booking summary
    document.getElementById('bookingSummary').innerHTML = `
        <div class="card">
            <div class="card-body">
                <h6>${currentBooking.lesson.title}</h6>
                <p class="text-muted">${currentBooking.lesson.description}</p>
                <div class="d-flex justify-content-between">
                    <span>Date & Time:</span>
                    <span>${scheduledDateTime.toLocaleDateString()} ${scheduledDateTime.toLocaleTimeString()}</span>
                </div>
                <div class="d-flex justify-content-between">
                    <span>Duration:</span>
                    <span>${currentBooking.durationMinutes} minutes</span>
                </div>
                <hr>
                <div class="d-flex justify-content-between">
                    <strong>Total:</strong>
                    <strong>$${currentBooking.totalAmount}</strong>
                </div>
            </div>
        </div>
    `;
    
    bookingModal.hide();
    resetPaymentForm();
    paymentModal.show();
}

function resetPaymentForm() {
    // Clear all form fields
    document.getElementById('cardNumber').value = '';
    document.getElementById('cardHolder').value = '';
    document.getElementById('expiryDate').value = '';
    document.getElementById('cvv').value = '';
    
    // Reset field validation states
    const fields = ['cardNumber', 'cardHolder', 'expiryDate', 'cvv'];
    fields.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        const errorDiv = document.getElementById(fieldName + 'Error');
        
        if (field) {
            field.classList.remove('is-valid', 'is-invalid');
        }
        if (errorDiv) {
            errorDiv.textContent = '';
        }
    });
    
    // Hide validation status and results
    const statusDiv = document.getElementById('cardValidationStatus');
    const resultDiv = document.getElementById('cardValidationResult');
    
    if (statusDiv) statusDiv.style.display = 'none';
    if (resultDiv) resultDiv.style.display = 'none';
    
    // Reset card brand icon
    const cardBrandIcon = document.getElementById('cardBrandIcon');
    if (cardBrandIcon) {
        cardBrandIcon.innerHTML = '<i class="fas fa-credit-card"></i>';
    }
    
    // Reset payment button
    const payButton = document.querySelector('button[onclick="processPayment()"]');
    if (payButton) {
        payButton.disabled = true;
        payButton.classList.remove('btn-success');
        payButton.classList.add('btn-secondary');
    }
}

async function processPayment() {
    const cardNumber = document.getElementById('cardNumber').value;
    const cardHolder = document.getElementById('cardHolder').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    
    if (!cardNumber || !cardHolder || !expiryDate || !cvv) {
        showNotification('Please fill in all payment details', 'error');
        return;
    }
    
    // Check if card has been validated
    const validationResult = document.getElementById('cardValidationResult');
    if (!validationResult || validationResult.style.display === 'none') {
        showNotification('Please wait for card validation to complete', 'error');
        return;
    }
    
    const validationAlert = validationResult.querySelector('.alert-success');
    if (!validationAlert) {
        showNotification('Card validation failed. Please check your card details.', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        // Create booking
        const bookingResponse = await fetch(`${API_BASE_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(currentBooking)
        });
        
        if (!bookingResponse.ok) {
            throw new Error('Failed to create booking');
        }
        
        const booking = await bookingResponse.json();
        
        // Process payment
        const paymentResponse = await fetch(`${API_BASE_URL}/payments/process`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bookingId: booking.id,
                amount: currentBooking.totalAmount,
                cardNumber: cardNumber,
                cardHolderName: cardHolder,
                expiryDate: expiryDate,
                cvv: cvv
            })
        });
        
        if (paymentResponse.ok) {
            const payment = await paymentResponse.json();
            bookings.push(booking);
            paymentModal.hide();
            showNotification('Booking confirmed! Payment processed successfully.', 'success');
            showSection('bookings');
        } else {
            throw new Error('Payment processing failed');
        }
    } catch (error) {
        showNotification('Payment failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Filter Functions
function filterLessons() {
    const instrument = document.getElementById('instrumentFilter').value;
    const skillLevel = document.getElementById('skillFilter').value;
    const type = document.getElementById('typeFilter').value;
    
    const params = new URLSearchParams();
    if (instrument) params.append('instrument', instrument);
    if (skillLevel) params.append('skillLevel', skillLevel);
    if (type) params.append('type', type);
    
    const url = `${API_BASE_URL}/lessons?${params.toString()}`;
    
    fetch(url)
        .then(response => response.json())
        .then(data => {
            lessons = data;
            renderLessons();
        })
        .catch(error => {
            console.error('Error filtering lessons:', error);
            showNotification('Failed to filter lessons', 'error');
        });
}

// Profile Functions
async function handleProfileUpdate(e) {
    e.preventDefault();
    
    if (!currentUser) return;
    
    const updatedData = {
        firstName: document.getElementById('profileFirstName').value,
        lastName: document.getElementById('profileLastName').value,
        email: document.getElementById('profileEmail').value,
        phoneNumber: document.getElementById('profilePhone').value
    };
    
    // Update current user object
    Object.assign(currentUser, updatedData);
    updateNavigation();
    showNotification('Profile updated successfully!', 'success');
}

// Utility Functions
function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 10000; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Admin Dashboard Functions
async function loadAdminDashboard() {
    if (!currentUser || currentUser.role !== 0) {
        showNotification('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    try {
        showLoading(true);
        await Promise.all([
            loadQuarterlyRevenue(),
            loadAcquisitionSourceReport(),
            loadInstrumentPopularityReport(),
            loadLessonBookings(),
            loadAdminStats(),
            loadAdminCalendar(),
            loadUserStatistics(),
            loadStudentRetention(),
            loadRevenueDistribution(),
            loadStudentRevenueReport()
        ]);
        
        // Initialize date fields for student revenue report
        initializeStudentRevenueDates();
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        showNotification('Failed to load admin dashboard', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadQuarterlyRevenue() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/quarterly?quarters=4`);
        if (response.ok) {
            quarterlyRevenueData = await response.json();
            createQuarterlyRevenueChart();
        } else {
            throw new Error('Failed to load quarterly revenue data');
        }
    } catch (error) {
        console.error('Error loading quarterly revenue:', error);
        showNotification('Failed to load quarterly revenue data', 'error');
    }
}

function createQuarterlyRevenueChart() {
    const ctx = document.getElementById('quarterlyRevenueChart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (revenueChart) {
        revenueChart.destroy();
    }
    
    const labels = quarterlyRevenueData.map(q => q.quarter);
    const revenueData = quarterlyRevenueData.map(q => q.totalRevenue);
    const platformFeesData = quarterlyRevenueData.map(q => q.platformFees);
    const teacherPayoutsData = quarterlyRevenueData.map(q => q.teacherPayouts);
    
    revenueChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Revenue',
                    data: revenueData,
                    backgroundColor: 'rgba(102, 126, 234, 0.8)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Platform Fees',
                    data: platformFeesData,
                    backgroundColor: 'rgba(255, 107, 107, 0.8)',
                    borderColor: 'rgba(255, 107, 107, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Teacher Payouts',
                    data: teacherPayoutsData,
                    backgroundColor: 'rgba(78, 205, 196, 0.8)',
                    borderColor: 'rgba(78, 205, 196, 1)',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Quarterly Revenue Breakdown',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

async function loadAdminStats() {
    try {
        // Calculate totals from quarterly data
        const totalRevenue = quarterlyRevenueData.reduce((sum, q) => sum + q.totalRevenue, 0);
        const totalPlatformFees = quarterlyRevenueData.reduce((sum, q) => sum + q.platformFees, 0);
        const totalTeacherPayouts = quarterlyRevenueData.reduce((sum, q) => sum + q.teacherPayouts, 0);
        const totalBookings = quarterlyRevenueData.reduce((sum, q) => sum + q.totalBookings, 0);
        
        // Update the stats cards
        document.getElementById('totalRevenue').textContent = `$${totalRevenue.toLocaleString()}`;
        document.getElementById('totalPlatformFees').textContent = `$${totalPlatformFees.toLocaleString()}`;
        document.getElementById('totalTeacherPayouts').textContent = `$${totalTeacherPayouts.toLocaleString()}`;
        document.getElementById('totalBookingsCount').textContent = totalBookings.toLocaleString();
        
        // Load recent bookings (this would typically come from a separate API call)
        loadRecentBookings();
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

function loadRecentBookings() {
    // This would typically fetch from a separate API endpoint
    // For now, we'll use the existing bookings data
    const tableBody = document.getElementById('recentBookingsTable');
    if (!tableBody) return;
    
    // Sample data - in a real app, this would come from the API
    const recentBookings = [
        {
            student: 'Jane Doe',
            teacher: 'John Smith',
            lesson: 'Piano Fundamentals',
            date: new Date().toLocaleDateString(),
            amount: 50.00,
            status: 'Completed'
        },
        {
            student: 'Jane Doe',
            teacher: 'John Smith',
            lesson: 'Guitar Basics',
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            amount: 45.00,
            status: 'Completed'
        }
    ];
    
    tableBody.innerHTML = recentBookings.map(booking => `
        <tr>
            <td>${booking.student}</td>
            <td>${booking.teacher}</td>
            <td>${booking.lesson}</td>
            <td>${booking.date}</td>
            <td>$${booking.amount}</td>
            <td><span class="badge ${getStatusBadgeClass(booking.status)}">${booking.status}</span></td>
        </tr>
    `).join('');
}

async function loadAcquisitionSourceReport() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/acquisition-sources`);
        if (response.ok) {
            acquisitionSourceData = await response.json();
            createAcquisitionSourceChart();
            populateAcquisitionSourceTable();
        } else {
            throw new Error('Failed to load acquisition source data');
        }
    } catch (error) {
        console.error('Error loading acquisition source report:', error);
        showNotification('Failed to load acquisition source data', 'error');
    }
}

function createAcquisitionSourceChart() {
    const ctx = document.getElementById('acquisitionSourceChart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (acquisitionSourceChart) {
        acquisitionSourceChart.destroy();
    }
    
    if (acquisitionSourceData.length === 0) {
        ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }
    
    const labels = acquisitionSourceData.map(item => item.source);
    const data = acquisitionSourceData.map(item => item.count);
    const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
        '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
    ];
    
    acquisitionSourceChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Student Acquisition Sources',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const item = acquisitionSourceData[context.dataIndex];
                            return `${item.source}: ${item.count} students (${item.percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 1000
            }
        }
    });
}

function populateAcquisitionSourceTable() {
    const tableBody = document.getElementById('acquisitionSourceTable');
    if (!tableBody) return;
    
    if (acquisitionSourceData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No data available</td></tr>';
        return;
    }
    
    tableBody.innerHTML = acquisitionSourceData.map(item => `
        <tr>
            <td><strong>${item.source}</strong></td>
            <td><span class="badge bg-primary">${item.count}</span></td>
            <td><span class="badge bg-success">${item.percentage}%</span></td>
        </tr>
    `).join('');
}

async function loadInstrumentPopularityReport() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/instrument-popularity`);
        if (response.ok) {
            instrumentPopularityData = await response.json();
            createInstrumentPopularityChart();
            populateInstrumentPopularityTable();
        } else {
            throw new Error('Failed to load instrument popularity data');
        }
    } catch (error) {
        console.error('Error loading instrument popularity report:', error);
        showNotification('Failed to load instrument popularity data', 'error');
    }
}

function createInstrumentPopularityChart() {
    const ctx = document.getElementById('instrumentPopularityChart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (instrumentPopularityChart) {
        instrumentPopularityChart.destroy();
    }
    
    if (instrumentPopularityData.length === 0) {
        ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }
    
    // Take top 5 instruments for the chart
    const topInstruments = instrumentPopularityData.slice(0, 5);
    const labels = topInstruments.map(item => item.instrument);
    const data = topInstruments.map(item => item.totalBookings);
    const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
    ];
    
    instrumentPopularityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Bookings',
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: colors.slice(0, labels.length),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Top 5 Most Popular Instruments',
                    font: {
                        size: 14,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

function populateInstrumentPopularityTable() {
    const tableBody = document.getElementById('instrumentPopularityTable');
    if (!tableBody) return;
    
    if (instrumentPopularityData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No data available</td></tr>';
        return;
    }
    
    tableBody.innerHTML = instrumentPopularityData.map(item => `
        <tr>
            <td>
                <span class="badge ${getRankBadgeClass(item.rank)}">#${item.rank}</span>
            </td>
            <td><strong>${item.instrument}</strong></td>
            <td><span class="badge bg-info">${item.lessonCount}</span></td>
            <td><span class="badge bg-primary">${item.totalBookings}</span></td>
            <td><strong>$${item.averagePrice.toFixed(2)}</strong></td>
            <td><span class="badge bg-success">${item.virtualLessons}</span></td>
            <td><span class="badge bg-warning">${item.inPersonLessons}</span></td>
            <td><span class="badge bg-secondary">${item.percentage}%</span></td>
        </tr>
    `).join('');
}

function getRankBadgeClass(rank) {
    switch(rank) {
        case 1: return 'bg-warning text-dark'; // Gold
        case 2: return 'bg-secondary'; // Silver
        case 3: return 'bg-danger'; // Bronze
        default: return 'bg-light text-dark';
    }
}

async function loadLessonBookings() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/lesson-bookings`);
        if (response.ok) {
            lessonBookingsData = await response.json();
            populateLessonBookingsTable();
        } else {
            throw new Error('Failed to load lesson bookings data');
        }
    } catch (error) {
        console.error('Error loading lesson bookings:', error);
        showNotification('Failed to load lesson bookings data', 'error');
    }
}

function populateLessonBookingsTable() {
    const tableBody = document.getElementById('lessonBookingsTable');
    if (!tableBody) return;
    
    if (lessonBookingsData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="9" class="text-center text-muted">No lesson bookings found</td></tr>';
        return;
    }
    
    tableBody.innerHTML = lessonBookingsData.map(booking => {
        const scheduledDate = new Date(booking.scheduledDateTime);
        const dateStr = scheduledDate.toLocaleDateString();
        const timeStr = scheduledDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    return `
            <tr>
                <td>
                    <div>
                        <strong>${dateStr}</strong><br>
                        <small class="text-muted">${timeStr}</small>
                    </div>
                </td>
                <td>
                    <div>
                        <strong>${booking.student.firstName} ${booking.student.lastName}</strong><br>
                        <small class="text-muted">${booking.student.email}</small>
                    </div>
                </td>
                <td>
                    <div>
                        <strong>${booking.teacher.firstName} ${booking.teacher.lastName}</strong><br>
                        <small class="text-muted">${booking.teacher.email}</small>
                    </div>
                </td>
                <td>
                    <span class="badge bg-primary">${booking.lesson.instrument}</span><br>
                    <small class="text-muted">${booking.lesson.skillLevel}</small>
                </td>
                <td>
                    <div>
                        <strong>${booking.lesson.title}</strong><br>
                        <small class="text-muted">
                            ${booking.lesson.type === 0 ? 'Virtual' : 'In-Person'}
                            ${booking.lesson.location ? ` • ${booking.lesson.location}` : ''}
                        </small>
                    </div>
                </td>
                <td>
                    <span class="badge bg-info">${booking.durationMinutes} min</span>
                </td>
                <td>
                    <strong>$${booking.totalAmount.toFixed(2)}</strong>
                </td>
                <td>
                    <span class="badge ${getStatusBadgeClass(booking.status)}">${booking.status}</span>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="viewBookingDetails(${booking.bookingId})" title="View Details">
                            <i class="fas fa-eye"></i>
                            </button>
                        <button class="btn btn-outline-success" onclick="confirmBooking(${booking.bookingId})" title="Confirm" ${booking.status === 'Confirmed' ? 'disabled' : ''}>
                            <i class="fas fa-check"></i>
                            </button>
                        <button class="btn btn-outline-warning" onclick="cancelBooking(${booking.bookingId})" title="Cancel" ${booking.status === 'Cancelled' ? 'disabled' : ''}>
                            <i class="fas fa-times"></i>
                            </button>
                        </div>
                </td>
            </tr>
        `;
    }).join('');
}

async function applyLessonFilters() {
    const teacherFilter = document.getElementById('teacherFilter').value;
    const studentFilter = document.getElementById('studentFilter').value;
    const sortBy = document.getElementById('sortBy').value;
    
    try {
        showLoading(true);
        const params = new URLSearchParams();
        if (teacherFilter) params.append('teacherFilter', teacherFilter);
        if (studentFilter) params.append('studentFilter', studentFilter);
        if (sortBy) params.append('sortBy', sortBy);
        
        const response = await fetch(`${API_BASE_URL}/reports/lesson-bookings?${params.toString()}`);
        if (response.ok) {
            lessonBookingsData = await response.json();
            populateLessonBookingsTable();
            showNotification('Filters applied successfully!', 'success');
        } else {
            throw new Error('Failed to apply filters');
        }
    } catch (error) {
        console.error('Error applying filters:', error);
        showNotification('Failed to apply filters', 'error');
    } finally {
        showLoading(false);
    }
}

function sortTable(sortBy) {
    document.getElementById('sortBy').value = sortBy;
    applyLessonFilters();
}

async function refreshLessonBookings() {
    if (!currentUser || currentUser.role !== 0) {
        showNotification('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    showNotification('Refreshing lesson bookings...', 'info');
    await loadLessonBookings();
    showNotification('Lesson bookings refreshed successfully!', 'success');
}

function viewBookingDetails(bookingId) {
    const booking = lessonBookingsData.find(b => b.bookingId === bookingId);
    if (!booking) return;
    
    const scheduledDate = new Date(booking.scheduledDateTime);
    const details = `
        <div class="row">
            <div class="col-md-6">
                <h6>Student Information</h6>
                <p><strong>Name:</strong> ${booking.student.firstName} ${booking.student.lastName}</p>
                <p><strong>Email:</strong> ${booking.student.email}</p>
                <p><strong>Phone:</strong> ${booking.student.phoneNumber}</p>
                    </div>
            <div class="col-md-6">
                <h6>Teacher Information</h6>
                <p><strong>Name:</strong> ${booking.teacher.firstName} ${booking.teacher.lastName}</p>
                <p><strong>Email:</strong> ${booking.teacher.email}</p>
                <p><strong>Phone:</strong> ${booking.teacher.phoneNumber}</p>
                </div>
            </div>
        <hr>
        <div class="row">
            <div class="col-md-6">
                <h6>Lesson Details</h6>
                <p><strong>Title:</strong> ${booking.lesson.title}</p>
                <p><strong>Instrument:</strong> ${booking.lesson.instrument}</p>
                <p><strong>Skill Level:</strong> ${booking.lesson.skillLevel}</p>
                <p><strong>Type:</strong> ${booking.lesson.type === 0 ? 'Virtual' : 'In-Person'}</p>
                <p><strong>Location:</strong> ${booking.lesson.location}</p>
        </div>
            <div class="col-md-6">
                <h6>Schedule & Payment</h6>
                <p><strong>Date:</strong> ${scheduledDate.toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${scheduledDate.toLocaleTimeString()}</p>
                <p><strong>Duration:</strong> ${booking.durationMinutes} minutes</p>
                <p><strong>Amount:</strong> $${booking.totalAmount.toFixed(2)}</p>
                <p><strong>Status:</strong> <span class="badge ${getStatusBadgeClass(booking.status)}">${booking.status}</span></p>
            </div>
        </div>
        ${booking.notes ? `<hr><h6>Notes</h6><p>${booking.notes}</p>` : ''}
    `;
    
    // Create and show modal
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Booking Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    ${details}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

function confirmBooking(bookingId) {
    if (confirm('Are you sure you want to confirm this booking?')) {
        // This would typically call an API to update the booking status
        showNotification('Booking confirmed successfully!', 'success');
        refreshLessonBookings();
    }
}

function cancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        // This would typically call an API to cancel the booking
        showNotification('Booking cancelled successfully!', 'success');
        refreshLessonBookings();
    }
}

async function loadTeacherDashboard() {
    if (!currentUser || currentUser.role !== 1) {
        showNotification('Access denied. Teacher privileges required.', 'error');
        return;
    }
    
    try {
        showLoading(true);
        await loadTeacherProfile();
    } catch (error) {
        console.error('Error loading teacher dashboard:', error);
        showNotification('Failed to load teacher dashboard', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadTeacherProfile() {
    try {
        const response = await fetch(`${API_BASE_URL}/teachers/profile/${currentUser.id}`);
        if (response.ok) {
            teacherProfile = await response.json();
            updateTeacherProfileStatus();
        } else if (response.status === 404) {
            // No profile exists yet
            teacherProfile = null;
            updateTeacherProfileStatus();
        } else {
            throw new Error('Failed to load teacher profile');
        }
    } catch (error) {
        console.error('Error loading teacher profile:', error);
        showNotification('Failed to load teacher profile', 'error');
    }
}

function updateTeacherProfileStatus() {
    const statusText = document.getElementById('profileStatusText');
    const statusIcon = document.getElementById('profileStatusIcon');
    const teacherActions = document.getElementById('teacherActions');
    
    if (!teacherProfile) {
        statusText.textContent = 'No teacher profile found. Create one to start offering lessons.';
        statusIcon.innerHTML = '<i class="fas fa-exclamation-triangle fa-2x text-warning"></i>';
        teacherActions.style.display = 'none';
    } else if (!teacherProfile.isApproved) {
        statusText.textContent = 'Profile pending approval. Your profile is under review by administrators.';
        statusIcon.innerHTML = '<i class="fas fa-clock fa-2x text-warning"></i>';
        teacherActions.style.display = 'none';
    } else {
        statusText.textContent = 'Profile approved! You can now create lessons and accept bookings.';
        statusIcon.innerHTML = '<i class="fas fa-check-circle fa-2x text-success"></i>';
        teacherActions.style.display = 'block';
    }
}

function showTeacherProfileModal() {
    if (teacherProfile) {
        // Load existing profile data
        document.getElementById('teacherBio').value = teacherProfile.bio || '';
        document.getElementById('teacherHourlyRate').value = teacherProfile.hourlyRate || '';
        document.getElementById('teacherExperience').value = teacherProfile.experienceYears || '';
        document.getElementById('teacherEducation').value = teacherProfile.education || '';
        document.getElementById('teacherLocation').value = teacherProfile.location || '';
        document.getElementById('teacherProfileImage').value = teacherProfile.profileImageUrl || '';
        document.getElementById('teacherVirtualLessons').checked = teacherProfile.offersVirtualLessons || false;
        document.getElementById('teacherInPersonLessons').checked = teacherProfile.offersInPersonLessons || false;
        
        // Set instruments
        const instrumentsSelect = document.getElementById('teacherInstruments');
        Array.from(instrumentsSelect.options).forEach(option => {
            option.selected = teacherProfile.instruments.includes(option.value);
        });
        
        // Set specialties
        const specialtiesSelect = document.getElementById('teacherSpecialties');
        Array.from(specialtiesSelect.options).forEach(option => {
            option.selected = teacherProfile.specialties.includes(option.value);
        });
    } else {
        // Clear form for new profile
        document.getElementById('teacherProfileForm').reset();
    }
    
    teacherProfileModal.show();
}

async function saveTeacherProfile() {
    try {
        // Validate form
        if (!validateTeacherProfileForm()) {
            return;
        }
        
        showLoading(true);
        
        const profileData = {
            bio: document.getElementById('teacherBio').value,
            hourlyRate: parseFloat(document.getElementById('teacherHourlyRate').value),
            instruments: Array.from(document.getElementById('teacherInstruments').selectedOptions).map(option => option.value),
            specialties: Array.from(document.getElementById('teacherSpecialties').selectedOptions).map(option => option.value),
            experienceYears: parseInt(document.getElementById('teacherExperience').value),
            education: document.getElementById('teacherEducation').value,
            location: document.getElementById('teacherLocation').value,
            profileImageUrl: document.getElementById('teacherProfileImage').value,
            offersVirtualLessons: document.getElementById('teacherVirtualLessons').checked,
            offersInPersonLessons: document.getElementById('teacherInPersonLessons').checked
        };
        
        let response;
        if (teacherProfile) {
            // Update existing profile
            response = await fetch(`${API_BASE_URL}/teachers/profile/${teacherProfile.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });
        } else {
            // Create new profile
            profileData.userId = currentUser.id;
            response = await fetch(`${API_BASE_URL}/teachers/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });
        }
        
        if (response.ok) {
            teacherProfile = await response.json();
            teacherProfileModal.hide();
            updateTeacherProfileStatus();
            showNotification(teacherProfile ? 'Profile updated successfully!' : 'Profile created successfully!', 'success');
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Error saving teacher profile:', error);
        showNotification('Failed to save teacher profile: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function validateTeacherProfileForm() {
    let isValid = true;
    
    // Clear previous validation
    document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    
    // Validate bio
    const bio = document.getElementById('teacherBio');
    if (!bio.value.trim()) {
        bio.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate hourly rate
    const hourlyRate = document.getElementById('teacherHourlyRate');
    if (!hourlyRate.value || parseFloat(hourlyRate.value) <= 0) {
        hourlyRate.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate instruments
    const instruments = document.getElementById('teacherInstruments');
    if (instruments.selectedOptions.length === 0) {
        instruments.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate experience
    const experience = document.getElementById('teacherExperience');
    if (!experience.value || parseInt(experience.value) < 0) {
        experience.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate education
    const education = document.getElementById('teacherEducation');
    if (!education.value.trim()) {
        education.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate location
    const location = document.getElementById('teacherLocation');
    if (!location.value.trim()) {
        location.classList.add('is-invalid');
        isValid = false;
    }
    
    return isValid;
}

function showCreateLessonModal() {
    // Clear form
    document.getElementById('createLessonForm').reset();
    updatePricingPreview();
    createLessonModal.show();
}

async function saveLesson() {
    try {
        // Validate form
        if (!validateLessonForm()) {
            return;
        }
        
        showLoading(true);
        
        const lessonData = {
            teacherId: teacherProfile.id,
            title: document.getElementById('lessonTitle').value,
            description: document.getElementById('lessonDescription').value,
            instrument: document.getElementById('lessonInstrument').value,
            skillLevel: document.getElementById('lessonSkillLevel').value,
            type: parseInt(document.getElementById('lessonType').value),
            durationMinutes: parseInt(document.getElementById('lessonDuration').value),
            price: parseFloat(document.getElementById('lessonPrice').value),
            location: document.getElementById('lessonLocation').value,
            maxStudents: parseInt(document.getElementById('lessonMaxStudents').value)
        };
        
        const response = await fetch(`${API_BASE_URL}/lessons`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(lessonData)
        });
        
        if (response.ok) {
            createLessonModal.hide();
            showNotification('Lesson created successfully!', 'success');
            await loadTeacherLessons();
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Error creating lesson:', error);
        showNotification('Failed to create lesson: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function validateLessonForm() {
    let isValid = true;
    
    // Clear previous validation
    document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    
    // Validate title
    const title = document.getElementById('lessonTitle');
    if (!title.value.trim()) {
        title.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate description
    const description = document.getElementById('lessonDescription');
    if (!description.value.trim()) {
        description.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate instrument
    const instrument = document.getElementById('lessonInstrument');
    if (!instrument.value) {
        instrument.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate skill level
    const skillLevel = document.getElementById('lessonSkillLevel');
    if (!skillLevel.value) {
        skillLevel.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate duration
    const duration = document.getElementById('lessonDuration');
    if (!duration.value || parseInt(duration.value) < 15 || parseInt(duration.value) > 180) {
        duration.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate price
    const price = document.getElementById('lessonPrice');
    if (!price.value || parseFloat(price.value) <= 0) {
        price.classList.add('is-invalid');
        isValid = false;
    }
    
    // Validate max students
    const maxStudents = document.getElementById('lessonMaxStudents');
    if (!maxStudents.value || parseInt(maxStudents.value) < 1 || parseInt(maxStudents.value) > 10) {
        maxStudents.classList.add('is-invalid');
        isValid = false;
    }
    
    return isValid;
}

function updatePricingPreview() {
    const price = parseFloat(document.getElementById('lessonPrice').value) || 0;
    const platformFee = price * 0.15; // 15% platform fee
    const teacherEarnings = price - platformFee;
    
    document.getElementById('teacherEarningsPreview').textContent = `$${teacherEarnings.toFixed(2)}`;
    document.getElementById('platformFeePreview').textContent = `$${platformFee.toFixed(2)}`;
}

async function loadTeacherLessons() {
    try {
        const response = await fetch(`${API_BASE_URL}/lessons/teacher/${teacherProfile.id}`);
        if (response.ok) {
            teacherLessons = await response.json();
            populateTeacherLessonsTable();
            showTeacherLessonsSection();
        } else {
            throw new Error('Failed to load teacher lessons');
        }
    } catch (error) {
        console.error('Error loading teacher lessons:', error);
        showNotification('Failed to load teacher lessons', 'error');
    }
}

function populateTeacherLessonsTable() {
    const tableBody = document.getElementById('teacherLessonsTable');
    if (!tableBody) return;
    
    if (teacherLessons.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="9" class="text-center text-muted">No lessons found. Create your first lesson!</td></tr>';
        return;
    }
    
    tableBody.innerHTML = teacherLessons.map(lesson => {
        const platformFee = lesson.price * 0.15;
        const teacherEarnings = lesson.price - platformFee;
        
        return `
            <tr>
                <td>
                    <div>
                        <strong>${lesson.title}</strong><br>
                        <small class="text-muted">${lesson.description.substring(0, 50)}${lesson.description.length > 50 ? '...' : ''}</small>
                    </div>
                </td>
                <td>
                    <span class="badge bg-primary">${lesson.instrument}</span>
                </td>
                <td>
                    <span class="badge bg-info">${lesson.skillLevel}</span>
                </td>
                <td>
                    <span class="badge ${lesson.type === 0 ? 'bg-success' : 'bg-warning'}">
                        ${lesson.type === 0 ? 'Virtual' : 'In-Person'}
                    </span>
                </td>
                <td>
                    <span class="badge bg-secondary">${lesson.durationMinutes} min</span>
                </td>
                <td>
                    <strong>$${lesson.price.toFixed(2)}</strong><br>
                    <small class="text-muted">You earn: $${teacherEarnings.toFixed(2)}</small>
                </td>
                <td>
                    <span class="badge bg-light text-dark">${lesson.maxStudents}</span>
                </td>
                <td>
                    <span class="badge ${lesson.isActive ? 'bg-success' : 'bg-danger'}">
                        ${lesson.isActive ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="editLesson(${lesson.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-${lesson.isActive ? 'warning' : 'success'}" onclick="toggleLessonStatus(${lesson.id})" title="${lesson.isActive ? 'Deactivate' : 'Activate'}">
                            <i class="fas fa-${lesson.isActive ? 'pause' : 'play'}"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function showTeacherLessonsSection() {
    document.getElementById('teacherLessonsSection').style.display = 'block';
    document.getElementById('teacherEarningsSection').style.display = 'none';
}

async function loadTeacherEarnings() {
    try {
        const response = await fetch(`${API_BASE_URL}/teachers/earnings/${teacherProfile.id}`);
        if (response.ok) {
            teacherEarnings = await response.json();
            populateTeacherEarnings();
            showTeacherEarningsSection();
        } else {
            throw new Error('Failed to load teacher earnings');
        }
    } catch (error) {
        console.error('Error loading teacher earnings:', error);
        showNotification('Failed to load teacher earnings', 'error');
    }
}

function populateTeacherEarnings() {
    if (!teacherEarnings) return;
    
    document.getElementById('totalLessonsCount').textContent = teacherEarnings.totalLessons;
    document.getElementById('totalRevenueAmount').textContent = `$${teacherEarnings.totalRevenue.toFixed(2)}`;
    document.getElementById('teacherEarningsAmount').textContent = `$${teacherEarnings.teacherEarnings.toFixed(2)}`;
    document.getElementById('platformFeesAmount').textContent = `$${teacherEarnings.platformFees.toFixed(2)}`;
}

function showTeacherEarningsSection() {
    document.getElementById('teacherEarningsSection').style.display = 'block';
    document.getElementById('teacherLessonsSection').style.display = 'none';
}

function editLesson(lessonId) {
    const lesson = teacherLessons.find(l => l.id === lessonId);
    if (!lesson) return;
    
    // Populate form with lesson data
    document.getElementById('lessonTitle').value = lesson.title;
    document.getElementById('lessonDescription').value = lesson.description;
    document.getElementById('lessonInstrument').value = lesson.instrument;
    document.getElementById('lessonSkillLevel').value = lesson.skillLevel;
    document.getElementById('lessonType').value = lesson.type;
    document.getElementById('lessonDuration').value = lesson.durationMinutes;
    document.getElementById('lessonPrice').value = lesson.price;
    document.getElementById('lessonLocation').value = lesson.location;
    document.getElementById('lessonMaxStudents').value = lesson.maxStudents;
    
    updatePricingPreview();
    createLessonModal.show();
}

async function toggleLessonStatus(lessonId) {
    const lesson = teacherLessons.find(l => l.id === lessonId);
    if (!lesson) return;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/lessons/${lessonId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: lesson.title,
                description: lesson.description,
                instrument: lesson.instrument,
                skillLevel: lesson.skillLevel,
                type: lesson.type,
                durationMinutes: lesson.durationMinutes,
                price: lesson.price,
                location: lesson.location,
                maxStudents: lesson.maxStudents,
                isActive: !lesson.isActive
            })
        });
        
        if (response.ok) {
            showNotification(`Lesson ${!lesson.isActive ? 'activated' : 'deactivated'} successfully!`, 'success');
            await loadTeacherLessons();
        } else {
            throw new Error('Failed to update lesson status');
        }
    } catch (error) {
        console.error('Error updating lesson status:', error);
        showNotification('Failed to update lesson status', 'error');
    } finally {
        showLoading(false);
    }
}

function showAvailabilityModal() {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('availabilityDate').value = today;
    document.getElementById('bulkStartDate').value = today;
    
    // Clear form
    document.getElementById('availabilityForm').reset();
    document.getElementById('availabilityDate').value = today;
    document.getElementById('bulkStartDate').value = today;
    
    availabilityModal.show();
}

async function saveAvailability() {
    try {
        const bulkStartDate = document.getElementById('bulkStartDate').value;
        const bulkEndDate = document.getElementById('bulkEndDate').value;
        const bulkTimeSlots = document.getElementById('bulkTimeSlots').value;
        
        if (bulkStartDate && bulkEndDate && bulkTimeSlots) {
            // Handle bulk availability
            await saveBulkAvailability();
        } else {
            // Handle single availability
            await saveSingleAvailability();
        }
    } catch (error) {
        console.error('Error saving availability:', error);
        showNotification('Failed to save availability: ' + error.message, 'error');
    }
}

async function saveSingleAvailability() {
    const date = document.getElementById('availabilityDate').value;
    const startTime = document.getElementById('availabilityStartTime').value;
    const endTime = document.getElementById('availabilityEndTime').value;
    const durationSelect = document.getElementById('availabilityDuration').value;
    const customDuration = document.getElementById('customDurationMinutes').value;
    
    if (!date || !startTime || !endTime || !durationSelect) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Get the selected duration
    let selectedDuration;
    if (durationSelect === 'custom') {
        if (!customDuration || customDuration < 15 || customDuration > 240) {
            showNotification('Custom duration must be between 15 and 240 minutes', 'error');
            return;
        }
        if (customDuration % 15 !== 0) {
            showNotification('Custom duration must be in 15-minute increments', 'error');
            return;
        }
        selectedDuration = parseInt(customDuration);
    } else {
        selectedDuration = parseInt(durationSelect);
    }
    
    // Validate duration matches selected duration
    const startDateTime = new Date(`${date}T${startTime}`);
    const endDateTime = new Date(`${date}T${endTime}`);
    const actualDuration = (endDateTime - startDateTime) / (1000 * 60); // minutes
    
    if (actualDuration !== selectedDuration) {
        showNotification(`Availability slot must be exactly ${selectedDuration} minutes`, 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/availability`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                teacherId: teacherProfile.id,
                startTime: startDateTime.toISOString(),
                endTime: endDateTime.toISOString()
            })
        });
        
        if (response.ok) {
            availabilityModal.hide();
            showNotification('Availability saved successfully!', 'success');
            await loadTeacherAvailability();
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } finally {
        showLoading(false);
    }
}

async function saveBulkAvailability() {
    const startDate = document.getElementById('bulkStartDate').value;
    const endDate = document.getElementById('bulkEndDate').value;
    const timeSlots = document.getElementById('bulkTimeSlots').value;
    const durationSelect = document.getElementById('availabilityDuration').value;
    const customDuration = document.getElementById('customDurationMinutes').value;
    
    if (!startDate || !endDate || !timeSlots || !durationSelect) {
        showNotification('Please fill in all bulk availability fields', 'error');
        return;
    }
    
    // Get the selected duration
    let selectedDuration;
    if (durationSelect === 'custom') {
        if (!customDuration || customDuration < 15 || customDuration > 240) {
            showNotification('Custom duration must be between 15 and 240 minutes', 'error');
            return;
        }
        if (customDuration % 15 !== 0) {
            showNotification('Custom duration must be in 15-minute increments', 'error');
            return;
        }
        selectedDuration = parseInt(customDuration);
    } else {
        selectedDuration = parseInt(durationSelect);
    }
    
    const timeSlotsList = generateTimeSlots(startDate, endDate, timeSlots, selectedDuration);
    
    if (timeSlotsList.length === 0) {
        showNotification('No valid time slots generated', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/availability/bulk`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                teacherId: teacherProfile.id,
                timeSlots: timeSlotsList
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            availabilityModal.hide();
            showNotification(`Bulk availability saved! ${result.createdSlots} slots created.`, 'success');
            await loadTeacherAvailability();
        } else {
            const error = await response.json();
            showNotification(`Bulk availability partially saved. ${error.createdSlots} slots created.`, 'warning');
            if (error.errors && error.errors.length > 0) {
                console.log('Errors:', error.errors);
            }
            await loadTeacherAvailability();
        }
    } finally {
        showLoading(false);
    }
}

function generateTimeSlots(startDate, endDate, timeSlotType, durationMinutes = 30) {
    const slots = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    let timeRanges = [];
    
    switch (timeSlotType) {
        case 'morning':
            timeRanges = [{ start: '09:00', end: '12:00' }];
            break;
        case 'afternoon':
            timeRanges = [{ start: '13:00', end: '17:00' }];
            break;
        case 'evening':
            timeRanges = [{ start: '18:00', end: '21:00' }];
            break;
        case 'custom':
            const customStart = document.getElementById('customStartTime').value;
            const customEnd = document.getElementById('customEndTime').value;
            if (customStart && customEnd) {
                timeRanges = [{ start: customStart, end: customEnd }];
            }
            break;
    }
    
    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
        for (const range of timeRanges) {
            const [startHour, startMin] = range.start.split(':').map(Number);
            const [endHour, endMin] = range.end.split(':').map(Number);
            
            const slotStart = new Date(date);
            slotStart.setHours(startHour, startMin, 0, 0);
            
            const slotEnd = new Date(date);
            slotEnd.setHours(endHour, endMin, 0, 0);
            
            // Generate slots with flexible duration
            for (let time = new Date(slotStart); time < slotEnd; time.setMinutes(time.getMinutes() + durationMinutes)) {
                const slotEndTime = new Date(time);
                slotEndTime.setMinutes(slotEndTime.getMinutes() + durationMinutes);
                
                // Make sure the slot doesn't exceed the time range
                if (slotEndTime <= slotEnd) {
                    slots.push({
                        startTime: time.toISOString(),
                        endTime: slotEndTime.toISOString()
                    });
                }
            }
        }
    }
    
    return slots;
}

async function loadTeacherAvailability() {
    try {
        const startDate = document.getElementById('availabilityStartDate')?.value;
        const endDate = document.getElementById('availabilityEndDate')?.value;
        
        let url = `${API_BASE_URL}/availability/teacher/${teacherProfile.id}`;
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (params.toString()) url += `?${params.toString()}`;
        
        const response = await fetch(url);
        if (response.ok) {
            teacherAvailability = await response.json();
            populateTeacherAvailabilityTable();
            showTeacherAvailabilitySection();
        } else {
            throw new Error('Failed to load teacher availability');
        }
    } catch (error) {
        console.error('Error loading teacher availability:', error);
        showNotification('Failed to load teacher availability', 'error');
    }
}

function populateTeacherAvailabilityTable() {
    const tableBody = document.getElementById('teacherAvailabilityTable');
    if (!tableBody) return;
    
    if (teacherAvailability.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No availability found. Add some availability slots!</td></tr>';
        return;
    }
    
    tableBody.innerHTML = teacherAvailability.map(slot => {
        const startTime = new Date(slot.startTime);
        const endTime = new Date(slot.endTime);
        const duration = (endTime - startTime) / (1000 * 60); // minutes
        
        // Format duration display
        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;
        let durationText = '';
        if (hours > 0) {
            durationText += `${hours}h`;
        }
        if (minutes > 0) {
            if (hours > 0) durationText += ' ';
            durationText += `${minutes}m`;
        }
        
        return `
            <tr>
                <td>
                    <strong>${startTime.toLocaleDateString()}</strong>
                </td>
                <td>
                    <span class="badge bg-primary">${startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </td>
                <td>
                    <span class="badge bg-success">${endTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </td>
                <td>
                    <span class="badge bg-info">${durationText}</span>
                </td>
                <td>
                    <span class="badge ${slot.isAvailable ? 'bg-success' : 'bg-danger'}">
                        ${slot.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-outline-danger btn-sm" onclick="deleteAvailability(${slot.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function showTeacherAvailabilitySection() {
    document.getElementById('teacherAvailabilitySection').style.display = 'block';
    document.getElementById('teacherLessonsSection').style.display = 'none';
    document.getElementById('teacherEarningsSection').style.display = 'none';
}

async function deleteAvailability(availabilityId) {
    if (!confirm('Are you sure you want to delete this availability slot?')) {
        return;
    }
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/availability/${availabilityId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Availability deleted successfully!', 'success');
            await loadTeacherAvailability();
        } else {
            throw new Error('Failed to delete availability');
        }
    } catch (error) {
        console.error('Error deleting availability:', error);
        showNotification('Failed to delete availability', 'error');
    } finally {
        showLoading(false);
    }
}

function filterAvailability() {
    loadTeacherAvailability();
}

async function loadTeacherBookedLessons() {
    try {
        const startDate = document.getElementById('bookedLessonsStartDate')?.value;
        const endDate = document.getElementById('bookedLessonsEndDate')?.value;
        const status = document.getElementById('bookedLessonsStatus')?.value;
        
        let url = `${API_BASE_URL}/teachers/booked-lessons/${teacherProfile.id}`;
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (params.toString()) url += `?${params.toString()}`;
        
        const response = await fetch(url);
        if (response.ok) {
            teacherBookedLessons = await response.json();
            
            // Filter by status if selected
            if (status !== '') {
                teacherBookedLessons = teacherBookedLessons.filter(lesson => lesson.bookingStatus === parseInt(status));
            }
            
            populateTeacherBookedLessonsTable();
            showTeacherBookedLessonsSection();
        } else {
            throw new Error('Failed to load teacher booked lessons');
        }
    } catch (error) {
        console.error('Error loading teacher booked lessons:', error);
        showNotification('Failed to load teacher booked lessons', 'error');
    }
}

function populateTeacherBookedLessonsTable() {
    const tableBody = document.getElementById('teacherBookedLessonsTable');
    if (!tableBody) return;
    
    if (teacherBookedLessons.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="9" class="text-center text-muted">No booked lessons found.</td></tr>';
        return;
    }
    
    tableBody.innerHTML = teacherBookedLessons.map(lesson => {
        const scheduledDate = new Date(lesson.scheduledDateTime);
        const dateStr = scheduledDate.toLocaleDateString();
        const timeStr = scheduledDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        return `
            <tr>
                <td>
                    <div>
                        <strong>${dateStr}</strong><br>
                        <small class="text-muted">${timeStr}</small>
                    </div>
                </td>
                <td>
                    <div>
                        <strong>${lesson.student.firstName} ${lesson.student.lastName}</strong><br>
                        <small class="text-muted">${lesson.student.email}</small><br>
                        <small class="text-muted">${lesson.student.phoneNumber}</small>
                    </div>
                </td>
                <td>
                    <div>
                        <strong>${lesson.lesson.title}</strong><br>
                        <small class="text-muted">${lesson.lesson.description.substring(0, 50)}${lesson.lesson.description.length > 50 ? '...' : ''}</small>
                    </div>
                </td>
                <td>
                    <span class="badge bg-primary">${lesson.lesson.instrument}</span><br>
                    <small class="text-muted">${lesson.lesson.skillLevel}</small>
                </td>
                <td>
                    <span class="badge bg-info">${lesson.durationMinutes} min</span>
                </td>
                <td>
                    <strong>$${lesson.totalAmount.toFixed(2)}</strong>
                </td>
                <td>
                    <span class="badge ${getBookingStatusBadgeClass(lesson.bookingStatus)}">${getBookingStatusText(lesson.bookingStatus)}</span>
                </td>
                <td>
                    <button class="btn btn-outline-info btn-sm" onclick="viewLessonSheetMusic(${lesson.bookingId})" title="View Sheet Music">
                        <i class="fas fa-music me-1"></i>View
                    </button>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="viewBookedLessonDetails(${lesson.bookingId})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="updateBookingStatus(${lesson.bookingId}, 2)" title="Confirm" ${lesson.bookingStatus === 1 ? '' : 'disabled'}>
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn btn-outline-warning" onclick="updateBookingStatus(${lesson.bookingId}, 2)" title="Complete" ${lesson.bookingStatus === 1 ? '' : 'disabled'}>
                            <i class="fas fa-flag-checkered"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function showTeacherBookedLessonsSection() {
    document.getElementById('teacherBookedLessonsSection').style.display = 'block';
    document.getElementById('teacherLessonsSection').style.display = 'none';
    document.getElementById('teacherAvailabilitySection').style.display = 'none';
    document.getElementById('teacherEarningsSection').style.display = 'none';
}

function getBookingStatusBadgeClass(status) {
    switch (status) {
        case 0: return 'bg-warning'; // Pending
        case 1: return 'bg-primary'; // Confirmed
        case 2: return 'bg-success'; // Completed
        case 3: return 'bg-danger'; // Cancelled
        case 4: return 'bg-secondary'; // No Show
        default: return 'bg-light text-dark';
    }
}

function getBookingStatusText(status) {
    switch (status) {
        case 0: return 'Pending';
        case 1: return 'Confirmed';
        case 2: return 'Completed';
        case 3: return 'Cancelled';
        case 4: return 'No Show';
        default: return 'Unknown';
    }
}

function viewBookedLessonDetails(bookingId) {
    const lesson = teacherBookedLessons.find(l => l.bookingId === bookingId);
    if (!lesson) return;
    
    const scheduledDate = new Date(lesson.scheduledDateTime);
    const details = `
        <div class="row">
            <div class="col-md-6">
                <h6>Student Information</h6>
                <p><strong>Name:</strong> ${lesson.student.firstName} ${lesson.student.lastName}</p>
                <p><strong>Email:</strong> ${lesson.student.email}</p>
                <p><strong>Phone:</strong> ${lesson.student.phoneNumber}</p>
            </div>
            <div class="col-md-6">
                <h6>Lesson Information</h6>
                <p><strong>Title:</strong> ${lesson.lesson.title}</p>
                <p><strong>Instrument:</strong> ${lesson.lesson.instrument}</p>
                <p><strong>Skill Level:</strong> ${lesson.lesson.skillLevel}</p>
                <p><strong>Type:</strong> ${lesson.lesson.type === 0 ? 'Virtual' : 'In-Person'}</p>
                <p><strong>Location:</strong> ${lesson.lesson.location}</p>
            </div>
        </div>
        <hr>
        <div class="row">
            <div class="col-md-6">
                <h6>Schedule & Payment</h6>
                <p><strong>Date:</strong> ${scheduledDate.toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${scheduledDate.toLocaleTimeString()}</p>
                <p><strong>Duration:</strong> ${lesson.durationMinutes} minutes</p>
                <p><strong>Amount:</strong> $${lesson.totalAmount.toFixed(2)}</p>
                <p><strong>Status:</strong> <span class="badge ${getBookingStatusBadgeClass(lesson.bookingStatus)}">${getBookingStatusText(lesson.bookingStatus)}</span></p>
            </div>
            <div class="col-md-6">
                <h6>Lesson Description</h6>
                <p>${lesson.lesson.description}</p>
            </div>
        </div>
        ${lesson.notes ? `<hr><h6>Notes</h6><p>${lesson.notes}</p>` : ''}
    `;
    
    // Create and show modal
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Booked Lesson Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    ${details}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

async function updateBookingStatus(bookingId, status) {
    const statusText = getBookingStatusText(status);
    if (!confirm(`Are you sure you want to mark this lesson as ${statusText.toLowerCase()}?`)) {
        return;
    }
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/teachers/bookings/${bookingId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: status,
                notes: ''
            })
        });
        
        if (response.ok) {
            showNotification(`Lesson marked as ${statusText.toLowerCase()} successfully!`, 'success');
            await loadTeacherBookedLessons();
        } else {
            throw new Error('Failed to update booking status');
        }
    } catch (error) {
        console.error('Error updating booking status:', error);
        showNotification('Failed to update booking status', 'error');
    } finally {
        showLoading(false);
    }
}

function filterBookedLessons() {
    loadTeacherBookedLessons();
}

function refreshBookedLessons() {
    loadTeacherBookedLessons();
}

function loadTeacherBookings() {
    loadTeacherBookedLessons();
}

// Student Profile Functions
async function loadStudentProfile() {
    if (!currentUser || currentUser.role !== 2) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/students/profile/${currentUser.id}`);
        if (response.ok) {
            studentProfile = await response.json();
            displayStudentProfile();
        } else if (response.status === 404) {
            // No profile exists yet
            showStudentProfileStatus();
        } else {
            throw new Error('Failed to load student profile');
        }
    } catch (error) {
        console.error('Error loading student profile:', error);
        showStudentProfileStatus();
    }
}

function displayStudentProfile() {
    if (!studentProfile) return;
    
    // Hide profile status, show profile info
    document.getElementById('studentProfileStatus').style.display = 'none';
    document.getElementById('studentProfileInfo').style.display = 'block';
    
    // Display profile information
    const instrumentsDisplay = document.getElementById('studentInstrumentsDisplay');
    if (instrumentsDisplay) {
        instrumentsDisplay.innerHTML = studentProfile.preferredInstruments
            .map(instrument => `<span class="badge bg-primary me-1">${instrument}</span>`)
            .join('');
    }
    
    const skillLevelDisplay = document.getElementById('studentSkillLevelDisplay');
    if (skillLevelDisplay) {
        skillLevelDisplay.textContent = studentProfile.skillLevel;
    }
    
    const learningGoalsDisplay = document.getElementById('studentLearningGoalsDisplay');
    if (learningGoalsDisplay) {
        learningGoalsDisplay.textContent = studentProfile.learningGoals;
    }
    
    const acquisitionSourceDisplay = document.getElementById('studentAcquisitionSourceDisplay');
    if (acquisitionSourceDisplay) {
        acquisitionSourceDisplay.textContent = studentProfile.acquisitionSource;
    }
}

function showStudentProfileStatus() {
    document.getElementById('studentProfileStatus').style.display = 'block';
    document.getElementById('studentProfileInfo').style.display = 'none';
}

function showStudentProfileModal() {
    if (studentProfile) {
        // Editing existing profile
        document.getElementById('studentPreferredInstruments').value = studentProfile.preferredInstruments;
        document.getElementById('studentSkillLevel').value = studentProfile.skillLevel;
        document.getElementById('studentLearningGoals').value = studentProfile.learningGoals;
        document.getElementById('studentAcquisitionSource').value = studentProfile.acquisitionSource;
    } else {
        // Creating new profile
        document.getElementById('studentProfileForm').reset();
    }
    studentProfileModal.show();
}

async function saveStudentProfile() {
    if (!validateStudentProfileForm()) {
        return;
    }
    
    try {
        showLoading(true);
        
        const formData = {
            userId: currentUser.id,
            preferredInstruments: Array.from(document.getElementById('studentPreferredInstruments').selectedOptions).map(option => option.value),
            skillLevel: document.getElementById('studentSkillLevel').value,
            learningGoals: document.getElementById('studentLearningGoals').value,
            acquisitionSource: document.getElementById('studentAcquisitionSource').value
        };
        
        let response;
        if (studentProfile) {
            // Update existing profile
            response = await fetch(`${API_BASE_URL}/students/profile/${studentProfile.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        } else {
            // Create new profile
            response = await fetch(`${API_BASE_URL}/students/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        }
        
        if (response.ok) {
            studentProfile = await response.json();
            studentProfileModal.hide();
            showNotification('Student profile saved successfully!', 'success');
            displayStudentProfile();
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Error saving student profile:', error);
        showNotification('Failed to save student profile', 'error');
    } finally {
        showLoading(false);
    }
}

function validateStudentProfileForm() {
    const form = document.getElementById('studentProfileForm');
    const preferredInstruments = document.getElementById('studentPreferredInstruments');
    const skillLevel = document.getElementById('studentSkillLevel');
    const learningGoals = document.getElementById('studentLearningGoals');
    const acquisitionSource = document.getElementById('studentAcquisitionSource');
    
    let isValid = true;
    
    // Validate preferred instruments
    if (preferredInstruments.selectedOptions.length === 0) {
        preferredInstruments.classList.add('is-invalid');
        isValid = false;
    } else {
        preferredInstruments.classList.remove('is-invalid');
    }
    
    // Validate skill level
    if (!skillLevel.value) {
        skillLevel.classList.add('is-invalid');
        isValid = false;
    } else {
        skillLevel.classList.remove('is-invalid');
    }
    
    // Validate learning goals
    if (!learningGoals.value.trim()) {
        learningGoals.classList.add('is-invalid');
        isValid = false;
    } else {
        learningGoals.classList.remove('is-invalid');
    }
    
    // Validate acquisition source
    if (!acquisitionSource.value) {
        acquisitionSource.classList.add('is-invalid');
        isValid = false;
    } else {
        acquisitionSource.classList.remove('is-invalid');
    }
    
    return isValid;
}

// Student Booking Functions
async function searchAvailableTeachers() {
    const startDate = document.getElementById('bookingStartDate').value;
    const endDate = document.getElementById('bookingEndDate').value;
    const instrument = document.getElementById('bookingInstrument').value;
    
    if (!startDate || !endDate) {
        showNotification('Please select both start and end dates', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        let url = `${API_BASE_URL}/studentbooking/teachers?startDate=${startDate}&endDate=${endDate}`;
        if (instrument) {
            url += `&instrument=${encodeURIComponent(instrument)}`;
        }
        
        const response = await fetch(url);
        if (response.ok) {
            availableTeachers = await response.json();
            populateAvailableTeachers();
            showAvailableTeachers();
        } else {
            throw new Error('Failed to load available teachers');
        }
    } catch (error) {
        console.error('Error loading available teachers:', error);
        showNotification('Failed to load available teachers', 'error');
    } finally {
        showLoading(false);
    }
}

function populateAvailableTeachers() {
    const grid = document.getElementById('availableTeachersGrid');
    if (!grid) return;
    
    if (availableTeachers.length === 0) {
        const selectedInstrument = document.getElementById('bookingInstrument').value;
        let message = 'No teachers available for the selected criteria.';
        
        if (selectedInstrument) {
            message = `No teachers found offering ${selectedInstrument} lessons for the selected date range. Try selecting a different instrument or date range.`;
        }
        
        grid.innerHTML = `
            <div class="col-12 text-center text-muted">
                <i class="fas fa-search fa-3x mb-3 text-muted"></i>
                <h5>No Results Found</h5>
                <p>${message}</p>
                <button class="btn btn-outline-primary" onclick="clearSearchFilters()">
                    <i class="fas fa-refresh me-1"></i>Clear Filters
                </button>
            </div>
        `;
        return;
    }
    
    // Add search result header
    const selectedInstrument = document.getElementById('bookingInstrument').value;
    const resultCount = availableTeachers.length;
    const instrumentText = selectedInstrument ? ` for ${selectedInstrument}` : '';
    
    grid.innerHTML = `
        <div class="col-12 mb-3">
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Found ${resultCount} teacher${resultCount !== 1 ? 's' : ''}${instrumentText}
                ${selectedInstrument ? ` offering ${selectedInstrument} lessons` : ''}
            </div>
        </div>
    ` + availableTeachers.map(teacher => `
        <div class="col-md-6 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <h5 class="card-title">${teacher.firstName} ${teacher.lastName}</h5>
                    <p class="card-text">${teacher.bio}</p>
                    <div class="mb-2">
                        <strong>Instruments:</strong> ${teacher.instruments.map(inst => `<span class="badge bg-primary me-1">${inst}</span>`).join('')}
                    </div>
                    <div class="mb-2">
                        <strong>Experience:</strong> ${teacher.experienceYears} years
                    </div>
                    <div class="mb-2">
                        <strong>Rate:</strong> $${teacher.hourlyRate}/hour
                    </div>
                    <div class="mb-2">
                        <strong>Location:</strong> ${teacher.location}
                    </div>
                    <div class="mb-2">
                        <strong>Lesson Price:</strong> $${(teacher.lessonPrice || 50.00).toFixed(2)}
                        ${teacher.lessonTitle ? `<br><small class="text-muted">${teacher.lessonTitle} - ${teacher.lessonInstrument}</small>` : ''}
                    </div>
                    <div class="mb-3">
                        <span class="badge ${teacher.offersVirtualLessons ? 'bg-success' : 'bg-secondary'} me-1">Virtual</span>
                        <span class="badge ${teacher.offersInPersonLessons ? 'bg-success' : 'bg-secondary'}">In-Person</span>
                    </div>
                    <button class="btn btn-primary" onclick="viewTeacherAvailability(${teacher.teacherId}, '${teacher.firstName} ${teacher.lastName}', '${teacher.bio}', '${teacher.location}', ${teacher.lessonPrice || 50.00})">
                        <i class="fas fa-calendar me-1"></i>View Availability
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function showAvailableTeachers() {
    document.getElementById('availableTeachersSection').style.display = 'block';
    document.getElementById('teacherAvailabilitySection').style.display = 'none';
}

async function viewTeacherAvailability(teacherId, teacherName, teacherBio, teacherLocation, lessonPrice = 50.00) {
    selectedTeacher = { id: teacherId, name: teacherName, bio: teacherBio, location: teacherLocation, lessonPrice: lessonPrice };
    
    const startDate = document.getElementById('bookingStartDate').value;
    const endDate = document.getElementById('bookingEndDate').value;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/studentbooking/availability/${teacherId}?startDate=${startDate}&endDate=${endDate}`);
        if (response.ok) {
            teacherAvailability = await response.json();
            populateTeacherAvailabilityTable();
            showTeacherAvailability();
        } else {
            throw new Error('Failed to load teacher availability');
        }
    } catch (error) {
        console.error('Error loading teacher availability:', error);
        showNotification('Failed to load teacher availability', 'error');
    } finally {
        showLoading(false);
    }
}

function populateTeacherAvailabilityTable() {
    const tableBody = document.getElementById('teacherAvailabilityTable');
    if (!tableBody) return;
    
    if (teacherAvailability.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No available time slots found.</td></tr>';
        return;
    }
    
    tableBody.innerHTML = teacherAvailability.map(slot => {
        const startDate = new Date(slot.startTime);
        const endDate = new Date(slot.endTime);
        const dateStr = startDate.toLocaleDateString();
        const timeStr = startDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const duration = (endDate - startDate) / (1000 * 60); // minutes
        
        // Format duration display
        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;
        let durationText = '';
        if (hours > 0) {
            durationText += `${hours} hour${hours > 1 ? 's' : ''}`;
        }
        if (minutes > 0) {
            if (hours > 0) durationText += ' ';
            durationText += `${minutes} minute${minutes > 1 ? 's' : ''}`;
        }
        
        return `
            <tr>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="availabilitySlot" value="${slot.id}" 
                               onchange="selectAvailabilitySlot(${slot.id}, '${slot.startTime}', '${slot.endTime}')">
                    </div>
                </td>
                <td>${dateStr}</td>
                <td>${timeStr}</td>
                <td>${durationText}</td>
                <td><span class="badge bg-success">Available</span></td>
            </tr>
        `;
    }).join('');
}

function showTeacherAvailability() {
    document.getElementById('availableTeachersSection').style.display = 'none';
    document.getElementById('teacherAvailabilitySection').style.display = 'block';
    
    document.getElementById('selectedTeacherName').textContent = selectedTeacher.name;
    document.getElementById('selectedTeacherInfo').textContent = `${selectedTeacher.bio} - ${selectedTeacher.location}`;
}

function hideTeacherAvailability() {
    document.getElementById('teacherAvailabilitySection').style.display = 'none';
    document.getElementById('availableTeachersSection').style.display = 'block';
}

function selectAvailabilitySlot(availabilityId, startTime, endTime) {
    selectedAvailability = {
        id: availabilityId,
        startTime: startTime,
        endTime: endTime
    };
}

function showBookingModal() {
    if (!selectedAvailability) {
        showNotification('Please select a time slot first', 'error');
        return;
    }
    
    const startDate = new Date(selectedAvailability.startTime);
    const endDate = new Date(selectedAvailability.endTime);
    const duration = (endDate - startDate) / (1000 * 60); // minutes
    
    document.getElementById('bookingTeacherName').textContent = selectedTeacher.name;
    document.getElementById('bookingDateTime').textContent = `${startDate.toLocaleDateString()} at ${startDate.toLocaleTimeString()}`;
    // Format duration display
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    let durationText = '';
    if (hours > 0) {
        durationText += `${hours} hour${hours > 1 ? 's' : ''}`;
    }
    if (minutes > 0) {
        if (hours > 0) durationText += ' ';
        durationText += `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
    document.getElementById('bookingDuration').textContent = durationText;
    document.getElementById('bookingAmount').textContent = `$${selectedTeacher.lessonPrice.toFixed(2)}`; // Use actual lesson price
    
    studentBookingModal.show();
}

async function confirmStudentBooking() {
    if (!selectedAvailability || !selectedTeacher) {
        showNotification('Please select a time slot first', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        const notes = document.getElementById('bookingNotes').value;
        const isRecurring = document.getElementById('isRecurringBooking').checked;
        
        let requestBody = {
            studentId: currentUser.id,
            teacherId: selectedTeacher.id,
            availabilityId: selectedAvailability.id,
            lessonId: 1, // Default lesson ID - in real app, student would select lesson
            notes: notes
        };
        
        // Add recurring booking data if applicable
        if (isRecurring) {
            const frequency = parseInt(document.getElementById('recurringFrequency').value);
            const endDate = document.getElementById('recurringEndDate').value;
            
            requestBody.isRecurring = true;
            requestBody.frequency = frequency;
            requestBody.endDate = endDate || null;
        }
        
        const response = await fetch(`${API_BASE_URL}/studentbooking/book`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        if (response.ok) {
            const result = await response.json();
            
            // Associate uploaded sheet music with the booking
            if (uploadedSheetMusic.length > 0) {
                await associateSheetMusicWithBooking(result.id || result.bookingId);
            }
            
            studentBookingModal.hide();
            
            if (isRecurring) {
                showNotification(`Recurring lesson series created! ${result.lessonsCreated} lessons scheduled.`, 'success');
            } else {
                showNotification('Lesson booked successfully!', 'success');
            }
            
            // Reset form
            selectedAvailability = null;
            selectedTeacher = null;
            document.getElementById('bookingNotes').value = '';
            uploadedSheetMusic = [];
            displayUploadedSheetMusic();
            
            // Hide availability section
            hideTeacherAvailability();
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Error creating booking:', error);
        showNotification('Failed to create booking', 'error');
    } finally {
        showLoading(false);
    }
}

function refreshBookingData() {
    // Reset all booking data
    availableTeachers = [];
    selectedTeacher = null;
    teacherAvailability = [];
    selectedAvailability = null;
    
    // Hide sections
    document.getElementById('availableTeachersSection').style.display = 'none';
    document.getElementById('teacherAvailabilitySection').style.display = 'none';
    
    // Reset form
    document.getElementById('bookingStartDate').value = '';
    document.getElementById('bookingEndDate').value = '';
    document.getElementById('bookingInstrument').value = '';
    
    showNotification('Booking data refreshed', 'info');
}

function clearSearchFilters() {
    // Clear all search filters
    document.getElementById('bookingStartDate').value = '';
    document.getElementById('bookingEndDate').value = '';
    document.getElementById('bookingInstrument').value = '';
    
    // Hide search results
    document.getElementById('availableTeachersSection').style.display = 'none';
    document.getElementById('teacherAvailabilitySection').style.display = 'none';
    
    // Clear data
    availableTeachers = [];
    selectedTeacher = null;
    teacherAvailability = [];
    selectedAvailability = null;
    
    showNotification('Search filters cleared', 'info');
}

function quickFilterInstrument(instrument) {
    // Set the instrument filter
    document.getElementById('bookingInstrument').value = instrument;
    
    // Set default date range if not set (next 30 days)
    const startDate = document.getElementById('bookingStartDate');
    const endDate = document.getElementById('bookingEndDate');
    
    if (!startDate.value) {
        const today = new Date();
        startDate.value = today.toISOString().split('T')[0];
    }
    
    if (!endDate.value) {
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 30);
        endDate.value = futureDate.toISOString().split('T')[0];
    }
    
    // Update quick filter button states
    updateQuickFilterButtons(instrument);
    
    // Automatically search
    searchAvailableTeachers();
}

function updateQuickFilterButtons(selectedInstrument) {
    // Reset all quick filter buttons
    const quickFilterButtons = document.querySelectorAll('[onclick^="quickFilterInstrument"]');
    quickFilterButtons.forEach(button => {
        button.classList.remove('btn-primary');
        button.classList.add('btn-outline-secondary');
    });
    
    // Highlight the selected button
    const selectedButton = document.querySelector(`[onclick="quickFilterInstrument('${selectedInstrument}')"]`);
    if (selectedButton) {
        selectedButton.classList.remove('btn-outline-secondary');
        selectedButton.classList.add('btn-primary');
    }
}

// Recurring Booking Functions
function toggleRecurringOptions() {
    const isRecurring = document.getElementById('isRecurringBooking').checked;
    const recurringOptions = document.getElementById('recurringOptions');
    const recurringPreview = document.getElementById('recurringPreview');
    
    if (isRecurring) {
        recurringOptions.style.display = 'block';
        updateRecurringPreview();
        
        // Add change listeners
        document.getElementById('recurringFrequency').addEventListener('change', updateRecurringPreview);
        document.getElementById('recurringEndDate').addEventListener('change', updateRecurringPreview);
    } else {
        recurringOptions.style.display = 'none';
        recurringPreview.style.display = 'none';
    }
}

function updateRecurringPreview() {
    const isRecurring = document.getElementById('isRecurringBooking').checked;
    if (!isRecurring) return;
    
    const frequency = parseInt(document.getElementById('recurringFrequency').value);
    const endDate = document.getElementById('recurringEndDate').value;
    const recurringPreview = document.getElementById('recurringPreview');
    const recurringLessonsList = document.getElementById('recurringLessonsList');
    
    if (!selectedAvailability) return;
    
    const startDate = new Date(selectedAvailability.startTime);
    const lessons = generateRecurringLessons(startDate, frequency, endDate);
    
    if (lessons.length > 0) {
        recurringPreview.style.display = 'block';
        recurringLessonsList.innerHTML = lessons.map((lesson, index) => `
            <div class="d-flex justify-content-between align-items-center py-1">
                <span>${index + 1}. ${lesson.toLocaleDateString()} at ${lesson.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                <span class="badge bg-primary">$${selectedTeacher.lessonPrice.toFixed(2)}</span>
            </div>
        `).join('');
    } else {
        recurringPreview.style.display = 'none';
    }
}

function generateRecurringLessons(startDate, frequency, endDate) {
    const lessons = [];
    const maxLessons = 12; // Show up to 12 future lessons
    let currentDate = new Date(startDate);
    const endDateTime = endDate ? new Date(endDate) : null;
    
    for (let i = 0; i < maxLessons; i++) {
        if (endDateTime && currentDate > endDateTime) break;
        
        lessons.push(new Date(currentDate));
        
        // Calculate next lesson date based on frequency
        switch (frequency) {
            case 0: // Weekly
                currentDate.setDate(currentDate.getDate() + 7);
                break;
            case 1: // Bi-weekly
                currentDate.setDate(currentDate.getDate() + 14);
                break;
            case 2: // Monthly
                currentDate.setMonth(currentDate.getMonth() + 1);
                break;
        }
    }
    
    return lessons;
}

// Sheet Music Upload Functions
let uploadedSheetMusic = [];

function handleSheetMusicUpload() {
    const fileInput = document.getElementById('sheetMusicFile');
    const file = fileInput.files[0];
    
    if (!file) return;
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        showNotification('Invalid file type. Please select a PDF or image file.', 'error');
        fileInput.value = '';
        return;
    }
    
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size too large. Maximum size is 10MB.', 'error');
        fileInput.value = '';
        return;
    }
    
    // Show details form
    document.getElementById('sheetMusicDetails').style.display = 'block';
    
    // Auto-fill title from filename if empty
    const titleInput = document.getElementById('sheetMusicTitle');
    if (!titleInput.value) {
        const fileName = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
        titleInput.value = fileName;
    }
}

function cancelSheetMusicUpload() {
    document.getElementById('sheetMusicFile').value = '';
    document.getElementById('sheetMusicDetails').style.display = 'none';
    document.getElementById('sheetMusicTitle').value = '';
    document.getElementById('sheetMusicComposer').value = '';
    document.getElementById('sheetMusicDescription').value = '';
}

async function uploadSheetMusic() {
    const fileInput = document.getElementById('sheetMusicFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showNotification('Please select a file first', 'error');
        return;
    }
    
    const title = document.getElementById('sheetMusicTitle').value.trim();
    const composer = document.getElementById('sheetMusicComposer').value.trim();
    const description = document.getElementById('sheetMusicDescription').value.trim();
    
    if (!title) {
        showNotification('Please enter a title for the sheet music', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        const formData = new FormData();
        formData.append('File', file);
        formData.append('BookingId', '0'); // Will be updated after booking is created
        formData.append('Title', title);
        formData.append('Composer', composer);
        formData.append('Description', description);
        formData.append('UploadedBy', currentUser.id);
        
        const response = await fetch(`${API_BASE_URL}/fileupload/sheet-music`, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const sheetMusic = await response.json();
            uploadedSheetMusic.push(sheetMusic);
            displayUploadedSheetMusic();
            cancelSheetMusicUpload();
            showNotification('Sheet music uploaded successfully!', 'success');
        } else {
            const error = await response.text();
            showNotification('Failed to upload sheet music: ' + error, 'error');
        }
    } catch (error) {
        console.error('Error uploading sheet music:', error);
        showNotification('Failed to upload sheet music', 'error');
    } finally {
        showLoading(false);
    }
}

function displayUploadedSheetMusic() {
    const container = document.getElementById('uploadedSheetMusic');
    if (!container) return;
    
    if (uploadedSheetMusic.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = `
        <h6><i class="fas fa-music me-2"></i>Uploaded Sheet Music</h6>
        ${uploadedSheetMusic.map(sheet => `
            <div class="card mb-2">
                <div class="card-body py-2">
                    <div class="row align-items-center">
                        <div class="col-md-8">
                            <h6 class="card-title mb-1">${sheet.title}</h6>
                            ${sheet.composer ? `<p class="card-text mb-1"><small class="text-muted">Composer: ${sheet.composer}</small></p>` : ''}
                            ${sheet.description ? `<p class="card-text mb-1"><small>${sheet.description}</small></p>` : ''}
                            <p class="card-text mb-0">
                                <small class="text-muted">
                                    <i class="fas fa-file me-1"></i>${sheet.originalFileName} 
                                    (${formatFileSize(sheet.fileSize)})
                                </small>
                            </p>
                        </div>
                        <div class="col-md-4 text-end">
                            <button class="btn btn-outline-primary btn-sm me-2" onclick="viewSheetMusic(${sheet.id})">
                                <i class="fas fa-eye me-1"></i>View
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="removeSheetMusic(${sheet.id})">
                                <i class="fas fa-trash me-1"></i>Remove
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('')}
    `;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function viewSheetMusic(sheetMusicId) {
    try {
        const response = await fetch(`${API_BASE_URL}/fileupload/sheet-music/${sheetMusicId}`);
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
        } else {
            showNotification('Failed to load sheet music', 'error');
        }
    } catch (error) {
        console.error('Error viewing sheet music:', error);
        showNotification('Failed to load sheet music', 'error');
    }
}

function removeSheetMusic(sheetMusicId) {
    if (!confirm('Are you sure you want to remove this sheet music?')) return;
    
    uploadedSheetMusic = uploadedSheetMusic.filter(sheet => sheet.id !== sheetMusicId);
    displayUploadedSheetMusic();
    showNotification('Sheet music removed', 'info');
}

async function associateSheetMusicWithBooking(bookingId) {
    try {
        for (const sheetMusic of uploadedSheetMusic) {
            const response = await fetch(`${API_BASE_URL}/fileupload/sheet-music/${sheetMusic.id}/associate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookingId: bookingId
                })
            });
            
            if (!response.ok) {
                console.error('Failed to associate sheet music with booking:', sheetMusic.id);
            }
        }
    } catch (error) {
        console.error('Error associating sheet music with booking:', error);
    }
}

async function viewLessonSheetMusic(bookingId) {
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/fileupload/sheet-music/booking/${bookingId}`);
        if (response.ok) {
            const sheetMusic = await response.json();
            showSheetMusicModal(sheetMusic);
        } else {
            showNotification('No sheet music found for this lesson', 'info');
        }
    } catch (error) {
        console.error('Error loading sheet music:', error);
        showNotification('Failed to load sheet music', 'error');
    } finally {
        showLoading(false);
    }
}

function showSheetMusicModal(sheetMusic) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="fas fa-music me-2"></i>Sheet Music for Lesson
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    ${sheetMusic.length === 0 ? 
                        '<div class="text-center text-muted">No sheet music uploaded for this lesson.</div>' :
                        sheetMusic.map(sheet => `
                            <div class="card mb-3">
                                <div class="card-body">
                                    <div class="row align-items-center">
                                        <div class="col-md-8">
                                            <h6 class="card-title">${sheet.title}</h6>
                                            ${sheet.composer ? `<p class="card-text mb-1"><small class="text-muted">Composer: ${sheet.composer}</small></p>` : ''}
                                            ${sheet.description ? `<p class="card-text mb-1"><small>${sheet.description}</small></p>` : ''}
                                            <p class="card-text mb-0">
                                                <small class="text-muted">
                                                    <i class="fas fa-file me-1"></i>${sheet.originalFileName} 
                                                    (${formatFileSize(sheet.fileSize)})
                                                </small>
                                            </p>
                                        </div>
                                        <div class="col-md-4 text-end">
                                            <button class="btn btn-primary" onclick="viewSheetMusic(${sheet.id})">
                                                <i class="fas fa-eye me-1"></i>View File
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// Card Validation Functions
let cardValidationTimeout;

function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    if (formattedValue !== input.value) {
        input.value = formattedValue;
    }
    
    // Update card brand icon
    updateCardBrandIcon(value);
}

function formatExpiryDate(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
}

function formatCvv(input) {
    let value = input.value.replace(/\D/g, '');
    input.value = value;
}

function updateCardBrandIcon(cardNumber) {
    const icon = document.getElementById('cardBrandIcon');
    if (!icon) return;
    
    const cleanNumber = cardNumber.replace(/\s/g, '');
    
    if (cleanNumber.startsWith('4')) {
        icon.innerHTML = '<i class="fab fa-cc-visa text-primary"></i>';
    } else if (cleanNumber.startsWith('5') || cleanNumber.startsWith('2')) {
        icon.innerHTML = '<i class="fab fa-cc-mastercard text-warning"></i>';
    } else if (cleanNumber.startsWith('3')) {
        icon.innerHTML = '<i class="fab fa-cc-amex text-info"></i>';
    } else if (cleanNumber.startsWith('6')) {
        icon.innerHTML = '<i class="fab fa-cc-discover text-success"></i>';
    } else {
        icon.innerHTML = '<i class="fas fa-credit-card"></i>';
    }
}

function validateCardField(fieldName) {
    const field = document.getElementById(fieldName);
    const errorDiv = document.getElementById(fieldName + 'Error');
    
    if (!field || !errorDiv) return;
    
    let isValid = true;
    let errorMessage = '';
    
    switch (fieldName) {
        case 'cardNumber':
            const cardNumber = field.value.replace(/\s/g, '');
            if (cardNumber.length < 13 || cardNumber.length > 19) {
                isValid = false;
                errorMessage = 'Card number must be 13-19 digits';
            } else if (!isValidLuhn(cardNumber)) {
                isValid = false;
                errorMessage = 'Invalid card number';
            }
            break;
            
        case 'cardHolder':
            if (field.value.trim().length < 2) {
                isValid = false;
                errorMessage = 'Card holder name is required';
            }
            break;
            
        case 'expiryDate':
            const expiry = field.value;
            if (!/^\d{2}\/\d{2}$/.test(expiry)) {
                isValid = false;
                errorMessage = 'Invalid expiry date format';
            } else {
                const [month, year] = expiry.split('/');
                const currentDate = new Date();
                const currentYear = currentDate.getFullYear() % 100;
                const currentMonth = currentDate.getMonth() + 1;
                
                if (parseInt(month) < 1 || parseInt(month) > 12) {
                    isValid = false;
                    errorMessage = 'Invalid month';
                } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                    isValid = false;
                    errorMessage = 'Card has expired';
                }
            }
            break;
            
        case 'cvv':
            const cvv = field.value;
            if (cvv.length < 3 || cvv.length > 4) {
                isValid = false;
                errorMessage = 'CVV must be 3-4 digits';
            }
            break;
    }
    
    // Update field appearance
    if (isValid) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
        errorDiv.textContent = '';
    } else {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
        errorDiv.textContent = errorMessage;
    }
    
    // Trigger full card validation if all fields are filled
    if (isValid && areAllCardFieldsFilled()) {
        clearTimeout(cardValidationTimeout);
        cardValidationTimeout = setTimeout(validateCardWithProcessor, 1000);
    }
}

function areAllCardFieldsFilled() {
    const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const cardHolder = document.getElementById('cardHolder').value.trim();
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    
    return cardNumber.length >= 13 && 
           cardHolder.length >= 2 && 
           expiryDate.length === 5 && 
           cvv.length >= 3;
}

async function validateCardWithProcessor() {
    const cardNumber = document.getElementById('cardNumber').value;
    const cardHolder = document.getElementById('cardHolder').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    
    if (!areAllCardFieldsFilled()) return;
    
    // Show validation status
    const statusDiv = document.getElementById('cardValidationStatus');
    const resultDiv = document.getElementById('cardValidationResult');
    
    statusDiv.style.display = 'block';
    resultDiv.style.display = 'none';
    
    try {
        const response = await fetch(`${API_BASE_URL}/payments/validate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cardNumber: cardNumber,
                cardHolderName: cardHolder,
                expiryDate: expiryDate,
                cvv: cvv
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            displayCardValidationResult(result);
        } else {
            showCardValidationError('Failed to validate card');
        }
    } catch (error) {
        console.error('Error validating card:', error);
        showCardValidationError('Network error during validation');
    } finally {
        statusDiv.style.display = 'none';
    }
}

function displayCardValidationResult(result) {
    const resultDiv = document.getElementById('cardValidationResult');
    resultDiv.style.display = 'block';
    
    if (result.isValid) {
        resultDiv.innerHTML = `
            <div class="alert alert-success">
                <i class="fas fa-check-circle me-2"></i>
                <strong>Card Validated Successfully!</strong><br>
                <small>${result.cardBrand} ending in ${result.maskedCardNumber.split(' ').pop()}</small>
            </div>
        `;
        
        // Enable payment button
        const payButton = document.querySelector('button[onclick="processPayment()"]');
        if (payButton) {
            payButton.disabled = false;
            payButton.classList.remove('btn-secondary');
            payButton.classList.add('btn-success');
        }
    } else {
        resultDiv.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>Card Validation Failed</strong><br>
                <ul class="mb-0 mt-2">
                    ${result.errors.map(error => `<li>${error}</li>`).join('')}
                </ul>
            </div>
        `;
        
        // Disable payment button
        const payButton = document.querySelector('button[onclick="processPayment()"]');
        if (payButton) {
            payButton.disabled = true;
            payButton.classList.remove('btn-success');
            payButton.classList.add('btn-secondary');
        }
    }
}

function showCardValidationError(message) {
    const resultDiv = document.getElementById('cardValidationResult');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
        <div class="alert alert-warning">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>Validation Error</strong><br>
            <small>${message}</small>
        </div>
    `;
}

function isValidLuhn(cardNumber) {
    let sum = 0;
    let alternate = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);
        
        if (alternate) {
            digit *= 2;
            if (digit > 9) {
                digit = digit % 10 + 1;
            }
        }
        
        sum += digit;
        alternate = !alternate;
    }
    
    return sum % 10 === 0;
}

// Recurring Bookings Management
async function loadStudentBookings() {
    if (!currentUser || currentUser.role !== 2) return;
    
    try {
        showLoading(true);
        
        // Load individual bookings
        const bookingsResponse = await fetch(`${API_BASE_URL}/studentbooking/student/${currentUser.id}`);
        if (bookingsResponse.ok) {
            const bookings = await bookingsResponse.json();
            displayStudentBookings(bookings);
        }
        
        // Load recurring booking series
        const recurringResponse = await fetch(`${API_BASE_URL}/studentbooking/recurring/${currentUser.id}`);
        if (recurringResponse.ok) {
            const recurringBookings = await recurringResponse.json();
            displayRecurringBookings(recurringBookings);
        }
        
    } catch (error) {
        console.error('Error loading student bookings:', error);
        showNotification('Failed to load bookings', 'error');
    } finally {
        showLoading(false);
    }
}

function displayStudentBookings(bookings) {
    const bookingsList = document.getElementById('bookingsList');
    if (!bookingsList) return;
    
    if (bookings.length === 0) {
        bookingsList.innerHTML = '<div class="text-center text-muted">No individual lessons booked.</div>';
        return;
    }
    
    bookingsList.innerHTML = bookings.map(booking => `
        <div class="card mb-3">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h6 class="card-title">${booking.teacher.firstName} ${booking.teacher.lastName}</h6>
                        <p class="card-text mb-1">
                            <strong>Date:</strong> ${new Date(booking.scheduledDateTime).toLocaleDateString()}<br>
                            <strong>Time:</strong> ${new Date(booking.scheduledDateTime).toLocaleTimeString()}<br>
                            <strong>Duration:</strong> ${booking.durationMinutes} minutes<br>
                            <strong>Amount:</strong> $${booking.totalAmount.toFixed(2)}
                        </p>
                        ${booking.notes ? `<p class="card-text"><small class="text-muted">Notes: ${booking.notes}</small></p>` : ''}
                    </div>
                    <div class="col-md-4 text-end">
                        <span class="badge bg-${getBookingStatusColor(booking.status)} mb-2">${getBookingStatusText(booking.status)}</span>
                        <br>
                        ${booking.status === 0 || booking.status === 1 ? 
                            `<button class="btn btn-outline-danger btn-sm" onclick="cancelBooking(${booking.bookingId})">
                                <i class="fas fa-times me-1"></i>Cancel
                            </button>` : ''
                        }
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function displayRecurringBookings(recurringBookings) {
    const recurringBookingsList = document.getElementById('recurringBookingsList');
    if (!recurringBookingsList) return;
    
    if (recurringBookings.length === 0) {
        recurringBookingsList.innerHTML = '<div class="text-center text-muted">No recurring lesson series.</div>';
        return;
    }
    
    recurringBookingsList.innerHTML = recurringBookings.map(series => `
        <div class="card mb-3">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h6 class="card-title">
                            <i class="fas fa-repeat me-2"></i>${series.teacher.firstName} ${series.teacher.lastName}
                        </h6>
                        <p class="card-text mb-1">
                            <strong>Frequency:</strong> ${getFrequencyText(series.frequency)}<br>
                            <strong>Start Date:</strong> ${new Date(series.startDate).toLocaleDateString()}<br>
                            <strong>End Date:</strong> ${series.endDate ? new Date(series.endDate).toLocaleDateString() : 'Ongoing'}<br>
                            <strong>Duration:</strong> ${series.durationMinutes} minutes<br>
                            <strong>Amount per lesson:</strong> $${series.totalAmount.toFixed(2)}
                        </p>
                        ${series.notes ? `<p class="card-text"><small class="text-muted">Notes: ${series.notes}</small></p>` : ''}
                    </div>
                    <div class="col-md-4 text-end">
                        <span class="badge bg-${series.isActive ? 'success' : 'secondary'} mb-2">
                            ${series.isActive ? 'Active' : 'Cancelled'}
                        </span>
                        <br>
                        <div class="btn-group-vertical">
                            <button class="btn btn-outline-primary btn-sm mb-1" onclick="viewRecurringLessons(${series.id})">
                                <i class="fas fa-calendar me-1"></i>View Lessons
                            </button>
                            ${series.isActive ? 
                                `<button class="btn btn-outline-danger btn-sm" onclick="cancelRecurringSeries(${series.id})">
                                    <i class="fas fa-stop me-1"></i>Cancel Series
                                </button>` : ''
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function getFrequencyText(frequency) {
    switch (frequency) {
        case 0: return 'Weekly';
        case 1: return 'Bi-weekly';
        case 2: return 'Monthly';
        default: return 'Unknown';
    }
}

function getBookingStatusColor(status) {
    switch (status) {
        case 0: return 'warning'; // Pending
        case 1: return 'primary'; // Confirmed
        case 2: return 'success'; // Completed
        case 3: return 'danger'; // Cancelled
        case 4: return 'secondary'; // NoShow
        default: return 'secondary';
    }
}

function getBookingStatusText(status) {
    switch (status) {
        case 0: return 'Pending';
        case 1: return 'Confirmed';
        case 2: return 'Completed';
        case 3: return 'Cancelled';
        case 4: return 'No Show';
        default: return 'Unknown';
    }
}

async function viewRecurringLessons(seriesId) {
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/studentbooking/recurring/${seriesId}/lessons`);
        if (response.ok) {
            const lessons = await response.json();
            showRecurringLessonsModal(lessons);
        } else {
            showNotification('Failed to load recurring lessons', 'error');
        }
    } catch (error) {
        console.error('Error loading recurring lessons:', error);
        showNotification('Failed to load recurring lessons', 'error');
    } finally {
        showLoading(false);
    }
}

function showRecurringLessonsModal(lessons) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Recurring Lesson Instances</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Date & Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${lessons.map(lesson => `
                                    <tr>
                                        <td>
                                            <strong>${new Date(lesson.scheduledDateTime).toLocaleDateString()}</strong><br>
                                            <small class="text-muted">${new Date(lesson.scheduledDateTime).toLocaleTimeString()}</small>
                                        </td>
                                        <td>
                                            <span class="badge bg-${getBookingStatusColor(lesson.booking.status)}">
                                                ${getBookingStatusText(lesson.booking.status)}
                                            </span>
                                        </td>
                                        <td>
                                            ${lesson.booking.status === 0 || lesson.booking.status === 1 ? 
                                                `<button class="btn btn-outline-danger btn-sm" onclick="cancelRecurringLesson(${lesson.id})">
                                                    <i class="fas fa-times me-1"></i>Cancel
                                                </button>` : 
                                                lesson.isCancelled ? 
                                                '<span class="text-muted">Cancelled</span>' : 
                                                '<span class="text-success">Completed</span>'
                                            }
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

async function cancelRecurringLesson(instanceId) {
    if (!confirm('Are you sure you want to cancel this individual lesson?')) return;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/studentbooking/recurring/lesson/${instanceId}/cancel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                reason: 'Student requested cancellation'
            })
        });
        
        if (response.ok) {
            showNotification('Lesson cancelled successfully', 'success');
            loadStudentBookings(); // Refresh the bookings
        } else {
            showNotification('Failed to cancel lesson', 'error');
        }
    } catch (error) {
        console.error('Error cancelling lesson:', error);
        showNotification('Failed to cancel lesson', 'error');
    } finally {
        showLoading(false);
    }
}

async function cancelRecurringSeries(seriesId) {
    if (!confirm('Are you sure you want to cancel this entire recurring lesson series? This will cancel all future lessons.')) return;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/studentbooking/recurring/${seriesId}/cancel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                reason: 'Student requested series cancellation'
            })
        });
        
        if (response.ok) {
            showNotification('Recurring series cancelled successfully', 'success');
            loadStudentBookings(); // Refresh the bookings
        } else {
            showNotification('Failed to cancel series', 'error');
        }
    } catch (error) {
        console.error('Error cancelling series:', error);
        showNotification('Failed to cancel series', 'error');
    } finally {
        showLoading(false);
    }
}

async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/studentbooking/${bookingId}/cancel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                reason: 'Student requested cancellation'
            })
        });
        
        if (response.ok) {
            showNotification('Booking cancelled successfully', 'success');
            loadStudentBookings(); // Refresh the bookings
        } else {
            showNotification('Failed to cancel booking', 'error');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showNotification('Failed to cancel booking', 'error');
    } finally {
        showLoading(false);
    }
}

// Admin Calendar Functions
async function loadAdminCalendar() {
    if (!currentUser || currentUser.role !== 0) return;
    
    try {
        showLoading(true);
        
        const startDate = getCalendarStartDate();
        const endDate = getCalendarEndDate();
        
        const response = await fetch(`${API_BASE_URL}/reports/admin-calendar?startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}`);
        if (response.ok) {
            adminCalendarLessons = await response.json();
            renderCalendar();
        } else {
            throw new Error('Failed to load calendar data');
        }
    } catch (error) {
        console.error('Error loading admin calendar:', error);
        showNotification('Failed to load calendar data', 'error');
    } finally {
        showLoading(false);
    }
}

function getCalendarStartDate() {
    const date = new Date(currentCalendarDate);
    switch (currentCalendarView) {
        case 'day':
            return new Date(date.getFullYear(), date.getMonth(), date.getDate());
        case 'week':
            const dayOfWeek = date.getDay();
            const startOfWeek = new Date(date);
            startOfWeek.setDate(date.getDate() - dayOfWeek);
            return new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate());
        case 'month':
        default:
            return new Date(date.getFullYear(), date.getMonth(), 1);
    }
}

function getCalendarEndDate() {
    const date = new Date(currentCalendarDate);
    switch (currentCalendarView) {
        case 'day':
            const endOfDay = new Date(date);
            endOfDay.setDate(date.getDate() + 1);
            return endOfDay;
        case 'week':
            const dayOfWeek = date.getDay();
            const endOfWeek = new Date(date);
            endOfWeek.setDate(date.getDate() + (6 - dayOfWeek));
            endOfWeek.setDate(endOfWeek.getDate() + 1);
            return endOfWeek;
        case 'month':
        default:
            return new Date(date.getFullYear(), date.getMonth() + 1, 1);
    }
}

function renderCalendar() {
    const calendarDisplay = document.getElementById('calendarDisplay');
    if (!calendarDisplay) return;
    
    updateCalendarTitle();
    
    switch (currentCalendarView) {
        case 'day':
            renderDayView(calendarDisplay);
            break;
        case 'week':
            renderWeekView(calendarDisplay);
            break;
        case 'month':
        default:
            renderMonthView(calendarDisplay);
            break;
    }
}

function updateCalendarTitle() {
    const titleElement = document.getElementById('calendarTitle');
    if (!titleElement) return;
    
    const options = { 
        year: 'numeric', 
        month: 'long' 
    };
    
    switch (currentCalendarView) {
        case 'day':
            titleElement.textContent = currentCalendarDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
            break;
        case 'week':
            const startOfWeek = getCalendarStartDate();
            const endOfWeek = getCalendarEndDate();
            endOfWeek.setDate(endOfWeek.getDate() - 1);
            titleElement.textContent = `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            break;
        case 'month':
        default:
            titleElement.textContent = currentCalendarDate.toLocaleDateString('en-US', options);
            break;
    }
}

function renderMonthView(container) {
    const startDate = getCalendarStartDate();
    const endDate = getCalendarEndDate();
    
    // Get first day of month and calculate starting day of calendar
    const firstDay = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    const startCalendar = new Date(firstDay);
    startCalendar.setDate(firstDay.getDate() - firstDay.getDay());
    
    // Get last day of month and calculate ending day of calendar
    const lastDay = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
    const endCalendar = new Date(lastDay);
    endCalendar.setDate(lastDay.getDate() + (6 - lastDay.getDay()));
    
    let html = `
        <div class="calendar-month">
            <div class="calendar-header">
                <div class="calendar-day-header">Sun</div>
                <div class="calendar-day-header">Mon</div>
                <div class="calendar-day-header">Tue</div>
                <div class="calendar-day-header">Wed</div>
                <div class="calendar-day-header">Thu</div>
                <div class="calendar-day-header">Fri</div>
                <div class="calendar-day-header">Sat</div>
            </div>
            <div class="calendar-body">
    `;
    
    const current = new Date(startCalendar);
    while (current <= endCalendar) {
        if (current.getDay() === 0) {
            html += '<div class="calendar-week">';
        }
        
        const dayLessons = adminCalendarLessons.filter(lesson => {
            const lessonDate = new Date(lesson.scheduledDateTime);
            return lessonDate.toDateString() === current.toDateString();
        });
        
        const isCurrentMonth = current.getMonth() === startDate.getMonth();
        const isToday = current.toDateString() === new Date().toDateString();
        
        html += `
            <div class="calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}">
                <div class="calendar-day-number">${current.getDate()}</div>
                <div class="calendar-lessons">
                    ${dayLessons.map(lesson => `
                        <div class="calendar-lesson" onclick="showLessonDetails(${lesson.bookingId})">
                            <div class="lesson-time">${new Date(lesson.scheduledDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                            <div class="lesson-info">
                                <div class="lesson-student">${lesson.student.firstName} ${lesson.student.lastName}</div>
                                <div class="lesson-teacher">${lesson.teacher.firstName} ${lesson.teacher.lastName}</div>
                                <div class="lesson-instrument">${lesson.lesson.instrument}</div>
                            </div>
                            <div class="lesson-status badge ${getBookingStatusBadgeClass(lesson.bookingStatus)}">${getBookingStatusText(lesson.bookingStatus)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        if (current.getDay() === 6) {
            html += '</div>';
        }
        
        current.setDate(current.getDate() + 1);
    }
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function renderWeekView(container) {
    const startDate = getCalendarStartDate();
    const endDate = getCalendarEndDate();
    
    let html = `
        <div class="calendar-week-view">
            <div class="calendar-week-header">
                <div class="calendar-time-header">Time</div>
                <div class="calendar-day-header">Sunday</div>
                <div class="calendar-day-header">Monday</div>
                <div class="calendar-day-header">Tuesday</div>
                <div class="calendar-day-header">Wednesday</div>
                <div class="calendar-day-header">Thursday</div>
                <div class="calendar-day-header">Friday</div>
                <div class="calendar-day-header">Saturday</div>
            </div>
            <div class="calendar-week-body">
    `;
    
    // Generate time slots (8 AM to 8 PM)
    for (let hour = 8; hour <= 20; hour++) {
        html += `
            <div class="calendar-week-row">
                <div class="calendar-time-slot">${hour}:00</div>
                ${[0, 1, 2, 3, 4, 5, 6].map(dayOffset => {
                    const dayDate = new Date(startDate);
                    dayDate.setDate(startDate.getDate() + dayOffset);
                    
                    const dayLessons = adminCalendarLessons.filter(lesson => {
                        const lessonDate = new Date(lesson.scheduledDateTime);
                        return lessonDate.toDateString() === dayDate.toDateString() && 
                               lessonDate.getHours() === hour;
                    });
                    
                    return `
                        <div class="calendar-week-cell">
                            ${dayLessons.map(lesson => `
                                <div class="calendar-lesson" onclick="showLessonDetails(${lesson.bookingId})">
                                    <div class="lesson-student">${lesson.student.firstName} ${lesson.student.lastName}</div>
                                    <div class="lesson-teacher">${lesson.teacher.firstName} ${lesson.teacher.lastName}</div>
                                    <div class="lesson-instrument">${lesson.lesson.instrument}</div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function renderDayView(container) {
    const dayLessons = adminCalendarLessons.filter(lesson => {
        const lessonDate = new Date(lesson.scheduledDateTime);
        return lessonDate.toDateString() === currentCalendarDate.toDateString();
    });
    
    let html = `
        <div class="calendar-day-view">
            <div class="calendar-day-header">
                <h5>${currentCalendarDate.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })}</h5>
            </div>
            <div class="calendar-day-body">
    `;
    
    if (dayLessons.length === 0) {
        html += '<div class="text-center text-muted py-4">No lessons scheduled for this day.</div>';
    } else {
        dayLessons.sort((a, b) => new Date(a.scheduledDateTime) - new Date(b.scheduledDateTime));
        
        html += dayLessons.map(lesson => `
            <div class="calendar-lesson-card" onclick="showLessonDetails(${lesson.bookingId})">
                <div class="lesson-time">
                    ${new Date(lesson.scheduledDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
                <div class="lesson-details">
                    <div class="lesson-student"><strong>Student:</strong> ${lesson.student.firstName} ${lesson.student.lastName}</div>
                    <div class="lesson-teacher"><strong>Teacher:</strong> ${lesson.teacher.firstName} ${lesson.teacher.lastName}</div>
                    <div class="lesson-instrument"><strong>Instrument:</strong> ${lesson.lesson.instrument}</div>
                    <div class="lesson-duration"><strong>Duration:</strong> ${lesson.durationMinutes} minutes</div>
                    <div class="lesson-amount"><strong>Amount:</strong> $${lesson.totalAmount.toFixed(2)}</div>
                </div>
                <div class="lesson-status">
                    <span class="badge ${getBookingStatusBadgeClass(lesson.bookingStatus)}">${getBookingStatusText(lesson.bookingStatus)}</span>
                </div>
            </div>
        `).join('');
    }
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function setCalendarView(view) {
    currentCalendarView = view;
    
    // Update button states
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderCalendar();
}

function previousPeriod() {
    switch (currentCalendarView) {
        case 'day':
            currentCalendarDate.setDate(currentCalendarDate.getDate() - 1);
            break;
        case 'week':
            currentCalendarDate.setDate(currentCalendarDate.getDate() - 7);
            break;
        case 'month':
        default:
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
            break;
    }
    loadAdminCalendar();
}

function nextPeriod() {
    switch (currentCalendarView) {
        case 'day':
            currentCalendarDate.setDate(currentCalendarDate.getDate() + 1);
            break;
        case 'week':
            currentCalendarDate.setDate(currentCalendarDate.getDate() + 7);
            break;
        case 'month':
        default:
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
            break;
    }
    loadAdminCalendar();
}

function goToToday() {
    currentCalendarDate = new Date();
    loadAdminCalendar();
}

function refreshCalendar() {
    loadAdminCalendar();
}

function showLessonDetails(bookingId) {
    const lesson = adminCalendarLessons.find(l => l.bookingId === bookingId);
    if (!lesson) return;
    
    const scheduledDate = new Date(lesson.scheduledDateTime);
    const details = `
        <div class="row">
            <div class="col-md-6">
                <h6>Student Information</h6>
                <p><strong>Name:</strong> ${lesson.student.firstName} ${lesson.student.lastName}</p>
                <p><strong>Email:</strong> ${lesson.student.email}</p>
                <p><strong>Phone:</strong> ${lesson.student.phoneNumber}</p>
            </div>
            <div class="col-md-6">
                <h6>Teacher Information</h6>
                <p><strong>Name:</strong> ${lesson.teacher.firstName} ${lesson.teacher.lastName}</p>
                <p><strong>Email:</strong> ${lesson.teacher.email}</p>
                <p><strong>Phone:</strong> ${lesson.teacher.phoneNumber}</p>
            </div>
        </div>
        <hr>
        <div class="row">
            <div class="col-md-6">
                <h6>Lesson Details</h6>
                <p><strong>Title:</strong> ${lesson.lesson.title}</p>
                <p><strong>Instrument:</strong> ${lesson.lesson.instrument}</p>
                <p><strong>Skill Level:</strong> ${lesson.lesson.skillLevel}</p>
                <p><strong>Type:</strong> ${lesson.lesson.type === 0 ? 'Virtual' : 'In-Person'}</p>
                <p><strong>Location:</strong> ${lesson.lesson.location}</p>
            </div>
            <div class="col-md-6">
                <h6>Schedule & Payment</h6>
                <p><strong>Date:</strong> ${scheduledDate.toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${scheduledDate.toLocaleTimeString()}</p>
                <p><strong>Duration:</strong> ${lesson.durationMinutes} minutes</p>
                <p><strong>Amount:</strong> $${lesson.totalAmount.toFixed(2)}</p>
                <p><strong>Status:</strong> <span class="badge ${getBookingStatusBadgeClass(lesson.bookingStatus)}">${getBookingStatusText(lesson.bookingStatus)}</span></p>
            </div>
        </div>
        ${lesson.notes ? `<hr><h6>Notes</h6><p>${lesson.notes}</p>` : ''}
    `;
    
    // Create and show modal
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Lesson Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    ${details}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

async function refreshAdminData() {
    if (!currentUser || currentUser.role !== 0) {
        showNotification('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    showNotification('Refreshing data...', 'info');
    await loadAdminDashboard();
    showNotification('Data refreshed successfully!', 'success');
}

function setupLessonFormListeners() {
    // Add event listener for price changes to update pricing preview
    const priceInput = document.getElementById('lessonPrice');
    if (priceInput) {
        priceInput.addEventListener('input', updatePricingPreview);
    }
    
    // Add event listeners for availability duration
    const durationSelect = document.getElementById('availabilityDuration');
    if (durationSelect) {
        durationSelect.addEventListener('change', handleDurationChange);
    }
    
    const customDurationInput = document.getElementById('customDurationMinutes');
    if (customDurationInput) {
        customDurationInput.addEventListener('input', updateDurationPreview);
    }
    
    // Add event listeners for time changes to update duration
    const startTimeInput = document.getElementById('availabilityStartTime');
    const endTimeInput = document.getElementById('availabilityEndTime');
    if (startTimeInput) {
        startTimeInput.addEventListener('change', updateDurationFromTimes);
    }
    if (endTimeInput) {
        endTimeInput.addEventListener('change', updateDurationFromTimes);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// User Statistics Functions
let userStatisticsData = null;
let userEngagementData = [];
let userRegistrationData = [];
let userEngagementChart = null;
let userRegistrationChart = null;

async function loadUserStatistics() {
    if (!currentUser || currentUser.role !== 0) return;
    
    try {
        showLoading(true);
        
        // Load user statistics
        const statsResponse = await fetch(`${API_BASE_URL}/reports/user-statistics`);
        if (statsResponse.ok) {
            userStatisticsData = await statsResponse.json();
            populateUserStatisticsCards();
        } else {
            throw new Error('Failed to load user statistics');
        }

        // Load user engagement data
        const engagementResponse = await fetch(`${API_BASE_URL}/reports/user-engagement`);
        if (engagementResponse.ok) {
            userEngagementData = await engagementResponse.json();
            populateUserEngagementTable();
            createUserEngagementChart();
        } else {
            throw new Error('Failed to load user engagement data');
        }

        // Load user registration trends
        const trendsResponse = await fetch(`${API_BASE_URL}/reports/user-registration-trends?days=30`);
        if (trendsResponse.ok) {
            userRegistrationData = await trendsResponse.json();
            createUserRegistrationChart();
        } else {
            throw new Error('Failed to load user registration trends');
        }
    } catch (error) {
        console.error('Error loading user statistics:', error);
        showNotification('Failed to load user statistics', 'error');
    } finally {
        showLoading(false);
    }
}

function populateUserStatisticsCards() {
    if (!userStatisticsData) return;
    
    document.getElementById('totalUsersCount').textContent = userStatisticsData.totalUsers;
    document.getElementById('teachersCount').textContent = userStatisticsData.teacherCount;
    document.getElementById('studentsCount').textContent = userStatisticsData.studentCount;
    document.getElementById('adminsCount').textContent = userStatisticsData.adminCount;
    document.getElementById('activeUsersCount').textContent = userStatisticsData.activeUsers;
    document.getElementById('inactiveUsersCount').textContent = userStatisticsData.inactiveUsers;
}

function populateUserEngagementTable() {
    const tableBody = document.getElementById('userEngagementTable');
    if (!tableBody || !userEngagementData.length) return;
    
    tableBody.innerHTML = '';
    
    userEngagementData.forEach(engagement => {
        const roleName = getRoleName(engagement.role);
        const engagementRate = engagement.userCount > 0 ? 
            ((engagement.activeCount / engagement.userCount) * 100).toFixed(1) : '0.0';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${roleName}</strong></td>
            <td>${engagement.userCount}</td>
            <td>${engagement.activeCount}</td>
            <td>${engagement.newUsers30Days}</td>
            <td>${engagement.newUsers7Days}</td>
            <td><span class="badge bg-${getEngagementRateColor(engagementRate)}">${engagementRate}%</span></td>
        `;
        tableBody.appendChild(row);
    });
}

function getRoleName(role) {
    switch (role) {
        case 0: return 'Admin';
        case 1: return 'Teacher';
        case 2: return 'Student';
        default: return 'Unknown';
    }
}

function getEngagementRateColor(rate) {
    const rateNum = parseFloat(rate);
    if (rateNum >= 80) return 'success';
    if (rateNum >= 60) return 'warning';
    return 'danger';
}

function createUserEngagementChart() {
    const ctx = document.getElementById('userEngagementChart');
    if (!ctx || !userEngagementData.length) return;
    
    if (userEngagementChart) {
        userEngagementChart.destroy();
    }
    
    const labels = userEngagementData.map(item => getRoleName(item.role));
    const activeData = userEngagementData.map(item => item.activeCount);
    const inactiveData = userEngagementData.map(item => item.userCount - item.activeCount);
    
    userEngagementChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Active Users',
                data: activeData,
                backgroundColor: ['#28a745', '#007bff', '#ffc107'],
                borderWidth: 2,
                borderColor: '#fff'
            }, {
                label: 'Inactive Users',
                data: inactiveData,
                backgroundColor: ['#dc3545', '#6c757d', '#fd7e14'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                title: {
                    display: true,
                    text: 'User Engagement by Role'
                }
            }
        }
    });
}

function createUserRegistrationChart() {
    const ctx = document.getElementById('userRegistrationChart');
    if (!ctx || !userRegistrationData.length) return;
    
    if (userRegistrationChart) {
        userRegistrationChart.destroy();
    }
    
    // Sort data by date (oldest first)
    const sortedData = userRegistrationData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const labels = sortedData.map(item => new Date(item.date).toLocaleDateString());
    const teachersData = sortedData.map(item => item.teachers);
    const studentsData = sortedData.map(item => item.students);
    
    userRegistrationChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Teachers',
                data: teachersData,
                borderColor: '#007bff',
                backgroundColor: 'rgba(0, 123, 255, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Students',
                data: studentsData,
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true
                    }
                },
                title: {
                    display: true,
                    text: 'User Registration Trends (Last 30 Days)'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    ticks: {
                        maxTicksLimit: 10
                    }
                }
            }
        }
    });
}

async function refreshUserStatistics() {
    await loadUserStatistics();
    showNotification('User statistics refreshed successfully!', 'success');
}

// Student Retention Functions
let studentRetentionData = null;
let studentRetentionDetails = [];
let retentionChart = null;
let retentionGauge = null;
let currentStudentFilter = 'all';

async function loadStudentRetention() {
    if (!currentUser || currentUser.role !== 0) return;
    
    try {
        showLoading(true);
        
        // Load student retention report
        const retentionResponse = await fetch(`${API_BASE_URL}/reports/student-retention`);
        if (retentionResponse.ok) {
            studentRetentionData = await retentionResponse.json();
            populateStudentRetentionCards();
            createRetentionChart();
            createRetentionGauge();
        } else {
            throw new Error('Failed to load student retention data');
        }

        // Load student retention details
        const detailsResponse = await fetch(`${API_BASE_URL}/reports/student-retention-details`);
        if (detailsResponse.ok) {
            studentRetentionDetails = await detailsResponse.json();
            populateStudentRetentionTable();
        } else {
            throw new Error('Failed to load student retention details');
        }
    } catch (error) {
        console.error('Error loading student retention:', error);
        showNotification('Failed to load student retention data', 'error');
    } finally {
        showLoading(false);
    }
}

function populateStudentRetentionCards() {
    if (!studentRetentionData) return;
    
    document.getElementById('totalStudentsRetention').textContent = studentRetentionData.totalStudents;
    document.getElementById('repeatStudentsCount').textContent = studentRetentionData.repeatStudents;
    document.getElementById('singleLessonStudents').textContent = studentRetentionData.singleLessonStudents;
    document.getElementById('retentionRate').textContent = studentRetentionData.retentionRate + '%';
}

function populateStudentRetentionTable() {
    const tableBody = document.getElementById('studentRetentionTable');
    if (!tableBody || !studentRetentionDetails.length) return;
    
    tableBody.innerHTML = '';
    
    const filteredStudents = filterStudentData(studentRetentionDetails, currentStudentFilter);
    
    filteredStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${student.firstName} ${student.lastName}</strong></td>
            <td>${student.email}</td>
            <td><span class="badge bg-primary">${student.totalLessons}</span></td>
            <td>${student.firstLessonDate ? new Date(student.firstLessonDate).toLocaleDateString() : 'N/A'}</td>
            <td>${student.lastLessonDate ? new Date(student.lastLessonDate).toLocaleDateString() : 'N/A'}</td>
            <td><span class="badge bg-${student.isRepeatStudent ? 'success' : 'warning'}">${student.isRepeatStudent ? 'Repeat Student' : 'Single Lesson'}</span></td>
        `;
        tableBody.appendChild(row);
    });
}

function filterStudentData(students, filter) {
    switch (filter) {
        case 'repeat':
            return students.filter(s => s.isRepeatStudent);
        case 'single':
            return students.filter(s => !s.isRepeatStudent);
        default:
            return students;
    }
}

function filterStudents(filter) {
    currentStudentFilter = filter;
    populateStudentRetentionTable();
    
    // Update button states
    document.querySelectorAll('[onclick^="filterStudents"]').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

function createRetentionChart() {
    const ctx = document.getElementById('retentionChart');
    if (!ctx || !studentRetentionData) return;
    
    if (retentionChart) {
        retentionChart.destroy();
    }
    
    retentionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Repeat Students', 'Single Lesson Students'],
            datasets: [{
                data: [studentRetentionData.repeatStudents, studentRetentionData.singleLessonStudents],
                backgroundColor: ['#28a745', '#ffc107'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                title: {
                    display: true,
                    text: 'Student Retention Breakdown'
                }
            }
        }
    });
}

function createRetentionGauge() {
    const ctx = document.getElementById('retentionGauge');
    if (!ctx || !studentRetentionData) return;
    
    if (retentionGauge) {
        retentionGauge.destroy();
    }
    
    const retentionRate = studentRetentionData.retentionRate;
    const color = retentionRate >= 70 ? '#28a745' : retentionRate >= 50 ? '#ffc107' : '#dc3545';
    
    retentionGauge = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [retentionRate, 100 - retentionRate],
                backgroundColor: [color, '#e9ecef'],
                borderWidth: 0,
                cutout: '70%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: `Retention Rate: ${retentionRate}%`
                }
            }
        }
    });
}

async function refreshStudentRetention() {
    await loadStudentRetention();
    showNotification('Student retention data refreshed successfully!', 'success');
}

// Student Calendar Booking Functions
let studentCalendarTeachers = [];
let selectedTeacherForCalendar = null;
let studentCalendarAvailability = [];
let currentStudentCalendarView = 'month';
let currentStudentCalendarDate = new Date();

async function loadStudentCalendar() {
    if (!currentUser || currentUser.role !== 2) return;
    
    try {
        showLoading(true);
        
        // Load available teachers
        const teachersResponse = await fetch(`${API_BASE_URL}/student-booking/teachers?startDate=${getStudentCalendarStartDate().toISOString().split('T')[0]}&endDate=${getStudentCalendarEndDate().toISOString().split('T')[0]}`);
        if (teachersResponse.ok) {
            studentCalendarTeachers = await teachersResponse.json();
            populateTeacherSelect();
        } else {
            throw new Error('Failed to load teachers');
        }

        // Load calendar if teacher is selected
        if (selectedTeacherForCalendar) {
            await loadTeacherCalendarAvailability();
        }
    } catch (error) {
        console.error('Error loading student calendar:', error);
        showNotification('Failed to load calendar data', 'error');
    } finally {
        showLoading(false);
    }
}

function populateTeacherSelect() {
    const teacherSelect = document.getElementById('teacherSelect');
    if (!teacherSelect) return;
    
    teacherSelect.innerHTML = '<option value="">Choose a teacher...</option>';
    
    studentCalendarTeachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.teacherId;
        const lessonTypes = [];
        if (teacher.offersVirtualLessons) lessonTypes.push('Virtual');
        if (teacher.offersInPersonLessons) lessonTypes.push('In-Person');
        option.textContent = `${teacher.firstName} ${teacher.lastName} - ${teacher.instruments.join(', ')} (${lessonTypes.join(', ')})`;
        teacherSelect.appendChild(option);
    });
}

async function loadTeacherCalendar() {
    const teacherSelect = document.getElementById('teacherSelect');
    if (!teacherSelect || !teacherSelect.value) return;
    
    selectedTeacherForCalendar = parseInt(teacherSelect.value);
    await loadTeacherCalendarAvailability();
}

async function loadTeacherCalendarAvailability() {
    if (!selectedTeacherForCalendar) return;
    
    try {
        showLoading(true);
        
        const startDate = getStudentCalendarStartDate();
        const endDate = getStudentCalendarEndDate();
        
        const response = await fetch(`${API_BASE_URL}/student-booking/availability/${selectedTeacherForCalendar}?startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}`);
        if (response.ok) {
            studentCalendarAvailability = await response.json();
            renderStudentCalendar();
        } else {
            throw new Error('Failed to load teacher availability');
        }
    } catch (error) {
        console.error('Error loading teacher availability:', error);
        showNotification('Failed to load teacher availability', 'error');
    } finally {
        showLoading(false);
    }
}

function renderStudentCalendar() {
    const container = document.getElementById('studentCalendarDisplay');
    if (!container) return;
    
    switch (currentStudentCalendarView) {
        case 'month':
            renderStudentMonthView(container);
            break;
        case 'week':
            renderStudentWeekView(container);
            break;
        case 'day':
            renderStudentDayView(container);
            break;
    }
}

function renderStudentMonthView(container) {
    const startDate = getStudentCalendarStartDate();
    const endDate = getStudentCalendarEndDate();
    
    // Get first day of month and calculate starting day of calendar
    const firstDay = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    const startCalendar = new Date(firstDay);
    startCalendar.setDate(firstDay.getDate() - firstDay.getDay());
    
    // Get last day of month and calculate ending day of calendar
    const lastDay = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
    const endCalendar = new Date(lastDay);
    endCalendar.setDate(lastDay.getDate() + (6 - lastDay.getDay()));
    
    let html = `
        <div class="calendar-month">
            <div class="calendar-header">
                <div class="calendar-day-header">Sun</div>
                <div class="calendar-day-header">Mon</div>
                <div class="calendar-day-header">Tue</div>
                <div class="calendar-day-header">Wed</div>
                <div class="calendar-day-header">Thu</div>
                <div class="calendar-day-header">Fri</div>
                <div class="calendar-day-header">Sat</div>
            </div>
            <div class="calendar-body">
    `;
    
    const current = new Date(startCalendar);
    while (current <= endCalendar) {
        if (current.getDay() === 0) {
            html += '<div class="calendar-week">';
        }
        
        const dayAvailability = studentCalendarAvailability.filter(slot => {
            const slotDate = new Date(slot.startTime);
            return slotDate.toDateString() === current.toDateString();
        });
        
        const isCurrentMonth = current.getMonth() === startDate.getMonth();
        const isToday = current.toDateString() === new Date().toDateString();
        
        html += `
            <div class="calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}">
                <div class="calendar-day-number">${current.getDate()}</div>
                <div class="calendar-slots">
                    ${dayAvailability.map(slot => `
                        <div class="calendar-slot ${slot.isAvailable ? 'available' : 'booked'}" 
                             onclick="${slot.isAvailable ? `selectTimeSlot(${slot.id}, '${slot.startTime}', '${slot.endTime}')` : ''}">
                            <div class="slot-time">${new Date(slot.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                            <div class="slot-status">${slot.isAvailable ? 'Available' : 'Booked'}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        if (current.getDay() === 6) {
            html += '</div>';
        }
        
        current.setDate(current.getDate() + 1);
    }
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function renderStudentWeekView(container) {
    const startDate = getStudentCalendarStartDate();
    const endDate = getStudentCalendarEndDate();
    
    let html = `
        <div class="calendar-week-view">
            <div class="calendar-week-header">
                <div class="calendar-time-header">Time</div>
                <div class="calendar-day-header">Sun</div>
                <div class="calendar-day-header">Mon</div>
                <div class="calendar-day-header">Tue</div>
                <div class="calendar-day-header">Wed</div>
                <div class="calendar-day-header">Thu</div>
                <div class="calendar-day-header">Fri</div>
                <div class="calendar-day-header">Sat</div>
            </div>
            <div class="calendar-week-body">
    `;
    
    // Generate time slots from 8 AM to 8 PM
    for (let hour = 8; hour <= 20; hour++) {
        const timeSlot = `${hour.toString().padStart(2, '0')}:00`;
        html += `
            <div class="calendar-week-row">
                <div class="calendar-time-slot">${timeSlot}</div>
                ${[0, 1, 2, 3, 4, 5, 6].map(dayOffset => {
                    const dayDate = new Date(startDate);
                    dayDate.setDate(startDate.getDate() + dayOffset);
                    const dayAvailability = studentCalendarAvailability.filter(slot => {
                        const slotDate = new Date(slot.startTime);
                        return slotDate.toDateString() === dayDate.toDateString() && 
                               slotDate.getHours() === hour;
                    });
                    
                    return `
                        <div class="calendar-week-cell">
                            ${dayAvailability.map(slot => `
                                <div class="calendar-slot ${slot.isAvailable ? 'available' : 'booked'}" 
                                     onclick="${slot.isAvailable ? `selectTimeSlot(${slot.id}, '${slot.startTime}', '${slot.endTime}')` : ''}">
                                    <div class="slot-status">${slot.isAvailable ? 'Available' : 'Booked'}</div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function renderStudentDayView(container) {
    const startDate = getStudentCalendarStartDate();
    const dayAvailability = studentCalendarAvailability.filter(slot => {
        const slotDate = new Date(slot.startTime);
        return slotDate.toDateString() === startDate.toDateString();
    });
    
    let html = `
        <div class="calendar-day-view">
            <div class="calendar-day-header">
                <h5>${startDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h5>
            </div>
            <div class="calendar-day-body">
    `;
    
    if (dayAvailability.length === 0) {
        html += '<p class="text-muted">No availability for this day.</p>';
    } else {
        dayAvailability.forEach(slot => {
            html += `
                <div class="calendar-lesson-card ${slot.isAvailable ? 'available' : 'booked'}" 
                     onclick="${slot.isAvailable ? `selectTimeSlot(${slot.id}, '${slot.startTime}', '${slot.endTime}')` : ''}">
                    <div class="lesson-time">
                        ${new Date(slot.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                        ${new Date(slot.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                    <div class="lesson-status">
                        <span class="badge ${slot.isAvailable ? 'bg-success' : 'bg-danger'}">
                            ${slot.isAvailable ? 'Available' : 'Booked'}
                        </span>
                    </div>
                </div>
            `;
        });
    }
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function getStudentCalendarStartDate() {
    const date = new Date(currentStudentCalendarDate);
    switch (currentStudentCalendarView) {
        case 'month':
            return new Date(date.getFullYear(), date.getMonth(), 1);
        case 'week':
            const startOfWeek = new Date(date);
            startOfWeek.setDate(date.getDate() - date.getDay());
            return startOfWeek;
        case 'day':
            return new Date(date);
        default:
            return new Date(date);
    }
}

function getStudentCalendarEndDate() {
    const date = new Date(currentStudentCalendarDate);
    switch (currentStudentCalendarView) {
        case 'month':
            return new Date(date.getFullYear(), date.getMonth() + 1, 0);
        case 'week':
            const endOfWeek = new Date(date);
            endOfWeek.setDate(date.getDate() - date.getDay() + 6);
            return endOfWeek;
        case 'day':
            return new Date(date);
        default:
            return new Date(date);
    }
}

function setStudentCalendarView(view) {
    currentStudentCalendarView = view;
    updateStudentCalendarTitle();
    renderStudentCalendar();
    
    // Update button states
    document.querySelectorAll('[onclick^="setStudentCalendarView"]').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

function updateStudentCalendarTitle() {
    const title = document.getElementById('studentCalendarTitle');
    if (!title) return;
    
    const date = new Date(currentStudentCalendarDate);
    switch (currentStudentCalendarView) {
        case 'month':
            title.textContent = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            break;
        case 'week':
            const startOfWeek = new Date(date);
            startOfWeek.setDate(date.getDate() - date.getDay());
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            title.textContent = `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            break;
        case 'day':
            title.textContent = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
            break;
    }
}

function previousStudentPeriod() {
    switch (currentStudentCalendarView) {
        case 'month':
            currentStudentCalendarDate.setMonth(currentStudentCalendarDate.getMonth() - 1);
            break;
        case 'week':
            currentStudentCalendarDate.setDate(currentStudentCalendarDate.getDate() - 7);
            break;
        case 'day':
            currentStudentCalendarDate.setDate(currentStudentCalendarDate.getDate() - 1);
            break;
    }
    updateStudentCalendarTitle();
    loadTeacherCalendarAvailability();
}

function nextStudentPeriod() {
    switch (currentStudentCalendarView) {
        case 'month':
            currentStudentCalendarDate.setMonth(currentStudentCalendarDate.getMonth() + 1);
            break;
        case 'week':
            currentStudentCalendarDate.setDate(currentStudentCalendarDate.getDate() + 7);
            break;
        case 'day':
            currentStudentCalendarDate.setDate(currentStudentCalendarDate.getDate() + 1);
            break;
    }
    updateStudentCalendarTitle();
    loadTeacherCalendarAvailability();
}

function goToStudentToday() {
    currentStudentCalendarDate = new Date();
    updateStudentCalendarTitle();
    loadTeacherCalendarAvailability();
}

async function refreshStudentCalendar() {
    await loadStudentCalendar();
    showNotification('Calendar refreshed successfully!', 'success');
}

function selectTimeSlot(availabilityId, startTime, endTime) {
    if (!selectedTeacherForCalendar) {
        showNotification('Please select a teacher first', 'warning');
        return;
    }
    
    // Show booking confirmation modal
    showStudentBookingConfirmation(availabilityId, startTime, endTime);
}

function showStudentBookingConfirmation(availabilityId, startTime, endTime) {
    // Get selected teacher info
    const selectedTeacher = studentCalendarTeachers.find(t => t.teacherId === selectedTeacherForCalendar);
    const teacherName = selectedTeacher ? `${selectedTeacher.firstName} ${selectedTeacher.lastName}` : 'Selected Teacher';
    
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Confirm Lesson Booking</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Teacher</label>
                            <p class="form-control-plaintext">${teacherName}</p>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Date & Time</label>
                            <p class="form-control-plaintext">${new Date(startTime).toLocaleString()}</p>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Duration</label>
                            <p class="form-control-plaintext">30 minutes</p>
                        </div>
                        <div class="col-md-6">
                            <label for="lessonType" class="form-label">Lesson Type <span class="text-danger">*</span></label>
                            <select class="form-select" id="lessonType" required>
                                <option value="">Choose lesson type...</option>
                                ${selectedTeacher && selectedTeacher.offersVirtualLessons ? '<option value="virtual">Virtual Lesson</option>' : ''}
                                ${selectedTeacher && selectedTeacher.offersInPersonLessons ? '<option value="inperson">In-Person Lesson</option>' : ''}
                            </select>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label for="bookingNotes" class="form-label">Notes (Optional)</label>
                        <textarea class="form-control" id="bookingNotes" rows="3" placeholder="Any special requests or notes for the teacher..."></textarea>
                    </div>
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle me-2"></i>
                        <strong>Lesson Type Information:</strong>
                        <ul class="mb-0 mt-2">
                            <li><strong>Virtual:</strong> Online lesson via video call</li>
                            <li><strong>In-Person:</strong> Face-to-face lesson at teacher's location</li>
                        </ul>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="confirmStudentBooking(${availabilityId}, '${startTime}', '${endTime}')">Book Lesson</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

async function confirmStudentBooking(availabilityId, startTime, endTime) {
    if (!currentUser || currentUser.role !== 2) {
        showNotification('Please log in as a student to book lessons', 'error');
        return;
    }
    
    // Validate lesson type selection
    const lessonType = document.getElementById('lessonType')?.value;
    if (!lessonType) {
        showNotification('Please select a lesson type', 'warning');
        return;
    }
    
    try {
        showLoading(true);
        
        const notes = document.getElementById('bookingNotes')?.value || '';
        
        const response = await fetch(`${API_BASE_URL}/student-booking/book`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                studentId: currentUser.id,
                teacherId: selectedTeacherForCalendar,
                availabilityId: availabilityId,
                lessonId: 1, // Default lesson ID - you might want to make this selectable
                lessonType: lessonType,
                notes: notes
            })
        });
        
        if (response.ok) {
            const lessonTypeText = lessonType === 'virtual' ? 'Virtual' : 'In-Person';
            showNotification(`${lessonTypeText} lesson booked successfully!`, 'success');
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.querySelector('.modal'));
            if (modal) modal.hide();
            // Refresh calendar
            await loadTeacherCalendarAvailability();
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Error booking lesson:', error);
        showNotification('Failed to book lesson: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function filterTeachersByInstrument() {
    const instrumentFilter = document.getElementById('instrumentFilter');
    const teacherSelect = document.getElementById('teacherSelect');
    
    if (!instrumentFilter || !teacherSelect) return;
    
    const selectedInstrument = instrumentFilter.value;
    
    // Clear current options
    teacherSelect.innerHTML = '<option value="">Choose a teacher...</option>';
    
    // Filter teachers by instrument
    const filteredTeachers = selectedInstrument ? 
        studentCalendarTeachers.filter(teacher => teacher.instruments.includes(selectedInstrument)) :
        studentCalendarTeachers;
    
    filteredTeachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.teacherId;
        option.textContent = `${teacher.firstName} ${teacher.lastName} - ${teacher.instruments.join(', ')}`;
        teacherSelect.appendChild(option);
    });
}

function filterTeachersByLessonType() {
    const lessonTypeFilter = document.getElementById('lessonTypeFilter');
    const teacherSelect = document.getElementById('teacherSelect');
    
    if (!lessonTypeFilter || !teacherSelect) return;
    
    const selectedLessonType = lessonTypeFilter.value;
    
    // Clear current options
    teacherSelect.innerHTML = '<option value="">Choose a teacher...</option>';
    
    // Filter teachers by lesson type
    let filteredTeachers = studentCalendarTeachers;
    
    if (selectedLessonType) {
        switch (selectedLessonType) {
            case 'virtual':
                filteredTeachers = studentCalendarTeachers.filter(teacher => teacher.offersVirtualLessons);
                break;
            case 'inperson':
                filteredTeachers = studentCalendarTeachers.filter(teacher => teacher.offersInPersonLessons);
                break;
            case 'both':
                filteredTeachers = studentCalendarTeachers.filter(teacher => 
                    teacher.offersVirtualLessons && teacher.offersInPersonLessons);
                break;
        }
    }
    
    filteredTeachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.teacherId;
        const lessonTypes = [];
        if (teacher.offersVirtualLessons) lessonTypes.push('Virtual');
        if (teacher.offersInPersonLessons) lessonTypes.push('In-Person');
        option.textContent = `${teacher.firstName} ${teacher.lastName} - ${teacher.instruments.join(', ')} (${lessonTypes.join(', ')})`;
        teacherSelect.appendChild(option);
    });
}

// Revenue Distribution Functions
let revenueDistributionData = null;
let revenueDistributionChart = null;
let top50PercentChart = null;
let currentRevenueFilter = 'all';

async function loadRevenueDistribution() {
    if (!currentUser || currentUser.role !== 0) return;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/reports/revenue-distribution`);
        if (response.ok) {
            revenueDistributionData = await response.json();
            populateRevenueDistributionCards();
            populateRevenueDistributionTable();
            createRevenueDistributionChart();
            createTop50PercentChart();
        } else {
            throw new Error('Failed to load revenue distribution data');
        }
    } catch (error) {
        console.error('Error loading revenue distribution:', error);
        showNotification('Failed to load revenue distribution data', 'error');
    } finally {
        showLoading(false);
    }
}

function populateRevenueDistributionCards() {
    if (!revenueDistributionData) return;
    
    document.getElementById('totalRevenueAmount').textContent = '$' + revenueDistributionData.totalRevenue.toFixed(2);
    document.getElementById('top50PercentRevenue').textContent = '$' + revenueDistributionData.top50PercentRevenue.toFixed(2);
    document.getElementById('top50PercentPercentage').textContent = revenueDistributionData.top50PercentPercentage.toFixed(1) + '%';
    document.getElementById('keyInstrumentsCount').textContent = revenueDistributionData.top50PercentInstruments.length;
}

function populateRevenueDistributionTable() {
    const tableBody = document.getElementById('revenueDistributionTable');
    if (!tableBody || !revenueDistributionData) return;
    
    tableBody.innerHTML = '';
    
    const filteredInstruments = filterRevenueData(revenueDistributionData.instrumentRevenues, currentRevenueFilter);
    
    filteredInstruments.forEach(instrument => {
        const isTop50 = revenueDistributionData.top50PercentInstruments.includes(instrument.instrument);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${instrument.instrument}</strong></td>
            <td>${instrument.totalBookings}</td>
            <td>$${instrument.totalRevenue.toFixed(2)}</td>
            <td>${instrument.revenuePercentage.toFixed(1)}%</td>
            <td>${instrument.cumulativePercentage.toFixed(1)}%</td>
            <td>$${instrument.averageRevenue.toFixed(2)}</td>
            <td><span class="badge bg-${isTop50 ? 'success' : 'secondary'}">${isTop50 ? 'Top 50%' : 'Bottom 50%'}</span></td>
        `;
        tableBody.appendChild(row);
    });
}

function filterRevenueData(instruments, filter) {
    switch (filter) {
        case 'top50':
            return instruments.filter(i => revenueDistributionData.top50PercentInstruments.includes(i.instrument));
        case 'bottom50':
            return instruments.filter(i => !revenueDistributionData.top50PercentInstruments.includes(i.instrument));
        default:
            return instruments;
    }
}

function filterRevenueDistribution(filter) {
    currentRevenueFilter = filter;
    populateRevenueDistributionTable();
    
    // Update button states
    document.querySelectorAll('[onclick^="filterRevenueDistribution"]').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

function createRevenueDistributionChart() {
    const ctx = document.getElementById('revenueDistributionChart');
    if (!ctx || !revenueDistributionData) return;
    
    if (revenueDistributionChart) {
        revenueDistributionChart.destroy();
    }
    
    const labels = revenueDistributionData.instrumentRevenues.map(i => i.instrument);
    const data = revenueDistributionData.instrumentRevenues.map(i => i.revenuePercentage);
    const colors = revenueDistributionData.instrumentRevenues.map(i => 
        revenueDistributionData.top50PercentInstruments.includes(i.instrument) ? '#28a745' : '#6c757d'
    );
    
    revenueDistributionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                title: {
                    display: true,
                    text: 'Revenue Distribution by Instrument'
                }
            }
        }
    });
}

function createTop50PercentChart() {
    const ctx = document.getElementById('top50PercentChart');
    if (!ctx || !revenueDistributionData) return;
    
    if (top50PercentChart) {
        top50PercentChart.destroy();
    }
    
    const top50Instruments = revenueDistributionData.instrumentRevenues.filter(i => 
        revenueDistributionData.top50PercentInstruments.includes(i.instrument)
    );
    
    const labels = top50Instruments.map(i => i.instrument);
    const data = top50Instruments.map(i => i.revenuePercentage);
    
    top50PercentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue Percentage',
                data: data,
                backgroundColor: '#28a745',
                borderColor: '#1e7e34',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Top 50% Revenue Contributors'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

async function refreshRevenueDistribution() {
    await loadRevenueDistribution();
    showNotification('Revenue distribution data refreshed successfully!', 'success');
}

// Student Revenue Report Functions
let studentRevenueData = null;
let studentRevenueChart = null;
let studentTop50Chart = null;

async function loadStudentRevenueReport() {
    try {
        showLoading(true);
        
        const startDate = document.getElementById('studentRevenueStartDate').value;
        const endDate = document.getElementById('studentRevenueEndDate').value;
        
        let url = `${API_BASE_URL}/Reports/student-revenue`;
        const params = new URLSearchParams();
        
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        
        if (params.toString()) {
            url += '?' + params.toString();
        }
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        studentRevenueData = await response.json();
        displayStudentRevenueReport();
        
    } catch (error) {
        console.error('Error loading student revenue report:', error);
        showNotification('Error loading student revenue report: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function displayStudentRevenueReport() {
    if (!studentRevenueData) return;
    
    // Update overview cards
    document.getElementById('studentTotalRevenue').textContent = `$${studentRevenueData.totalRevenue.toFixed(2)}`;
    document.getElementById('studentTotalStudents').textContent = studentRevenueData.totalStudents;
    document.getElementById('studentTop50Count').textContent = studentRevenueData.studentsInTop50Percent;
    document.getElementById('studentTop50Revenue').textContent = `$${studentRevenueData.top50PercentRevenue.toFixed(2)}`;
    
    // Update table
    updateStudentRevenueTable();
    
    // Update charts
    updateStudentRevenueCharts();
}

function updateStudentRevenueTable() {
    const tbody = document.getElementById('studentRevenueTable');
    tbody.innerHTML = '';
    
    studentRevenueData.studentRevenues.forEach((student, index) => {
        const isTop50 = studentRevenueData.top50PercentStudents.includes(student.studentId);
        const row = document.createElement('tr');
        row.className = isTop50 ? 'table-success' : '';
        
        row.innerHTML = `
            <td>${student.studentName}</td>
            <td>${student.studentEmail}</td>
            <td>${student.totalBookings}</td>
            <td>${student.completedBookings}</td>
            <td>${student.cancelledBookings}</td>
            <td>$${student.totalRevenue.toFixed(2)}</td>
            <td>${student.revenuePercentage.toFixed(2)}%</td>
            <td>${student.cumulativePercentage.toFixed(2)}%</td>
            <td>$${student.averageRevenue.toFixed(2)}</td>
            <td>${new Date(student.firstBooking).toLocaleDateString()}</td>
            <td>${new Date(student.lastBooking).toLocaleDateString()}</td>
            <td>
                ${isTop50 ? '<span class="badge bg-success">Top 50%</span>' : '<span class="badge bg-secondary">Bottom 50%</span>'}
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

function updateStudentRevenueCharts() {
    // Destroy existing charts
    if (studentRevenueChart) {
        studentRevenueChart.destroy();
    }
    if (studentTop50Chart) {
        studentTop50Chart.destroy();
    }
    
    // Student Revenue Distribution Chart
    const ctx1 = document.getElementById('studentRevenueChart').getContext('2d');
    const top10Students = studentRevenueData.studentRevenues.slice(0, 10);
    
    studentRevenueChart = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: top10Students.map(s => s.studentName.split(' ')[0]), // First name only for readability
            datasets: [{
                label: 'Revenue',
                data: top10Students.map(s => s.totalRevenue),
                backgroundColor: top10Students.map(s => 
                    studentRevenueData.top50PercentStudents.includes(s.studentId) ? '#28a745' : '#6c757d'
                ),
                borderColor: top10Students.map(s => 
                    studentRevenueData.top50PercentStudents.includes(s.studentId) ? '#1e7e34' : '#495057'
                ),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Top 10 Students by Revenue'
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
    
    // Top 50% Revenue Breakdown Chart
    const ctx2 = document.getElementById('studentTop50Chart').getContext('2d');
    const top50Students = studentRevenueData.studentRevenues.filter(s => 
        studentRevenueData.top50PercentStudents.includes(s.studentId)
    );
    
    studentTop50Chart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: top50Students.map(s => s.studentName.split(' ')[0]),
            datasets: [{
                label: 'Revenue',
                data: top50Students.map(s => s.totalRevenue),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
                    '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: `Top 50% Revenue Contributors (${top50Students.length} students)`
                },
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function filterStudentRevenue(filter) {
    if (!studentRevenueData) return;
    
    const tbody = document.getElementById('studentRevenueTable');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach(row => {
        const isTop50 = row.classList.contains('table-success');
        let show = true;
        
        switch(filter) {
            case 'top50':
                show = isTop50;
                break;
            case 'bottom50':
                show = !isTop50;
                break;
            case 'all':
            default:
                show = true;
                break;
        }
        
        row.style.display = show ? '' : 'none';
    });
}

async function refreshStudentRevenue() {
    await loadStudentRevenueReport();
    showNotification('Student revenue data refreshed successfully!', 'success');
}

function exportStudentRevenue() {
    if (!studentRevenueData) {
        showNotification('No data to export', 'warning');
        return;
    }
    
    // Create CSV content
    let csv = 'Student Name,Email,Total Bookings,Completed,Cancelled,Total Revenue,Revenue %,Cumulative %,Avg Revenue,First Booking,Last Booking,Status\n';
    
    studentRevenueData.studentRevenues.forEach(student => {
        const isTop50 = studentRevenueData.top50PercentStudents.includes(student.studentId);
        csv += `"${student.studentName}","${student.studentEmail}",${student.totalBookings},${student.completedBookings},${student.cancelledBookings},${student.totalRevenue},${student.revenuePercentage},${student.cumulativePercentage},${student.averageRevenue},"${new Date(student.firstBooking).toLocaleDateString()}","${new Date(student.lastBooking).toLocaleDateString()}","${isTop50 ? 'Top 50%' : 'Bottom 50%'}"\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student-revenue-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Student revenue report exported successfully!', 'success');
}

function initializeStudentRevenueDates() {
    // Set default date range to last 12 months
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 12);
    
    document.getElementById('studentRevenueStartDate').value = startDate.toISOString().split('T')[0];
    document.getElementById('studentRevenueEndDate').value = endDate.toISOString().split('T')[0];
}

// Availability Duration Functions
function handleDurationChange() {
    const durationSelect = document.getElementById('availabilityDuration');
    const customDurationRow = document.getElementById('customDurationRow');
    const customDurationInput = document.getElementById('customDurationMinutes');
    
    if (durationSelect.value === 'custom') {
        customDurationRow.style.display = 'block';
        customDurationInput.required = true;
        updateDurationPreview();
    } else {
        customDurationRow.style.display = 'none';
        customDurationInput.required = false;
        updateDurationPreview();
    }
}

function updateDurationPreview() {
    const durationSelect = document.getElementById('availabilityDuration');
    const customDurationInput = document.getElementById('customDurationMinutes');
    const durationPreview = document.getElementById('durationPreview');
    
    let duration;
    if (durationSelect.value === 'custom') {
        duration = parseInt(customDurationInput.value) || 0;
    } else {
        duration = parseInt(durationSelect.value) || 0;
    }
    
    if (duration > 0) {
        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;
        let durationText = '';
        
        if (hours > 0) {
            durationText += `${hours} hour${hours > 1 ? 's' : ''}`;
        }
        if (minutes > 0) {
            if (hours > 0) durationText += ' ';
            durationText += `${minutes} minute${minutes > 1 ? 's' : ''}`;
        }
        
        durationPreview.textContent = durationText;
    } else {
        durationPreview.textContent = 'Select duration above';
    }
}

function updateDurationFromTimes() {
    const date = document.getElementById('availabilityDate').value;
    const startTime = document.getElementById('availabilityStartTime').value;
    const endTime = document.getElementById('availabilityEndTime').value;
    
    if (date && startTime && endTime) {
        const startDateTime = new Date(`${date}T${startTime}`);
        const endDateTime = new Date(`${date}T${endTime}`);
        const duration = (endDateTime - startDateTime) / (1000 * 60); // minutes
        
        if (duration > 0) {
            // Auto-select matching duration if it matches a preset
            const durationSelect = document.getElementById('availabilityDuration');
            const matchingOption = durationSelect.querySelector(`option[value="${duration}"]`);
            
            if (matchingOption) {
                durationSelect.value = duration;
                handleDurationChange();
            } else {
                // Set to custom and populate custom input
                durationSelect.value = 'custom';
                document.getElementById('customDurationMinutes').value = duration;
                handleDurationChange();
            }
        }
    }
}

