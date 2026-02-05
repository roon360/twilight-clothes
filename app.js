const COLOR_OPTIONS = [
  "Light Grey",
  "Deep Red",
  "Emerald Green",
  "Navy Blue",
  "Blush Pink",
  "Cream",
];

const AGE_OPTIONS = [
  "0–6 months",
  "6–12 months",
  "1–2 years",
  "3–4 years",
  "5–6 years",
  "7–8 years",
  "9–10 years",
  "11–12 years",
];

const DELIVERY_OPTIONS = [
  "Pickup (Southfield Mall, 1st Floor)",
  "Nairobi Delivery",
  "Upcountry Parcel (G4S/Matatu/Bus)",
];

const catalogueView = document.getElementById("catalogue-view");
const productView = document.getElementById("product-view");

const formatPrice = (price) => `KES ${price}`;

const getProductById = (id) => PRODUCTS.find((product) => product.id === id);

const getQueryParam = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("product");
};

const setQueryParam = (id) => {
  const url = new URL(window.location.href);
  if (id) {
    url.searchParams.set("product", id);
  } else {
    url.searchParams.delete("product");
  }
  window.history.pushState({}, "", url.toString());
};

const scrollToCatalogue = () => {
  const target = document.getElementById("catalogue");
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
};

const renderCatalogue = () => {
  productView.classList.add("hidden");
  catalogueView.classList.remove("hidden");

  catalogueView.innerHTML = `
    <div class="catalogue-grid">
      ${PRODUCTS.map(
        (product) => `
          <article class="product-card">
            <img src="./${product.image}" alt="${product.name}" />
            <div class="price-badge">${formatPrice(product.price)}</div>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div class="card-actions">
              <button class="ghost-btn" data-view="${product.id}">View Details</button>
              <button class="secondary-btn" data-view="${product.id}">Order Now</button>
            </div>
          </article>
        `
      ).join("")}
    </div>
  `;
};

