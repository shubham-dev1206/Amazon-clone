import {orders} from '../data/orders.js';
import {getProduct, loadProductsFetch} from '../data/products.js';
import {formatCurrency} from './utils/money.js';
import {cart, addToCart} from '../data/cart.js';
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';

async function loadPage() {
  await loadProductsFetch();

  let ordersHTML = '';

  orders.forEach((order) => {
    const orderTimeString = dayjs(order.orderTime).format('MMMM D');

    ordersHTML += `
      <div class="order-container">
        <div class="order-header">
          <div class="order-header-left-section">
            <div class="order-date">
              <div class="order-header-label">Order Placed:</div>
              <div>${orderTimeString}</div>
            </div>
            <div class="order-total">
              <div class="order-header-label">Total:</div>
              <div>$${formatCurrency(order.totalAmountCents)}</div>
            </div>
          </div>

          <div class="order-header-right-section">
            <div class="order-header-label">Order ID:</div>
            <div>${order.id}</div>
          </div>
        </div>

        <div class="order-details-grid">
          ${renderOrderProducts(order)}
        </div>
      </div>
    `;
  });

  function renderOrderProducts(order) {
    let productsHTML = '';

    order.products.forEach((productDetails) => {
      const product = getProduct(productDetails.productId);
      const deliveryDateString = dayjs(productDetails.estimatedDeliveryTime).format('MMMM D');

      productsHTML += `
        <div class="product-image-container">
          <img src="${product.image}">
        </div>

        <div class="product-details">
          <div class="product-name">
            ${product.name}
          </div>
          <div class="product-delivery-date">
            Arriving on: ${deliveryDateString}
          </div>
          <div class="product-quantity">
            Quantity: ${productDetails.quantity}
          </div>
          <button class="buy-again-button button-primary js-buy-again"
            data-product-id="${product.id}">
            <img class="buy-again-icon" src="images/icons/buy-again.png">
            <span class="buy-again-message">Buy it again</span>
          </button>
        </div>

        <div class="product-actions">
          <a href="tracking.html?orderId=${order.id}&productId=${product.id}">
            <button class="track-package-button button-secondary">
              Track package
            </button>
          </a>
        </div>
      `;
    });

    return productsHTML;
  }

  document.querySelector('.js-orders-grid').innerHTML = ordersHTML;

  // Render cart quantity in header
  let cartQuantity = 0;
  cart.forEach((cartItem) => {
    cartQuantity += cartItem.quantity;
  });
  document.querySelector('.js-cart-quantity').innerHTML = cartQuantity;

  // Setup "Buy it again" buttons
  document.querySelectorAll('.js-buy-again').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = button.dataset.productId;
      addToCart(productId);
      
      // Update header quantity
      let newQuantity = 0;
      cart.forEach((cartItem) => {
        newQuantity += cartItem.quantity;
      });
      document.querySelector('.js-cart-quantity').innerHTML = newQuantity;

      // Visual feedback
      const messageSpan = button.querySelector('.buy-again-message');
      const originalMessage = messageSpan.innerHTML;
      messageSpan.innerHTML = 'Added!';
      setTimeout(() => {
        messageSpan.innerHTML = originalMessage;
      }, 1000);
    });
  });

  setupAuthHeader();
  setupHamburgerDrawer();
  setupSearchRedirect();

  function setupAuthHeader() {
    const userHeader = document.querySelector('.js-user-header');
    const userGreeting = document.querySelector('.js-user-greeting');
    const userAction = document.querySelector('.js-user-action');

    if (!userHeader || !userGreeting || !userAction) return;

    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (loggedInUser) {
      userGreeting.innerHTML = `Hello, ${loggedInUser.firstName}`;
      userAction.innerHTML = 'Sign Out';
      userHeader.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('loggedInUser');
        window.location.reload();
      });
    } else {
      userGreeting.innerHTML = 'Hello, Sign in';
      userAction.innerHTML = 'Account & Lists';
    }
  }

  function setupHamburgerDrawer() {
    const toggleBtn = document.querySelector('.js-hamburger-toggle');
    const overlay = document.querySelector('.js-drawer-overlay');
    const drawer = document.querySelector('.js-mobile-nav-drawer');
    const closeBtn = document.querySelector('.js-drawer-close');

    if (!toggleBtn || !overlay || !drawer) return;

    const openDrawer = () => {
      drawer.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      drawer.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    toggleBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);

    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    const drawerGreeting = document.querySelector('.js-drawer-greeting');
    const drawerAuth = document.querySelector('.js-drawer-auth');
    const drawerUserIcon = document.querySelector('.drawer-user-icon');

    if (loggedInUser) {
      if (drawerGreeting) drawerGreeting.innerHTML = `Hello, ${loggedInUser.firstName}`;
      if (drawerAuth) {
        drawerAuth.innerHTML = 'Sign Out';
        drawerAuth.href = '#';
        drawerAuth.addEventListener('click', (e) => {
          e.preventDefault();
          localStorage.removeItem('loggedInUser');
          window.location.reload();
        });
      }
      if (drawerUserIcon) drawerUserIcon.innerHTML = loggedInUser.firstName.charAt(0).toUpperCase();
    } else {
      if (drawerGreeting) drawerGreeting.innerHTML = 'Hello, Sign In';
      if (drawerAuth) {
        drawerAuth.innerHTML = 'Sign In';
        drawerAuth.href = 'database_connection_php-master/signin.html';
      }
      if (drawerUserIcon) drawerUserIcon.innerHTML = 'U';
    }
  }

  function setupSearchRedirect() {
    const searchBar = document.querySelector('.js-search-bar');
    const searchBtn = document.querySelector('.js-search-button');

    if (!searchBar || !searchBtn) return;

    const executeSearch = () => {
      const query = searchBar.value.trim();
      if (query) {
        window.location.href = `amazon.html?search=${encodeURIComponent(query)}`;
      }
    };

    searchBtn.addEventListener('click', executeSearch);
    searchBar.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        executeSearch();
      }
    });
  }
}

loadPage();
