(function (window) {
  window.__env = window.__env || {};

  // These placeholders are substituted by docker-entrypoint.sh with the
  // real values of the API_BASE_URL / DEFAULT_ORGANIZATION_ID environment
  // variables at *container startup*, not at image build time. This is
  // what makes the backend URL dynamic per deployment: the same Docker
  // image can be run against dev / staging / prod backends just by
  // changing the environment variables passed to `docker run` (or the
  // deployment manifest), with no rebuild of the frontend needed.
  window.__env.apiBaseUrl = '${API_BASE_URL}';
  window.__env.defaultOrganizationId = '${DEFAULT_ORGANIZATION_ID}';
})(this);
