const storageKey = "product-arranger-state";
const apiStateUrl = "/api/state";
const authStatusUrl = "/api/auth/status";
const authLoginUrl = "/api/auth/login";
const authLogoutUrl = "/api/auth/logout";

const starterState = {
  activeFolderId: "folder-hair-products",
  editingProductId: null,
  folders: [
    {
      id: "folder-hair-products",
      name: "Hair Products",
      products: [
        {
          id: "product-edge-control",
          name: "Edge Control Gel",
          price: 6.5,
          description: "Strong hold gel for smooth hairline styling.",
          image: "",
          details: [
            { id: "detail-size", label: "Size", value: "100 ml" },
            { id: "detail-stock", label: "Stock", value: "18" },
          ],
        },
      ],
    },
    {
      id: "folder-nail-products",
      name: "Nail Products",
      products: [
        {
          id: "product-gel-polish",
          name: "Gel Polish",
          price: 8,
          description: "Glossy polish with a salon-ready finish.",
          image: "",
          details: [
            { id: "detail-colour", label: "Colour", value: "Ruby red" },
            { id: "detail-finish", label: "Finish", value: "Gloss" },
          ],
        },
      ],
    },
  ],
};

let state = structuredClone(starterState);
let selectedImageDataUrl = "";

const folderForm = document.getElementById("folder-form");
const folderNameInput = document.getElementById("folder-name");
const folderSearchInput = document.getElementById("folder-search");
const folderList = document.getElementById("folder-list");
const productSearchInput = document.getElementById("product-search");
const activeFolderTitle = document.getElementById("active-folder-title");
const activeFolderMeta = document.getElementById("active-folder-meta");
const deleteFolderButton = document.getElementById("delete-folder");
const statProducts = document.getElementById("stat-products");
const statFields = document.getElementById("stat-fields");
const statValue = document.getElementById("stat-value");
const productForm = document.getElementById("product-form");
const formTitle = document.getElementById("form-title");
const resetProductFormButton = document.getElementById("reset-product-form");
const productNameInput = document.getElementById("product-name");
const productPriceInput = document.getElementById("product-price");
const productDescriptionInput = document.getElementById("product-description");
const productImageInput = document.getElementById("product-image");
const imagePreview = document.getElementById("image-preview");
const removeProductImageButton = document.getElementById("remove-product-image");
const addDetailButton = document.getElementById("add-detail");
const detailFields = document.getElementById("detail-fields");
const emptyState = document.getElementById("empty-state");
const productGrid = document.getElementById("product-grid");
const toast = document.getElementById("toast");
const headerActions = document.querySelector(".header-actions");

const authScreen = document.createElement("div");
authScreen.className = "auth-screen hidden";
authScreen.innerHTML = `
  <form id="auth-form" class="auth-panel">
    <div>
      <p class="eyebrow">Protected access</p>
      <h2>Sign in</h2>
      <p>Enter the app password to manage product data.</p>
    </div>
    <label>
      Password
      <input id="auth-password" type="password" autocomplete="current-password" required>
    </label>
    <button type="submit" class="primary-button">Unlock app</button>
  </form>
`;
document.body.appendChild(authScreen);

const authForm = document.getElementById("auth-form");
const authPasswordInput = document.getElementById("auth-password");

const logoutButton = document.createElement("button");
logoutButton.id = "logout-button";
logoutButton.type = "button";
logoutButton.className = "ghost-button";
logoutButton.textContent = "Lock";
headerActions.appendChild(logoutButton);

async function loadState() {
  if (window.location.protocol !== "file:") {
    try {
      const response = await fetch(apiStateUrl);

      if (response.ok) {
        return await response.json();
      }

      if (response.status === 401) {
        showAuthScreen();
        return null;
      }
    } catch {
      showToast("Using browser storage because the local server is not available.");
    }
  }

  const savedState = window.localStorage.getItem(storageKey);

  if (!savedState) {
    return structuredClone(starterState);
  }

  try {
    return JSON.parse(savedState);
  } catch {
    return structuredClone(starterState);
  }
}

async function saveState() {
  if (window.location.protocol !== "file:") {
    try {
      const response = await fetch(apiStateUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });

      if (!response.ok) {
        if (response.status === 401) {
          showAuthScreen();
          throw new Error("Login required.");
        }

        throw new Error("The local data file could not be updated.");
      }

      return;
    } catch {
      showToast("The product data could not be saved to the local data file.");
    }
  }

  window.localStorage.setItem(storageKey, JSON.stringify(state));
}

async function checkAuthStatus() {
  if (window.location.protocol === "file:") {
    return true;
  }

  try {
    const response = await fetch(authStatusUrl);
    const payload = await response.json();
    return Boolean(payload.authenticated);
  } catch {
    showToast("The local server is not available.");
    return false;
  }
}

