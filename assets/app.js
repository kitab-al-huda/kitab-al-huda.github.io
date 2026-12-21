// ====== Scroll Animations ======
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// Sticky nav appears once scrolled past the hero
const stickyNav = document.getElementById('stickyNav');
const heroSection = document.querySelector('.hero');
window.addEventListener('scroll', () => {
  if (!stickyNav) return;
  const pastHero = heroSection
    ? heroSection.getBoundingClientRect().bottom <= 0
    : window.scrollY > 400;
  stickyNav.classList.toggle('visible', pastHero);
}, { passive: true });

// ====== Carousel ======
const carousel = document.getElementById('carousel');
const prevBtn = document.querySelector('.carousel-prev');
const nextBtn = document.querySelector('.carousel-next');
const dotsContainer = document.getElementById('carouselDots');
const slides = carousel.querySelectorAll('.carousel-slide');
let currentIndex = 0;

slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', 'الشريحة ' + (i + 1));
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});

function goToSlide(index) {
  currentIndex = Math.max(0, Math.min(index, slides.length - 1));
  carousel.scrollTo({
    left: slides[currentIndex].offsetLeft - carousel.offsetLeft,
    behavior: 'smooth'
  });
  dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentIndex);
  });
}

function updateDotsFromScroll() {
  const center = carousel.scrollLeft + carousel.offsetWidth / 2;
  let closest = 0;
  let minDist = Infinity;
  slides.forEach((slide, i) => {
    const dist = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - carousel.offsetLeft - center);
    if (dist < minDist) { minDist = dist; closest = i; }
  });
  if (closest !== currentIndex) {
    currentIndex = closest;
    dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentIndex);
    });
  }
}

let scrollTimeout;
carousel.addEventListener('scroll', () => {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(updateDotsFromScroll, 80);
});

prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

// Keyboard nav for carousel
carousel.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') goToSlide(currentIndex + 1);
  if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1);
});

// ====== Lightbox ======
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
let lbIndex = 0;

document.querySelectorAll('.phone-frame img').forEach((img, i) => {
  img.addEventListener('click', () => openLightbox(i));
  img.setAttribute('tabindex', '0');
  img.setAttribute('role', 'button');
  img.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openLightbox(i);
  });
});

function openLightbox(index) {
  lbIndex = index;
  const slide = slides[index];
  const img = slide.querySelector('img');
  const label = slide.querySelector('.slide-label');
  lightboxImg.src = img.getAttribute('src').replace('.jpg', '-1200w.jpg');
  lightboxCaption.textContent = label ? label.textContent : '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function navigateLightbox(dir) {
  lbIndex = (lbIndex + dir + slides.length) % slides.length;
  openLightbox(lbIndex);
}

document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
document.querySelector('.lightbox-prev').addEventListener('click', () => navigateLightbox(-1));
document.querySelector('.lightbox-next').addEventListener('click', () => navigateLightbox(1));

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});

// ====== GitHub API: fetch latest release APK ======
(function fetchLatestApk() {
  const apkLink = document.getElementById('directApkLink');
  const apkCaption = document.getElementById('apkCaption');
  const fallbackUrl = 'https://github.com/kitab-al-huda/kitab-al-huda/releases/latest';
  if (!apkLink || !apkCaption) return;

  function formatFileSize(bytes) {
    if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return '';
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    if (bytes >= 1024) return Math.round(bytes / 1024) + ' KB';
    return bytes + ' B';
  }

  fetch('https://api.github.com/repos/kitab-al-huda/kitab-al-huda/releases/latest')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(data => {
      const assets = data.assets || [];
      let apk = null;
      for (let i = 0; i < assets.length; i++) {
        if (typeof assets[i].name === 'string' && assets[i].name.endsWith('.apk')) {
          apk = assets[i];
          break;
        }
      }
      if (apk && apk.browser_download_url) {
        apkLink.href = apk.browser_download_url;
        const tag = data.tag_name || 'متاح';
        const sizeLabel = formatFileSize(apk.size);
        apkCaption.textContent = sizeLabel
          ? 'آخر إصدار: ' + tag + ' (' + sizeLabel + ')'
          : 'آخر إصدار: ' + tag;
      } else {
        throw new Error('No .apk in latest release');
      }
    })
    .catch(err => {
      console.warn('GitHub API fallback:', err.message);
      apkLink.href = fallbackUrl;
      apkCaption.textContent = 'انتقل إلى صفحة الإصدارات ←';
    });
})();
