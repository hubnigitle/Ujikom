const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/loanController");

router.get("/", ctrl.getLoans);
router.post("/", ctrl.createLoan);
router.put("/approve/:id", ctrl.approveLoan);
router.put("/return/:id", ctrl.returnLoan);

module.exports = router;