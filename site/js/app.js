// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

(function () {
  'use strict';
  var API = 'https://api.github.com/repos/Ultra-Cube/Ultra-AI/releases';
  var T = {
    en: {
      skip: 'Skip to content',
      nav_features: 'Features',
      nav_shots: 'Screenshots',
      nav_arch: 'Architecture',
      nav_dl: 'Downloads',
      nav_pkg: 'Packages',
      nav_qs: 'Quick start',
      nav_docs: 'Docs',
      nav_log: 'Changelog',
      logo_alt: 'Ultra AI logo',
      tagline:
        'One control plane for your agents, models and automation. Self-hosted, policy-governed and built on open tools.',
      cta_dl: 'Download',
      cta_qs: 'Quick start',
      about_h: 'What it is',
      about_p:
        'Ultra AI wraps Open WebUI with a control panel that manages your whole AI stack: agent teams, model routing, workflow automation, policies and memory. One core API ties the pieces together, so you run local and cloud models, hand work to agents and watch the system from a single place.',
      feat_h: 'Key features',
      f1_t: 'Open WebUI control panel',
      f1_d: 'A launchpad, dashboard, models, skills and settings injected into Open WebUI.',
      f2_t: 'Brain-Stack 3D / map',
      f2_d: 'Explore every service and engine as an interactive map or a 3D graph.',
      f3_t: 'Agent teams on Hermes',
      f3_d: 'Define teams of agents with roles and profiles, run on the Hermes runtime.',
      f4_t: 'OmniRoute model routing',
      f4_d: 'Route requests across providers and local models with fallbacks and budgets.',
      f5_t: 'n8n automation',
      f5_d: 'Generated workflows import into n8n to connect agents with your tools.',
      f6_t: 'Policy engine',
      f6_d: 'Central rules decide which agents, tools and models may run, with an audit trail.',
      f7_t: 'Cortex memory viz',
      f7_d: 'See what the system remembers as a navigable memory graph.',
      f8_t: 'Desktop app + VS Code',
      f8_d: 'A Windows desktop launcher and a VS Code extension bring Ultra AI to your workstation.',
      shots_h: 'Screenshots',
      shots_p: 'Select an image to open it full size.',
      s01: 'Chat home',
      s02: 'Launchpad',
      s03: 'Dashboard',
      s04: 'Services and engines',
      s05: 'Agent OS',
      s06: 'Models',
      s07: 'Skills',
      s08: 'Brain-Stack map',
      s09: 'Brain-Stack 3D',
      s10: 'Hermes agent teams',
      s11: 'Hermes dashboard',
      s12: 'Customers',
      s13: 'Settings',
      s14: 'Cortex memory visualisation',
      arch_h: 'Architecture',
      arch_p:
        'Open WebUI is the front door. The core API brokers every request to the agent runtime, the model router, the automation engine and local models.',
      dl_h: 'Downloads',
      dl_loading: 'Loading the latest release…',
      dl_fallback:
        'Get the installer, VS Code extension, packages, checksums and SBOM from the latest release:',
      dl_all: 'All assets on GitHub Releases',
      dl_latest: 'Latest release',
      dl_failed: 'Could not load live release data. Use the links below.',
      g_desktop: 'Desktop installer',
      g_vsix: 'VS Code extension',
      g_pkgs: 'Packages',
      g_sums: 'Checksums and SBOM',
      pkg_h: 'Packages',
      pkg_npm: 'npm (GitHub Packages)',
      pkg_npm_p:
        'Packages are published under the @ultra-cube scope. Add this to your .npmrc, using a token with read:packages.',
      pkg_docker: 'Docker image',
      pkg_docker_p: 'Open WebUI with the Ultra AI control panel preloaded.',
      qs_h: 'Quick start',
      qs_p: 'On Windows, run the stack inside WSL. This starts Hermes, core-api and the frontend.',
      qs_status: 'Check status with',
      docs_h: 'Documentation',
      doc_rel: 'Release packaging',
      doc_api: 'API catalogue',
      doc_phase: 'Phase status',
      log_h: 'Changelog',
      log_loading: 'Loading releases…',
      log_all: 'All releases',
      log_failed: 'Could not load releases. See the full list on GitHub.',
      rights: 'All rights reserved.',
      f_proj: 'Project',
      f_prop: 'Proprietary AI Platform',
      f_dev: 'Developer',
      f_team: 'Team',
      f_org: 'GitHub organisation',
    },
    ar: {
      skip: 'تخطَّ إلى المحتوى',
      nav_features: 'المزايا',
      nav_shots: 'لقطات الشاشة',
      nav_arch: 'البنية',
      nav_dl: 'التنزيلات',
      nav_pkg: 'الحزم',
      nav_qs: 'بدء سريع',
      nav_docs: 'الوثائق',
      nav_log: 'سجل التغييرات',
      logo_alt: 'شعار Ultra AI',
      tagline:
        'لوحة تحكم واحدة لوكلائك ونماذجك وأتمتتك. استضافة ذاتية، تحكمها السياسات، ومبنية على أدوات مفتوحة.',
      cta_dl: 'تنزيل',
      cta_qs: 'بدء سريع',
      about_h: 'ما هو Ultra AI',
      about_p:
        'يغلّف Ultra AI منصة Open WebUI بلوحة تحكم تدير كامل بنيتك للذكاء الاصطناعي: فرق الوكلاء، وتوجيه النماذج، وأتمتة سير العمل، والسياسات، والذاكرة. تربط واجهة core API واحدة هذه المكونات، فتشغّل نماذج محلية وسحابية، وتسند المهام إلى الوكلاء، وتراقب النظام من مكان واحد.',
      feat_h: 'أبرز المزايا',
      f1_t: 'لوحة تحكم Open WebUI',
      f1_d: 'منصة إطلاق ولوحة معلومات ونماذج ومهارات وإعدادات مدمجة داخل Open WebUI.',
      f2_t: 'Brain-Stack ثلاثي الأبعاد / خريطة',
      f2_d: 'استكشف كل خدمة ومحرك على خريطة تفاعلية أو رسم ثلاثي الأبعاد.',
      f3_t: 'فرق الوكلاء على Hermes',
      f3_d: 'عرّف فرقًا من الوكلاء بأدوار وملفات تعريف، وشغّلها على بيئة Hermes.',
      f4_t: 'توجيه النماذج عبر OmniRoute',
      f4_d: 'وجّه الطلبات بين المزوّدين والنماذج المحلية مع بدائل احتياطية وميزانيات.',
      f5_t: 'أتمتة n8n',
      f5_d: 'تُستورد سير العمل المولّدة إلى n8n لربط الوكلاء بأدواتك.',
      f6_t: 'محرك السياسات',
      f6_d: 'قواعد مركزية تحدد أي الوكلاء والأدوات والنماذج يُسمح بتشغيلها، مع سجل تدقيق.',
      f7_t: 'عرض ذاكرة Cortex',
      f7_d: 'اطّلع على ما يتذكره النظام في رسم ذاكرة قابل للتصفح.',
      f8_t: 'تطبيق سطح المكتب + VS Code',
      f8_d: 'مشغّل لسطح مكتب ويندوز وإضافة VS Code يجلبان Ultra AI إلى جهازك.',
      shots_h: 'لقطات الشاشة',
      shots_p: 'اختر صورة لفتحها بالحجم الكامل.',
      s01: 'الصفحة الرئيسية للدردشة',
      s02: 'منصة الإطلاق',
      s03: 'لوحة المعلومات',
      s04: 'الخدمات والمحركات',
      s05: 'نظام الوكلاء',
      s06: 'النماذج',
      s07: 'المهارات',
      s08: 'خريطة Brain-Stack',
      s09: 'Brain-Stack ثلاثي الأبعاد',
      s10: 'فرق وكلاء Hermes',
      s11: 'لوحة Hermes',
      s12: 'العملاء',
      s13: 'الإعدادات',
      s14: 'عرض ذاكرة Cortex',
      arch_h: 'البنية',
      arch_p:
        'Open WebUI هو الواجهة الأمامية. تنقل core API كل طلب إلى بيئة الوكلاء وموجّه النماذج ومحرك الأتمتة والنماذج المحلية.',
      dl_h: 'التنزيلات',
      dl_loading: 'جارٍ تحميل أحدث إصدار…',
      dl_fallback:
        'احصل على المثبّت وإضافة VS Code والحزم وملفات التحقق وSBOM من أحدث إصدار:',
      dl_all: 'كل الملفات في إصدارات GitHub',
      dl_latest: 'أحدث إصدار',
      dl_failed: 'تعذّر تحميل بيانات الإصدار. استخدم الروابط أدناه.',
      g_desktop: 'مثبّت سطح المكتب',
      g_vsix: 'إضافة VS Code',
      g_pkgs: 'الحزم',
      g_sums: 'ملفات التحقق وSBOM',
      pkg_h: 'الحزم',
      pkg_npm: 'npm (حزم GitHub)',
      pkg_npm_p:
        'تُنشر الحزم تحت النطاق @ultra-cube. أضف هذا إلى ملف .npmrc باستخدام رمز يملك صلاحية read:packages.',
      pkg_docker: 'صورة Docker',
      pkg_docker_p: 'Open WebUI مع لوحة تحكم Ultra AI محمّلة مسبقًا.',
      qs_h: 'بدء سريع',
      qs_p: 'على ويندوز، شغّل المنظومة داخل WSL. يبدأ هذا Hermes وcore-api والواجهة الأمامية.',
      qs_status: 'تحقق من الحالة عبر',
      docs_h: 'الوثائق',
      doc_rel: 'تعبئة الإصدارات',
      doc_api: 'فهرس واجهات API',
      doc_phase: 'حالة المراحل',
      log_h: 'سجل التغييرات',
      log_loading: 'جارٍ تحميل الإصدارات…',
      log_all: 'كل الإصدارات',
      log_failed: 'تعذّر تحميل الإصدارات. راجع القائمة الكاملة على GitHub.',
      rights: 'جميع الحقوق محفوظة.',
      f_proj: 'المشروع',
      f_prop: 'منصة ذكاء اصطناعي مملوكة',
      f_dev: 'المطوّر',
      f_team: 'الفريق',
      f_org: 'مؤسسة GitHub',
    },
  };
  var lang = 'en';
  try {
    lang =
      localStorage.getItem('ua-lang') ||
      ((navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en');
  } catch (e) {}
  var state = { latest: null, list: null, failed: false, listFailed: false };

  function t(k) {
    return (T[lang] && T[lang][k]) || T.en[k] || k;
  }
  function $(id) {
    return document.getElementById(id);
  }
  function fmtSize(n) {
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function fmtDate(s) {
    try {
      return new Date(s).toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (e) {
      return s;
    }
  }
  function group(name) {
    var n = name.toLowerCase();
    if (
      /\.exe$/.test(n) ||
      /^ultraai-desktop.*\.zip$/.test(n) ||
      /\.msi$/.test(n)
    )
      return 'g_desktop';
    if (/\.vsix$/.test(n)) return 'g_vsix';
    if (/sha256sums|sbom|\.sha256$|\.sig$|\.asc$/.test(n)) return 'g_sums';
    return 'g_pkgs';
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderDownloads() {
    var box = $('dlList'),
      meta = $('dlMeta'),
      fb = $('dlFallback');
    box.textContent = '';
    var r = state.latest;
    if (!r || !r.assets || !r.assets.length) {
      if (state.failed) {
        meta.textContent = t('dl_failed');
        meta.removeAttribute('data-i18n');
      }
      fb.hidden = false;
      return;
    }
    fb.hidden = true;
    meta.removeAttribute('data-i18n');
    meta.textContent =
      t('dl_latest') +
      ': ' +
      (r.name || r.tag_name) +
      ' · ' +
      fmtDate(r.published_at);
    var order = ['g_desktop', 'g_vsix', 'g_pkgs', 'g_sums'],
      groups = {};
    r.assets.forEach(function (a) {
      (groups[group(a.name)] = groups[group(a.name)] || []).push(a);
    });
    order.forEach(function (g) {
      if (!groups[g]) return;
      var wrap = el('div', 'dl-group');
      wrap.appendChild(el('h3', null, t(g)));
      var ul = el('ul', 'assets');
      groups[g].forEach(function (a) {
        var li = el('li');
        var link = el('a', null, a.name);
        link.href = a.browser_download_url;
        link.rel = 'noopener';
        li.appendChild(link);
        li.appendChild(el('span', 'sz', fmtSize(a.size)));
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      box.appendChild(wrap);
    });
  }

  function renderLog() {
    var ul = $('logList'),
      meta = $('logMeta');
    ul.textContent = '';
    if (!state.list || !state.list.length) {
      if (state.listFailed) {
        meta.removeAttribute('data-i18n');
        meta.textContent = t('log_failed');
      }
      return;
    }
    meta.textContent = '';
    meta.removeAttribute('data-i18n');
    state.list.slice(0, 5).forEach(function (r) {
      var li = el('li');
      var a = el('a', null, r.name || r.tag_name);
      a.href = r.html_url;
      a.rel = 'noopener';
      li.appendChild(a);
      li.appendChild(
        el('span', 'meta', fmtDate(r.published_at || r.created_at))
      );
      ul.appendChild(li);
    });
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      n.textContent = t(n.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (n) {
      n.setAttribute('alt', t(n.getAttribute('data-i18n-alt')));
    });
    $('langBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    renderDownloads();
    renderLog();
  }

  $('langBtn').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    try {
      localStorage.setItem('ua-lang', lang);
    } catch (e) {}
    apply();
  });
  $('year').textContent = new Date().getFullYear();
  apply();

  function get(url) {
    return fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  get(API + '/latest')
    .then(function (r) {
      state.latest = r;
      renderDownloads();
    })
    .catch(function () {
      state.failed = true;
      renderDownloads();
    });
  get(API + '?per_page=5')
    .then(function (l) {
      state.list = l.filter(function (r) {
        return !r.draft;
      });
      renderLog();
    })
    .catch(function () {
      state.listFailed = true;
      renderLog();
    });
})();
