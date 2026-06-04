import {cart, addToCart} from '../data/cart.js';
import {products, loadProducts} from '../data/products.js';
import {formatCurrency} from './utils/money.js';
import {openProductModal} from './components/modal.js';

let activeCategory = 'all';
let searchQuery = '';

// Read URL parameters on load
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('search')) {
  searchQuery = urlParams.get('search').toLowerCase();
}
if (urlParams.has('category')) {
  activeCategory = urlParams.get('category').toLowerCase();
}

loadProducts(renderProductsGrid);

// Declaring a function used for Generating HTML using JavaScript
function renderProductsGrid() {
  let productsHTML = ''; 

  // Filter products by category and search query
  let filteredProducts = products;

  // 1. Filter by category
  if (activeCategory !== 'all') {
    filteredProducts = filteredProducts.filter((product) => {
      const keywords = product.keywords || [];
      const type = product.type || '';
      
      if (activeCategory === 'clothing') {
        return type === 'clothing' || keywords.includes('apparel') || keywords.includes('clothing') || keywords.includes('socks') || keywords.includes('tshirts') || keywords.includes('hoodies') || keywords.includes('sweaters');
      } else if (activeCategory === 'kitchen') {
        return keywords.includes('kitchen') || keywords.includes('appliances') || keywords.includes('cookware') || keywords.includes('toaster') || keywords.includes('plates') || keywords.includes('coffeemakers');
      } else if (activeCategory === 'sports') {
        return keywords.includes('sports') || keywords.includes('basketballs') || keywords.includes('running');
      } else if (activeCategory === 'accessories') {
        return keywords.includes('accessories') || keywords.includes('jewelry') || keywords.includes('sunglasses') || keywords.includes('shoes') || keywords.includes('footwear') || keywords.includes('shades') || keywords.includes('hats');
      }
      return false;
    });
  }

  // 2. Filter by search query
  if (searchQuery) {
    filteredProducts = filteredProducts.filter((product) => {
      const nameMatch = product.name.toLowerCase().includes(searchQuery);
      const keywordMatch = (product.keywords || []).some(k => k.toLowerCase().includes(searchQuery));
      return nameMatch || keywordMatch;
    });
  }

  // Render grid or empty state
  if (filteredProducts.length === 0) {
    productsHTML = `
      <div class="no-products-container" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background-color: #f7f7f7; border-radius: 8px; border: 1px dashed #ccc; margin: 20px;">
        <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 10px;">No products matched your search</h3>
        <p style="color: #666; margin-bottom: 20px;">Try searching for "socks", "toaster", "shirt", or check another department.</p>
        <button class="button-secondary js-clear-filters" style="padding: 10px 20px; font-weight: 500;">Clear Filters</button>
      </div>
    `;
  } else {
    filteredProducts.forEach((product) => {
      productsHTML += `
        <div class="product-container js-product-card" data-product-id="${product.id}">
          <div class="product-image-container js-view-details" data-product-id="${product.id}" style="cursor: pointer;">
            <img class="product-image"
              src="${product.image}">
          </div>

          <div class="product-name limit-text-to-2-lines js-view-details" data-product-id="${product.id}" style="cursor: pointer; font-weight: 500; font-size: 15px; line-height: 1.3;">
            ${product.name}
          </div>

          <div class="product-rating-container">
            <img class="product-rating-stars"
              src="${product.getStarsUrl()}">
            <div class="product-rating-count link-primary">
              ${product.rating.count}
            </div>
          </div>

          <div class="product-price">
            ${product.getPrice()}
          </div>

          <div class="product-quantity-container">
            <select class="js-quantity-select-${product.id}">
              <option selected value="1">1</option>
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

          ${product.extraInfoHTML()}

          <div class="product-spacer"></div>

          <div class="added-to-cart js-added-to-cart-${product.id}">
            <img src="images/icons/checkmark.png">
            Added
          </div>

          <button class="add-to-cart-button button-primary js-add-to-cart"
          data-product-id="${product.id}">
            Add to Cart
          </button>
        </div>
      `;
    });
  }

  document.querySelector('.js-products-grid').innerHTML = productsHTML;

  // Initialize features
  updateCartQuantity();
  setupAddToCart();
  setupProductDetailsClick();
  setupCategoryTabs();
  setupSearch();
  setupHamburgerDrawer();
  setupAuthHeader();
  
  if (document.querySelector('.js-clear-filters')) {
    document.querySelector('.js-clear-filters').addEventListener('click', () => {
      activeCategory = 'all';
      searchQuery = '';
      
      // Update UI active tab
      document.querySelectorAll('.category-tab').forEach((tab) => {
        if (tab.dataset.category === 'all') {
          tab.classList.add('active');
        } else {
          tab.classList.remove('active');
        }
      });
      
      const searchBar = document.querySelector('.js-search-bar');
      if (searchBar) searchBar.value = '';
      
      // Clear URL parameters
      window.history.pushState({}, '', window.location.pathname);
      renderProductsGrid();
    });
  }
}