function showAuthScreen() {
  authScreen.classList.remove("hidden");
  document.querySelector(".app-shell").setAttribute("aria-hidden", "true");
  window.setTimeout(() => authPasswordInput.focus(), 0);
}

function hideAuthScreen() {
  authPasswordInput.value = "";
  authScreen.classList.add("hidden");
  document.querySelector(".app-shell").removeAttribute("aria-hidden");
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value) || 0);
}

function getActiveFolder() {
  return state.folders.find((folder) => folder.id === state.activeFolderId) || state.folders[0];
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.add("hidden"), 2600);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function renderImagePreview() {
  imagePreview.innerHTML = "";
  imagePreview.classList.toggle("empty", !selectedImageDataUrl);
  removeProductImageButton.disabled = !selectedImageDataUrl;

  if (!selectedImageDataUrl) {
    const emptyText = document.createElement("span");
    emptyText.textContent = "No picture selected";
    imagePreview.appendChild(emptyText);
    return;
  }

  const image = document.createElement("img");
  image.src = selectedImageDataUrl;
  image.alt = "Selected product";
  imagePreview.appendChild(image);
}

function renderFolders() {
  const query = folderSearchInput.value.trim().toLowerCase();
  const folders = state.folders.filter((folder) => folder.name.toLowerCase().includes(query));

  folderList.innerHTML = "";

  folders.forEach((folder) => {
    const button = document.createElement("button");
    const name = document.createElement("span");
    const count = document.createElement("strong");

    button.type = "button";
    button.className = `folder-button${folder.id === state.activeFolderId ? " active" : ""}`;
    button.dataset.folderId = folder.id;
    name.textContent = folder.name;
    count.textContent = folder.products.length;
    button.append(name, count);
    folderList.appendChild(button);
  });

  if (!folders.length) {
    folderList.innerHTML = '<p class="muted-note">No matching folders.</p>';
  }
}

function renderStats(folder) {
  const customFieldCount = folder.products.reduce((total, product) => total + product.details.length, 0);
  const totalValue = folder.products.reduce((total, product) => total + Number(product.price || 0), 0);

  statProducts.textContent = folder.products.length;
  statFields.textContent = customFieldCount;
  statValue.textContent = formatCurrency(totalValue);
}

function renderProducts(folder) {
  const query = productSearchInput.value.trim().toLowerCase();
  const products = folder.products.filter((product) => {
    const detailText = product.details.map((detail) => `${detail.label} ${detail.value}`).join(" ");
    return `${product.name} ${product.description} ${detailText}`.toLowerCase().includes(query);
  });

  productGrid.innerHTML = "";
  emptyState.classList.toggle("hidden", products.length > 0);

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-photo${product.image ? "" : " product-photo-empty"}">
        ${product.image ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">` : "<span>No picture</span>"}
      </div>
      <div class="product-card-header">
        <div>
          <h3>${escapeHtml(product.name)}</h3>
          <p>${escapeHtml(product.description || "No description added.")}</p>
        </div>
        <strong>${formatCurrency(product.price)}</strong>
      </div>
      <dl class="detail-list">
        ${product.details.map((detail) => `
          <div>
            <dt>${escapeHtml(detail.label || "Detail")}</dt>
            <dd>${escapeHtml(detail.value || "-")}</dd>
          </div>
        `).join("")}
      </dl>
      <div class="card-actions">
        <button type="button" class="text-button" data-edit-product="${product.id}">Edit</button>
        <button type="button" class="danger-button" data-delete-product="${product.id}">Remove</button>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character]);
}

function renderDetailRows(details = []) {
  detailFields.innerHTML = "";

  details.forEach((detail) => {
    addDetailRow(detail.label, detail.value, detail.id);
  });
}

function addDetailRow(label = "", value = "", id = createId("detail")) {
  const row = document.createElement("div");
  row.className = "detail-row";
  row.dataset.detailId = id;
  row.innerHTML = `
    <label>
      Detail name
      <input type="text" class="detail-label" value="${escapeHtml(label)}" placeholder="e.g. Size">
    </label>
    <label>
      Detail value
      <input type="text" class="detail-value" value="${escapeHtml(value)}" placeholder="e.g. 100 ml">
    </label>
    <button type="button" class="icon-button remove-detail" aria-label="Remove detail">×</button>
  `;
  detailFields.appendChild(row);
}

function resetProductForm() {
  state.editingProductId = null;
  selectedImageDataUrl = "";
  productForm.reset();
  formTitle.textContent = "Add a product";
  renderImagePreview();
  renderDetailRows([{ id: createId("detail"), label: "", value: "" }]);
}

function editProduct(productId) {
  const folder = getActiveFolder();
  const product = folder.products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  state.editingProductId = product.id;
  formTitle.textContent = "Edit product";
  productNameInput.value = product.name;
  productPriceInput.value = product.price;
  productDescriptionInput.value = product.description;
  selectedImageDataUrl = product.image || "";
  productImageInput.value = "";
  renderImagePreview();
  renderDetailRows(product.details.length ? product.details : [{ id: createId("detail"), label: "", value: "" }]);
  productNameInput.focus();
}

