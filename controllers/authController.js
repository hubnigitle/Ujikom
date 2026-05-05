const db = require("../config/db");

exports.login = (req, res) => {
  const { name, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE name=? AND password=?",
    [name, password],
    (err, result) => {
      if (err) return res.json(err);

      if (result.length === 0) {
        return res.json({ message: "Login gagal" });
      }

      res.json({
        message: "Login berhasil",
        user: result[0]
      });
    }
  );
};