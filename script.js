const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const backToTop = document.querySelector('.back-to-top');
const toast = document.querySelector('#toast');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const readSavedTheme = () => {
  try {
    return localStorage.getItem('monish-portfolio-theme');
  } catch {
    return null;
  }
};

const applyTheme = (theme) => {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  themeButton.innerHTML = theme === 'dark'
    ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#080d18' : '#f6f8fb';
};

applyTheme(readSavedTheme() === 'light' ? 'light' : 'dark');

themeButton.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  try {
    localStorage.setItem('monish-portfolio-theme', nextTheme);
  } catch {
    showToast('Theme changed for this visit. Browser storage is unavailable.');
  }
});

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
  menuButton.innerHTML = isOpen
    ? '<i class="fa-solid fa-bars" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
  navLinks.classList.toggle('is-open', !isOpen);
});

navLinks.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation menu');
  menuButton.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  navLinks.classList.remove('is-open');
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

document.querySelectorAll('.placeholder-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showToast(link.dataset.message || 'This link will be updated soon.');
  });
});

document.querySelectorAll('.infosys-logo img').forEach((logo) => {
  logo.addEventListener('error', () => logo.closest('.infosys-logo').classList.add('is-fallback'));
});

const projectFilterButtons = document.querySelectorAll('[data-filter]');
const projectGroups = document.querySelectorAll('[data-project-group]');
projectFilterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedFilter = button.dataset.filter;
    projectFilterButtons.forEach((filterButton) => {
      filterButton.setAttribute('aria-pressed', String(filterButton === button));
    });
    projectGroups.forEach((group) => {
      group.hidden = selectedFilter !== 'all' && group.dataset.projectGroup !== selectedFilter;
    });
  });
});

const heroFocusCopy = document.querySelector('#hero-focus-copy');
const heroFocusMessages = {
  build: 'Build with purpose. Make good ideas useful.',
  create: 'Create, share, and bring others along.',
  grow: 'Stay curious. Keep learning. Keep moving.'
};
document.querySelectorAll('[data-hero-focus]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-hero-focus]').forEach((focusButton) => {
      focusButton.setAttribute('aria-pressed', String(focusButton === button));
    });
    heroFocusCopy.textContent = heroFocusMessages[button.dataset.heroFocus];
  });
});

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

const sectionLinks = [...document.querySelectorAll('.nav-link')];
const observedSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window) {
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  observedSections.forEach((section) => activeObserver.observe(section));
}

const onScroll = () => backToTop.classList.toggle('is-visible', window.scrollY > 500);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' }));

const typedWords = ['intelligent systems', 'useful applications', 'data-driven ideas', 'better user experiences'];
const typingTarget = document.querySelector('.typing-text');
let wordIndex = 0;
let characterIndex = typedWords[0].length;
let deleting = true;
function typeNext() {
  if (reducedMotion || !typingTarget) return;
  const currentWord = typedWords[wordIndex];
  characterIndex += deleting ? -1 : 1;
  typingTarget.textContent = currentWord.slice(0, characterIndex);
  let delay = deleting ? 48 : 82;
  if (characterIndex <= 0) {
    deleting = false;
    wordIndex = (wordIndex + 1) % typedWords.length;
    delay = 360;
  } else if (characterIndex >= typedWords[wordIndex].length) {
    deleting = true;
    delay = 1450;
  }
  window.setTimeout(typeNext, delay);
}
if (!reducedMotion) window.setTimeout(typeNext, 1700);

const countElements = document.querySelectorAll('[data-count]');
function animateCounter(element) {
  const target = Number(element.dataset.count);
  const duration = 900;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
    if (progress < 1) window.requestAnimationFrame(update);
  };
  window.requestAnimationFrame(update);
}

if ('IntersectionObserver' in window && !reducedMotion) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.65 });
  countElements.forEach((element) => counterObserver.observe(element));
} else {
  countElements.forEach((element) => { element.textContent = element.dataset.count; });
}

