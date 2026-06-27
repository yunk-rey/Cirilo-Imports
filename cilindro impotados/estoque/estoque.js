let stockItems = JSON.parse(localStorage.getItem("estoquePecas")) || [
  {
    id: 1,
    name: "Filtro de Óleo",
    unitPrice: 45,
    salePrice: 45,
    stock: 12,
    sku: "FO-001",
    category: "Motor"
  },
  {
    id: 2,
    name: "Pastilha de Freio",
    unitPrice: 180,
    salePrice: 180,
    stock: 8,
    sku: "PF-002",
    category: "Freios"
  }
];

let osItems = JSON.parse(localStorage.getItem("itensDaOSEstoque")) || [];

const form = document.getElementById("itemForm");
const table = document.getElementById("itemsTable");

const fields = {
  editId: document.getElementById("editId"),
  quantity: document.getElementById("quantity"),
  stockSearch: document.getElementById("stockSearch"),
  stockResults: document.getElementById("stockResults"),
  selectedProductBox: document.getElementById("selectedProductBox"),
  selectedProductName: document.getElementById("selectedProductName"),
  newProductBox: document.getElementById("newProductBox"),
  name: document.getElementById("name"),
  salePrice: document.getElementById("salePrice"),
  stock: document.getElementById("stock"),
  sku: document.getElementById("sku"),
  category: document.getElementById("category"),
  unitPrice: document.getElementById("unitPrice"),
  globalSearch: document.getElementById("globalSearch"),
  approvedValue: document.getElementById("approvedValue"),
  stockModal: document.getElementById("stockModal"),
  stockModalSearch: document.getElementById("stockModalSearch"),
  stockList: document.getElementById("stockList")
};

let selectedStockItem = null;

function save() {
  localStorage.setItem("estoquePecas", JSON.stringify(stockItems));
  localStorage.setItem("itensDaOSEstoque", JSON.stringify(osItems));
}

