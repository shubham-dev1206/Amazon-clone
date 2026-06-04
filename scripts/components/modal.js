import {addToCart} from '../../data/cart.js';
import {showToast} from './toast.js';

export function openProductModal(product, updateCartCallback) {
  // Check if a modal is already open and remove it
  const existingModal = document.getElementById('product-details-modal-overlay');
  if (existingModal) {
    existingModal.remove();
  }

  // Create the modal overlay element
  const overlay = document.createElement('div');
  overlay.id = 'product-details-modal-overlay';
  overlay.className = 'modal-overlay';

  // Generate generic descriptive text based on product details
  let description = `Experience premium quality with this high-performance ${product.name.split(' ').slice(0, 3).join(' ')}. Designed with durability and convenience in mind, it is perfect for everyday use. Fits seamlessly into your lifestyle, offering comfort, reliability, and excellent value.`;
  if (product.keywords && product.keywords.includes('apparel')) {
    description = `Elevate your wardrobe with the ${product.name}. Featuring high-quality fabrics, a modern tailored fit, and breathable construction, it ensures maximum comfort throughout the day. Perfect for casual wear, fitness, or styling up your next outfit.`;
  } else if (product.keywords && product.keywords.includes('kitchen')) {
    description = `Upgrade your kitchen with the efficient and elegant ${product.name}. Engineered for everyday cooking and food preparation, it combines high-grade materials with modern aesthetics to make kitchen chores simpler, faster, and more enjoyable.`;
  }

  overlay.innerHTML = `
    <div class="modal-container">
      <button class="modal-close-btn" id="modal-close-btn">&times;</button>
      
      <div class="modal-grid">
        <div class="modal-left-panel">
          <div class="modal-image-wrapper">
            <img class="modal-product-image" src="${product.image}" alt="${product.name}">
          </div>
        </div>
        
        <div class="modal-right-panel">
          <h2 class="modal-product-name">${product.name}</h2>
          
          <div class="modal-rating-row">
            <img class="modal-rating-stars" src="${product.getStarsUrl()}" alt="ratings">
            <span class="modal-rating-count link-primary">${product.rating.count} ratings</span>
          </div>
          
          <hr class="modal-divider">
          
          <div class="modal-price-row">
            <span class="price-label">Price:</span>
            <span class="modal-product-price">${product.getPrice()}</span>
          </div>
          
          <div class="modal-description-box">
            <h4>Product Details</h4>
            <p>${description}</p>
          </div>

          ${product.extraInfoHTML() ? `
            <div class="modal-extra-info">
              ${product.extraInfoHTML()}
            </div>
          ` : ''}

          <hr class="modal-divider">

          <div class="modal-actions-box">
            <div class="modal-quantity-row">
              <label for="modal-quantity-select">Quantity:</label>
              <select id="modal-quantity-select" class="modal-quantity-select">
                <option value="1" selected>1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>
                <option value="7">7</option>
                <option value="8">8</option>
                <option value="9">9</option>
                <option value="10">10</option>
              </select>
            </div>

            <button class="modal-add-btn button-primary" id="modal-add-to-cart-btn">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden'; // Disable background scrolling

  // Event: Close Modal
  const closeModal = () => {
    overlay.classList.add('hide');
    document.body.style.overflow = '';
    setTimeout(() => {
      overlay.remove();
    }, 300);
  };

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeModal();
    }
  });

  // Event: Add to Cart from modal
  document.getElementById('modal-add-to-cart-btn').addEventListener('click', () => {
    const qtySelect = document.getElementById('modal-quantity-select');
    const quantity = parseInt(qtySelect.value);
    
    // Add to cart with the selected quantity
    for (let i = 0; i < quantity; i++) {
      addToCart(product.id);
    }
    
    if (updateCartCallback) {
      updateCartCallback();
    }

    // Show toast notification
    showToast(product);
    
    // Close modal
    closeModal();
  });
}
