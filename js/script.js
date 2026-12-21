// Mobile menu toggle
document.querySelector('.mobile-menu').addEventListener('click', function() {
  document.querySelector('nav ul').classList.toggle('show');
});

// Login form handling (mock)
function handleLogin(event, role) {
  event.preventDefault();
  const form = event.target;
  const email = form.email.value;
  const password = form.password.value;

  // Mock authentication
  if (email && password) {
    localStorage.setItem('userRole', role);
    localStorage.setItem('userEmail', email);
    alert(`Logged in as ${role} successfully!`);
    if (role === 'admin') {
      window.location.href = 'admin-dashboard.html';
    } else if (role === 'teacher') {
      window.location.href = 'teacher-dashboard.html';
    } else {
      window.location.href = 'student-dashboard.html';
    }
  } else {
    alert('Please enter email and password.');
  }
}

// Check login status on dashboard pages
function checkAuth(requiredRole) {
  const role = localStorage.getItem('userRole');
  if (role !== requiredRole) {
    alert('Access denied. Please login.');
    window.location.href = 'login.html';
  }
}

// Logout
function logout() {
  localStorage.removeItem('userRole');
  localStorage.removeItem('userEmail');
  window.location.href = 'index.html';
}