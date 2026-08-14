
const express = require('express');
const libraryStore = require('./usecase');

const app = express();
const PORT = 3000;

// This line lets the server read JSON data sent from Postman
app.use(express.json());

const { books, students, issuedBooks } = libraryStore;

// Root route
app.get('/', function (request, response) {
  response.send('API is running');
});

// ---------------------
// BOOK ROUTES
// ---------------------

app.get('/api/books', function (request, response) {
  response.json({
    message: 'All books fetched successfully.',
    data: books
  });
});

app.get('/api/books/:id', function (request, response) {
  const book = libraryStore.getBookById(request.params.id);

  if (!book) {
    return response.status(404).json({ message: 'Book not found.' });
  }

  response.json({
    message: 'Book fetched successfully.',
    data: book
  });
});

app.post('/api/books', function (request, response) {
  const { title, author, category, totalCopies } = request.body;

  if (!title || !author || !category || !totalCopies) {
    return response.status(400).json({
      message: 'Please provide title, author, category and totalCopies.'
    });
  }

  const newBook = {
    id: libraryStore.nextBookId,
    title,
    author,
    category,
    totalCopies: Number(totalCopies),
    availableCopies: Number(totalCopies)
  };

  books.push(newBook);
  libraryStore.nextBookId += 1;

  response.status(201).json({
    message: 'Book created successfully.',
    data: newBook
  });
});

app.put('/api/books/:id', function (request, response) {
  const book = libraryStore.getBookById(request.params.id);

  if (!book) {
    return response.status(404).json({ message: 'Book not found.' });
  }

  const { title, author, category, totalCopies } = request.body;

  if (title) book.title = title;
  if (author) book.author = author;
  if (category) book.category = category;

  if (totalCopies) {
    const total = Number(totalCopies);
    const borrowed = book.totalCopies - book.availableCopies;
    book.totalCopies = total;
    book.availableCopies = Math.max(total - borrowed, 0);
  }

  response.json({
    message: 'Book updated successfully.',
    data: book
  });
});

app.delete('/api/books/:id', function (request, response) {
  const bookIndex = books.findIndex(function (book) {
    return book.id === Number(request.params.id);
  });

  if (bookIndex === -1) {
    return response.status(404).json({ message: 'Book not found.' });
  }

  const deletedBook = books.splice(bookIndex, 1)[0];

  response.json({
    message: 'Book deleted successfully.',
    data: deletedBook
  });
});

// ---------------------
// STUDENT ROUTES
// ---------------------

app.get('/api/students', function (request, response) {
  response.json({
    message: 'All students fetched successfully.',
    data: students
  });
});

app.get('/api/students/:id', function (request, response) {
  const student = libraryStore.getStudentById(request.params.id);

  if (!student) {
    return response.status(404).json({ message: 'Student not found.' });
  }

  response.json({
    message: 'Student fetched successfully.',
    data: student
  });
});

app.post('/api/students', function (request, response) {
  const { name, department, year, email } = request.body;

  if (!name || !department || !year || !email) {
    return response.status(400).json({
      message: 'Please provide name, department, year and email.'
    });
  }

  const student = {
    id: libraryStore.nextStudentId,
    name,
    department,
    year: Number(year),
    email
  };

  students.push(student);
  libraryStore.nextStudentId += 1;

  response.status(201).json({
    message: 'Student created successfully.',
    data: student
  });
});

app.put('/api/students/:id', function (request, response) {
  const student = libraryStore.getStudentById(request.params.id);

  if (!student) {
    return response.status(404).json({ message: 'Student not found.' });
  }

  const { name, department, year, email } = request.body;

  if (name) student.name = name;
  if (department) student.department = department;
  if (year) student.year = Number(year);
  if (email) student.email = email;

  response.json({
    message: 'Student updated successfully.',
    data: student
  });
});