function money(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function nextId(list) {
  return list.length ? Math.max(...list.map(item => Number(item.id))) + 1 : 1;
}

function calcItemTotal(item) {
  return Number(item.quantity || 0) * Number(item.unitPrice || 0);
}

function updatePreview() {
  const quantity = Number(fields.quantity.value || 0);
  const price = Number(fields.unitPrice.value || 0);
  const total = quantity * price;

  document.getElementById("previewTotal").innerText = money(total);
  document.getElementById("previewText").innerText =
    `Calculado automaticamente: ${quantity} x ${money(price)}`;
}

function renderStockResults(showAll = false) {
  const query = fields.stockSearch.value.trim().toLowerCase();

  fields.stockResults.innerHTML = "";

  const results = stockItems.filter(item => {
    if (showAll || !query) return true;

    const text = `${item.name} ${item.sku || ""} ${item.category || ""}`.toLowerCase();
    return text.includes(query);
  });

  if (results.length === 0) {
    fields.stockResults.innerHTML = `
      <div class="stock-empty">
        Nenhuma peça cadastrada no estoque.
      </div>
    `;

    fields.stockResults.classList.remove("hidden");
    return;
  }

  results.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "stock-option";

    button.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <span>
          Peça • Estoque: ${item.stock} • ${item.sku || "Sem SKU"}
        </span>
      </div>

      <span>${money(item.unitPrice)}</span>
    `;

    button.onclick = () => selectStockItem(item.id);

    fields.stockResults.appendChild(button);
  });

  fields.stockResults.classList.remove("hidden");
}

function selectStockItem(id) {
  const item = stockItems.find(item => item.id === id);
  if (!item) return;

  selectedStockItem = item;

  fields.stockSearch.value = item.name;
  fields.selectedProductName.innerText = item.name;
  fields.selectedProductBox.classList.remove("hidden");
  fields.stockResults.classList.add("hidden");
  fields.newProductBox.classList.add("hidden");
  fields.unitPrice.value = Number(item.unitPrice || item.salePrice || 0);

  updatePreview();
}

function openNewProduct() {
  selectedStockItem = null;

  fields.selectedProductBox.classList.add("hidden");
  fields.newProductBox.classList.remove("hidden");
  fields.stockResults.classList.add("hidden");

  fields.name.value = "";
  fields.salePrice.value = "";
  fields.stock.value = 0;
  fields.sku.value = "";
  fields.category.value = "";

  fields.name.focus();
}

function closeNewProduct() {
  fields.newProductBox.classList.add("hidden");
}

function saveManualItem() {
  const name = fields.name.value.trim();
  const salePrice = Number(fields.salePrice.value || 0);
  const stock = Number(fields.stock.value || 0);

  if (!name) {
    toast("Digite o nome da peça.");
    return;
  }

  if (salePrice <= 0) {
    toast("Digite o preço de venda.");
    return;
  }

  if (stock < 0) {
    toast("O estoque não pode ser negativo.");
    return;
  }

  const newItem = {
    id: nextId(stockItems),
    name,
    salePrice,
    unitPrice: salePrice,
    stock,
    sku: fields.sku.value.trim(),
    category: fields.category.value.trim()
  };

  stockItems.push(newItem);
  selectedStockItem = newItem;

  fields.stockSearch.value = newItem.name;
  fields.selectedProductName.innerText = newItem.name;
  fields.selectedProductBox.classList.remove("hidden");
  fields.unitPrice.value = newItem.unitPrice;
  fields.newProductBox.classList.add("hidden");

  save();
  updatePreview();
  renderStockResults(true);
  updateSummary();

  toast("Peça cadastrada. Agora clique em Adicionar Peça.");
}

function clearForm() {
  form.reset();

  selectedStockItem = null;

  fields.editId.value = "";
  fields.quantity.value = 1;
  fields.stockSearch.value = "";
  fields.unitPrice.value = 0;

  fields.name.value = "";
  fields.salePrice.value = "";
  fields.stock.value = 0;
  fields.sku.value = "";
  fields.category.value = "";

  fields.selectedProductBox.classList.add("hidden");
  fields.stockResults.classList.add("hidden");
  fields.newProductBox.classList.add("hidden");

  updatePreview();
}

form.addEventListener("submit", e => {
  e.preventDefault();

  const quantity = Number(fields.quantity.value || 0);
  const unitPrice = Number(fields.unitPrice.value || 0);

  if (!selectedStockItem) {
    toast("Selecione uma peça do estoque ou cadastre uma peça nova.");
    return;
  }

  if (quantity <= 0) {
    toast("Informe uma quantidade válida.");
    return;
  }

  if (unitPrice <= 0) {
    toast("Informe um preço unitário válido.");
    return;
  }

  if (selectedStockItem.stock < quantity) {
    toast("Estoque insuficiente para essa quantidade.");
    return;
  }

  selectedStockItem.stock -= quantity;

  const item = {
    id: nextId(osItems),
    stockId: selectedStockItem.id,
    type: "peca",
    name: selectedStockItem.name,
    quantity,
    unitPrice,
    salePrice: unitPrice,
    stock: selectedStockItem.stock,
    sku: selectedStockItem.sku || "",
    category: selectedStockItem.category || ""
  };

  osItems.push(item);

  save();
  clearForm();
  render();

  toast("Peça adicionada.");
});

function render() {
  const query = fields.globalSearch.value.toLowerCase();

  table.innerHTML = "";

  const filtered = osItems.filter(item => {
    const text = `${item.name} ${item.sku || ""} ${item.category || ""}`.toLowerCase();
    return text.includes(query);
  });

  if (filtered.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="6">Nenhuma peça adicionada ainda.</td>
      </tr>
    `;
  }

  filtered.forEach(item => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <span class="badge peca">
          <i class="fa-solid fa-cube"></i>
          Peça
        </span>
      </td>

      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>${money(item.unitPrice)}</td>
      <td>${money(calcItemTotal(item))}</td>

      <td>
        <button class="action-btn delete" onclick="deleteItem(${item.id})">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </td>
    `;

    table.appendChild(tr);
  });

  updateSummary();
}

function deleteItem(id) {
  const item = osItems.find(item => item.id === id);
  if (!item) return;

  if (!confirm("Deseja remover esta peça?")) return;

  const stockItem = stockItems.find(stock => stock.id === item.stockId);

  if (stockItem) {
    stockItem.stock += Number(item.quantity || 0);
  }

  osItems = osItems.filter(item => item.id !== id);

  save();
  render();

  toast("Peça removida e estoque atualizado.");
}

function updateSummary() {
  const partsSubtotal = osItems.reduce((sum, item) => sum + calcItemTotal(item), 0);
  const stockTotal = stockItems.reduce((sum, item) => sum + Number(item.stock || 0), 0);

  document.getElementById("partsCount").innerText = osItems.length;
  document.getElementById("stockCount").innerText = stockTotal;
  document.getElementById("itemsCount").innerText = osItems.length;

  document.getElementById("partsSubtotal").innerText = money(partsSubtotal);
  document.getElementById("totalCalculated").innerText = money(partsSubtotal);
  document.getElementById("estimatedValue").innerText = money(partsSubtotal);

  const approved = Number(fields.approvedValue.value || 0);
  const difference = partsSubtotal - approved;
  const variation = approved > 0 ? (difference / approved) * 100 : 0;

  document.getElementById("differenceValue").innerText = money(Math.abs(difference));
  document.getElementById("variationValue").innerText =
    `${variation >= 0 ? "+" : ""}${variation.toFixed(1)}%`;

  const status = document.getElementById("budgetStatus");

  if (difference > 0) {
    status.classList.remove("ok");
    status.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Acima do Orçamento`;
  } else {
    status.classList.add("ok");
    status.innerHTML = `<i class="fa-solid fa-circle-check"></i> Dentro do Orçamento`;
  }

  const totals = osItems.map(calcItemTotal);

  document.getElementById("averagePrice").innerText =
    totals.length ? money(partsSubtotal / totals.length) : money(0);

  document.getElementById("highestPrice").innerText =
    totals.length ? money(Math.max(...totals)) : money(0);

  document.getElementById("lowestPrice").innerText =
    totals.length ? money(Math.min(...totals)) : money(0);
}

