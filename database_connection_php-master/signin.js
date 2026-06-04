document.getElementById('signin-form').addEventListener('submit', (event) => {
  event.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const errorMessage = document.getElementById('error-message');

  const users = JSON.parse(localStorage.getItem('users')) || [];

  const user = users.find(u => u.email === email);

  if (user && user.password === password) {
    errorMessage.style.display = 'none';
    localStorage.setItem('loggedInUser', JSON.stringify(user));
    window.location.href = '../amazon.html';
  } else {
    errorMessage.innerHTML = 'Invalid email or password.';
    errorMessage.style.display = 'block';
  }
});
