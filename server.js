const http = require('http');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid'); // for unique IDs

const PORT = 3000;
const DATA_FILE = 'students.json';

// Load existing students from JSON file or start with empty array
let students = [];
if (fs.existsSync(DATA_FILE)) {
    const data = fs.readFileSync(DATA_FILE);
    students = JSON.parse(data);
}

// Helper functions
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

function saveToFile() {
    fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
}

function validateStudent(student) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!student.name || !student.email || !student.course || student.year === undefined) {
        return 'All fields are required';
    }
    if (!emailRegex.test(student.email)) {
        return 'Invalid email format';
    }
    if (typeof student.year !== 'number' || student.year < 1 || student.year > 4) {
        return 'Year must be a number between 1 and 4';
    }
    return null;
}

// Create HTTP server
const server = http.createServer((req, res) => {
    const urlParts = req.url.split('/').filter(Boolean); // split path
    const method = req.method;

    // Parse query parameters
    const [path, id] = urlParts;

    if (path === 'students') {
        if (method === 'GET' && !id) {
            // Get all students
            sendJSON(res, 200, { success: true, data: students });
        } else if (method === 'GET' && id) {
            // Get student by ID
            const student = students.find(s => s.id === id);
            if (!student) {
                sendJSON(res, 404, { success: false, message: 'Student not found' });
                return;
            }
            sendJSON(res, 200, { success: true, data: student });
        } else if (method === 'POST') {
            // Create a new student
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', () => {
                try {
                    const student = JSON.parse(body);
                    const error = validateStudent(student);
                    if (error) {
                        sendJSON(res, 400, { success: false, message: error });
                        return;
                    }
                    student.id = uuidv4();
                    students.push(student);
                    saveToFile();
                    sendJSON(res, 201, { success: true, data: student });
                } catch (e) {
                    sendJSON(res, 400, { success: false, message: 'Invalid JSON' });
                }
            });
        } else if (method === 'PUT' && id) {
            // Update student by ID
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', () => {
                try {
                    const updates = JSON.parse(body);
                    const studentIndex = students.findIndex(s => s.id === id);
                    if (studentIndex === -1) {
                        sendJSON(res, 404, { success: false, message: 'Student not found' });
                        return;
                    }
                    const updatedStudent = { ...students[studentIndex], ...updates };
                    const error = validateStudent(updatedStudent);
                    if (error) {
                        sendJSON(res, 400, { success: false, message: error });
                        return;
                    }
                    students[studentIndex] = updatedStudent;
                    saveToFile();
                    sendJSON(res, 200, { success: true, data: updatedStudent });
                } catch (e) {
                    sendJSON(res, 400, { success: false, message: 'Invalid JSON' });
                }
            });
        } else if (method === 'DELETE' && id) {
            // Delete student by ID
            const studentIndex = students.findIndex(s => s.id === id);
            if (studentIndex === -1) {
                sendJSON(res, 404, { success: false, message: 'Student not found' });
                return;
            }
            const deleted = students.splice(studentIndex, 1);
            saveToFile();
            sendJSON(res, 200, { success: true, data: deleted[0] });
        } else {
            sendJSON(res, 404, { success: false, message: 'Route not found' });
        }
    } else {
        sendJSON(res, 404, { success: false, message: 'Route not found' });
    }
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});