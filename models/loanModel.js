const db = require("../config/db");

exports.create = (data, callback) => {
  const sql = `
    INSERT INTO loans (user_id, item_id, qty, status, loan_date)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [data.user_id, data.item_id, data.qty, data.status, data.loan_date],
    callback
  );
};

exports.getAll = (cb) => {
  db.query("SELECT * FROM loans", cb);
};

exports.update = (id, status, cb) => {
  db.query("UPDATE loans SET status=? WHERE id=?", [status, id], cb);
};