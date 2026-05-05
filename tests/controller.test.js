const request = require("supertest");
const express = require("express");
const authController = require("../controllers/authController");
const itemController = require("../controllers/itemController");
const loanController = require("../controllers/loanController");
const db = require("../config/db");

jest.mock("../config/db", () => ({
  query: jest.fn()
}));

const app = express();
app.use(express.json());

app.post("/login", authController.login);
app.get("/items", itemController.getItems);
app.post("/items", itemController.addItem);
app.get("/items/search/:key", itemController.searchItem);
app.post("/loans", loanController.createLoan);

describe("UJI KOM Controller Testing", () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  describe("Auth Controller", () => {
    test("Harus berhasil login jika user ditemukan", async () => {
      const mockUser = [{ id: 1, name: "admin", password: "123" }];
      db.query.mockImplementation((sql, params, callback) => {
        callback(null, mockUser);
      });

      const res = await request(app)
        .post("/login")
        .send({ name: "admin", password: "123" });

      expect(res.statusCode).toEqual(200);
      expect(res.body.message).toBe("Login berhasil");
      expect(res.body.user.name).toBe("admin");
    });

    test("Harus gagal login jika user tidak ada", async () => {
      db.query.mockImplementation((sql, params, callback) => {
        callback(null, []); // Kembalikan array kosong
      });

      const res = await request(app)
        .post("/login")
        .send({ name: "salah", password: "cek" });

      expect(res.body.message).toBe("Login gagal");
    });
  });

  describe("Item Controller", () => {
    test("Harus berhasil menambah barang", async () => {
      // Mocking query insert
      db.query.mockImplementation((sql, params, callback) => {
        callback(null, { affectedRows: 1 });
      });

      const res = await request(app)
        .post("/items")
        .send({ name: "Laptop", category: "Elektronik", stock: 10 });

      expect(res.body.message).toBe("Barang ditambahkan");
    });

    test("Harus bisa mencari barang berdasarkan keyword", async () => {
      const mockItems = [{ id: 1, name: "Laptop ASUS" }];
      db.query.mockImplementation((sql, params, callback) => {
        callback(null, mockItems);
      });

      const res = await request(app).get("/items/search/ASUS");
      
      expect(res.statusCode).toBe(200);
      expect(res.body[0].name).toContain("ASUS");
    });
  });

  describe("Loan Controller", () => {
    test("Harus error 400 jika data peminjaman tidak lengkap", async () => {
      const res = await request(app)
        .post("/loans")
        .send({ item_id: 1 }); // Kurang user_id dan qty

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe("Data tidak lengkap");
    });
  });
});
