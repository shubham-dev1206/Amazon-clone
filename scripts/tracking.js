import {orders} from '../data/orders.js';
import {getProduct, loadProductsFetch} from '../data/products.js';
import {cart} from '../data/cart.js';
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';

async function loadPage() {
  await loadProductsFetch();

  const url = new URL(window.location.href);
  const orderId = url.searchParams.get('orderId');
  const productId = url.searchParams.get('productId');

  const order = orders.find((o) => o.id === orderId);
  const productDetails = order.products.find((p) => p.productId === productId);
  const product = getProduct(productId);

  const orderTime = dayjs(order.orderTime);
  const deliveryTime = dayjs(productDetails.estimatedDeliveryTime);
  const today = dayjs();

  const progressPercent = ((today - orderTime) / (deliveryTime - orderTime)) * 100;

  const deliveryDateString = deliveryTime.format('dddd, MMMM D');

  const trackingHTML = `
    <a class="back-to-orders-link link-primary" href="orders.html">
      View all orders
    </a>

    <div class="delivery-date">
      Arriving on ${deliveryDateString}
    </div>

    <div class="product-info">
      ${product.name}
    </div>

    <div class="product-info">
      Quantity: ${productDetails.quantity}
    </div>

    <img class="product-image" src="${product.image}">

    <div class="progress-labels-container">
      <div class="progress-label ${progressPercent < 50 ? 'current-status' : ''}">
        Preparing
      </div>
      <div class="progress-label ${(progressPercent >= 50 && progressPercent < 100) ? 'current-status' : ''}">
        Shipped
      </div>
      <div class="progress-label ${progressPercent >= 100 ? 'current-status' : ''}">
        Delivered
      </div>
    </div>

    <div class="progress-bar-container">
      <div class="progress-bar" style="width: ${Math.min(Math.max(progressPercent, 0), 100)}%;"></div>
    </div>
  `;

  document.querySelector('.js-order-tracking').innerHTML = trackingHTML;

  // Render cart quantity in header
  let cartQuantity = 0;
  cart.forEach((cartItem) => {
    cartQuantity += cartItem.quantity;
  });
  document.querySelector('.js-cart-quantity').innerHTML = cartQuantity;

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
