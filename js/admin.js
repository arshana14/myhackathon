// Admin Dashboard Logic

document.addEventListener('DOMContentLoaded', () => {
    updateAdminStats();
    loadAdminComplaints();
    loadAdminNotifications();
});

function updateAdminStats() {
    // 1. Total Users
    const users = JSON.parse(localStorage.getItem('users')) || [];
    document.getElementById('admin-total-users').textContent = users.length;

    // 2. Open Complaints (Status != Resolved)
    const complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    const openComplaints = complaints.filter(c => c.status !== 'Resolved').length;
    document.getElementById('admin-open-complaints').textContent = openComplaints;

    // 3. Lost Items Pending
    const items = JSON.parse(localStorage.getItem('lost_found_items')) || [];
    const pendingItems = items.filter(i => i.type === 'Lost' && i.status === 'Pending').length;
    document.getElementById('admin-lost-pending').textContent = pendingItems;

    // 4. Active Volunteers
    const volunteers = JSON.parse(localStorage.getItem('volunteers')) || [];
    document.getElementById('admin-active-volunteers').textContent = volunteers.length;
}

function loadAdminComplaints() {
    const tableBody = document.getElementById('adminComplaintsTable');
    const complaints = JSON.parse(localStorage.getItem('complaints')) || [];

    tableBody.innerHTML = '';

    if (complaints.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No complaints found.</td></tr>';
        return;
    }

    complaints.forEach((c, index) => {
        // Mock ID logic: use index + timestamp last 3 digits
        const displayId = `S0${index + 1}`;

        let statusBadge = 'bg-secondary';
        if (c.status === 'Submitted') statusBadge = 'bg-warning text-dark';
        if (c.status === 'In Progress') statusBadge = 'bg-info text-white';
        if (c.status === 'Resolved') statusBadge = 'bg-success';

        const row = `
            <tr>
                <td class="fw-bold">${displayId}</td>
                <td>${c.title}</td>
                <td>${c.category}</td>
                <td><span class="badge ${statusBadge}">${c.status}</span></td>
                <td>
                    ${c.status !== 'Resolved' ?
                `<button class="btn btn-sm btn-success" onclick="resolveComplaint('${c.id}')">Resolve</button>` :
                `<span class="text-muted small"><i class="fas fa-check"></i> Done</span>`
            }
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

function resolveComplaint(id) {
    if (confirm('Mark this complaint as Resolved?')) {
        const complaints = JSON.parse(localStorage.getItem('complaints')) || [];
        const index = complaints.findIndex(c => c.id === id);
        if (index > -1) {
            complaints[index].status = 'Resolved';
            localStorage.setItem('complaints', JSON.stringify(complaints));
            loadAdminComplaints();
            updateAdminStats();
        }
    }
}

function loadAdminNotifications() {
    const list = document.getElementById('notificationList');
    // Reuse similar logic but tailored for admin
    const complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    const items = JSON.parse(localStorage.getItem('lost_found_items')) || [];

    list.innerHTML = '';

    const notifications = [];

    // Recent complaints
    complaints.slice(0, 3).forEach(c => {
        notifications.push({
            icon: 'fa-exclamation-circle text-warning',
            title: 'New Complaint',
            desc: `${c.title} (${c.category})`,
            time: 'Recent'
        });
    });

    // Recent lost items
    items.slice(0, 3).forEach(i => {
        notifications.push({
            icon: 'fa-search text-primary',
            title: diffType = i.type === 'Lost' ? 'Lost Item Reported' : 'Found Item Reported',
            desc: `${i.title}`,
            time: 'Recent'
        });
    });

    notifications.forEach(n => {
        const li = document.createElement('li');
        li.className = 'list-group-item p-3 d-flex align-items-start border-0 border-bottom';
        li.innerHTML = `
            <div class="me-3 mt-1">
                <i class="fas ${n.icon} fa-lg"></i>
            </div>
            <div class="flex-grow-1">
                <div class="d-flex justify-content-between">
                    <h6 class="mb-1 small fw-bold">${n.title}</h6>
                    <small class="text-muted" style="font-size: 0.7rem;">${n.time}</small>
                </div>
                <p class="mb-0 small text-muted">${n.desc}</p>
            </div>
        `;
        list.appendChild(li);
    });
}
window.resolveComplaint = resolveComplaint;
