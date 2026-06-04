document.getElementById('signup-form').addEventListener('submit', (event) => {
  event.preventDefault();

  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const genderElement = document.querySelector('input[name="gender"]:checked');
  const gender = genderElement ? genderElement.value : '';
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const number = document.getElementById('number').value.trim();

  if (!firstName || !lastName || !email || !password) {
    alert('Please fill out all required fields.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('users')) || [];

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    alert('An account with this email already exists.');
    return;
  }

  const newUser = {
    firstName,
    lastName,
    gender,
    email,
    password, // Stored in localStorage for demonstration
    number
  };

  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));

  // Show Toast
  const toast = document.querySelector('.toast');
  if (toast) {
    toast.innerHTML = 'Registration Successful! Redirecting to login page...';
    toast.style.display = 'block';
    toast.style.backgroundColor = '#28a745';
    toast.style.color = 'white';
  } else {
    alert('Registration Successful! Redirecting to login page...');
  }

  setTimeout(() => {
    window.location.href = 'signin.html';
  }, 2000);
});
