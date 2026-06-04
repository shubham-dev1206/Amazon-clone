import {cart} from '../../data/cart.js';
import {getProduct} from '../../data/products.js';
import {getDeliveryOption} from '../../data/deliveryOptions.js';
import {formatCurrency} from '../utils/money.js';
import {addOrder} from '../../data/orders.js';

export function renderPaymentSummary() {
  let productPriceCents = 0;
  let shippingPriceCents = 0;
  let cartQuantity = 0;

  cart.forEach((cartItem) => {
    const product = getProduct(cartItem.productId);
    productPriceCents += product.priceCents * cartItem.quantity;

    const deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
    shippingPriceCents += deliveryOption.priceCents;

    cartQuantity += cartItem.quantity;
  });

  const totalBeforeTaxCents = productPriceCents + shippingPriceCents;
  const taxCents = totalBeforeTaxCents * 0.1;
  const totalCents = totalBeforeTaxCents + taxCents;

  const paymentSummaryHTML = `
    <div class="payment-summary-title">
      Order Summary
    </div>

    <div class="payment-summary-row">
      <div>Items (${cartQuantity}):</div>
      <div class="payment-summary-money">
        $${formatCurrency(productPriceCents)}
      </div>
    </div>

    <div class="payment-summary-row">
      <div>Shipping &amp; handling:</div>
      <div class="payment-summary-money">
        $${formatCurrency(shippingPriceCents)}
      </div>
    </div>

    <div class="payment-summary-row subtotal-row">
      <div>Total before tax:</div>
      <div class="payment-summary-money">
        $${formatCurrency(totalBeforeTaxCents)}
      </div>
    </div>

    <div class="payment-summary-row">
      <div>Estimated tax (10%):</div>
      <div class="payment-summary-money">
        $${formatCurrency(taxCents)}
      </div>
    </div>

    <div class="payment-summary-row total-row">
      <div>Order total:</div>
      <div class="payment-summary-money">
        $${formatCurrency(totalCents)}
      </div>
    </div>

    <div class="payment-card-form" style="margin-top: 20px; border-top: 1px solid #e7e7e7; padding-top: 20px; text-align: left;">
      <div class="payment-form-title" style="font-weight: 700; font-size: 15px; margin-bottom: 12px; color: #0f1111;">
        Payment Method
      </div>
      
      <div style="margin-bottom: 12px;">
        <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 5px; color: #565959;">Cardholder Name</label>
        <input type="text" class="js-card-name" placeholder="John Doe" style="width: 100%; padding: 8px; border: 1px solid #a6a6a6; border-radius: 4px; box-sizing: border-box;" required>
      </div>

      <div style="margin-bottom: 12px;">
        <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 5px; color: #565959;">Card Number</label>
        <div style="position: relative; display: flex; align-items: center;">
          <input type="text" class="js-card-number" placeholder="4111 2222 3333 4444" maxlength="19" style="width: 100%; padding: 8px; padding-right: 70px; border: 1px solid #a6a6a6; border-radius: 4px; box-sizing: border-box; font-family: monospace;" required>
          <span class="js-card-brand-icon" style="position: absolute; right: 8px; font-size: 14px; color: #777; pointer-events: none; font-weight: bold;">💳</span>
        </div>
        <div class="js-card-number-error" style="color: rgb(177, 39, 4); font-size: 12px; margin-top: 3px; display: none;">Invalid card number (Luhn check failed)</div>
      </div>

      <div style="display: flex; gap: 10px; margin-bottom: 15px;">
        <div style="flex: 1;">
          <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 5px; color: #565959;">Expiry (MM/YY)</label>
          <input type="text" class="js-card-expiry" placeholder="12/28" maxlength="5" style="width: 100%; padding: 8px; border: 1px solid #a6a6a6; border-radius: 4px; box-sizing: border-box; text-align: center;" required>
        </div>
        <div style="flex: 1;">
          <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 5px; color: #565959;">CVV</label>
          <input type="password" class="js-card-cvv" placeholder="123" maxlength="3" style="width: 100%; padding: 8px; border: 1px solid #a6a6a6; border-radius: 4px; box-sizing: border-box; text-align: center;" required>
        </div>
      </div>
      
      <div style="font-size: 11px; color: #565959; margin-bottom: 15px; line-height: 1.4;">
        🔒 Securing your details. Recruiter demo mode: you can enter any dummy info (e.g. Visa starting with 4).
      </div>
    </div>

    <button class="place-order-button button-primary js-place-order">
      Place your order
    </button>
  `;

  document.querySelector('.js-payment-summary')
    .innerHTML = paymentSummaryHTML;

  // Set up validation listeners
  setupCardFormValidation();

  // Handle placing order
  document.querySelector('.js-place-order')
    .addEventListener('click', async () => {
      if (cart.length === 0) {
        alert('Your cart is empty! Please add products to buy.');
        return;
      }

      const cardName = document.querySelector('.js-card-name').value.trim();
      const cardNumber = document.querySelector('.js-card-number').value.trim();
      const cardExpiry = document.querySelector('.js-card-expiry').value.trim();
      const cardCvv = document.querySelector('.js-card-cvv').value.trim();
      const errorDiv = document.querySelector('.js-card-number-error');

      if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
        alert('Please fill in all credit card payment details.');
        return;
      }

      // Check expiry format
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        alert('Please enter expiration date in MM/YY format.');
        return;
      }

      // Check Luhn Algorithm
      const cleanNumber = cardNumber.replace(/\s+/g, '');
      if (!validateLuhn(cleanNumber)) {
        errorDiv.style.display = 'block';
        return;
      } else {
        errorDiv.style.display = 'none';
      }

      // If valid, show simulated loading overlay and process payment
      showPaymentLoadingOverlay();

      try {
        const response = await fetch('https://supersimplebackend.dev/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            cart: cart
          })
        });

        const order = await response.json();
        addOrder(order);

        // Clear local cart storage since order was successful
        localStorage.removeItem('cart');
        
        // Wait another 500ms to complete the transition cleanly
        setTimeout(() => {
          window.location.href = 'orders.html';
        }, 1200);

      } catch (error) {
        console.log('Unexpected error. Try again later.');
        removePaymentLoadingOverlay();
        alert('There was a backend checkout issue. Placing mock order directly.');
        
        // Mock order object to prevent breaking the flow for recruiters if server is offline
        const mockOrder = {
          id: 'mock-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
          orderTime: new Date().toISOString(),
          totalAmountCents: totalCents,
          products: cart.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            estimatedDeliveryTime: new Date(Date.now() + 3*24*60*60*1000).toISOString()
          }))
        };
        addOrder(mockOrder);
        localStorage.removeItem('cart');
        window.location.href = 'orders.html';
      }
    });
}

