/**
 * Professional Task Management System
 * Client-Side JavaScript
 * Handles: Modal, Toast, Sidebar Toggle, Form Interactions
 */

// ============================================
// SIDEBAR TOGGLE (Mobile)
// ============================================
function initSidebarToggle() {
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
      if (overlay) {
        overlay.classList.toggle('active');
      }
    });
    
    // Close sidebar when clicking overlay
    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
      });
    }
  }
}

// ============================================
// MODAL FUNCTIONALITY
// ============================================
const Modal = {
  open: function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },
  
  close: function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },
  
  init: function() {
    // Close modal when clicking overlay
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          this.close(overlay.id);
        }
      });
    });
    
    // Close modal when clicking close button
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal-overlay');
        if (modal) {
          this.close(modal.id);
        }
      });
    });
    
    // Close modal on ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
          this.close(modal.id);
        });
      }
    });
  }
};

// ============================================
// TOAST NOTIFICATIONS
// ============================================
const Toast = {
  container: null,
  
  init: function() {
    // Create toast container if it doesn't exist
    if (!document.querySelector('.toast-container')) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    } else {
      this.container = document.querySelector('.toast-container');
    }
  },
  
  show: function(message, type = 'info', duration = 3000) {
    if (!this.container) this.init();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    this.container.appendChild(toast);
    
    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
      }, duration);
    }
  },
  
  success: function(message, duration = 3000) {
    this.show(message, 'success', duration);
  },
  
  error: function(message, duration = 3000) {
    this.show(message, 'error', duration);
  },
  
  warning: function(message, duration = 3000) {
    this.show(message, 'warning', duration);
  },
  
  info: function(message, duration = 3000) {
    this.show(message, 'info', duration);
  }
};

// ============================================
// FORM VALIDATION
// ============================================
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return true;
  
  const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
  let isValid = true;
  
  inputs.forEach(input => {
    if (!input.value.trim()) {
      input.style.borderColor = '#ef4444';
      isValid = false;
    } else {
      input.style.borderColor = '';
    }
  });
  
  return isValid;
}

// ============================================
// CONFIRM DELETE
// ============================================
function confirmDelete(message = 'Are you sure you want to delete this?') {
  return confirm(message);
}

// ============================================
// SEARCH AND FILTER
// ============================================
function initFilters() {
  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortFilter = document.getElementById('sortFilter');
  
  function applyFilters() {
    const params = new URLSearchParams(window.location.search);
    
    if (searchInput) {
      const search = searchInput.value.trim();
      if (search) {
        params.set('search', search);
      } else {
        params.delete('search');
      }
    }
    
    if (statusFilter) {
      const status = statusFilter.value;
      if (status && status !== 'all') {
        params.set('status', status);
      } else {
        params.delete('status');
      }
    }
    
    if (categoryFilter) {
      const category = categoryFilter.value;
      if (category && category !== 'all') {
        params.set('category', category);
      } else {
        params.delete('category');
      }
    }
    
    if (sortFilter) {
      const sort = sortFilter.value;
      if (sort) {
        params.set('sort', sort);
      } else {
        params.delete('sort');
      }
    }
    
    // Redirect with new params
    window.location.search = params.toString();
  }
  
  // Add event listeners
  if (searchInput) {
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(applyFilters, 500);
    });
  }
  
  if (statusFilter) {
    statusFilter.addEventListener('change', applyFilters);
  }
  
  if (categoryFilter) {
    categoryFilter.addEventListener('change', applyFilters);
  }
  
  if (sortFilter) {
    sortFilter.addEventListener('change', applyFilters);
  }
}

// ============================================
// ACTIVE NAV LINK
// ============================================
function setActiveNavLink() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (href !== '/' && currentPath.startsWith(href))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ============================================
// AUTO-HIDE ALERTS
// ============================================
function initAlerts() {
  const alerts = document.querySelectorAll('.alert');
  alerts.forEach(alert => {
    setTimeout(() => {
      alert.style.animation = 'fadeIn 0.3s ease reverse';
      setTimeout(() => alert.remove(), 300);
    }, 5000);
  });
}

// ============================================
// INITIALIZE ON PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  // Initialize all features
  initSidebarToggle();
  Modal.init();
  Toast.init();
  initFilters();
  setActiveNavLink();
  initAlerts();
  
  // Show toast for URL params (success/error messages)
  const urlParams = new URLSearchParams(window.location.search);
  const successMsg = urlParams.get('success');
  const errorMsg = urlParams.get('error');
  
  if (successMsg) {
    Toast.success(decodeURIComponent(successMsg));
    // Remove param from URL
    urlParams.delete('success');
    const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '');
    window.history.replaceState({}, '', newUrl);
  }
  
  if (errorMsg) {
    Toast.error(decodeURIComponent(errorMsg));
    // Remove param from URL
    urlParams.delete('error');
    const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '');
    window.history.replaceState({}, '', newUrl);
  }
  
  console.log('✅ Task Management System Initialized');
});

// ============================================
// EXPORT FOR GLOBAL USE
// ============================================
window.Modal = Modal;
window.Toast = Toast;
window.confirmDelete = confirmDelete;
window.validateForm = validateForm;
