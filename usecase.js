const express = require('express');

const path = require('path');

const app = express();
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

// Mock Database
let books = [
    { id: 1, title: 'Introduction to Algorithms', author: 'Cormen', available: true },
    { id: 2, title: 'Database System Concepts', author: 'Silberschatz', available: true },
    { id: 3, title: 'Operating System Concepts', author: 'Galvin', available: true }
];

let students = [
    { id: 101, name: 'Alice Smith', department: 'Computer Science' },
    { id: 102, name: 'Bob Jones', department: 'Information Technology' }
];

let issuedBooks = []; // Tracks issue and return logs

// API: Fetch all books
app.get('/api/books', (req, res) => {
    res.json(books);
});

// API: Fetch all students
app.get('/api/students', (req, res) => {
    res.json(students);
});

// API: Issue a book
app.post('/api/issue', (req, res) => {
    const { bookId, studentId } = req.body;
    const book = books.find(b => b.id === parseInt(bookId));
    const student = students.find(s => s.id === parseInt(studentId));

    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    if (!book.available) return res.status(400).json({ error: 'Book is already issued' });

    book.available = false;
    const issueRecord = {
        bookId: book.id,
        bookTitle: book.title,
        studentId: student.id,
        studentName: student.name,
        issueDate: new Date().toISOString().split('T')[0],
        status: 'Issued'
    };
    issuedBooks.push(issueRecord);

    res.json({ message: 'Book issued successfully', issueRecord });
});

// API: Return a book
app.post('/api/return', (req, res) => {
    const { bookId } = req.body;
    const book = books.find(b => b.id === parseInt(bookId));
    const recordIndex = issuedBooks.findIndex(r => r.bookId === parseInt(bookId) && r.status === 'Issued');

    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (recordIndex === -1) return res.status(400).json({ error: 'Book was not marked as issued' });

    book.available = true;
    issuedBooks[recordIndex].status = 'Returned';
    issuedBooks[recordIndex].returnDate = new Date().toISOString().split('T')[0];

    res.json({ message: 'Book returned successfully', record: issuedBooks[recordIndex] });
});

// API: Get transaction history
app.get('/api/issued', (req, res) => {
    res.json(issuedBooks);
});

const PORT =  3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});