// Volunteer Module (LocalStorage)

const volunteerForm = document.getElementById('volunteerForm');
const volunteerList = document.getElementById('volunteerList');

function getVolunteers() {
    return JSON.parse(localStorage.getItem('volunteers')) || [];
}

function saveVolunteers(items) {
    localStorage.setItem('volunteers', JSON.stringify(items));
}

// 1. Register Volunteer
if (volunteerForm) {
    volunteerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user) {
            alert('Login required.');
            return;
        }

        const eventName = document.getElementById('vol-event').value;
        const availability = document.getElementById('vol-availability').value;

        const newVol = {
            id: 'vol_' + Date.now(),
            userId: user.uid,
            userName: user.displayName || 'Volunteer',
            eventName: eventName,
            availability: availability,
            timestamp: new Date().toISOString()
        };

        const volunteers = getVolunteers();
        volunteers.unshift(newVol);
        saveVolunteers(volunteers);

        alert('Registered as volunteer!');
        volunteerForm.reset();

        loadVolunteers();
    });
}

// 2. Admin View (List of Volunteers)
function loadVolunteers() {
    const volunteers = getVolunteers();
    volunteerList.innerHTML = '';

    if (volunteers.length === 0) {
        volunteerList.innerHTML = '<p class="text-muted p-2">No volunteers registered yet.</p>';
        return;
    }

    let tableHtml = `
        <table class="table table-sm table-striped">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Event</th>
                    <th>Availability</th>
                </tr>
            </thead>
            <tbody>
    `;

    volunteers.forEach((data) => {
        tableHtml += `
            <tr>
                <td>${data.userName}</td>
                <td>${data.eventName}</td>
                <td>${data.availability}</td>
            </tr>
        `;
    });

    tableHtml += '</tbody></table>';
    volunteerList.innerHTML = tableHtml;
}

// Init
loadVolunteers();
