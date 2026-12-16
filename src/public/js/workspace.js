const editor = document.querySelector("#new-product");
const newProduct = document.querySelector("#process-btn");
if (editor && newProduct) {
  const setEditor = (open) => {
    editor.hidden = !open;
    newProduct.setAttribute("aria-expanded", String(open));
    (open ? editor.querySelector("#product-name") : newProduct).focus();
  };
  newProduct.addEventListener("click", () => setEditor(editor.hidden));
  editor.querySelector("#cancel-btn").addEventListener("click", () => setEditor(false));

  const category = editor.querySelector("#product-type");
  const syncSize = () => {
    const isDrink = category.value === "DRINK";
    editor.querySelector("#product-collection").hidden = isDrink;
    editor.querySelector("#product-volume").hidden = !isDrink;
  };
  category.addEventListener("change", syncSize);
  syncSize();
}

const confirmPassword = document.querySelector("#signup-confirm");
if (confirmPassword) {
  const password = document.querySelector("#signup-password");
  const syncPassword = () => {
    confirmPassword.setCustomValidity(
      confirmPassword.value && password.value !== confirmPassword.value ? "Passwords don’t match." : "",
    );
  };
  [password, confirmPassword].forEach((input) => input.addEventListener("input", syncPassword));
}

document.querySelectorAll(".profile-upload, .upload-img-box").forEach((field) => {
  const input = field.querySelector("input[type=file]");
  const image = field.querySelector("img");
  let previewUrl;
  input.addEventListener("change", () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const file = input.files[0];
    image.hidden = true;
    input.setCustomValidity("");
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      input.setCustomValidity("Choose a JPG or PNG image.");
      input.reportValidity();
      return;
    }
    previewUrl = URL.createObjectURL(file);
    image.src = previewUrl;
    image.hidden = false;
  });
});

document.querySelectorAll(".new-product-status, .member-status").forEach((select) => {
  const product = select.matches(".new-product-status");
  const status = select.closest("section").querySelector(".update-message");
  let savedValue = select.value;
  let saving = false;
  select.addEventListener("change", async () => {
    if (saving) {
      select.value = savedValue;
      return;
    }
    const value = select.value;
    const id = select.dataset.id;
    saving = true;
    select.setAttribute("aria-busy", "true");
    status.textContent = "Saving status…";
    try {
      const response = await fetch(product ? `/admin/product/${encodeURIComponent(id)}` : "/admin/user/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product ? { productStatus: value } : { _id: id, memberStatus: value }),
      });
      if (!response.ok || !(await response.json()).data) throw new Error("Status update failed");
      savedValue = value;
      status.textContent = "Status updated.";
    } catch {
      status.textContent = "Couldn’t save the status. Please try again.";
    } finally {
      saving = false;
      select.value = savedValue;
      select.removeAttribute("aria-busy");
    }
  });
});