app.delete('/api/students/:id', function (request, response) {
  const studentIndex = students.findIndex(function (student) {
    return student.id === Number(request.params.id);
  });

  if (studentIndex === -1) {
    return response.status(404).json({ message: 'Student not found.' });
  }

  const deletedStudent = students.splice(studentIndex, 1)[0];

  response.json({
    message: 'Student deleted successfully.',
    data: deletedStudent
  });
});

// ---------------------
// ISSUE BOOK ROUTES
// ---------------------

app.get('/api/issue-books', function (request, response) {
  response.json({
    message: 'All issued books fetched successfully.',
    data: issuedBooks
  });
});

app.get('/api/issue-books/:id', function (request, response) {
  const issue = libraryStore.getIssueById(request.params.id);

  if (!issue) {
    return response.status(404).json({ message: 'Issue record not found.' });
  }

  response.json({
    message: 'Issue record fetched successfully.',
    data: issue
  });
});

app.post('/api/issue-books', function (request, response) {
  const { bookId, studentId, issueDate, dueDate } = request.body;
  const book = libraryStore.getBookById(bookId);
  const student = libraryStore.getStudentById(studentId);

  if (!book || !student) {
    return response.status(404).json({ message: 'Book or student not found.' });
  }

  if (!issueDate || !dueDate) {
    return response.status(400).json({
      message: 'Issue date and due date are required.'
    });
  }

  if (book.availableCopies <= 0) {
    return response.status(400).json({ message: 'This book is currently unavailable.' });
  }

  const newIssue = {
    id: libraryStore.nextIssueId,
    bookId: book.id,
    studentId: student.id,
    bookTitle: book.title,
    studentName: student.name,
    issueDate,
    dueDate,
    returnedDate: null,
    status: 'ISSUED'
  };

  book.availableCopies -= 1;
  issuedBooks.push(newIssue);
  libraryStore.nextIssueId += 1;

  response.status(201).json({
    message: 'Book issued successfully.',
    data: newIssue
  });
});

app.put('/api/issue-books/:id', function (request, response) {
  const issue = libraryStore.getIssueById(request.params.id);

  if (!issue) {
    return response.status(404).json({ message: 'Issue record not found.' });
  }

  const { dueDate, status } = request.body;

  if (dueDate) issue.dueDate = dueDate;
  if (status) issue.status = status;

  response.json({
    message: 'Issue record updated successfully.',
    data: issue
  });
});

app.put('/api/issue-books/:id/return', function (request, response) {
  const issue = libraryStore.getIssueById(request.params.id);

  if (!issue) {
    return response.status(404).json({ message: 'Issue record not found.' });
  }

  if (issue.status === 'RETURNED') {
    return response.status(400).json({ message: 'This book has already been returned.' });
  }

  const book = libraryStore.getBookById(issue.bookId);
  const returnedDate = request.body.returnedDate || new Date().toISOString().split('T')[0];

  issue.returnedDate = returnedDate;
  issue.status = 'RETURNED';

  if (book) {
    book.availableCopies += 1;
  }

  response.json({
    message: 'Book returned successfully.',
    data: issue
  });
});

app.delete('/api/issue-books/:id', function (request, response) {
  const issueIndex = issuedBooks.findIndex(function (issue) {
    return issue.id === Number(request.params.id);
  });

  if (issueIndex === -1) {
    return response.status(404).json({ message: 'Issue record not found.' });
  }

  const deletedIssue = issuedBooks.splice(issueIndex, 1)[0];

  if (deletedIssue.status !== 'RETURNED') {
    const book = libraryStore.getBookById(deletedIssue.bookId);
    if (book) {
      book.availableCopies += 1;
    }
  }

  response.json({
    message: 'Issue record deleted successfully.',
    data: deletedIssue
  });
});

// If the URL is wrong, this will show a proper JSON error
app.use(function (request, response) {
  response.status(404).json({ message: 'Route not found.' });
});

app.listen(PORT, function () {
  console.log('API is running');
  console.log(`Server is running at localhost:${PORT}`);
});

