// Lost & Found Module (LocalStorage)

const lostFoundForm = document.getElementById('lostFoundForm');
const lostFoundList = document.getElementById('lostFoundList');
const lfFilter = document.getElementById('lf-filter');

function getItems() {
    return JSON.parse(localStorage.getItem('lost_found_items')) || [];
}

function saveItems(items) {
    localStorage.setItem('lost_found_items', JSON.stringify(items));
}

// 1. Post Item
if (lostFoundForm) {
    lostFoundForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user) {
            alert('You must be logged in locally to post.');
            return;
        }

        const type = document.getElementById('lf-type').value;
        const title = document.getElementById('lf-title').value;
        const desc = document.getElementById('lf-desc').value;
        const contact = document.getElementById('lf-contact').value;
        const image = document.getElementById('lf-image').value;

        const newItem = {
            id: 'item_' + Date.now(),
            userId: user.uid,
            userName: user.displayName || 'Anonymous',
            type: type,
            title: title,
            description: desc,
            contact: contact,
            image: image,
            status: 'Pending',
            timestamp: new Date().toISOString()
        };

        const items = getItems();
        items.unshift(newItem); // Add to beginning
        saveItems(items);

        alert('Item posted successfully!');
        lostFoundForm.reset();

        // Close Modal
        const modalEl = document.getElementById('lostFoundModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        loadLostFoundItems(); // Refresh list
    });
}

// 2. Display Items
function loadLostFoundItems(filterType = 'all') {
    let items = getItems();

    if (filterType !== 'all') {
        const typeStr = filterType.charAt(0).toUpperCase() + filterType.slice(1);
        items = items.filter(i => i.type === typeStr);
    }

    lostFoundList.innerHTML = '';

    if (items.length === 0) {
        lostFoundList.innerHTML = '<div class="col-12 text-center text-muted">No items found.</div>';
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const defaultImage = "https://media.gettyimages.com/id/1757344400/photo/smiling-college-student-writing-during-a-class-at-the-university.jpg?s=612x612&w=gi&k=20&c=yLF9QZkjfYKABduX7V_Ewu50izWDoNlYKyZJWJD6Vhg=";

    items.forEach((data) => {
        const imageSrc = data.image || defaultImage;

        const card = `
            <div class="col-md-4 mb-3">
                <div class="card h-100 border-${data.type === 'Lost' ? 'danger' : 'success'} shadow-sm">
                    <img src="${imageSrc}" class="card-img-top" alt="${data.title}" style="height: 200px; object-fit: cover;">
                    <div class="card-header d-flex justify-content-between align-items-center bg-${data.type === 'Lost' ? 'danger' : 'success'} text-white">
                        <strong>${data.type}</strong>
                        <span class="badge bg-light text-dark">${data.status}</span>
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">${data.title}</h5>
                        <p class="card-text text-muted small">Posted by ${data.userName}</p>
                        <p class="card-text">${data.description}</p>
                        <hr>
                        <p class="mb-0"><strong>Contact:</strong> ${data.contact}</p>
                    </div>
                    ${currentUser && currentUser.uid === data.userId ? `
                    <div class="card-footer bg-white border-top-0">
                            <button class="btn btn-sm btn-outline-secondary w-100" onclick="deleteItem('${data.id}')">Delete</button>
                    </div>` : ''}
                </div>
            </div>
        `;
        lostFoundList.innerHTML += card;
    });
}

// Filter Listener
if (lfFilter) {
    lfFilter.addEventListener('change', (e) => {
        loadLostFoundItems(e.target.value);
    });
}

// Helper: Delete
window.deleteItem = function (id) {
    if (confirm('Delete this item?')) {
        let items = getItems();
        items = items.filter(i => i.id !== id);
        saveItems(items);
        loadLostFoundItems();
    }
};

// Initial Load
loadLostFoundItems();
