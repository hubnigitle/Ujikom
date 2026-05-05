const Loan = require("../models/loanModel");
const db = require("../config/db");

exports.getLoans = (req, res) => {
  Loan.getAll((err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

exports.createLoan = (req, res) => {
  const { item_id, user_id, qty } = req.body;

  if (!item_id || !user_id || !qty) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  const data = {
    user_id,
    item_id,
    qty,
    status: "pending",
    loan_date: new Date()
  };

  Loan.create(data, (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Peminjaman berhasil" });
  });
};
exports.approveLoan = (req, res) => {
  Loan.update(req.params.id, "approved", (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Disetujui" });
  });
};

exports.returnLoan = (req, res) => {
  const id = req.params.id;

  db.query("SELECT * FROM loans WHERE id=?", [id], (err, result) => {
    const loan = result[0];

    // update status
    Loan.update(id, "returned", () => {

      db.query(
        "UPDATE items SET stock = stock + ? WHERE id=?",
        [loan.qty, loan.item_id]
      );

      res.json({ message: "Barang dikembalikan" });
    });
  });
};