// Update the Cart count badge in the header
function updateCartQuantity() {
  let cartQuantity = 0;
  cart.forEach((cartItem) => {
    cartQuantity += cartItem.quantity;
  });

  const cartQtyElem = document.querySelector('.js-cart-quantity');
  if (cartQtyElem) {
    cartQtyElem.innerHTML = cartQuantity;
  }
}

// Setup Add to Cart button handlers
function setupAddToCart() {
  document.querySelectorAll('.js-add-to-cart').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = button.dataset.productId;
      const qtySelect = document.querySelector(`.js-quantity-select-${productId}`);
      const quantity = qtySelect ? parseInt(qtySelect.value) : 1;
      
      for (let i = 0; i < quantity; i++) {
        addToCart(productId);
      }
      
      updateCartQuantity();

      // Simple added alert animation feedback
      const addedMessage = document.querySelector(`.js-added-to-cart-${productId}`);
      if (addedMessage) {
        addedMessage.style.opacity = '1';
        setTimeout(() => {
          addedMessage.style.opacity = '0';
        }, 1500);
      }
    });
  });
}

// Setup Product Details Click to open modal
function setupProductDetailsClick() {
  document.querySelectorAll('.js-view-details').forEach((element) => {
    element.addEventListener('click', () => {
      const productId = element.dataset.productId;
      const product = products.find(p => p.id === productId);
      if (product) {
        openProductModal(product, updateCartQuantity);
      }
    });
  });
}

// Category Tabs Selection Logic
function setupCategoryTabs() {
  // Sync category tabs active class
  document.querySelectorAll('.category-tab').forEach((tab) => {
    if (tab.dataset.category === activeCategory) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
    
    // Add Click listener
    tab.onclick = () => {
      activeCategory = tab.dataset.category;
      
      // Update URL parameters
      const url = new URL(window.location.href);
      if (activeCategory === 'all') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', activeCategory);
      }
      window.history.pushState({}, '', url);
      
      renderProductsGrid();
    };
  });
}

