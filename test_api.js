const assert = require('assert');

const BASE_URL = 'http://localhost:3000';

async function testAPI() {
    console.log('Starting API Tests...');

    // 1. Create a student
    console.log('Testing POST /students...');
    const newStudent = {
        name: 'John Doe',
        email: 'john@example.com',
        course: 'Computer Science'
    };

    const createRes = await fetch(`${BASE_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
    });

    assert.strictEqual(createRes.status, 201, 'Create status should be 201');
    const createdStudent = await createRes.json();
    assert.ok(createdStudent.id, 'Created student should have an id');
    assert.strictEqual(createdStudent.name, newStudent.name);
    console.log('POST /students Passed ✅');

    const studentId = createdStudent.id;

    // 2. Get all students
    console.log('Testing GET /students...');
    const getAllRes = await fetch(`${BASE_URL}/students`);
    assert.strictEqual(getAllRes.status, 200);
    const allStudents = await getAllRes.json();
    assert.ok(Array.isArray(allStudents), 'Should return an array');
    assert.ok(allStudents.some(s => s.id === studentId), 'Created student should be in the list');
    console.log('GET /students Passed ✅');

    // 3. Get student by ID
    console.log(`Testing GET /students/${studentId}...`);
    const getByIdRes = await fetch(`${BASE_URL}/students/${studentId}`);
    assert.strictEqual(getByIdRes.status, 200);
    const fetchedStudent = await getByIdRes.json();
    assert.strictEqual(fetchedStudent.id, studentId);
    console.log('GET /students/:id Passed ✅');

    // 4. Update student
    console.log(`Testing PUT /students/${studentId}...`);
    const updateData = { course: 'Mathematics' };
    const updateRes = await fetch(`${BASE_URL}/students/${studentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    });

    assert.strictEqual(updateRes.status, 200);
    const updatedStudent = await updateRes.json();
    assert.strictEqual(updatedStudent.course, 'Mathematics');
    assert.strictEqual(updatedStudent.name, newStudent.name); // Name should persist
    console.log('PUT /students/:id Passed ✅');

    // 5. Delete student
    console.log(`Testing DELETE /students/${studentId}...`);
    const deleteRes = await fetch(`${BASE_URL}/students/${studentId}`, {
        method: 'DELETE'
    });
    assert.strictEqual(deleteRes.status, 204);
    console.log('DELETE /students/:id Passed ✅');

    // 6. Verify deletion
    console.log('Verifying deletion...');
    const checkRes = await fetch(`${BASE_URL}/students/${studentId}`);
    assert.strictEqual(checkRes.status, 404, 'Deleted student should not be found');
    console.log('Deletion Verified ✅');

    console.log('All tests passed! 🎉');
}

testAPI().catch(err => {
    console.error('Test Failed ❌', err);
    process.exit(1);
});
