const columns = [
  { id: "waiting", title: "Aguardando Aprovação", icon: "◷" },
  { id: "progress", title: "Em Progresso", icon: "◴" },
  { id: "done", title: "Concluídas", icon: "✓" },
  { id: "canceled", title: "Canceladas", icon: "✕" }
];

let orders = JSON.parse(localStorage.getItem("ordersAutoMax")) || [
  {
    id: "OS-2025-000001",
    client: "João Silva",
    vehicle: "Honda Civic",
    yearColor: "2020 - Preto",
    plate: "ABC1D23",
    status: "waiting",
    priority: "media",
    value: 850,
    date: "2025-01-15T09:30",
    service: "Troca de óleo, revisão geral e alinhamento."
  },
  {
    id: "OS-2025-000002",
    client: "Maria Oliveira",
    vehicle: "Toyota Corolla",
    yearColor: "2019 - Branco",
    plate: "XYZ9A87",
    status: "progress",
    priority: "alta",
    value: 1350,
    date: "2025-01-16T14:00",
    service: "Diagnóstico de suspensão e troca de peças."
  }
];

localStorage.setItem("ordersAutoMax", JSON.stringify(orders));

const board = document.getElementById("board");
const search = document.getElementById("search");
const filter = document.getElementById("filter");
const modal = document.getElementById("modal");
const form = document.getElementById("form");

function save() {
  localStorage.setItem("ordersAutoMax", JSON.stringify(orders));
}

function money(value) {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function shortDate(value) {
  if (!value) return "";

  const d = new Date(value);

  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit"
  }) + ", " + d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function priorityName(priority) {
  return {
    baixa: "Baixa",
    media: "Média",
    alta: "Alta"
  }[priority] || "Média";
}

function statusName(status) {
  return {
    waiting: "Aguardando Aprovação",
    progress: "Em Progresso",
    done: "Concluída",
    canceled: "Cancelada"
  }[status] || status;
}

function render() {
  board.innerHTML = "";

  const searchText = search.value.toLowerCase().trim();
  const filterValue = filter.value;

  columns.forEach(column => {
    const columnEl = document.createElement("div");
    columnEl.className = `column ${column.id}`;

    columnEl.innerHTML = `
      <div class="column-header">
        <span>${column.icon} ${column.title}</span>
        <button onclick="openModal('${column.id}')">
          <i class="fa-solid fa-plus"></i>
        </button>
      </div>

      <div class="cards" data-status="${column.id}"></div>

      <button class="add-card" onclick="openModal('${column.id}')">
        + Adicionar OS
      </button>
    `;

    const cardsEl = columnEl.querySelector(".cards");

    const filtered = orders.filter(order => {
      const text = `${order.id} ${order.client} ${order.vehicle} ${order.plate} ${order.service}`.toLowerCase();

      const matchSearch = text.includes(searchText);
      const matchStatus = order.status === column.id;
      const matchFilter =
        filterValue === "all" ||
        order.status === filterValue ||
        order.priority === filterValue;

      return matchSearch && matchStatus && matchFilter;
    });

    if (filtered.length === 0) {
      cardsEl.innerHTML = `<div class="empty">Nenhuma OS encontrada</div>`;
    }

    filtered.forEach(order => {
      const card = document.createElement("div");
      card.className = "card";
      card.draggable = true;
      card.dataset.id = order.id;

      card.innerHTML = `
        <div class="card-top">
          <span class="os">${order.id}</span>
          <span>
            <span class="priority ${order.priority}">
              ${priorityName(order.priority)}
            </span>
            <span class="date">${shortDate(order.date)}</span>
          </span>
        </div>

        <div>
          <div class="vehicle">${order.vehicle}</div>
          <div class="details">${order.yearColor}</div>
        </div>

        <div class="plate">${order.plate}</div>

        <div class="client">
          <i class="fa-solid fa-user"></i>
          ${order.client}
        </div>

        <div class="service">${order.service}</div>

        <div class="card-footer">
          <div class="value">${money(order.value)}</div>

          <div>
            <button onclick="editOrder('${order.id}')">
              <i class="fa-solid fa-pen"></i>
            </button>

            <button onclick="deleteOrder('${order.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `;

      card.addEventListener("dragstart", e => {
        e.dataTransfer.setData("id", order.id);
      });

      cardsEl.appendChild(card);
    });

    cardsEl.addEventListener("dragover", e => {
      e.preventDefault();
      cardsEl.classList.add("dragover");
    });

    cardsEl.addEventListener("dragleave", () => {
      cardsEl.classList.remove("dragover");
    });

    cardsEl.addEventListener("drop", e => {
      e.preventDefault();
      cardsEl.classList.remove("dragover");

      const id = e.dataTransfer.getData("id");
      const order = orders.find(item => item.id === id);

      if (order) {
        order.status = cardsEl.dataset.status;
        save();
        render();
        toast("OS movida com sucesso.");
      }
    });

    board.appendChild(columnEl);
  });

  updateStats();
}

