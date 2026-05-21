const adminStorageKey = "dynamic-admin-token";

function getAdminToken() {
  return localStorage.getItem(adminStorageKey) || "";
}

function setAdminToken(token) {
  if (token) {
    localStorage.setItem(adminStorageKey, token);
    return;
  }

  localStorage.removeItem(adminStorageKey);
}

async function apiRequest(url, options = {}) {
  const headers = {
    ...(options.headers || {})
  };
  const token = getAdminToken();

  if (token) {
    headers.authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderServiceVisual(service) {
  if (service.imageUrl) {
    return `<img class="service-image" src="${encodeURI(service.imageUrl)}" alt="${escapeHtml(service.title)}" />`;
  }

  return `
    <div class="service-image-placeholder">
      <span>${escapeHtml(service.title)}</span>
    </div>
  `;
}

async function loadServices() {
  const servicesContainer = document.getElementById("services-list");

  if (!servicesContainer) {
    return;
  }

  try {
    const services = await apiRequest("/api/services");

    servicesContainer.innerHTML = services
      .map(
        (service) => `
          <article class="service-card">
            ${renderServiceVisual(service)}
            <div class="service-content">
              <span class="service-category">${escapeHtml(service.category)}</span>
              <h4>${escapeHtml(service.title)}</h4>
              <p class="service-copy">${escapeHtml(service.description)}</p>
            </div>
          </article>
        `
      )
      .join("");
  } catch (_error) {
    servicesContainer.innerHTML = "<p>Unable to load services right now.</p>";
  }
}

async function handleInquiryForm() {
  const form = document.getElementById("inquiry-form");
  const status = document.getElementById("form-status");

  if (!form || !status) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "Submitting your inquiry...";
    status.className = "form-status";

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const data = await apiRequest("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      status.textContent = data.message || "Inquiry sent successfully. We will contact you soon.";
      status.className = "form-status success";
      form.reset();
    } catch (error) {
      status.textContent = error.message;
      status.className = "form-status error";
    }
  });
}

