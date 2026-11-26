(function (window) {
  window.__env = window.__env || {};

  // Default values used for local development (ng serve) and as a
  // fallback if this file was not replaced at container startup.
  // In Docker/K8s these are overwritten at *runtime* from the
  // API_BASE_URL / DEFAULT_ORGANIZATION_ID environment variables
  // (see docker-entrypoint.sh) - the built image never has to be
  // rebuilt just because the backend URL changes between environments.
  window.__env.apiBaseUrl = 'https://zimutail-backend-dev-aca.proudpond-f9514451.southindia.azurecontainerapps.io/zimutail/api/v1';
  window.__env.defaultOrganizationId = '5f8d0f3d5d8c1f2b3c4d5e6f';
})(this);
