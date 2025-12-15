
function getUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}
function saveUsers(u) {
    localStorage.setItem("users", JSON.stringify(u));
}

function getInventory() {
    return JSON.parse(localStorage.getItem("inventory") || "{}");
}
function saveInventory(i) {
    localStorage.setItem("inventory", JSON.stringify(i));
}

function getLoggedInUser() {
    return localStorage.getItem("loggedInUser");
}
function setLoggedInUser(u) {
    localStorage.setItem("loggedInUser", u);
}
function logoutUser() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
}


  //  INIT DEFAULT ADMIN

(function () {
    let users = getUsers();
    if (!users.some(u => u.username === "admin")) {
        users.push({
            username: "admin",
            names: "System Admin",
            phone: "0000",
            password: "admin123",
            role: "admin"
        });
        saveUsers(users);
    }
})();


  //  LOGOUT (ALL PAGES)

if (document.getElementById("logoutBtn")) {
    document.getElementById("logoutBtn").onclick = logoutUser;
}


  //  THEME TOGGLE (ALL PAGES)

function initTheme(btnId) {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    btn.onclick = () => {
        document.body.classList.toggle("dark-mode");
        localStorage.setItem(
            "theme",
            document.body.classList.contains("dark-mode")
        );
    };

    if (localStorage.getItem("theme") === "true") {
        document.body.classList.add("dark-mode");
    }
}
initTheme("themeToggle");
initTheme("themeToggleAdmin");


  //  REGISTER

if (document.getElementById("registerForm")) {
    registerForm.onsubmit = e => {
        e.preventDefault();

        let users = getUsers();
        if (users.some(u => u.username === regUsername.value)) {
            registerMessage.textContent = "Username exists";
            registerMessage.className = "message error";
            return;
        }

        users.push({
            username: regUsername.value,
            names: regNames.value,
            phone: regPhone.value,
            password: regPassword.value,
            role: "user"
        });

        saveUsers(users);
        registerMessage.textContent = "Registered!";
        registerMessage.className = "message success";

        setTimeout(() => location.href = "login.html", 700);
    };
}


  //  LOGIN

if (document.getElementById("loginForm")) {
    loginForm.onsubmit = e => {
        e.preventDefault();

        let user = getUsers().find(
            u => u.username === loginUsername.value &&
                 u.password === loginPassword.value
        );

        if (!user) {
            loginMessage.textContent = "Invalid login";
            loginMessage.className = "message error";
            return;
        }

        setLoggedInUser(user.username);
        location.href = user.role === "admin"
            ? "admin.html"
            : "inventory.html";
    };
}


  //  USER INVENTORY

if (document.getElementById("itemForm")) {
    const user = getLoggedInUser();
    if (!user) location.href = "login.html";

    welcomeUser.textContent = "Inventory → " + user;

    function renderTable(items) {
        const tbody = itemsTable.querySelector("tbody");
        tbody.innerHTML = "";

        noItems.style.display = items.length ? "none" : "block";

        items.forEach(i => {
            tbody.innerHTML += `
                <tr>
                    <td>${i.name}</td>
                    <td>${i.qty}</td>
                    <td>${i.price}</td>
                    <td>${i.status}</td>
                    <td>
                        <button onclick="editItem(${i.id})">Edit</button>
                        <button class="danger" onclick="deleteItem(${i.id})">Delete</button>
                    </td>
                </tr>`;
        });
    }

    function loadItems() {
        const items = getInventory()[user] || [];
        renderTable(items);
    }

    itemForm.onsubmit = e => {
        e.preventDefault();

        let inv = getInventory();
        inv[user] ||= [];

        if (itemId.value) {
            let it = inv[user].find(i => i.id == itemId.value);
            it.name = itemName.value;
            it.qty = +itemQty.value;
            it.price = +itemPrice.value;
            it.status = itemStatus.value;
        } else {
            inv[user].push({
                id: Date.now(),
                name: itemName.value,
                qty: +itemQty.value,
                price: +itemPrice.value,
                status: itemStatus.value
            });
        }

        saveInventory(inv);
        itemForm.reset();
        itemId.value = "";
        loadItems();
    };

    window.editItem = id => {
        let it = getInventory()[user].find(i => i.id === id);
        itemId.value = it.id;
        itemName.value = it.name;
        itemQty.value = it.qty;
        itemPrice.value = it.price;
        itemStatus.value = it.status;
    };

    window.deleteItem = id => {
        let inv = getInventory();
        inv[user] = inv[user].filter(i => i.id !== id);
        saveInventory(inv);
        loadItems();
    };

    // USER SEARCH + FILTER
    if (searchInput && filterStatus) {
        searchInput.addEventListener("input", filterUserTable);
        filterStatus.addEventListener("change", filterUserTable);

        function filterUserTable() {
            const inventory = getInventory();
            const items = inventory[getLoggedInUser()] || [];
            const search = searchInput.value.toLowerCase();
            const status = filterStatus.value;

            const filtered = items.filter(i =>
                i.name.toLowerCase().includes(search) &&
                (status === "" || i.status === status)
            );

            renderTable(filtered);
        }
    }

    loadItems();
}


  //  ADMIN ADD USER

