// Complaints Module (LocalStorage)

const complaintForm = document.getElementById('complaintForm');
const complaintsList = document.getElementById('complaintsList');

function getComplaints() {
    return JSON.parse(localStorage.getItem('complaints')) || [];
}

function saveComplaints(items) {
    localStorage.setItem('complaints', JSON.stringify(items));
}

// 1. Submit Complaint
if (complaintForm) {
    complaintForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user) {
            alert('Login required.');
            return;
        }

        const category = document.getElementById('comp-category').value;
        const desc = document.getElementById('comp-desc').value;
        const imageUrlInput = document.getElementById('comp-image').value;
        const fileInput = document.getElementById('comp-file');

        // Helper to read file
        const readFile = (file) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        };

        let finalImage = imageUrlInput; // Default to URL if no file

        if (fileInput.files && fileInput.files[0]) {
            try {
                finalImage = await readFile(fileInput.files[0]);
            } catch (err) {
                console.error("Error reading file", err);
                alert("Failed to upload image.");
                return;
            }
        }

        const newComplaint = {
            id: 'comp_' + Date.now(),
            userId: user.uid,
            userName: user.displayName || 'Student',
            category: category,
            description: desc,
            image: finalImage,
            status: 'Submitted',
            timestamp: new Date().toISOString()
        };

        const complaints = getComplaints();
        complaints.unshift(newComplaint);
        saveComplaints(complaints);

        alert('Complaint submitted!');
        complaintForm.reset();

        loadComplaints();
    });
}

// 2. Fetch User's Complaints
function loadComplaints() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) return;

    const allComplaints = getComplaints();
    // Filter for current user only
    const userComplaints = allComplaints.filter(c => c.userId === user.uid);

    complaintsList.innerHTML = '';

    if (userComplaints.length === 0) {
        complaintsList.innerHTML = '<li class="list-group-item text-muted">No complaints moved yet.</li>';
        return;
    }

    userComplaints.forEach((data) => {
        let badgeClass = 'bg-secondary';
        if (data.status === 'In Progress') badgeClass = 'bg-warning text-dark';
        if (data.status === 'Resolved') badgeClass = 'bg-success';

        // Default image if none provided
        // Use a generic "Complaint" placeholder if user didn't provide one
        const defaultImage = "https://media.istockphoto.com/id/1183153549/photo/concept-of-checklist-and-check-mark.jpg?s=612x612&w=0&k=20&c=K5f2d-C9gV1uQfD-tC7vKwW8j3Ff-XjZkZ_r_z0A_0=";
        const imageSrc = data.image || defaultImage;

        const item = `
            <li class="list-group-item d-flex justify-content-between align-items-start">
                <div class="me-3">
                     <img src="${imageSrc}" class="rounded" style="width: 60px; height: 60px; object-fit: cover;">
                </div>
                <div class="ms-2 me-auto">
                    <div class="fw-bold text-saylani-blue">${data.category}</div>
                    ${data.description}
                    <br>
                    <small class="text-muted">${new Date(data.timestamp).toLocaleDateString()}</small>
                </div>
                <span class="badge ${badgeClass} rounded-pill">${data.status}</span>
            </li>
        `;
        complaintsList.innerHTML += item;
    });
}

// Init
loadComplaints();
