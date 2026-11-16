
const reducido = matchMedia('(prefers-reduced-motion: reduce)');
const ESCALON = 80;
const MAX_ESCALONES = 5;

let observador = null;

function crearObservador() {
  return new IntersectionObserver((entradas) => {
    const visibles = entradas.filter((e) => e.isIntersecting);
    visibles.forEach((entrada, i) => {
      const el = entrada.target;
      el.style.setProperty('--retraso-r', `${Math.min(i, MAX_ESCALONES) * ESCALON}ms`);
      el.classList.add('visible');
      observador.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
}

export function revelar(elementos) {
  if (reducido.matches || !('IntersectionObserver' in window)) return;
  observador ??= crearObservador();
  for (const el of elementos) {
    if (el.getBoundingClientRect().top < window.innerHeight) continue;
    el.classList.add('revelar');
    observador.observe(el);
  }
}

export function iniciarRevelado() {
  revelar(document.querySelectorAll('[data-revelar]'));
}