if (document.getElementById("adminAddUserForm")) {
    adminAddUserForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const username = adminNewUsername.value.trim();
        const names = adminNewNames.value.trim();
        const phone = adminNewPhone.value.trim();
        const password = adminNewPassword.value.trim();
        const role = adminNewRole.value;
        const msg = adminUserMessage;

        // VALIDATION
        if (!/^[A-Za-z0-9_]+$/.test(username)) {
            msg.textContent = "Username must be letters/numbers only";
            msg.className = "message error";
            return;
        }

        if (!/^[A-Za-z\s]+$/.test(names)) {
            msg.textContent = "Names must contain letters only";
            msg.className = "message error";
            return;
        }

        if (password.length < 4) {
            msg.textContent = "Password must be at least 4 characters";
            msg.className = "message error";
            return;
        }

        let users = getUsers();
        if (users.some(u => u.username === username)) {
            msg.textContent = "Username already exists";
            msg.className = "message error";
            return;
        }

        users.push({ username, names, phone, password, role });
        saveUsers(users);

        msg.textContent = "User added successfully!";
        msg.className = "message success";

        adminAddUserForm.reset();
        if (typeof loadUsers === "function") loadUsers();
    });
}


  //  ADMIN USERS

if (document.getElementById("usersTable")) {
    let admin = getUsers().find(
        u => u.username === getLoggedInUser() && u.role === "admin"
    );
    if (!admin) location.href = "login.html";

    function loadUsers() {
        usersTable.querySelector("tbody").innerHTML = "";
        getUsers().forEach((u, i) => {
            if (u.username === "admin") return;

            usersTable.querySelector("tbody").innerHTML += `
                <tr>
                    <td>${u.username}</td>
                    <td>${u.names}</td>
                    <td>${u.phone}</td>
                    <td>
                        <select onchange="changeRole(${i}, this.value)">
                            <option value="user" ${u.role==="user"?"selected":""}>User</option>
                            <option value="admin" ${u.role==="admin"?"selected":""}>Admin</option>
                        </select>
                    </td>
                    <td>
                        <button class="danger" onclick="deleteUser('${u.username}')">Delete</button>
                    </td>
                </tr>`;
        });
    }

    window.changeRole = (i, r) => {
        let u = getUsers();
        u[i].role = r;
        saveUsers(u);
    };

    window.deleteUser = username => {
        saveUsers(getUsers().filter(u => u.username !== username));
        let inv = getInventory();
        delete inv[username];
        saveInventory(inv);
        loadUsers();
        loadAllInventory();
    };

    // SEARCH USERS
    if (adminSearchUser) {
        adminSearchUser.addEventListener("input", () => {
            const term = adminSearchUser.value.toLowerCase();
            usersTable.querySelectorAll("tbody tr").forEach(row => {
                const username = row.children[0].textContent.toLowerCase();
                row.style.display = username.includes(term) ? "" : "none";
            });
        });
    }

    loadUsers();
}


  //  ADMIN INVENTORY

