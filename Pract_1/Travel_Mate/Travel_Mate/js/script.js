// Travel_Mate interactive features
document.addEventListener("DOMContentLoaded", () => {
  // Keep the footer year current.
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Responsive mobile navigation.
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
      });
    });
    document.addEventListener("click", (event) => {
      if (!navLinks.contains(event.target) && !menuButton.contains(event.target)) {
        navLinks.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Destination category filters (destinations page).
  const filterButtons = document.querySelectorAll(".filter-btn");
  const destinationCards = document.querySelectorAll("#destination-list .destination-card");
  const emptyState = document.getElementById("empty-state");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("active", item === button));
      let visibleCount = 0;
      destinationCards.forEach((card) => {
        const shouldShow = category === "all" || card.dataset.category === category;
        card.hidden = !shouldShow;
        if (shouldShow) visibleCount += 1;
      });
      if (emptyState) emptyState.hidden = visibleCount !== 0;
    });
  });

  // Client-side contact form validation. This demo does not send/store messages.
  const form = document.getElementById("contact-form");
  if (form) {
    const fields = {
      name: document.getElementById("name"),
      email: document.getElementById("email"),
      message: document.getElementById("message")
    };
    const status = document.getElementById("form-status");

    const showError = (field, message) => {
      field.classList.toggle("invalid", Boolean(message));
      const error = document.getElementById(`${field.id}-error`);
      if (error) error.textContent = message;
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;
      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const message = fields.message.value.trim();

      const nameError = name.length < 2 ? "Please enter at least 2 characters." : "";
      const emailError = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Please enter a valid email address.";
      const messageError = message.length < 10 ? "Please enter at least 10 characters." : "";

      showError(fields.name, nameError);
      showError(fields.email, emailError);
      showError(fields.message, messageError);
      valid = !nameError && !emailError && !messageError;

      if (!valid) {
        status.textContent = "Please correct the highlighted fields and try again.";
        status.classList.add("error");
        const firstInvalid = form.querySelector(".invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      status.classList.remove("error");
      status.textContent = `Thanks, ${name}! Your message passed validation. This demo form is not connected to a mail server.`;
      form.reset();
      Object.values(fields).forEach((field) => field.classList.remove("invalid"));
    });

    Object.values(fields).forEach((field) => {
      field.addEventListener("input", () => {
        field.classList.remove("invalid");
        const error = document.getElementById(`${field.id}-error`);
        if (error) error.textContent = "";
        status.textContent = "";
        status.classList.remove("error");
      });
    });
  }
});
