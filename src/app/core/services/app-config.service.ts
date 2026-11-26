import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

// window.__env is injected by src/assets/env.js (see index.html).
// In Docker that file is regenerated at container startup by
// docker-entrypoint.sh from real environment variables, so the same
// built image can point at a different backend in every environment
// without rebuilding the frontend.
declare global {
  interface Window {
    __env?: {
      apiBaseUrl?: string;
      defaultOrganizationId?: string;
    };
  }
}

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  /**
   * Backend API base URL, resolved in this order:
   *  1. Runtime value from window.__env (assets/env.js) - used in Docker/K8s
   *  2. Build-time value from environments/environment*.ts - used for `ng serve`
   */
  get apiBaseUrl(): string {
    return window.__env?.apiBaseUrl || environment.apiBaseUrl;
  }

  get defaultOrganizationId(): string {
    return window.__env?.defaultOrganizationId || environment.defaultOrganizationId;
  }
}