if (document.getElementById("adminItemsTable")) {
    const tbody = adminItemsTable.querySelector("tbody");

    function loadAllInventory() {
        tbody.innerHTML = "";
        const inv = getInventory();

        Object.keys(inv).forEach(user => {
            inv[user].forEach(item => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${user}</td>
                    <td><input type="text" value="${item.name}" class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="name"></td>
                    <td><input type="number" min="1" value="${item.qty}" class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="qty"></td>
                    <td><input type="number" min="0" step="0.01" value="${item.price}" class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="price"></td>
                    <td><select class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="status">
                        <option ${item.status==="Available"?"selected":""}>Available</option>
                        <option ${item.status==="Out of Stock"?"selected":""}>Out of Stock</option>
                        <option ${item.status==="Pending"?"selected":""}>Pending</option>
                    </select></td>
                    <td><button class="danger" onclick="adminDeleteItem('${user}',${item.id})">Delete</button></td>
                `;
                tbody.appendChild(tr);
            });
        });

        attachAdminEdit();
    }

    function attachAdminEdit() {
        document.querySelectorAll(".admin-edit").forEach(el => {
            el.addEventListener("change", adminEditHandler);
            el.addEventListener("blur", adminEditHandler);
        });
    }

    function adminEditHandler(e) {
        let el = e.target;
        let user = el.dataset.user;
        let id = Number(el.dataset.id);
        let field = el.dataset.field;
        let val = el.value;

        if ((field==="qty" || field==="price") && val<0) { alert("Invalid value"); loadAllInventory(); return; }
        if (field==="name" && !/^[A-Za-z\s]+$/.test(val)) { alert("Invalid name"); loadAllInventory(); return; }

        let inv = getInventory();
        let item = inv[user].find(i=>i.id===id);
        item[field] = (field==="qty"||field==="price") ? Number(val) : val;
        saveInventory(inv);
    }

    window.adminDeleteItem = (user,id)=>{
        let inv=getInventory();
        inv[user]=inv[user].filter(i=>i.id!==id);
        saveInventory(inv);
        loadAllInventory();
    }

    // ADMIN SEARCH + FILTER
    if (adminSearchItems || adminFilterStatus || adminFilterUser) {
        function filterAdminInventory() {
            const inv = getInventory();
            const search = adminSearchItems.value.toLowerCase();
            const statusFilter = adminFilterStatus.value;
            const userFilter = adminFilterUser.value;

            tbody.innerHTML = "";

            Object.keys(inv).forEach(user=>{
                if(userFilter && user!==userFilter) return;
                inv[user].forEach(item=>{
                    if(statusFilter && item.status!==statusFilter) return;
                    if(search && !item.name.toLowerCase().includes(search)) return;

                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${user}</td>
                        <td><input type="text" value="${item.name}" class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="name"></td>
                        <td><input type="number" min="1" value="${item.qty}" class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="qty"></td>
                        <td><input type="number" min="0" step="0.01" value="${item.price}" class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="price"></td>
                        <td><select class="admin-edit" data-user="${user}" data-id="${item.id}" data-field="status">
                            <option ${item.status==="Available"?"selected":""}>Available</option>
                            <option ${item.status==="Out of Stock"?"selected":""}>Out of Stock</option>
                            <option ${item.status==="Pending"?"selected":""}>Pending</option>
                        </select></td>
                        <td><button class="danger" onclick="adminDeleteItem('${user}',${item.id})">Delete</button></td>
                    `;
                    tbody.appendChild(tr);
                });
            });

            attachAdminEdit();
        }

        adminSearchItems?.addEventListener("input", filterAdminInventory);
        adminFilterStatus?.addEventListener("change", filterAdminInventory);
        adminFilterUser?.addEventListener("change", filterAdminInventory);
    }

    loadAllInventory();
}
