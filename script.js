const STORAGE_KEY = "rith_roblox_accounts_v1";
const ADMIN_PIN = "1234"; // ប្តូរដាក់ PIN សម្ងាត់របស់អ្នក
const TELEGRAM_USERNAME = "roeunputhyrith";
const FACEBOOK_URL = "https://www.facebook.com/share/1F9WfdST5N/";

const defaultAccounts = [
  {
    id: 1,
    title: "Account Roblox #1",
    price: 5,
    sold: false,
    description:
      "អាខោនលេងហ្គេម Simulator / Garden មាន Pet និង Event Items ជាច្រើន។ អាចប្តូរ Email និង Password បានភ្លាមៗ។",
    images: [
      "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"
    ]
  },
  {
    id: 2,
    title: "Account Roblox #2",
    price: 40,
    sold: false,
    description:
      "អាខោន Avatar ស្អាត មានឈុត Wings, Accessories កម្រៗ និង Robux Items ជាច្រើនក្នុង Inventory។ សុវត្ថិភាព ១០០%។",
    images: [
      "https://images.unsplash.com/photo-1614680376593-902f74cf0d41?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
    ]
  }
];

let accounts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultAccounts;
let isAdminUnlocked = false;

const accountGrid = document.getElementById("accountGrid");
const accountCount = document.getElementById("accountCount");
const detailModal = document.getElementById("detailModal");
const adminModal = document.getElementById("adminModal");
const adminLockBox = document.getElementById("adminLockBox");
const adminWorkspace = document.getElementById("adminWorkspace");
const pinErrorMsg = document.getElementById("pinErrorMsg");
const adminPinInput = document.getElementById("adminPinInput");

function syncSocialLinks() {
  const fbCard = document.getElementById("fbConnectCard");
  const tgCard = document.getElementById("tgConnectCard");
  if (fbCard) fbCard.href = FACEBOOK_URL;
  if (tgCard) tgCard.href = `https://t.me/${TELEGRAM_USERNAME}`;
}

function updateAdminView() {
  if (isAdminUnlocked) {
    adminLockBox.classList.add("hidden");
    adminWorkspace.classList.remove("hidden");
    renderAdminList();
  } else {
    adminLockBox.classList.remove("hidden");
    adminWorkspace.classList.add("hidden");
    pinErrorMsg.classList.add("hidden");
    adminPinInput.value = "";
  }
}

function saveAccounts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  renderAccounts();
  if (isAdminUnlocked) renderAdminList();
}

