// Deliberately vulnerable test code for code scanning. Do not deploy.
const express = require("express");
const { exec } = require("child_process");
const fs = require("fs");
const sqlite3 = require("sqlite3");

const app = express();
const db = new sqlite3.Database(":memory:");

// Reflected cross-site scripting
app.get("/hello", (req, res) => {
  res.send("<h1>Hello " + req.query.name + "</h1>");
});

// Command injection
app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (err, out) => res.type("text").send(out));
});

// Path traversal
app.get("/file", (req, res) => {
  res.type("text").send(fs.readFileSync("./public/" + req.query.name, "utf8"));
});

// SQL injection
app.get("/user", (req, res) => {
  db.all("SELECT * FROM users WHERE name = '" + req.query.name + "'", (err, rows) =>
    res.json(rows)
  );
});

app.listen(3000, "127.0.0.1");
