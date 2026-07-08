export function showToast(message, duration = 3000) {
  const id = 'app-toast';
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.position = 'fixed';
    el.style.right = '1rem';
    el.style.top = '1rem';
    el.style.background = 'rgba(0,0,0,0.8)';
    el.style.color = 'white';
    el.style.padding = '0.6rem 1rem';
    el.style.borderRadius = '6px';
    el.style.zIndex = 9999;
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.opacity = '1';
  setTimeout(() => {
    el.style.transition = 'opacity 400ms';
    el.style.opacity = '0';
  }, duration - 400);
}

export default showToast;