function renderAccounts() {
  accountCount.textContent = accounts.length;
  accountGrid.innerHTML = "";

  accounts.forEach((acc) => {
    const card = document.createElement("div");
    card.className = "account-card";
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${acc.images[0]}" alt="${acc.title}" />
        ${acc.sold ? `<div class="sold-overlay">SOLD OUT</div>` : ""}
      </div>
      <div class="card-info">
        <div class="card-title">${acc.title}</div>
        <div class="card-price">$${acc.price}</div>
      </div>
    `;
    card.addEventListener("click", () => openDetailModal(acc));
    accountGrid.appendChild(card);
  });
}

function openDetailModal(acc) {
  document.getElementById("modalTitle").textContent = acc.title;
  document.getElementById("modalPrice").textContent = `$${acc.price}`;
  document.getElementById("modalDesc").textContent = acc.description;
  document.getElementById("khqrBox").classList.add("hidden");

  const mainImg = document.getElementById("modalMainImg");
  const thumbsRow = document.getElementById("modalThumbs");
  mainImg.src = acc.images[0];
  thumbsRow.innerHTML = "";

  acc.images.forEach((imgUrl, idx) => {
    const thumb = document.createElement("img");
    thumb.src = imgUrl;
    if (idx === 0) thumb.classList.add("active");
    thumb.addEventListener("click", () => {
      mainImg.src = imgUrl;
      thumbsRow.querySelectorAll("img").forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
    });
    thumbsRow.appendChild(thumb);
  });

  const buyBtn = document.getElementById("buyTelegramBtn");
  if (acc.sold) {
    buyBtn.textContent = "អាខោនលក់រួចហើយ";
    buyBtn.classList.add("disabled");
    buyBtn.removeAttribute("href");
  } else {
    buyBtn.textContent = "ទិញតាម Telegram";
    buyBtn.classList.remove("disabled");
    const message = encodeURIComponent(
      `សួស្តី Rith Game Shop! ខ្ញុំចង់ទិញ ${acc.title} តម្លៃ $${acc.price}`
    );
    buyBtn.href = `https://t.me/${TELEGRAM_USERNAME}?text=${message}`;
  }

  detailModal.classList.remove("hidden");
}

function renderAdminList() {
  const adminList = document.getElementById("adminList");
  adminList.innerHTML = "";

  accounts.forEach((acc) => {
    const row = document.createElement("div");
    row.className = "admin-item";
    row.innerHTML = `
      <span>${acc.title} ($${acc.price}) ${acc.sold ? "[លក់រួច]" : ""}</span>
      <div class="admin-item-btns">
        <button class="mini-btn" type="button" onclick="toggleSold(${acc.id})">${acc.sold ? "ដាក់លក់វិញ" : "Sold"}</button>
        <button class="mini-btn" style="background:#e74c3c;color:#fff" type="button" onclick="deleteAccount(${acc.id})">លុប</button>
      </div>
    `;
    adminList.appendChild(row);
  });
}

window.toggleSold = function (id) {
  if (!isAdminUnlocked) return;
  accounts = accounts.map((a) => (a.id === id ? { ...a, sold: !a.sold } : a));
  saveAccounts();
};

window.deleteAccount = function (id) {
  if (!isAdminUnlocked) return;
  accounts = accounts.filter((a) => a.id !== id);
  saveAccounts();
};

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.getElementById("closeDetailBtn").onclick = () => detailModal.classList.add("hidden");
document.getElementById("openAdminBtn").onclick = () => {
  updateAdminView();
  adminModal.classList.remove("hidden");
};
document.getElementById("closeAdminBtn").onclick = () => adminModal.classList.add("hidden");
document.getElementById("showKhqrBtn").onclick = () => {
  document.getElementById("khqrBox").classList.toggle("hidden");
};

document.getElementById("unlockAdminBtn").addEventListener("click", () => {
  if (adminPinInput.value.trim() === ADMIN_PIN) {
    isAdminUnlocked = true;
    updateAdminView();
  } else {
    pinErrorMsg.classList.remove("hidden");
  }
});

document.getElementById("lockAdminBtn").addEventListener("click", () => {
  isAdminUnlocked = false;
  updateAdminView();
});

document.getElementById("exportDataBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(accounts, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "rith-game-accounts.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importJsonFile").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (Array.isArray(parsed)) {
        accounts = parsed;
        saveAccounts();
      }
    } catch {
      alert("ឯកសារ JSON មិនត្រឹមត្រូវទេ។");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) detailModal.classList.add("hidden");
});
adminModal.addEventListener("click", (e) => {
  if (e.target === adminModal) adminModal.classList.add("hidden");
});

document.getElementById("addAccountForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!isAdminUnlocked) return;

  const title = document.getElementById("accTitle").value.trim();
  const price = Number(document.getElementById("accPrice").value);
  const fileInput = document.getElementById("accImgFile");
  const imgUrl = document.getElementById("accImg").value.trim();
  const desc = document.getElementById("accDesc").value.trim();

  let finalImg =
    imgUrl ||
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80";

  if (fileInput.files && fileInput.files[0]) {
    finalImg = await readImageFile(fileInput.files[0]);
  }

  accounts.push({
    id: Date.now(),
    title,
    price,
    sold: false,
    description: desc,
    images: [finalImg]
  });

  e.target.reset();
  saveAccounts();
});

syncSocialLinks();
renderAccounts();