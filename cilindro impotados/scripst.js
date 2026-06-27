const newOrderButton = document.querySelector(".new-os");
const searchInput = document.querySelector(".search input");
const navLinks = document.querySelectorAll("nav a");
const currentPage = window.location.pathname.split("/").pop() || "index.html";

function money(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function getOrders() {
  return readJson("ordersAutoMax");
}

function getStockItems() {
  return readJson("estoquePecas");
}

function getOsStockItems() {
  return readJson("itensDaOSEstoque");
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.innerText = value;
  }
}

function updateDashboardData() {
  const orders = getOrders();
  const stockItems = getStockItems();
  const osStockItems = getOsStockItems();

  const totalOrders = orders.length;
  const waitingOrders = orders.filter(order => order.status === "waiting").length;
  const progressOrders = orders.filter(order => order.status === "progress").length;
  const doneOrders = orders.filter(order => order.status === "done").length;
  const canceledOrders = orders.filter(order => order.status === "canceled").length;

  const ordersTotalValue = orders.reduce((sum, order) => {
    return sum + Number(order.value || 0);
  }, 0);

  const stockTotalQuantity = stockItems.reduce((sum, item) => {
    return sum + Number(item.stock || 0);
  }, 0);

  const stockTotalValue = stockItems.reduce((sum, item) => {
    return sum + Number(item.stock || 0) * Number(item.unitPrice || item.salePrice || 0);
  }, 0);

  const osPartsTotal = osStockItems.reduce((sum, item) => {
    return sum + Number(item.quantity || 0) * Number(item.unitPrice || 0);
  }, 0);

  setText("dashboardTotalOrders", totalOrders);
  setText("dashboardWaitingOrders", waitingOrders);
  setText("dashboardProgressOrders", progressOrders);
  setText("dashboardDoneOrders", doneOrders);
  setText("dashboardCanceledOrders", canceledOrders);

  setText("dashboardOrdersValue", money(ordersTotalValue));
  setText("dashboardStockQuantity", stockTotalQuantity);
  setText("dashboardStockValue", money(stockTotalValue));
  setText("dashboardOsParts", osStockItems.length);
  setText("dashboardOsPartsValue", money(osPartsTotal));

  renderRecentOrders(orders);
  renderLowStock(stockItems);
}

function statusName(status) {
  return {
    waiting: "Aguardando aprovação",
    progress: "Em progresso",
    done: "Concluída",
    canceled: "Cancelada"
  }[status] || "Sem status";
}

function renderRecentOrders(orders) {
  const list = document.getElementById("recentOrdersList");
  if (!list) return;

  list.innerHTML = "";

  if (orders.length === 0) {
    list.innerHTML = `<p>Nenhuma ordem cadastrada ainda.</p>`;
    return;
  }

  orders.slice(0, 5).forEach(order => {
    const item = document.createElement("div");
    item.className = "dashboard-list-item";

    item.innerHTML = `
      <div>
        <strong>${order.id}</strong>
        <span>${order.client || "Cliente não informado"} - ${statusName(order.status)}</span>
      </div>

      <b>${money(order.value)}</b>
    `;

    list.appendChild(item);
  });
}

function renderLowStock(stockItems) {
  const list = document.getElementById("lowStockList");
  if (!list) return;

  list.innerHTML = "";

  const lowStock = stockItems
    .filter(item => Number(item.stock || 0) <= 5)
    .slice(0, 5);

  if (lowStock.length === 0) {
    list.innerHTML = `<p>Nenhuma peça com estoque baixo.</p>`;
    return;
  }

  lowStock.forEach(stock => {
    const item = document.createElement("div");
    item.className = "dashboard-list-item";

    item.innerHTML = `
      <div>
        <strong>${stock.name}</strong>
        <span>${stock.sku || "Sem SKU"}</span>
      </div>

      <b>${stock.stock}</b>
    `;

    list.appendChild(item);
  });
}

if (newOrderButton) {
  newOrderButton.addEventListener("click", () => {
    window.location.href = "ordem-servico/ordem-servico.html";
  });
}

if (searchInput) {
  searchInput.addEventListener("input", () => {
    const value = searchInput.value.trim();

    if (value.length > 0) {
      searchInput.parentElement.classList.add("typing");
    } else {
      searchInput.parentElement.classList.remove("typing");
    }
  });
}

navLinks.forEach(link => {
  const linkPage = link.getAttribute("href").split("/").pop();

  link.classList.remove("active");

  if (linkPage === currentPage) {
    link.classList.add("active");
  }
});

updateDashboardData();