function collectDetails() {
  return [...detailFields.querySelectorAll(".detail-row")]
    .map((row) => ({
      id: row.dataset.detailId || createId("detail"),
      label: row.querySelector(".detail-label").value.trim(),
      value: row.querySelector(".detail-value").value.trim(),
    }))
    .filter((detail) => detail.label || detail.value);
}

function renderApp() {
  const activeFolder = getActiveFolder();

  if (!activeFolder && state.folders.length) {
    state.activeFolderId = state.folders[0].id;
  }

  const folder = getActiveFolder();
  const productCount = folder.products.length;

  activeFolderTitle.textContent = folder.name;
  activeFolderMeta.textContent = `${productCount} product${productCount === 1 ? "" : "s"} arranged in this folder.`;
  deleteFolderButton.disabled = state.folders.length <= 1;

  renderFolders();
  renderStats(folder);
  renderProducts(folder);
  saveState();
}

folderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const folderName = folderNameInput.value.trim();
  if (!folderName) {
    return;
  }

  const folder = {
    id: createId("folder"),
    name: folderName,
    products: [],
  };

  state.folders.push(folder);
  state.activeFolderId = folder.id;
  folderNameInput.value = "";
  resetProductForm();
  renderApp();
  showToast(`${folderName} folder created.`);
});

folderList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-folder-id]");
  if (!button) {
    return;
  }

  state.activeFolderId = button.dataset.folderId;
  resetProductForm();
  renderApp();
});

deleteFolderButton.addEventListener("click", () => {
  const folder = getActiveFolder();

  if (state.folders.length <= 1) {
    showToast("Keep at least one folder in the arranger.");
    return;
  }

  state.folders = state.folders.filter((item) => item.id !== folder.id);
  state.activeFolderId = state.folders[0].id;
  resetProductForm();
  renderApp();
  showToast(`${folder.name} folder removed.`);
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const folder = getActiveFolder();
  const product = {
    id: state.editingProductId || createId("product"),
    name: productNameInput.value.trim(),
    price: Number(productPriceInput.value || 0),
    description: productDescriptionInput.value.trim(),
    image: selectedImageDataUrl,
    details: collectDetails(),
  };

  if (state.editingProductId) {
    folder.products = folder.products.map((item) => item.id === state.editingProductId ? product : item);
    showToast(`${product.name} updated.`);
  } else {
    folder.products.unshift(product);
    showToast(`${product.name} added.`);
  }

  resetProductForm();
  renderApp();
});

productGrid.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-product]");
  const deleteButton = event.target.closest("[data-delete-product]");
  const folder = getActiveFolder();

  if (editButton) {
    editProduct(editButton.dataset.editProduct);
  }

  if (deleteButton) {
    const product = folder.products.find((item) => item.id === deleteButton.dataset.deleteProduct);
    folder.products = folder.products.filter((item) => item.id !== deleteButton.dataset.deleteProduct);
    resetProductForm();
    renderApp();
    showToast(`${product.name} removed.`);
  }
});

addDetailButton.addEventListener("click", () => addDetailRow());

productImageInput.addEventListener("change", async () => {
  const file = productImageInput.files[0];

  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    productImageInput.value = "";
    showToast("Choose an image file for the product picture.");
    return;
  }

  try {
    selectedImageDataUrl = await fileToDataUrl(file);
    renderImagePreview();
  } catch {
    showToast("The picture could not be loaded.");
  }
});

removeProductImageButton.addEventListener("click", () => {
  selectedImageDataUrl = "";
  productImageInput.value = "";
  renderImagePreview();
});

detailFields.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-detail");
  if (!button) {
    return;
  }

  button.closest(".detail-row").remove();
});

resetProductFormButton.addEventListener("click", resetProductForm);
folderSearchInput.addEventListener("input", renderFolders);
productSearchInput.addEventListener("input", () => renderProducts(getActiveFolder()));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const response = await fetch(authLoginUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: authPasswordInput.value }),
    });

    if (!response.ok) {
      showToast("Incorrect password.");
      authPasswordInput.select();
      return;
    }

    hideAuthScreen();
    state = await loadState();
    resetProductForm();
    renderApp();
    showToast("App unlocked.");
  } catch {
    showToast("The app could not sign in.");
  }
});

logoutButton.addEventListener("click", async () => {
  await fetch(authLogoutUrl, { method: "POST" });
  showAuthScreen();
  showToast("App locked.");
});

async function initApp() {
  const authenticated = await checkAuthStatus();

  if (!authenticated) {
    showAuthScreen();
    return;
  }

  state = await loadState();
  if (!state) {
    return;
  }

  resetProductForm();
  renderApp();
}

initApp();