const projectDetails = {
  agent: {
    category: 'CURRENT BUILD / AGENTIC AI',
    title: 'AI Agent',
    description: 'Currently building an AI agent and exploring practical agentic AI workflows. More project details will be added as the build develops.',
    features: ['Agentic AI exploration', 'Generative AI workflows', 'Project details and links to follow as the build develops'],
    technologies: ['Agentic AI', 'Generative AI', 'Python']
  },
  student: {
    category: 'WEB APPLICATION / PHP + BOOTSTRAP',
    title: 'Student Management System',
    description: 'A user-friendly software solution for educational institutions, bringing core academic administration into one responsive interface.',
    features: ['Student enrollment management', 'Attendance tracking and academic progress monitoring', 'Responsive interface for students, faculty, and administrators', 'Centralized institutional data management'],
    technologies: ['PHP', 'HTML', 'CSS', 'JavaScript', 'Bootstrap']
  },
  password: {
    category: 'CYBERSECURITY / FLASK + PYTHON',
    title: 'Image-Based Graphical Password Authentication System',
    description: 'An authentication system concept in which users create and enter a password by selecting predefined points on an image.',
    features: ['Image-based password creation', 'Coordinate-based authentication flow', 'Flask-powered web application', 'Alternative interaction model to text passwords'],
    technologies: ['Python', 'Flask', 'HTML', 'CSS', 'JavaScript']
  },
  chatbot: {
    category: 'MACHINE LEARNING / NLP',
    title: 'Symptom Checker Chatbot',
    description: 'A conversational prototype that collects symptom information and presents general information about possible conditions and nearby medical centers.',
    features: ['Conversational chatbot interface', 'Symptom collection', 'RNN-based natural-language understanding', 'Condition-related general information'],
    technologies: ['Python', 'RNN', 'Machine Learning', 'NLP'],
    disclaimer: 'Educational project only. It does not diagnose conditions or replace professional medical advice.'
  },
  mental: {
    category: 'DATA SCIENCE / REGRESSION',
    title: 'Mental Health Tracker',
    description: 'A machine-learning application exploring mental-health outcomes using collected data, data preprocessing, and regression algorithms.',
    features: ['Data collection and preprocessing', 'Regression-based analysis', 'Machine-learning prediction', 'Model result evaluation'],
    technologies: ['Python', 'Machine Learning', 'Regression Algorithms'],
    disclaimer: 'For educational and research purposes only; not a clinical assessment tool.'
  },
  superstore: {
    category: 'ANALYTICS / PYTHON + POWER BI',
    title: 'Superstore Analysis',
    description: 'A retail dataset analysis of sales, orders, customers, and products, with visual reporting to surface useful business trends.',
    features: ['Sales, customer, and product performance analysis', 'Business trend identification', 'Interactive Power BI dashboards', 'Data-driven insights'],
    technologies: ['Python', 'Jupyter Notebook', 'Power BI']
  }
};

const projectDialog = document.querySelector('#project-dialog');
const dialogClose = projectDialog.querySelector('.dialog-close');
document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => {
    const project = projectDetails[button.dataset.project];
    if (!project) return;
    document.querySelector('#dialog-category').textContent = project.category;
    document.querySelector('#dialog-title').textContent = project.title;
    document.querySelector('#dialog-description').textContent = project.description;
    document.querySelector('#dialog-features').replaceChildren(...project.features.map((feature) => {
      const item = document.createElement('li');
      item.textContent = feature;
      return item;
    }));
    document.querySelector('#dialog-tags').replaceChildren(...project.technologies.map((technology) => {
      const tag = document.createElement('span');
      tag.textContent = technology;
      return tag;
    }));
    const disclaimer = document.querySelector('#dialog-disclaimer');
    disclaimer.textContent = project.disclaimer || '';
    disclaimer.hidden = !project.disclaimer;
    projectDialog.showModal();
  });
});
dialogClose.addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('click', (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

document.querySelector('#contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const name = String(formData.get('name')).trim();
  const email = String(formData.get('email')).trim();
  const subject = String(formData.get('subject')).trim();
  const message = String(formData.get('message')).trim();
  const body = `From: ${name} (${email})\n\n${message}`;
  document.querySelector('#form-status').textContent = 'Opening your email app to send this message.';
  window.location.href = `mailto:monisharunagiri@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.querySelector('#current-year').textContent = String(new Date().getFullYear());