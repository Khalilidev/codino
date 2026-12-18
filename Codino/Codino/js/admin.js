/* Admin entry kept in the zip layout. The offline build renders #/admin inside js/app.js so it works from file://;
   this helper keeps the admin module available for direct links and external triggers. */
(function () {
  "use strict";

  const ADMIN_ROUTE = "#/admin";

  function openAdmin() {
    if (location.hash === ADMIN_ROUTE) return;
    if (typeof window.CodinoAdminOpen === "function") {
      window.CodinoAdminOpen();
      return;
    }
    location.hash = ADMIN_ROUTE;
  }

  window.CodinoAdmin = { route: ADMIN_ROUTE, open: openAdmin };

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest?.("[data-admin-entry]");
    if (!trigger) return;
    event.preventDefault();
    openAdmin();
  });
})();
