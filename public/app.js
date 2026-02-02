const form = document.getElementById('addStudentForm');
const studentsList = document.getElementById('studentsList');
const emptyState = document.getElementById('emptyState');
const toast = document.getElementById('toast');

const API_URL = '/students';

// Fetch and display students on load
window.addEventListener('DOMContentLoaded', fetchStudents);

// Handle Form Submit
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const student = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        course: document.getElementById('course').value
    };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(student)
        });

        if (res.ok) {
            form.reset();
            fetchStudents();
            showToast('Student added successfully!');
        } else {
            showToast('Error adding student', true);
        }
    } catch (error) {
        console.error(error);
        showToast('Error connecting to server', true);
    }
});

async function fetchStudents() {
    try {
        const res = await fetch(API_URL);
        const students = await res.json();
        renderStudents(students);
    } catch (error) {
        console.error('Failed to fetch students', error);
    }
}

function renderStudents(students) {
    studentsList.innerHTML = '';

    if (students.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.course}</td>
            <td>
                <button class="action-btn" onclick="deleteStudent('${student.id}')">Delete</button>
            </td>
        `;
        studentsList.appendChild(tr);
    });
}

// Make delete function global so onclick works
window.deleteStudent = async (id) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (res.ok) {
            fetchStudents();
            showToast('Student deleted.');
        } else {
            showToast('Error deleting student', true);
        }
    } catch (error) {
        showToast('Error connecting to server', true);
    }
};

function showToast(message, isError = false) {
    toast.textContent = message;
    toast.style.background = isError ? '#ff4b4b' : 'hsl(250, 80%, 60%)';
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
