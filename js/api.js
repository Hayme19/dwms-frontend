/* =============================================
   API Client — connects frontend to Render backend
   ============================================= */

const API_BASE = 'https://dwms-backend-k3tp.onrender.com/api';
// Frontend deployed at: https://dwms-money.vercel.app

const api = {
  // Get stored token
  getToken() {
    return localStorage.getItem('dwms_token');
  },

  // Save auth data
  setAuth(token, user) {
    localStorage.setItem('dwms_token', token);
    localStorage.setItem('dwms_user', JSON.stringify(user));
  },

  // Clear auth data
  clearAuth() {
    localStorage.removeItem('dwms_token');
    localStorage.removeItem('dwms_user');
  },

  // Get current user
  getUser() {
    const u = localStorage.getItem('dwms_user');
    return u ? JSON.parse(u) : null;
  },

  // Check if logged in
  isLoggedIn() {
    return !!this.getToken() && !!this.getUser();
  },

  // Check role
  isAdmin() {
    const u = this.getUser();
    return u && u.role === 'admin';
  },

  isCustomer() {
    const u = this.getUser();
    return u && u.role === 'customer';
  },

  // Core fetch wrapper
  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = { ...options.headers };

    if (token) headers['Authorization'] = `Bearer ${token}`;

    // Don't set Content-Type for FormData (browser sets it with boundary)
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await res.json();

    if (res.status === 401) {
      this.clearAuth();
      window.location.href = '/index.html';
      return;
    }

    return { ok: res.ok, status: res.status, data };
  },

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body)
    });
  },

  patch(endpoint, body) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

// Guard: redirect if not logged in
function requireAuth() {
  if (!api.isLoggedIn()) {
    window.location.href = '/index.html';
  }
}

// Guard: redirect if not admin
function requireAdmin() {
  requireAuth();
  if (!api.isAdmin()) {
    window.location.href = '/pages/customer-dashboard.html';
  }
}

// Guard: redirect if not customer
function requireCustomer() {
  requireAuth();
  if (!api.isCustomer()) {
    window.location.href = '/pages/admin-dashboard.html';
  }
}

// Guard: redirect if already logged in
function redirectIfLoggedIn() {
  if (api.isLoggedIn()) {
    if (api.isAdmin()) {
      window.location.href = '/pages/admin-dashboard.html';
    } else {
      window.location.href = '/pages/customer-dashboard.html';
    }
  }
}
