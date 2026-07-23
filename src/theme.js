(function () {
  function applyTheme(theme) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = normalized;
    localStorage.setItem('toolsnap-theme', normalized);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.textContent = normalized === 'dark' ? '浅色主题' : '深色主题';
    });
  }

  var saved = localStorage.getItem('toolsnap-theme') || 'light';
  applyTheme(saved);

  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-theme-toggle]');
    if (!target) return;
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
})();