function openStockModal() {
  fields.stockModal.classList.add("show");
  fields.stockModalSearch.value = "";
  renderStockModal();
}

function closeStockModal() {
  fields.stockModal.classList.remove("show");
}

function renderStockModal() {
  const query = fields.stockModalSearch.value.toLowerCase().trim();

  fields.stockModalSearch.addEventListener("input", renderStockModal);

fields.stockModal.addEventListener("click", e => {
  if (e.target === fields.stockModal) closeStockModal();
});

  fields.stockList.innerHTML = "";

  const filtered = stockItems.filter(item => {
    const text = `${item.name} ${item.sku || ""} ${item.category || ""}`.toLowerCase();
    return text.includes(query);
  });

  if (filtered.length === 0) {
    fields.stockList.innerHTML = `
      <div class="stock-empty-modal">
        Nenhuma peça cadastrada no estoque.
      </div>
    `;
    return;
  }

  filtered.forEach(item => {
    const row = document.createElement("div");
    row.className = "stock-row";

    row.innerHTML = `
      <label>
        Peça
        <input value="${item.name}" oninput="updateStockItem(${item.id}, 'name', this.value)">
      </label>

      <label>
        Estoque
        <input type="number" min="0" value="${item.stock}" onchange="updateStockItem(${item.id}, 'stock', this.value)">
      </label>

      <label>
        Preço
        <input type="number" min="0" step="0.01" value="${item.unitPrice}" onchange="updateStockItem(${item.id}, 'unitPrice', this.value)">
      </label>

      <label>
        SKU
        <input value="${item.sku || ""}" oninput="updateStockItem(${item.id}, 'sku', this.value)">
      </label>

      <button class="stock-row-delete" type="button" onclick="deleteStockItem(${item.id})">
        <i class="fa-regular fa-trash-can"></i>
      </button>
    `;

    fields.stockList.appendChild(row);
  });
}

function updateStockItem(id, field, value) {
  const item = stockItems.find(item => item.id === id);
  if (!item) return;

  if (field === "stock") {
    item.stock = Math.max(0, Number(value || 0));
  } else if (field === "unitPrice") {
    item.unitPrice = Math.max(0, Number(value || 0));
    item.salePrice = item.unitPrice;
  } else {
    item[field] = value.trim();
  }

  if (item.stock <= 0) {
    stockItems = stockItems.filter(stock => stock.id !== id);

    osItems = osItems.filter(osItem => osItem.stockId !== id);

    if (selectedStockItem && selectedStockItem.id === id) {
      selectedStockItem = null;
      fields.stockSearch.value = "";
      fields.selectedProductBox.classList.add("hidden");
    }

    save();
    render();
    renderStockResults(true);
    renderStockModal();

    toast("Peça sem estoque removida do sistema.");
    return;
  }

  osItems = osItems.map(osItem => {
    if (osItem.stockId !== id) return osItem;

    return {
      ...osItem,
      name: item.name,
      unitPrice: item.unitPrice,
      salePrice: item.unitPrice,
      sku: item.sku || "",
      category: item.category || ""
    };
  });

  save();
  render();
  renderStockResults(true);
  updateSummary();
}

function deleteStockItem(id) {
  if (!confirm("Deseja excluir esta peça do estoque?")) return;

  stockItems = stockItems.filter(item => item.id !== id);
  osItems = osItems.filter(item => item.stockId !== id);

  if (selectedStockItem && selectedStockItem.id === id) {
    selectedStockItem = null;
    fields.stockSearch.value = "";
    fields.selectedProductBox.classList.add("hidden");
  }

  save();
  render();
  renderStockResults(true);
  renderStockModal();

  toast("Peça removida do sistema.");
}

function toast(message) {
  const el = document.getElementById("toast");
  el.innerText = message;
  el.classList.add("show");

  setTimeout(() => {
    el.classList.remove("show");
  }, 2200);
}

fields.stockSearch.addEventListener("focus", () => {
  renderStockResults(true);
});

fields.stockSearch.addEventListener("click", () => {
  renderStockResults(true);
});

fields.stockSearch.addEventListener("input", () => {
  selectedStockItem = null;
  fields.selectedProductBox.classList.add("hidden");
  renderStockResults(false);
});

fields.quantity.addEventListener("input", updatePreview);
fields.unitPrice.addEventListener("input", updatePreview);
fields.globalSearch.addEventListener("input", render);
fields.approvedValue.addEventListener("input", updateSummary);

updatePreview();
render();