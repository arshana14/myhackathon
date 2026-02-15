// Authentication Logic (LocalStorage Mock)

const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const logoutBtn = document.getElementById('logoutBtn');

// Helper: Get users from LS
function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

// Helper: Save users to LS
function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
}

// Helper: Set current session
function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    notifyAuthStateChange();
}

// Helper: Get current session
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}

// Helper: Clear session
function clearCurrentUser() {
    localStorage.removeItem('currentUser');
    notifyAuthStateChange();
}

// Mock Auth State Observer
function notifyAuthStateChange() {
    const user = getCurrentUser();
    if (user) {
        console.log('User is logged in:', user.email);
        const userDisplayName = document.getElementById('userDisplayName');
        if (userDisplayName) userDisplayName.textContent = user.displayName;

        // Redirect if on auth page
        if (window.location.pathname.includes('auth.html') || window.location.pathname.includes('index.html') && !window.location.pathname.includes('dashboard.html')) {
            // window.location.href = 'dashboard.html'; 
        }
    } else {
        console.log('User is signed out');
        // Redirect if on dashboard
        if (window.location.pathname.includes('dashboard.html')) {
            window.location.href = 'auth.html';
        }
    }
}

// Sign Up
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;

        const users = getUsers();
        if (users.find(u => u.email === email)) {
            alert('Email already registered!');
            return;
        }

        const newUser = {
            uid: 'user_' + Date.now(),
            displayName: name,
            email: email,
            password: password // In real app, never store plain text passwords!
        };

        saveUser(newUser);
        alert('Account created! Please login.');
        // Switch to login tab programmatically or just reload
        location.reload();
    });
}

// Login
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Remove password from session object
            const { password, ...sessionUser } = user;
            setCurrentUser(sessionUser);
            window.location.href = 'dashboard.html';
        } else {
            alert('Invalid email or password');
        }
    });
}

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        clearCurrentUser();
        window.location.href = 'index.html';
    });
}

// Initialize
notifyAuthStateChange();

// Expose for other modules
window.auth = {
    currentUser: getCurrentUser(),
    onAuthStateChanged: (callback) => {
        // Simple mock implementation
        callback(getCurrentUser());
        // In a real observer, this would subscribe to changes. 
        // Here we just call it once. Ideally we'd use CustomEvents.
    }
};
