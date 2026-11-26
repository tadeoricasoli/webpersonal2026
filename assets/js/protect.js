// Deshabilitar clic derecho
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  // Deshabilitar teclas comunes del inspector
 document.addEventListener('keydown', function (e) {
  const key = e.key.toLowerCase();

  if (
    e.key === 'F12' || // F12
    (e.ctrlKey && e.shiftKey && ['i','j','c','k','s','h','e','f'].includes(key)) || // Ctrl+Shift+ combinaciones comunes
    (e.ctrlKey && (key === 'u' || key === 'p' || key === 's')) || // Ctrl+U/P/S
    (e.ctrlKey && e.altKey && key === 'i') // Ctrl+Alt+I
  ) {
    e.preventDefault();
    if (window.ptAlert) ptAlert({ icon: 'error', title: 'Not available', text: 'Access to developer tools and source code viewing is disabled.' });
  }
});
