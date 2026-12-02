/* =============================================
   UI Helpers
   ============================================= */

// Show alert message
function showAlert(message, type = 'info', containerId = 'alert-container') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const div = document.createElement('div');
  div.className = `alert alert-${type}`;
  div.textContent = message;
  container.innerHTML = '';
  container.appendChild(div);

  setTimeout(() => {
    div.style.opacity = '0';
    div.style.transition = 'opacity 0.5s';
    setTimeout(() => div.remove(), 500);
  }, 5000);
}

// Format money
function formatMoney(amount) {
  return parseFloat(amount || 0).toLocaleString('en-ET', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('en-ET', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// Status badge HTML
function statusBadge(status) {
  return `<span class="status-badge status-${status.toLowerCase()}">${status}</span>`;
}

// Set loading state on button
function setLoading(btn, loading, originalText) {
  if (loading) {
    btn.disabled = true;
    btn.dataset.originalText = btn.textContent;
    btn.textContent = 'Please wait...';
  } else {
    btn.disabled = false;
    btn.textContent = originalText || btn.dataset.originalText;
  }
}

// Show/hide modal
function showModal(id) {
  document.getElementById(id).style.display = 'flex';
}
function hideModal(id) {
  document.getElementById(id).style.display = 'none';
}

// Render nav user info
function renderNav() {
  const user = api.getUser();
  if (!user) return;

  const badge = document.getElementById('user-name-badge');
  if (badge) badge.textContent = user.fullName;

  // Set profile nav avatar initials + name
  const navAvatar = document.getElementById('nav-avatar');
  const navName   = document.getElementById('nav-profile-name');
  if (navAvatar) {
    const initials = user.fullName.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
    navAvatar.textContent = initials;
  }
  if (navName) {
    navName.textContent = user.fullName.split(' ')[0]; // first name only
  }

  // Active nav link
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    if (link.href === window.location.href) {
      link.classList.add('active');
    }
  });
}

// Logout handler
async function handleLogout() {
  await api.post('/auth/logout', {});
  api.clearAuth();
  window.location.href = '/index.html';
}

// Attach logout buttons
document.addEventListener('DOMContentLoaded', () => {
  renderNav();

  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', handleLogout);
  });

  // Toggle password visibility
  document.querySelectorAll('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', function () {
      const targetId = this.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      this.textContent = input.type === 'password' ? '👁️' : '🙈';
    });
  });
});
