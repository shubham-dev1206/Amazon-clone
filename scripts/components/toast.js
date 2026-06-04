export function showToast(product) {
  // Check if a toast container already exists, if not create one
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  
  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-icon-container">
        <svg class="toast-success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <img class="toast-product-image" src="${product.image}" alt="${product.name}">
      <div class="toast-message-details">
        <div class="toast-title">Added to Cart</div>
        <div class="toast-product-name">${product.name}</div>
      </div>
    </div>
    <div class="toast-progress-bar"></div>
  `;

  // Append toast
  container.appendChild(toast);

  // Trigger entrance animation
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  // Auto remove after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('fade-out');
    // Wait for exit transition to complete before removing from DOM
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3000);
}
