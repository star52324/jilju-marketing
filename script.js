const container = document.getElementById('scrollContainer');
const panels = Array.from(document.querySelectorAll('.panel'));
const dots = Array.from(document.querySelectorAll('.dot'));
const progressFill = document.querySelector('.progress-fill');

function scrollToPanel(id) {
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}

document.querySelectorAll('[data-target]').forEach(el => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToPanel(el.dataset.target);
  });
});

// Highlight active dot + progress bar via IntersectionObserver
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      dots.forEach(d => d.classList.toggle('active', d.dataset.target === id));
      const index = panels.findIndex(p => p.id === id);
      progressFill.style.width = `${((index + 1) / panels.length) * 100}%`;
    }
  });
}, { threshold: 0.6 });

panels.forEach(p => observer.observe(p));

// Keyboard navigation: one section per press
let isScrolling = false;
window.addEventListener('keydown', (e) => {
  if (isScrolling) return;
  const activeIndex = panels.findIndex(p => p.id === dots.find(d => d.classList.contains('active'))?.dataset.target);
  if (e.key === 'ArrowDown' || e.key === 'PageDown') {
    e.preventDefault();
    const next = panels[Math.min(activeIndex + 1, panels.length - 1)];
    isScrolling = true;
    scrollToPanel(next.id);
    setTimeout(() => isScrolling = false, 500);
  } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
    e.preventDefault();
    const prev = panels[Math.max(activeIndex - 1, 0)];
    isScrolling = true;
    scrollToPanel(prev.id);
    setTimeout(() => isScrolling = false, 500);
  }
});

// Count-up animation for stats when results section is visible
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-count]').forEach(el => {
        const target = parseFloat(el.dataset.count);
        const decimal = parseInt(el.dataset.decimal || '0');
        let current = 0;
        const step = target / 40;
        const tick = () => {
          current += step;
          if (current >= target) {
            el.textContent = target.toFixed(decimal);
          } else {
            el.textContent = current.toFixed(decimal);
            requestAnimationFrame(tick);
          }
        };
        tick();
      });
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const resultsSection = document.getElementById('results');
if (resultsSection) statObserver.observe(resultsSection);

// Contact form: simple front-end confirmation (no backend wired yet)
const form = document.getElementById('contactForm');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  form.innerHTML = '<p style="font-size:18px;font-weight:600;">감사합니다! 담당자가 곧 연락드리겠습니다.</p>';
});