function updateStats() {
  document.getElementById("total").innerText = orders.length;
  document.getElementById("waiting").innerText = orders.filter(o => o.status === "waiting").length;
  document.getElementById("progress").innerText = orders.filter(o => o.status === "progress").length;
  document.getElementById("done").innerText = orders.filter(o => o.status === "done").length;
  document.getElementById("canceled").innerText = orders.filter(o => o.status === "canceled").length;
}

function openModal(status = "waiting") {
  form.reset();

  document.getElementById("modalTitle").innerText = "Nova Ordem de Serviço";
  document.getElementById("id").value = "";
  document.getElementById("status").value = status;
  document.getElementById("priority").value = "media";
  document.getElementById("date").value = new Date().toISOString().slice(0, 16);

  modal.classList.add("show");
}

function closeModal() {
  modal.classList.remove("show");
}

function editOrder(id) {
  const order = orders.find(item => item.id === id);
  if (!order) return;

  document.getElementById("modalTitle").innerText = "Editar Ordem de Serviço";
  document.getElementById("id").value = order.id;
  document.getElementById("client").value = order.client;
  document.getElementById("vehicle").value = order.vehicle;
  document.getElementById("yearColor").value = order.yearColor;
  document.getElementById("plate").value = order.plate;
  document.getElementById("status").value = order.status;
  document.getElementById("priority").value = order.priority;
  document.getElementById("value").value = order.value;
  document.getElementById("date").value = order.date;
  document.getElementById("service").value = order.service;

  modal.classList.add("show");
}

function deleteOrder(id) {
  if (!confirm("Deseja excluir esta OS?")) return;

  orders = orders.filter(order => order.id !== id);
  save();
  render();
  toast("OS excluída.");
}

form.addEventListener("submit", e => {
  e.preventDefault();

  const editingId = document.getElementById("id").value;

  const data = {
    id: editingId || nextId(),
    client: document.getElementById("client").value.trim(),
    vehicle: document.getElementById("vehicle").value.trim(),
    yearColor: document.getElementById("yearColor").value.trim(),
    plate: document.getElementById("plate").value.trim().toUpperCase(),
    status: document.getElementById("status").value,
    priority: document.getElementById("priority").value,
    value: Number(document.getElementById("value").value),
    date: document.getElementById("date").value,
    service: document.getElementById("service").value.trim()
  };

  if (editingId) {
    const index = orders.findIndex(order => order.id === editingId);
    orders[index] = data;
    toast("OS atualizada.");
  } else {
    orders.unshift(data);
    toast("Nova OS criada.");
  }

  save();
  closeModal();
  render();
});

function nextId() {
  const year = new Date().getFullYear();

  const max = orders.reduce((acc, order) => {
    const num = Number(String(order.id).split("-").pop());
    return Math.max(acc, Number.isNaN(num) ? 0 : num);
  }, 0);

  return `OS-${year}-${String(max + 1).padStart(6, "0")}`;
}

function resetFilters() {
  search.value = "";
  filter.value = "all";
  render();
  toast("Quadro atualizado.");
}

function exportCSV() {
  const rows = [
    ["OS", "Status", "Prioridade", "Cliente", "Veículo", "Placa", "Serviço", "Valor"],
    ...orders.map(o => [
      o.id,
      statusName(o.status),
      priorityName(o.priority),
      o.client,
      o.vehicle,
      o.plate,
      o.service,
      money(o.value)
    ])
  ];

  const csv = rows.map(row => row.join(";")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "relatorio-os.csv";
  a.click();

  URL.revokeObjectURL(url);
  toast("Relatório exportado.");
}

function toast(message) {
  const el = document.getElementById("toast");
  el.innerText = message;
  el.classList.add("show");

  setTimeout(() => {
    el.classList.remove("show");
  }, 2200);
}

search.addEventListener("input", render);
filter.addEventListener("change", render);

modal.addEventListener("click", e => {
  if (e.target === modal) closeModal();
});

render();