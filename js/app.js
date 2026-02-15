// Main App Logic & Dashboard Stats

document.addEventListener('DOMContentLoaded', () => {
    updateDashboardStats();

    // Also update stats when switching tabs, as data might have changed
    window.showSection = function (sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(el => el.style.display = 'none');
        // Show selected
        const selected = document.getElementById(sectionId + '-section');
        if (selected) selected.style.display = 'block';

        // Update sidebar active state
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
        // Simple logic to highlight based on function call - in a real app better routing is used
        // Here we just find the link that calls this function with this arg
        const links = document.querySelectorAll('.nav-link');
        links.forEach(link => {
            if (link.getAttribute('onclick') && link.getAttribute('onclick').includes(sectionId)) {
                link.classList.add('active');
            }
        });

        // Refresh stats if going to home
        if (sectionId === 'home') {
            updateDashboardStats();
        }
    }
});

function updateDashboardStats() {
    // 1. Total Reports (Lost + Found)
    const items = JSON.parse(localStorage.getItem('lost_found_items')) || [];
    const totalReports = items.length;

    // 2. Active Complaints (Status != Resolved)
    const complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    const activeComplaints = complaints.filter(c => c.status !== 'Resolved').length;

    // 3. Items Matched (Status == Found) - A simplification
    // In a real app "Matched" implies logic connecting a Lost item to a Found item.
    // For this hackathon demo, we will count items marked as "Found" type OR status "Found".
    const matchedItems = items.filter(i => i.type === 'Found' || i.status === 'Found').length;

    // 4. Events Registered (Volunteers count)
    const volunteers = JSON.parse(localStorage.getItem('volunteers')) || [];
    const eventsRegistered = volunteers.length;

    // Update DOM
    if (document.getElementById('stat-total-reports'))
        document.getElementById('stat-total-reports').textContent = totalReports;

    if (document.getElementById('stat-active-complaints'))
        document.getElementById('stat-active-complaints').textContent = activeComplaints;

    if (document.getElementById('stat-items-matched'))
        document.getElementById('stat-items-matched').textContent = matchedItems;

    if (document.getElementById('stat-events-registered'))
        document.getElementById('stat-events-registered').textContent = eventsRegistered;

    renderNotifications(items, complaints, volunteers);
}

function renderNotifications(items, complaints, volunteers) {
    const list = document.getElementById('notificationList');
    if (!list) return;

    list.innerHTML = '';

    // Generate simulated notifications from data
    const notifications = [];

    // 1. Complaint Updates
    complaints.forEach(c => {
        notifications.push({
            icon: 'fa-exclamation-circle text-danger',
            title: `Complaint Status: ${c.status}`,
            desc: `Your complaint "${c.title}" is currently ${c.status}.`,
            time: 'Just now'
        });
    });

    // 2. Lost items
    items.forEach(i => {
        if (i.type === 'Found') {
            notifications.push({
                icon: 'fa-check-circle text-success',
                title: 'Item Found',
                desc: `A "${i.item}" has been reported as FOUND. Check if it matches your loss.`,
                time: 'Recent'
            });
        }
    });

    // 3. Welcome
    notifications.push({
        icon: 'fa-user-circle text-primary',
        title: 'Welcome to Saylani Mass IT Hub',
        desc: 'Get started by reporting a lost item or registering as a volunteer.',
        time: 'Today'
    });

    // Render
    notifications.forEach(n => {
        const li = document.createElement('li');
        li.className = 'list-group-item p-3 d-flex align-items-start';
        li.innerHTML = `
            <div class="me-3 mt-1">
                <i class="fas ${n.icon} fa-lg"></i>
            </div>
            <div class="flex-grow-1">
                <div class="d-flex justify-content-between">
                    <h6 class="mb-1">${n.title}</h6>
                    <small class="text-muted">${n.time}</small>
                </div>
                <p class="mb-0 small text-muted">${n.desc}</p>
            </div>
        `;
        list.appendChild(li);
    });
}

function clearNotifications() {
    document.getElementById('notificationList').innerHTML = `
        <li class="list-group-item p-4 text-center text-muted">
            <i class="fas fa-bell-slash fa-2x mb-2"></i>
            <p>Notifications cleared</p>
        </li>
   `;
}
