(() => {
  const slides = [...document.querySelectorAll('.slide')];
  let currentSlide = 0;
  let exporting = false;

  const counter = document.getElementById('counter');
  const pdfButton = document.getElementById('exportPdf');
  const pptxButton = document.getElementById('exportPptx');
  const overlay = document.getElementById('exportOverlay');
  const closeButton = document.getElementById('exportClose');
  const exportTitle = document.getElementById('exportTitle');
  const exportMessage = document.getElementById('exportMessage');
  const exportStatus = document.getElementById('exportStatus');
  const exportPercent = document.getElementById('exportPercent');
  const exportProgress = document.getElementById('exportProgress');
  const progressTrack = document.getElementById('exportProgressTrack');
  const exportSteps = [...document.querySelectorAll('[data-export-step]')];
  const exportFiletag = document.querySelector('.export-filetag');

  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  function showSlide(n) {
    currentSlide = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((slide, index) => slide.classList.toggle('active', index === currentSlide));
    counter.textContent = String(currentSlide + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  }

  function openExportOverlay(kind) {
    exportFiletag.textContent = kind === 'pptx' ? 'PPTX' : 'PDF';
    exportTitle.textContent = kind === 'pptx' ? 'در حال ساخت پاورپوینت' : 'در حال ساخت PDF تصویری';
    exportMessage.textContent = kind === 'pptx'
      ? '۳۰ اسلاید با همان ظاهر نسخه وب، به تصویر باکیفیت تبدیل می‌شوند.'
      : 'تمام ۳۰ اسلاید با نسبت تصویر ۱۶:۹ در فایل PDF قرار می‌گیرند.';
    closeButton.hidden = true;
    exportProgress.style.background = '';
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    setExportProgress(null, 'در حال آماده‌سازی ابزارها…', 'render');
  }

  function closeExportOverlay() {
    if (exporting) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function setExportProgress(value, status, stage) {
    exportStatus.textContent = status;
    exportSteps.forEach(step => {
      const order = ['render', 'package', 'complete'].indexOf(step.dataset.exportStep);
      const activeOrder = ['render', 'package', 'complete'].indexOf(stage);
      step.classList.toggle('is-active', order === activeOrder);
      step.classList.toggle('is-done', order < activeOrder);
    });
    if (value === null) {
      exportPercent.textContent = '…';
      progressTrack.removeAttribute('aria-valuenow');
      exportProgress.classList.add('is-indeterminate');
      exportProgress.style.width = '38%';
    } else {
      const percent = Math.max(0, Math.min(100, Math.round(value)));
      exportPercent.textContent = percent + '%';
      progressTrack.setAttribute('aria-valuenow', String(percent));
      exportProgress.classList.remove('is-indeterminate');
      exportProgress.style.width = percent + '%';
    }
  }

  function completeExport(message) {
    exportTitle.textContent = 'فایل آماده شد';
    exportMessage.textContent = message;
    setExportProgress(100, 'ساخت فایل با موفقیت تمام شد', 'complete');
    closeButton.hidden = false;
  }

  function failExport(message) {
    exportTitle.textContent = 'ساخت فایل انجام نشد';
    exportMessage.textContent = message;
    exportStatus.textContent = 'خطا در آماده‌سازی';
    exportPercent.textContent = '!';
    exportProgress.classList.remove('is-indeterminate');
    exportProgress.style.width = '100%';
    exportProgress.style.background = '#e4513d';
    closeButton.hidden = false;
  }

  function setButtonsDisabled(disabled) {
    pdfButton.disabled = disabled;
    pptxButton.disabled = disabled;
  }

  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error('بارگذاری کتابخانه انجام نشد.'));
      };
      document.head.appendChild(script);
    });
  }

  async function ensurePdfLibrary() {
    if (typeof window.html2pdf === 'function') return;
    await loadScript('./vendor/html2pdf.bundle.min.js');
    if (typeof window.html2pdf !== 'function') throw new Error('کتابخانه تبدیل اسلاید به تصویر بارگذاری نشد.');
  }

  async function ensurePptxLibrary() {
    if (typeof window.PptxGenJS === 'function' || typeof window.pptxgen === 'function') return;
    const sources = [
      './vendor/pptxgen.bundle.js',
      'https://cdn.jsdelivr.net/gh/gitbrent/pptxgenjs@v4.0.1/dist/pptxgen.bundle.js'
    ];
    let lastError;
    for (const source of sources) {
      try {
        await loadScript(source);
        if (typeof window.PptxGenJS === 'function' || typeof window.pptxgen === 'function') return;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError || new Error('کتابخانه ساخت PowerPoint در دسترس نیست.');
  }

  function createExportRoot(id) {
    const root = document.createElement('div');
    root.id = id;
    root.style.cssText = 'position:fixed;left:0;top:0;width:1536px;z-index:-1;opacity:0;pointer-events:none;background:#f1eee5;';
    document.body.appendChild(root);
    return root;
  }

  function createCaptureOptions(rootId) {
    return {
      margin: 0,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#f1eee5',
        logging: false,
        windowWidth: 1536,
        windowHeight: 864,
        scrollX: 0,
        scrollY: 0,
        onclone: async doc => {
          const root = doc.getElementById(rootId);
          if (root) {
            root.style.setProperty('opacity', '1', 'important');
            root.style.setProperty('visibility', 'visible', 'important');
            root.style.setProperty('position', 'static', 'important');
            root.style.setProperty('z-index', '1', 'important');
            root.style.setProperty('width', '1536px', 'important');
            root.style.setProperty('left', '0', 'important');
            root.style.setProperty('top', '0', 'important');
          }
          doc.documentElement.style.width = '1536px';
          doc.body.style.width = '1536px';
          if (doc.fonts) {
            await Promise.all([
              doc.fonts.load('700 34px "Noto Naskh Arabic"', 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'),
              doc.fonts.load('800 26px Vazirmatn', 'آرتین بموئی زوج زهرا پرویزی'),
              doc.fonts.load('800 68px Vazirmatn'),
              doc.fonts.load('800 50px Vazirmatn'),
              doc.fonts.load('400 22px Vazirmatn')
            ]);
            await doc.fonts.ready;
            if (!doc.fonts.check('700 34px "Noto Naskh Arabic"', 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ')) {
              throw new Error('فونت عربی اسلاید اول بارگذاری نشده است.');
            }
            if (!doc.fonts.check('800 26px Vazirmatn', 'آرتین بموئی زوج زهرا پرویزی')) {
              throw new Error('فونت فارسی اسلاید اول بارگذاری نشده است.');
            }
            await new Promise(resolve => setTimeout(resolve, 250));
          }
        }
      },
      jsPDF: { unit: 'in', format: [16, 9], orientation: 'landscape', compress: true },
      pagebreak: { mode: ['css', 'legacy'] }
    };
  }

  function createExportPage(slide, index) {
    const page = slide.cloneNode(true);
    page.classList.add('active');
    page.id = 'export-page-' + index;
    page.style.setProperty('display', 'flex', 'important');
    page.style.setProperty('width', '1536px', 'important');
    page.style.setProperty('height', '864px', 'important');
    page.style.setProperty('min-height', '0', 'important');
    page.style.setProperty('max-width', 'none', 'important');
    page.style.setProperty('aspect-ratio', 'auto', 'important');
    page.style.setProperty('margin', '0', 'important');
    page.style.setProperty('padding', '5.2% 6%', 'important');
    page.style.setProperty('border', '0', 'important');
    page.style.setProperty('box-shadow', 'none', 'important');
    page.style.setProperty('position', 'relative', 'important');
    return page;
  }

  async function captureSlide(slide, index, root, options) {
    const page = createExportPage(slide, index);
    root.replaceChildren(page);
    await new Promise(resolve => requestAnimationFrame(() => resolve()));
    const worker = window.html2pdf().set(options).from(page).toCanvas();
    return worker.get('canvas');
  }

  async function exportPdf() {
    if (exporting) return;
    exporting = true;
    setButtonsDisabled(true);
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const images = [...document.querySelectorAll('.slide img')];
      await Promise.all(images.map(img => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
      // Native browser printing preserves selectable text, vector SVGs and active links.
      // The print stylesheet defines an exact 16:9 page for every slide.
      window.print();
    } catch (error) {
      console.error('PDF print preparation failed:', error);
      alert('آماده‌سازی چاپ PDF انجام نشد. دوباره تلاش کنید.');
    } finally {
      exporting = false;
      setButtonsDisabled(false);
    }
  }

  async function exportPptx() {
    if (exporting) return;
    exporting = true;
    setButtonsDisabled(true);
    openExportOverlay('pptx');
    const root = createExportRoot('pptx-export-root');
    try {
      await Promise.all([ensurePdfLibrary(), ensurePptxLibrary()]);
      await document.fonts.ready;

      const PptxConstructor = window.PptxGenJS || window.pptxgen;
      if (typeof PptxConstructor !== 'function') throw new Error('سازنده فایل PowerPoint در دسترس نیست.');

      const pptx = new PptxConstructor();
      pptx.layout = 'LAYOUT_WIDE';
      pptx.author = 'Artin Bamooei Zowj';
      pptx.subject = 'ارائه دانشگاهی Git و GitHub';
      pptx.title = 'Git × GitHub — از تغییر تا همکاری';
      pptx.lang = 'fa-IR';

      const options = createCaptureOptions('pptx-export-root');
      for (let index = 0; index < slides.length; index++) {
        setExportProgress(((index + 1) / slides.length) * 88, 'تبدیل اسلاید ' + (index + 1) + ' از ' + slides.length, 'render');
        const canvas = await captureSlide(slides[index], index, root, options);
        const imageData = canvas.toDataURL('image/jpeg', 0.95);
        const pptSlide = pptx.addSlide();
        pptSlide.addImage({ data: imageData, x: 0, y: 0, w: 13.333333, h: 7.5 });
        canvas.width = 1;
        canvas.height = 1;
      }

      if (pptx._slides && pptx._slides.length !== slides.length) {
        throw new Error('تعداد اسلایدهای PowerPoint با نسخه وب مطابقت ندارد.');
      }
      setExportProgress(null, 'در حال بسته‌بندی و فشرده‌سازی فایل PowerPoint…', 'package');
      await pptx.writeFile({
        fileName: 'Git-and-GitHub-Presentation.pptx',
        compression: true
      });
      completeExport('دانلود PowerPoint سی‌اسلایدی آغاز شد. هر اسلاید یک تصویر تمام‌صفحه و باکیفیت است.');
      await delay(1100);
      closeExportOverlay();
    } catch (error) {
      console.error('PowerPoint export failed:', error);
      failExport('ساخت PowerPoint کامل نشد. برای بارگذاری کتابخانه به اتصال اینترنت نیاز است؛ سپس دوباره تلاش کنید.');
    } finally {
      root.remove();
      exporting = false;
      setButtonsDisabled(false);
    }
  }

  document.getElementById('prev').addEventListener('click', () => showSlide(currentSlide - 1));
  document.getElementById('next').addEventListener('click', () => showSlide(currentSlide + 1));
  pdfButton.addEventListener('click', exportPdf);
  pptxButton.addEventListener('click', exportPptx);
  closeButton.addEventListener('click', closeExportOverlay);
  overlay.addEventListener('click', event => {
    if (event.target === overlay) closeExportOverlay();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeExportOverlay();
      return;
    }
    if (exporting || overlay.classList.contains('is-open')) return;
    if (event.key === 'ArrowLeft') showSlide(currentSlide + 1);
    if (event.key === 'ArrowRight') showSlide(currentSlide - 1);
    if (event.key === 'Home') showSlide(0);
    if (event.key === 'End') showSlide(slides.length - 1);
  });
})();