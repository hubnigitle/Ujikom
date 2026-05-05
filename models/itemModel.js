const db = require("../config/db");

exports.getAll = (cb) => {
  db.query("SELECT * FROM items", cb);
};

exports.create = (data, cb) => {
  db.query("INSERT INTO items SET ?", data, cb);
};

exports.delete = (id, cb) => {
  db.query("DELETE FROM items WHERE id=?", [id], cb);
};