function isLoggedIn() {
    return !!localStorage.getItem('token');
  }
  
  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  }
  
  function setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }
  
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  }
  
  function updateAuthNav() {
    const link = document.getElementById('auth-link');
    if (!link || !isLoggedIn()) return;
  
    const user = getUser();
    const firstName = user && user.name ? user.name.split(' ')[0] : '';
    link.textContent = firstName ? `Logout (${firstName})` : 'Logout';
    link.href = '#';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
    if (!document.getElementById('orders-link')) {
        const ordersLink = document.createElement('a');
        ordersLink.href = 'orders.html';
        ordersLink.id = 'orders-link';
        ordersLink.textContent = 'My Orders';
        link.parentNode.insertBefore(ordersLink, link);
      }
  }
  
  document.addEventListener('DOMContentLoaded', updateAuthNav);