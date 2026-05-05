let currentUser = null;

function login() {
  const name = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  fetch("/auth/login", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ name, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.user) {
      currentUser = data.user;

      document.getElementById("userInfo").innerHTML =
        `Login sebagai: ${currentUser.name} (${currentUser.role})`;

      loadItems();
      loadLoans();
      loadReport();
    } else {
      alert("Login gagal");
    }
  });
}

function loadItems() {
  if (!currentUser) return;

  fetch("/items")
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("items");
      container.innerHTML = "";

      data.forEach(i => {
        const div = document.createElement("div");
        div.className = "card";

        div.innerHTML = `
          <b>ID:</b> ${i.id} <br>
          <b>Nama:</b> ${i.name} <br>
          <b>Status:</b> ${i.status} <br>
          <b>Stock:</b> ${i.stock}
          <br>
        `;

        const btnHapus = document.createElement("button");
        btnHapus.innerText = "Hapus";
        btnHapus.onclick = () => deleteItem(i.id);

        if (currentUser.role !== "petugas" && currentUser.role !== "admin") {
          btnHapus.style.display = "none";
        }

        const btnPinjam = document.createElement("button");
        btnPinjam.innerText = "Pinjam";
        btnPinjam.onclick = () => pinjam(i.id);

        if (currentUser.role !== "staff" || i.stock <= 0) {
          btnPinjam.style.display = "none";
        }

        const btnEdit = document.createElement("button");
        btnEdit.innerText = "Edit";
        btnEdit.onclick = () => editItem(i);

        if (currentUser.role === "staff") {
          btnEdit.style.display = "none";
        }

        div.appendChild(btnEdit);
        div.appendChild(btnHapus);
        div.appendChild(btnPinjam);

        container.appendChild(div);
      });
    });
}

function addItem() {
  if (!currentUser || currentUser.role === "staff") {
    alert("Tidak punya akses!");
    return;
  }

  const nameVal = document.getElementById("name").value;
  const categoryVal = document.getElementById("category").value;
  const stockVal = document.getElementById("stock").value;

  fetch("/items", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      name: nameVal,
      category: categoryVal,
      stock: stockVal
    })
  })
  .then(() => {
    loadItems();
    loadReport();
  });
}

function deleteItem(id) {
  fetch("/items/" + id, { method: "DELETE" })
    .then(() => {
      loadItems();
      loadReport();
    });
}

function pinjam(id) {
  if (!currentUser) {
    alert("Login dulu!");
    return;
  }

  const qty = prompt("Jumlah yang dipinjam:");

  if (!qty || qty <= 0) {
    alert("Jumlah tidak valid!");
    return;
  }

  fetch("/loans", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      item_id: id,
      user_id: currentUser.id,
      qty: qty
    })
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    loadItems();
    loadLoans();
    loadReport();
  });
}

function loadLoans() {
  if (!currentUser) return;

  fetch("/loans")
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("loans");
      container.innerHTML = "";

      data.forEach(l => {
        const div = document.createElement("div");
        div.className = "card";

        div.innerHTML = `
          <b>ID Loan:</b> ${l.id} <br>
          <b>Item:</b> ${l.item_id} <br>
          <b>Jumlah:</b> ${l.qty} <br>
          <b>Status:</b> ${l.status}
        `;

        const btnApprove = document.createElement("button");
        btnApprove.innerText = "Approve";
        btnApprove.onclick = () => approve(l.id);

        const btnReturn = document.createElement("button");
        btnReturn.innerText = "Return";
        btnReturn.onclick = () => returnItem(l.id);

        if (currentUser.role === "staff") {
          btnApprove.style.display = "none";
          btnReturn.style.display = "none";
        }

        div.appendChild(btnApprove);
        div.appendChild(btnReturn);

        container.appendChild(div);
      });
    });
}

function approve(id) {
  fetch("/loans/approve/" + id, { method: "PUT" })
    .then(() => {
      loadLoans();
      loadReport();
    });
}

function returnItem(id) {
  fetch("/loans/return/" + id, { method: "PUT" })
    .then(() => {
      loadLoans();
      loadItems();
      loadReport();
    });
}

function search() {
  const key = document.getElementById("search").value;

  if (!key) {
    loadItems();
    return;
  }

  fetch("/items/search/" + key)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("items");
      container.innerHTML = "";

      if (data.length === 0) {
        container.innerHTML = "<p>Data tidak ditemukan</p>";
        return;
      }

      data.forEach(i => {
        const div = document.createElement("div");
        div.className = "card";

        div.innerHTML = `
          <b>ID:</b> ${i.id} <br>
          <b>Nama:</b> ${i.name} <br>
          <b>Status:</b> ${i.status}
        `;

        container.appendChild(div);
      });
    });
}

function loadReport() {
  fetch("/items/report")
    .then(res => res.json())
    .then(data => {
      document.getElementById("report").innerHTML = `
        <table border="1" cellpadding="8" cellspacing="0">
          <tr>
            <th>Keterangan</th>
            <th>Jumlah</th>
          </tr>
          <tr>
            <td>Total Barang</td>
            <td>${data.total}</td>
          </tr>
          <tr>
            <td>Tersedia</td>
            <td>${data.tersedia}</td>
          </tr>
          <tr>
            <td>Dipinjam</td>
            <td>${data.dipinjam}</td>
          </tr>
          <tr>
            <td>Rusak</td>
            <td>${data.rusak}</td>
          </tr>
        </table>
      `;
    });
}

function editItem(item) {
  const name = prompt("Nama:", item.name);
  const category = prompt("Kategori:", item.category);
  const stock = prompt("Stock:", item.stock);

  fetch("/items/" + item.id, {
    method: "PUT",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ name, category, stock })
  })
  .then(() => {
    loadItems();
    loadReport();
  });
}