async function handleAdminPage() {
  const loginForm = document.getElementById("admin-login-form");
  const logoutButton = document.getElementById("admin-logout");
  const usernameInput = document.getElementById("admin-username");
  const passwordInput = document.getElementById("admin-password");
  const serviceForm = document.getElementById("service-form");
  const serviceIdInput = document.getElementById("service-id");
  const serviceTitleInput = document.getElementById("service-title");
  const serviceCategoryInput = document.getElementById("service-category");
  const serviceDescriptionInput = document.getElementById("service-description");
  const serviceImageInput = document.getElementById("service-image");
  const serviceImagePreview = document.getElementById("service-image-preview");
  const serviceFeaturedInput = document.getElementById("service-featured");
  const serviceResetButton = document.getElementById("service-reset");
  const refreshServicesButton = document.getElementById("refresh-services");
  const refreshInquiriesButton = document.getElementById("refresh-inquiries");
  const servicesList = document.getElementById("admin-services-list");
  const inquiryList = document.getElementById("inquiry-list");
  const adminStatus = document.getElementById("admin-status");

  if (
    !loginForm ||
    !logoutButton ||
    !usernameInput ||
    !passwordInput ||
    !serviceForm ||
    !serviceIdInput ||
    !serviceTitleInput ||
    !serviceCategoryInput ||
    !serviceDescriptionInput ||
    !serviceImageInput ||
    !serviceImagePreview ||
    !serviceFeaturedInput ||
    !serviceResetButton ||
    !refreshServicesButton ||
    !refreshInquiriesButton ||
    !servicesList ||
    !inquiryList ||
    !adminStatus
  ) {
    return;
  }

  function setStatus(message, type = "") {
    adminStatus.textContent = message;
    adminStatus.className = type ? `form-status ${type}` : "form-status";
  }

  function renderPreview(imageUrl = "") {
    if (!imageUrl) {
      serviceImagePreview.className = "upload-preview upload-preview-empty";
      serviceImagePreview.innerHTML = "No image selected";
      return;
    }

    serviceImagePreview.className = "upload-preview";
    serviceImagePreview.innerHTML = `<img src="${imageUrl}" alt="Service preview" />`;
  }

  function resetServiceForm() {
    serviceForm.reset();
    serviceIdInput.value = "";
    renderPreview("");
  }

  serviceImageInput.addEventListener("change", () => {
    const [file] = serviceImageInput.files;

    if (!file) {
      renderPreview("");
      return;
    }

    renderPreview(URL.createObjectURL(file));
  });

  async function loadAdminServices() {
    const services = await apiRequest("/api/services");

    servicesList.innerHTML = services
      .map(
        (service) => `
          <article class="inquiry-card">
            ${service.imageUrl ? `<img class="service-image" src="${encodeURI(service.imageUrl)}" alt="${escapeHtml(service.title)}" />` : ""}
            <h4>${escapeHtml(service.title)}</h4>
            <p><strong>Category:</strong> ${escapeHtml(service.category)}</p>
            <p><strong>Featured:</strong> ${service.featured ? "Yes" : "No"}</p>
            <p>${escapeHtml(service.description)}</p>
            <div class="card-actions">
              <button class="button button-secondary" data-action="edit-service" data-id="${service._id}">Edit</button>
              <button class="button" data-action="delete-service" data-id="${service._id}">Delete</button>
            </div>
          </article>
        `
      )
      .join("");

    servicesList.querySelectorAll('[data-action="edit-service"]').forEach((button) => {
      button.addEventListener("click", () => {
        const service = services.find((item) => item._id === button.dataset.id);

        if (!service) {
          return;
        }

        serviceIdInput.value = service._id;
        serviceTitleInput.value = service.title;
        serviceCategoryInput.value = service.category;
        serviceDescriptionInput.value = service.description;
        serviceFeaturedInput.checked = Boolean(service.featured);
        serviceImageInput.value = "";
        renderPreview(service.imageUrl || "");
        setStatus(`Editing service: ${service.title}`);
      });
    });

    servicesList.querySelectorAll('[data-action="delete-service"]').forEach((button) => {
      button.addEventListener("click", async () => {
        if (!window.confirm("Delete this service?")) {
          return;
        }

        try {
          await apiRequest(`/api/services/${button.dataset.id}`, {
            method: "DELETE"
          });
          resetServiceForm();
          await Promise.all([loadAdminServices(), loadServices()]);
          setStatus("Service deleted successfully.", "success");
        } catch (error) {
          setStatus(error.message, "error");
        }
      });
    });
  }

  async function loadAdminInquiries() {
    const inquiries = await apiRequest("/api/inquiries");

    if (inquiries.length === 0) {
      inquiryList.innerHTML = "<p>No inquiries yet.</p>";
      return;
    }

    inquiryList.innerHTML = inquiries
      .map(
        (inquiry) => `
          <article class="inquiry-card">
            <h4>${escapeHtml(inquiry.fullName)}</h4>
            <p><strong>Phone:</strong> ${escapeHtml(inquiry.phone)}</p>
            <p><strong>Email:</strong> ${escapeHtml(inquiry.email || "Not provided")}</p>
            <p><strong>Service:</strong> ${escapeHtml(inquiry.serviceInterest)}</p>
            <p><strong>Date:</strong> ${escapeHtml(inquiry.travelDate || "Not provided")}</p>
            <p><strong>Message:</strong> ${escapeHtml(inquiry.message)}</p>
            <label class="status-select">
              Status
              <select data-action="change-status" data-id="${inquiry._id}">
                <option value="new" ${inquiry.status === "new" ? "selected" : ""}>New</option>
                <option value="contacted" ${inquiry.status === "contacted" ? "selected" : ""}>Contacted</option>
                <option value="closed" ${inquiry.status === "closed" ? "selected" : ""}>Closed</option>
              </select>
            </label>
            <div class="card-actions">
              <button class="button" data-action="delete-inquiry" data-id="${inquiry._id}">Delete</button>
            </div>
          </article>
        `
      )
      .join("");

    inquiryList.querySelectorAll('[data-action="change-status"]').forEach((select) => {
      select.addEventListener("change", async () => {
        const inquiry = inquiries.find((item) => item._id === select.dataset.id);

        if (!inquiry) {
          return;
        }

        try {
          await apiRequest(`/api/inquiries/${inquiry._id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              fullName: inquiry.fullName,
              phone: inquiry.phone,
              email: inquiry.email,
              serviceInterest: inquiry.serviceInterest,
              travelDate: inquiry.travelDate,
              message: inquiry.message,
              status: select.value
            })
          });
          setStatus(`Inquiry for ${inquiry.fullName} updated.`, "success");
        } catch (error) {
          setStatus(error.message, "error");
        }
      });
    });

    inquiryList.querySelectorAll('[data-action="delete-inquiry"]').forEach((button) => {
      button.addEventListener("click", async () => {
        if (!window.confirm("Delete this inquiry?")) {
          return;
        }

        try {
          await apiRequest(`/api/inquiries/${button.dataset.id}`, {
            method: "DELETE"
          });
          await loadAdminInquiries();
          setStatus("Inquiry deleted successfully.", "success");
        } catch (error) {
          setStatus(error.message, "error");
        }
      });
    });
  }

  async function refreshAdminData() {
    await Promise.all([loadAdminServices(), loadAdminInquiries()]);
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("Signing in...");

    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: usernameInput.value,
          password: passwordInput.value
        })
      });

      setAdminToken(data.token);
      passwordInput.value = "";
      await refreshAdminData();
      setStatus(`Logged in as ${data.username}.`, "success");
    } catch (error) {
      setAdminToken("");
      setStatus(error.message, "error");
    }
  });

  logoutButton.addEventListener("click", () => {
    setAdminToken("");
    resetServiceForm();
    servicesList.innerHTML = "";
    inquiryList.innerHTML = "";
    passwordInput.value = "";
    setStatus("Logged out.");
  });

  serviceForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const serviceId = serviceIdInput.value;
    const payload = new FormData();

    payload.append("title", serviceTitleInput.value);
    payload.append("category", serviceCategoryInput.value);
    payload.append("description", serviceDescriptionInput.value);
    payload.append("featured", String(serviceFeaturedInput.checked));

    if (serviceImageInput.files[0]) {
      payload.append("image", serviceImageInput.files[0]);
    }

    try {
      await apiRequest(serviceId ? `/api/services/${serviceId}` : "/api/services", {
        method: serviceId ? "PUT" : "POST",
        body: payload
      });

      resetServiceForm();
      await Promise.all([loadAdminServices(), loadServices()]);
      setStatus(serviceId ? "Service updated successfully." : "Service created successfully.", "success");
    } catch (error) {
      setStatus(error.message, "error");
    }
  });

  serviceResetButton.addEventListener("click", () => {
    resetServiceForm();
    setStatus("Service form cleared.");
  });

  refreshServicesButton.addEventListener("click", async () => {
    try {
      await Promise.all([loadAdminServices(), loadServices()]);
      setStatus("Services refreshed.", "success");
    } catch (error) {
      setStatus(error.message, "error");
    }
  });

  refreshInquiriesButton.addEventListener("click", async () => {
    try {
      await loadAdminInquiries();
      setStatus("Inquiries refreshed.", "success");
    } catch (error) {
      setStatus(error.message, "error");
    }
  });

  if (getAdminToken()) {
    refreshAdminData()
      .then(() => {
        setStatus("Admin session restored.", "success");
      })
      .catch((error) => {
        setAdminToken("");
        setStatus(error.message, "error");
      });
  }
}

loadServices();
handleInquiryForm();
handleAdminPage();
