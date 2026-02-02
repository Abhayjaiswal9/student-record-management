const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'students.json');

app.use(express.json());
app.use(express.static('public')); // Serve frontend files

// Helper function to read students
async function readStudents() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            await writeStudents([]);
            return [];
        }
        throw error;
    }
}

// Helper function to write students
async function writeStudents(students) {
    await fs.writeFile(DATA_FILE, JSON.stringify(students, null, 2));
}

// POST /students - Create a new student
app.post('/students', async (req, res) => {
    try {
        const { name, email, course } = req.body;
        if (!name || !email || !course) {
            return res.status(400).json({ error: 'Name, email, and course are required' });
        }

        const students = await readStudents();
        const newStudent = {
            id: Date.now().toString(), // Simple ID generation
            name,
            email,
            course
        };

        students.push(newStudent);
        await writeStudents(students);

        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /students - Retrieve all students
app.get('/students', async (req, res) => {
    try {
        const students = await readStudents();
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /students/:id - Retrieve a specific student
app.get('/students/:id', async (req, res) => {
    try {
        const students = await readStudents();
        const student = students.find(s => s.id === req.params.id);

        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.json(student);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// PUT /students/:id - Update a student
app.put('/students/:id', async (req, res) => {
    try {
        const { name, email, course } = req.body;
        const students = await readStudents();
        const studentIndex = students.findIndex(s => s.id === req.params.id);

        if (studentIndex === -1) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const updatedStudent = {
            ...students[studentIndex],
            name: name || students[studentIndex].name,
            email: email || students[studentIndex].email,
            course: course || students[studentIndex].course
        };

        students[studentIndex] = updatedStudent;
        await writeStudents(students);

        res.json(updatedStudent);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// DELETE /students/:id - Delete a student
app.delete('/students/:id', async (req, res) => {
    try {
        const students = await readStudents();
        const newStudents = students.filter(s => s.id !== req.params.id);

        if (students.length === newStudents.length) {
            return res.status(404).json({ error: 'Student not found' });
        }

        await writeStudents(newStudents);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
