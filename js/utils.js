/**
 * utils.js — shared UI helpers used across all pages
 */

const Utils = (() => {

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '-';
    return new Date(isoStr).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function formatTime(timeStr) {
    if (!timeStr) return '-';
    const [h] = timeStr.split(':');
    const hour = parseInt(h);
    return `${timeStr} – ${String(hour + 1).padStart(2, '0')}:00`;
  }

  function todayStr() {
    return new Date().toISOString().split('T')[0];
  }

  function isPast(dateStr, startTime) {
    const dt = new Date(`${dateStr}T${startTime}:00`);
    return dt < new Date();
  }

  function getDayName(dateStr) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' });
  }

  function statusBadge(status) {
    const map = {
      confirmed: 'badge-confirmed',
      cancelled: 'badge-cancelled',
      completed: 'badge-completed',
      active: 'badge-active',
      inactive: 'badge-inactive',
    };
    return `<span class="badge ${map[status] || 'badge-default'}">${capitalize(status)}</span>`;
  }

  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function facilityIcon(type) {
    const icons = {
      Basketball: '🏀',
      Futsal: '⚽',
      Volleyball: '🏐',
      Badminton: '🏸',
    };
    return icons[type] || '🏟️';
  }

  function facilityColor(type) {
    const colors = {
      Basketball: '#C97B5A',
      Futsal:     '#5A7FC9',
      Volleyball: '#C95A8A',
      Badminton:  '#84A282',
    };
    return colors[type] || '#84A282';
  }

  function showToast(message, type = 'success') {
    // Remove existing
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
      <span>${message}</span>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('toast-visible'), 10);
    setTimeout(() => {
      toast.classList.remove('toast-visible');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  function showModal(title, bodyHtml, onConfirm, confirmText = 'Confirm', confirmClass = 'btn-primary') {
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-outline" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button class="btn ${confirmClass}" id="modalConfirmBtn">${confirmText}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('modal-visible'), 10);
    document.getElementById('modalConfirmBtn').addEventListener('click', () => {
      onConfirm();
      modal.remove();
    });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
  }

  function closeModal() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
  }

  function setLoading(btn, loading) {
    if (loading) {
      btn.disabled = true;
      btn.dataset.origText = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> Loading…';
    } else {
      btn.disabled = false;
      btn.textContent = btn.dataset.origText || btn.textContent;
    }
  }

  function getBookingStatusAtRuntime(booking) {
    if (booking.bookingStatus === 'cancelled') return 'cancelled';
    if (isPast(booking.bookingDate, booking.startTime)) return 'completed';
    return 'confirmed';
  }

  return {
    formatDate, formatDateTime, formatTime, todayStr, isPast,
    getDayName, statusBadge, capitalize, facilityIcon, facilityColor,
    showToast, showModal, closeModal, setLoading, getBookingStatusAtRuntime
  };
})();
