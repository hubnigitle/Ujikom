const Item = require("../models/itemModel");
const db = require("../config/db");

exports.getItems = (req, res) => {
  Item.getAll((err, data) => {
    if (err) return res.json(err);
    res.json(data);
  });
};

exports.addItem = (req, res) => {
  const { name, category, stock } = req.body;
  Item.create({ name, category, stock }, (err) => {
    if (err) return res.json(err);
    res.json({ message: "Barang ditambahkan" });
  });
};

exports.deleteItem = (req, res) => {
  Item.delete(req.params.id, () => {
    res.json({ message: "Barang dihapus" });
  });
};

exports.updateItem = (req, res) => {
  const id = req.params.id;
  const { name, category, stock } = req.body;

  db.query(
    "UPDATE items SET name=?, category=?, stock=? WHERE id=?",
    [name, category, stock, id],
    (err) => {
      if (err) return res.json(err);
      res.json({ message: "Barang berhasil diupdate" });
    }
  );
};

exports.searchItem = (req, res) => {
  const key = req.params.key;

  console.log("SEARCH KEY:", key); // debug

  const sql = "SELECT * FROM items WHERE name LIKE ?";

  db.query(sql, [`%${key}%`], (err, data) => {
    if (err) {
      console.log(err);
      return res.json(err);
    }

    console.log("HASIL DB:", data); 
    res.json(data);
  });
};

exports.report = (req, res) => {
  const result = {};

  db.query("SELECT SUM(stock) as total FROM items", (err, total) => {
    result.total = total[0].total || 0;

    db.query("SELECT SUM(stock) as tersedia FROM items", (err, t) => {
      result.tersedia = t[0].tersedia || 0;

      db.query("SELECT SUM(qty) as dipinjam FROM loans", (err, d) => {
        result.dipinjam = d[0].dipinjam || 0;

        db.query("SELECT SUM(stock) as rusak FROM items WHERE status='rusak'", (err, r) => {
          result.rusak = r[0].rusak || 0;

          res.json(result);
        });
      });
    });
  });
};