// ============================================
// TezTap - Auth & Utilities
// ============================================

function isLoggedIn() {
    return DB.isLoggedIn();
}

function getUser() {
    return DB.getCurrentUser();
}

function logout() {
    DB.logout();
    window.location.href = 'index.html';
}

// Navbar yenilə
function updateNavigation() {
    const user = getUser();

    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');
    const navUser = document.getElementById('nav-user');
    const navDashboard = document.getElementById('nav-dashboard');
    const navPostJob = document.getElementById('nav-postjob');

    if (isLoggedIn() && user) {
        if (navLogin) navLogin.style.display = 'none';
        if (navRegister) navRegister.style.display = 'none';
        if (navUser) navUser.style.display = 'block';
        if (navDashboard) navDashboard.style.display = 'block';
        if (navPostJob) navPostJob.style.display = user.role === 'employer' ? 'block' : 'none';

        const avatar = document.getElementById('navUserAvatar');
        const name = document.getElementById('navUserName');
        const role = document.getElementById('navUserRole');

        if (avatar) avatar.textContent = user.fullName.charAt(0).toUpperCase();
        if (name) name.textContent = user.fullName;
        if (role) {
            role.textContent = user.role === 'worker' ? 'İşçi' : 'İşəgötürən';
            role.className = `user-role-badge ${user.role === 'worker' ? 'badge-worker' : 'badge-employer'}`;
        }
    } else {
        if (navLogin) navLogin.style.display = 'block';
        if (navRegister) navRegister.style.display = 'block';
        if (navUser) navUser.style.display = 'none';
        if (navDashboard) navDashboard.style.display = 'none';
        if (navPostJob) navPostJob.style.display = 'none';
    }
}

// Notification
function showNotification(message, type = 'success') {
    // Əvvəlkini sil
    const old = document.querySelector('.notification');
    if (old) old.remove();

    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background:none;border:none;color:inherit;font-size:1.2rem;cursor:pointer;margin-left:12px;">✕</button>
    `;
    document.body.appendChild(notif);

    setTimeout(() => notif.classList.add('show'), 10);
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 400);
    }, 3500);
}

// Tarix formatı
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun',
        'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function timeAgo(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'İndicə';
    if (diff < 3600) return `${Math.floor(diff / 60)} dəq əvvəl`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} saat əvvəl`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} gün əvvəl`;
    return formatDate(dateStr);
}

function toggleMenu() {
    const menu = document.getElementById('navMenu');
    if (menu) menu.classList.toggle('active');
}

// Kategori emoji
function getCategoryEmoji(category) {
    const emojis = {
        'Aşbaz': '👨‍🍳',
        'Barmen': '🍸',
        'Barmen köməkçisi': '🥤',
        'Ofisiant': '🍽️',
        'Aşbaz köməkçisi': '🔪',
        'Qəhvə ustası (Barista)': '☕',
        'Bulaşıqçı': '🧽',
        'Host/Hostess': '🙋',
        'Mətbəx rəhbəri': '👨‍🍳',
        'Konditer': '🎂'
    };
    return emojis[category] || '💼';
}

document.addEventListener('DOMContentLoaded', updateNavigation);