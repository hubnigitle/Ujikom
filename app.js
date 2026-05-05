require("dotenv").config();
const express = require("express");
const app = express();

const db = require("./config/db");

app.use(express.json());
app.use(express.static("public"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/items", require("./routes/itemRoutes"));
app.use("/loans", require("./routes/loanRoutes"));
app.use("/users", require("./routes/userRoutes"));

app.listen(process.env.PORT, () => {
  console.log("Server jalan di http://localhost:" + process.env.PORT);
});

app.get("/report", (req, res) => {
  db.query(`
    SELECT 
      COUNT(*) as total,
      SUM(status='tersedia') as tersedia,
      SUM(status='dipinjam') as dipinjam
    FROM items
  `, (err, data) => {
    res.json(data[0]);
  });
});