const renderProduct = (product) => {
  catalogueView.classList.add("hidden");
  productView.classList.remove("hidden");

  productView.innerHTML = `
    <button class="back-btn" type="button" data-back="true">← Back to catalogue</button>
    <div class="product-view">
      <div class="product-media">
        <img src="./${product.image}" alt="${product.name}" />
      </div>
      <div class="product-info">
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <div class="price-badge">${formatPrice(product.price)}</div>
      </div>
      <div class="order-card">
        <h3>Order on WhatsApp</h3>
        <form id="order-form" novalidate>
          <div class="form-group">
            <label for="color">Color</label>
            <select id="color" name="color">
              ${COLOR_OPTIONS.map(
                (option) =>
                  `<option value="${option}" ${
                    option === "Light Grey" ? "selected" : ""
                  }>${option}</option>`
              ).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="age">Age Range</label>
            <select id="age" name="age">
              ${AGE_OPTIONS.map(
                (option) => `<option value="${option}">${option}</option>`
              ).join("")}
            </select>
            <span class="form-hint">Up to 12 years and below</span>
          </div>
          <div class="form-group">
            <label for="qty">Quantity</label>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qty="-1">-</button>
              <input id="qty" name="qty" type="number" min="1" max="20" value="1" />
              <button type="button" class="qty-btn" data-qty="1">+</button>
            </div>
          </div>

          <div class="form-group">
            <label for="fullName">Full Name</label>
            <input id="fullName" name="fullName" type="text" placeholder="Your name" />
            <span class="error" data-error-for="fullName"></span>
          </div>
          <div class="form-group">
            <label for="phone">Phone Number</label>
            <input id="phone" name="phone" type="tel" placeholder="07xx xxx xxx" />
            <span class="error" data-error-for="phone"></span>
          </div>
          <div class="form-group">
            <label for="county">County</label>
            <input id="county" name="county" type="text" placeholder="Nairobi" />
            <span class="error" data-error-for="county"></span>
          </div>
          <div class="form-group">
            <label for="town">Nearest Town</label>
            <input id="town" name="town" type="text" placeholder="Lang'ata" />
            <span class="error" data-error-for="town"></span>
          </div>
          <div class="form-group">
            <label for="landmark">Landmark / Exact Delivery Description</label>
            <textarea id="landmark" name="landmark" placeholder="Near Naivas, opposite Shell"></textarea>
            <span class="error" data-error-for="landmark"></span>
          </div>
          <div class="form-group">
            <label for="delivery">Delivery Option</label>
            <select id="delivery" name="delivery">
              <option value="">Select delivery option</option>
              ${DELIVERY_OPTIONS.map(
                (option) => `<option value="${option}">${option}</option>`
              ).join("")}
            </select>
            <span class="error" data-error-for="delivery"></span>
          </div>
          <div class="form-group">
            <label for="notes">Notes (optional)</label>
            <textarea id="notes" name="notes" placeholder="Any special notes?"></textarea>
          </div>
          <button class="order-submit" type="submit">Order on WhatsApp</button>
        </form>
      </div>
    </div>
  `;

  const form = document.getElementById("order-form");
  const qtyInput = document.getElementById("qty");

  productView.querySelectorAll("[data-qty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = Number(btn.dataset.qty);
      const current = Number(qtyInput.value) || 1;
      const next = Math.min(20, Math.max(1, current + step));
      qtyInput.value = String(next);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);

    const values = {
      color: formData.get("color"),
      age: formData.get("age"),
      qty: formData.get("qty"),
      fullName: formData.get("fullName")?.trim(),
      phone: formData.get("phone")?.trim(),
      county: formData.get("county")?.trim(),
      town: formData.get("town")?.trim(),
      landmark: formData.get("landmark")?.trim(),
      delivery: formData.get("delivery"),
      notes: formData.get("notes")?.trim(),
    };

    const errors = validateForm(values);
    showErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstField = form.querySelector(`[data-error-for="${Object.keys(errors)[0]}"]`);
      if (firstField) {
        const input = form.querySelector(`#${firstField.dataset.errorFor}`);
        if (input) {
          input.focus();
        }
      }
      return;
    }

    const message = buildMessage(product, values);
    const url = `https://wa.me/254705657657?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  });
};

const validateForm = (values) => {
  const errors = {};
  if (!values.fullName) errors.fullName = "Please enter your full name.";
  if (!values.phone) {
    errors.phone = "Please enter your phone number.";
  } else {
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 9) {
      errors.phone = "Please enter a valid phone number.";
    }
  }
  if (!values.county) errors.county = "Please enter your county.";
  if (!values.town) errors.town = "Please enter the nearest town.";
  if (!values.landmark) errors.landmark = "Please share a delivery landmark.";
  if (!values.delivery) errors.delivery = "Please select a delivery option.";
  return errors;
};

const showErrors = (errors) => {
  document.querySelectorAll("[data-error-for]").forEach((el) => {
    const field = el.dataset.errorFor;
    el.textContent = errors[field] || "";
  });
};

const buildMessage = (product, values) => {
  const notes = values.notes ? values.notes : "N/A";
  return `Hello Twilight Baby Mart,

I would like to order:
Product: ${product.name}
Price: KES ${product.price}
Color: ${values.color}
Age Range: ${values.age}
Quantity: ${values.qty}

Customer Name: ${values.fullName}
Phone: ${values.phone}
County: ${values.county}
Nearest Town: ${values.town}
Exact Delivery (Landmark): ${values.landmark}
Delivery Option: ${values.delivery}
Notes: ${notes}

Product Page: ${window.location.href}`;
};

const renderPage = () => {
  const productId = getQueryParam();
  if (productId) {
    const product = getProductById(productId);
    if (product) {
      renderProduct(product);
      return;
    }
  }
  renderCatalogue();
};

document.addEventListener("click", (event) => {
  const target = event.target;
  if (target.matches("[data-view]")) {
    const id = target.dataset.view;
    setQueryParam(id);
    renderPage();
    scrollToCatalogue();
  }

  if (target.matches("[data-back]")) {
    setQueryParam("");
    renderPage();
    scrollToCatalogue();
  }

  if (target.matches("[data-scroll]")) {
    scrollToCatalogue();
  }
});

window.addEventListener("popstate", () => {
  renderPage();
});

renderPage();