function validateLuhn(number) {
  let sum = 0;
  let shouldDouble = false;
  
  // Validate basic format length (13-19 digits)
  if (number.length < 13 || number.length > 19) {
    return false;
  }

  for (let i = number.length - 1; i >= 0; i--) {
    let digit = parseInt(number.charAt(i));
    
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  
  return (sum % 10 === 0);
}

function setupCardFormValidation() {
  const cardNameInput = document.querySelector('.js-card-name');
  const cardNumberInput = document.querySelector('.js-card-number');
  const cardExpiryInput = document.querySelector('.js-card-expiry');
  const cardCvvInput = document.querySelector('.js-card-cvv');
  const brandIcon = document.querySelector('.js-card-brand-icon');

  if (!cardNumberInput) return;

  // Format Card Number (space every 4 digits)
  cardNumberInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    for (let i = 0; i < val.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += val[i];
    }
    e.target.value = formatted;

    // Detect Card Brand
    const plainVal = val;
    if (plainVal.startsWith('4')) {
      brandIcon.innerHTML = '💳 Visa';
      brandIcon.style.color = '#1a1f71';
    } else if (plainVal.startsWith('5')) {
      brandIcon.innerHTML = '💳 Mastercard';
      brandIcon.style.color = '#eb001b';
    } else if (plainVal.startsWith('3')) {
      brandIcon.innerHTML = '💳 Amex';
      brandIcon.style.color = '#007bc1';
    } else {
      brandIcon.innerHTML = '💳';
      brandIcon.style.color = '#777';
    }
  });

  // Format Expiry (MM/YY)
  cardExpiryInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\//g, '').replace(/[^0-9]/gi, '');
    if (val.length >= 2) {
      e.target.value = val.substring(0, 2) + '/' + val.substring(2, 4);
    } else {
      e.target.value = val;
    }
  });

  // Format CVV (Numbers only)
  cardCvvInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/gi, '');
  });
}

function showPaymentLoadingOverlay() {
  let overlay = document.getElementById('payment-processing-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'payment-processing-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.75)';
    overlay.style.zIndex = '999999';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.color = 'white';
    overlay.style.fontFamily = 'Roboto, Arial, sans-serif';

    overlay.innerHTML = `
      <div style="border: 4px solid #f3f3f3; border-top: 4px solid rgb(254, 189, 105); border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite; margin-bottom: 20px;"></div>
      <h3 style="font-size: 20px; font-weight: 700; margin: 0 0 10px 0;">Processing Payment...</h3>
      <p style="color: #bbb; font-size: 14px; margin: 0;">Securing your connection & finalizing order...</p>
      <style>
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    `;

    document.body.appendChild(overlay);
  }
}

function removePaymentLoadingOverlay() {
  const overlay = document.getElementById('payment-processing-overlay');
  if (overlay) {
    overlay.remove();
  }
}