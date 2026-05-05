const User = require("../models/userModel");

exports.getUsers = (req, res) => {
  User.getAll((err, data) => {
    if (err) return res.json(err);
    res.json(data);
  });
};