const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');

public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({message: "Username and password are required"});
  }

  const userExists = users.some(user => user.username === username);
  if (userExists) {
    return res.status(404).json({message: "User already exists"});
  }

  users.push({username: username, password: password});
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop -- using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/booksdata');
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(200).send(JSON.stringify(books, null, 4));
  }
});

// Get book details based on ISBN -- using Promise callbacks with Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject("Book not found for ISBN " + isbn);
    }
  })
  .then((book) => {
    return res.status(200).json(book);
  })
  .catch((error) => {
    return res.status(404).json({message: error});
  });
});

// Get book details based on author -- using async/await with Axios
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;

  try {
    const getBooksByAuthor = () => {
      return new Promise((resolve, reject) => {
        const matchingBooks = {};
        Object.keys(books).forEach((isbn) => {
          if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
            matchingBooks[isbn] = books[isbn];
          }
        });

        if (Object.keys(matchingBooks).length > 0) {
          resolve(matchingBooks);
        } else {
          reject("No books found for author " + author);
        }
      });
    };

    const result = await getBooksByAuthor();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(404).json({message: error});
  }
});

// Get all books based on title -- using async/await with Axios
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;

  try {
    const getBooksByTitle = () => {
      return new Promise((resolve, reject) => {
        const matchingBooks = {};
        Object.keys(books).forEach((isbn) => {
          if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
            matchingBooks[isbn] = books[isbn];
          }
        });

        if (Object.keys(matchingBooks).length > 0) {
          resolve(matchingBooks);
        } else {
          reject("No books found with title " + title);
        }
      });
    };

    const result = await getBooksByTitle();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(404).json({message: error});
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  } else {
    return res.status(404).json({message: "Book not found for ISBN " + isbn});
  }
});

module.exports.general = public_users;