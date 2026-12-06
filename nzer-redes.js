(() => {
  const tray = document.querySelector('.nzer-social-float');
  if (!tray) return;
  const trigger = tray.querySelector('summary');
  document.addEventListener('click', (event) => {
    if (tray.open && !tray.contains(event.target)) {
      if (tray.contains(document.activeElement)) trigger.focus({preventScroll:true});
      tray.open = false;
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !tray.open) return;
    if (document.querySelector('dialog[open]')) return;
    tray.open = false;
    trigger.focus({preventScroll:true});
  });
})();