// Search Suggestions and execution logic
function setupSearch() {
  const searchBar = document.querySelector('.js-search-bar');
  const searchBtn = document.querySelector('.js-search-button');
  const suggestionsBox = document.querySelector('.js-search-suggestions');

  if (!searchBar || !searchBtn || !suggestionsBox) return;

  // Prefill search bar
  if (searchQuery) {
    searchBar.value = searchQuery;
  }

  const executeSearch = () => {
    searchQuery = searchBar.value.trim().toLowerCase();
    
    // Update URL parameters
    const url = new URL(window.location.href);
    if (searchQuery) {
      url.searchParams.set('search', searchQuery);
    } else {
      url.searchParams.delete('search');
    }
    window.history.pushState({}, '', url);
    
    suggestionsBox.style.display = 'none';
    renderProductsGrid();
  };

  searchBtn.onclick = executeSearch;
  searchBar.onkeypress = (e) => {
    if (e.key === 'Enter') {
      executeSearch();
    }
  };

  // Search autocomplete / suggestions as typing
  searchBar.oninput = () => {
    const inputVal = searchBar.value.trim().toLowerCase();
    if (!inputVal) {
      suggestionsBox.innerHTML = '';
      suggestionsBox.style.display = 'none';
      return;
    }

    // Filter products matching keyword or name
    const matches = products.filter(product => {
      return product.name.toLowerCase().includes(inputVal) || 
             (product.keywords || []).some(k => k.toLowerCase().includes(inputVal));
    }).slice(0, 5); // Limit to top 5 matches

    if (matches.length === 0) {
      suggestionsBox.style.display = 'none';
      return;
    }

    let suggestionsHTML = '';
    matches.forEach(product => {
      suggestionsHTML += `
        <div class="suggestion-item js-suggestion-item" data-search-term="${product.name}">
          <img class="suggestion-icon" src="images/icons/search-icon.png">
          <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${product.name}</span>
        </div>
      `;
    });

    suggestionsBox.innerHTML = suggestionsHTML;
    suggestionsBox.style.display = 'block';

    // Click suggestion to execute search
    document.querySelectorAll('.js-suggestion-item').forEach(item => {
      item.onclick = () => {
        searchBar.value = item.dataset.searchTerm;
        executeSearch();
      };
    });
  };

  // Hide suggestions dropdown when click outside
  document.onclick = (e) => {
    if (e.target !== searchBar && e.target !== suggestionsBox) {
      suggestionsBox.style.display = 'none';
    }
  };
}

// Side Menu Navigation Drawer Setup
function setupHamburgerDrawer() {
  const toggleBtn = document.querySelector('.js-hamburger-toggle');
  const overlay = document.querySelector('.js-drawer-overlay');
  const drawer = document.querySelector('.js-mobile-nav-drawer');
  const closeBtn = document.querySelector('.js-drawer-close');

  if (!toggleBtn || !overlay || !drawer) return;

  toggleBtn.onclick = () => {
    drawer.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  closeBtn.onclick = closeDrawer;
  overlay.onclick = closeDrawer;

  // Setup Drawer Category clicks
  document.querySelectorAll('.js-drawer-category').forEach(link => {
    link.onclick = (e) => {
      e.preventDefault();
      activeCategory = link.dataset.category;
      
      // Update URL parameters
      const url = new URL(window.location.href);
      if (activeCategory === 'all') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', activeCategory);
      }
      window.history.pushState({}, '', url);
      
      closeDrawer();
      renderProductsGrid();
    };
  });

  // Drawer Auth User Details
  const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
  const drawerGreeting = document.querySelector('.js-drawer-greeting');
  const drawerAuth = document.querySelector('.js-drawer-auth');
  const drawerUserIcon = document.querySelector('.drawer-user-icon');

  if (loggedInUser) {
    if (drawerGreeting) drawerGreeting.innerHTML = `Hello, ${loggedInUser.firstName}`;
    if (drawerAuth) {
      drawerAuth.innerHTML = 'Sign Out';
      drawerAuth.href = '#';
      drawerAuth.onclick = (e) => {
        e.preventDefault();
        localStorage.removeItem('loggedInUser');
        window.location.reload();
      };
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

// Hello User Sign-in Header Setup
function setupAuthHeader() {
  const userHeader = document.querySelector('.js-user-header');
  const userGreeting = document.querySelector('.js-user-greeting');
  const userAction = document.querySelector('.js-user-action');

  if (!userHeader || !userGreeting || !userAction) return;

  const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

  if (loggedInUser) {
    userGreeting.innerHTML = `Hello, ${loggedInUser.firstName}`;
    userAction.innerHTML = 'Sign Out';
    userHeader.onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem('loggedInUser');
      window.location.reload();
    };
  } else {
    userGreeting.innerHTML = 'Hello, Sign in';
    userAction.innerHTML = 'Account & Lists';
    userHeader.href = 'database_connection_php-master/signin.html';
  }
}