#!/usr/bin/env python3
"""Build La Maison Dorée v5 — luxury modern furniture storefront (mobile-first, RTL)."""
import os
OUT = '/home/user/lmd-site/v6/'
V = "1"
WA = 'https://wa.me/966533301664'
SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
I = {
 'search': SV+'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
 'user': SV+'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 'heart': SV+'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
 'bag': SV+'<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
 'menu': SV+'<path d="M4 7h16M4 12h16M4 17h10"/></svg>',
 'x': SV+'<path d="M6 6l12 12M18 6L6 18"/></svg>',
 'home': SV+'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',
 'grid': SV+'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
 'truck': SV+'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 'tool': SV+'<path d="M14.5 6.5a4 4 0 00-5.4 5.1L4 16.7 7.3 20l5.1-5.1a4 4 0 005.1-5.4l-2.4 2.4-2.6-.7-.7-2.6z"/></svg>',
 'shield': SV+'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
 'card': SV+'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
 'chat': SV+'<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/></svg>',
 'store': SV+'<path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6"/></svg>',
 'filter': SV+'<path d="M4 6h16M7 12h10M10 18h4"/></svg>',
 'chev': SV+'<path d="M15 6l-6 6 6 6"/></svg>',
 'zoom': SV+'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/></svg>',
 'pin': SV+'<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
}
WAI = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.1z"/></svg>'
NAV = [('shop.html?c=living', 'غرف المعيشة'), ('shop.html?c=outdoor', 'الجلسات الخارجية'), ('shop.html?c=chairs', 'الكراسي'), ('shop.html?c=tables', 'الطاولات'), ('shop.html?c=textiles', 'السجاد والوسائد'), ('shop.html?c=lighting', 'الإضاءة'), ('shop.html?c=decor', 'الديكور'), ('shop.html?c=offers', '<span class="sale">العروض الحصرية</span>')]
MNAV = [('living', 'غرف المعيشة', 'sf3'), ('outdoor', 'الجلسات الخارجية', 'od22'), ('chairs', 'الكراسي', 'od36'), ('tables', 'الطاولات', 'od27'), ('textiles', 'السجاد والوسائد', 'od6'), ('lighting', 'الإضاءة والإكسسوارات', 'od25'), ('decor', 'الديكور والعطور', 'cn16'), ('offers', 'العروض الحصرية', 'od12')]
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600&display=swap">'


def head(title, page, desc='La Maison Dorée — أثاث عصري فاخر في الرياض: غرف معيشة، جلسات خارجية، طاولات، وإكسسوارات ديكور من علامات عالمية.'):
    return f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#F3EEE6">
{FONTS}
<link rel="stylesheet" href="../v4/co.css?v={V}"><link rel="stylesheet" href="v5.css?v={V}"><link rel="stylesheet" href="v6.css?v={V}">
</head>
<body data-page="{page}">
<a class="sr" href="#main">تخطَّ إلى المحتوى</a>'''


def header(active=''):
    nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    mn = ''.join(f'<a href="shop.html?c={k}"><img src="../assets/img/ps/{img}.jpg" alt="" loading="lazy">{n}<em>›</em></a>' for k, n, img in MNAV)
    return f'''
<div class="ann" role="region" aria-label="إعلانات"><span class="on">توصيل وتركيب مجاني للأثاث داخل الرياض</span><span>هدية ترحيب 100 <i class="rs">&#x20C1;</i> على طلبك الأول بالكود <b>WELCOME100</b></span><span>قسّط مشترياتك على 4 دفعات مع tabby و tamara</span></div>
<header class="hd">
<div class="wrap hd-in">
<div class="hd-s"><button class="ic burger" data-open="menu" aria-label="القائمة">{I['menu']}</button><a class="ic hide-d" href="shop.html" aria-label="بحث" data-open="srch-sheet">{I['search']}</a></div>
<a href="index.html" class="logo" aria-label="La Maison Dorée — الرئيسية"><small>LA MAISON</small><b>DORÉE</b><i></i></a>
<form class="srch srch-d" action="shop.html" role="search"><label for="hq" class="sr">ابحث في المتجر</label><input id="hq" name="q" placeholder="ابحث عن كنبة، طاولة، كرسي..." autocomplete="off"><button aria-label="بحث">{I['search']}</button></form>
<div class="hd-t">
<a class="ic hide-m" href="#" aria-label="حسابي">{I['user']}<span>حسابي</span></a>
<a class="ic" href="wishlist.html" aria-label="المفضلة">{I['heart']}<span class="hide-m">المفضلة</span><b class="cnt" data-wn hidden></b></a>
<button class="ic" data-open="cart" aria-label="السلة">{I['bag']}<span class="hide-m">السلة</span><b class="cnt" data-cn data-cart-n hidden></b></button>
</div>
</div>
<nav class="nav wrap" aria-label="الأقسام">{nav}</nav>
</header>
<div id="scrim" class="scrim"></div>
<aside id="menu" class="drawer r" aria-label="القائمة"><div class="dh"><a href="index.html" class="logo" style="align-items:flex-start"><small style="padding:0">LA MAISON</small><b style="padding:0;font-size:20px">DORÉE</b></a><button class="ic" data-close aria-label="إغلاق">{I['x']}</button></div><div class="db"><form class="srch" action="shop.html" role="search" style="margin-bottom:10px"><input name="q" aria-label="ابحث" placeholder="ابحث في المتجر"><button aria-label="بحث">{I['search']}</button></form><nav class="mn">{mn}</nav><div class="mn-x"><a href="wishlist.html">{I['heart']} المفضلة</a><a href="#">{I['user']} حسابي</a><a href="{WA}" target="_blank" rel="noopener">{WAI} تحدّث مع مستشار التصميم</a><a href="#">{I['pin']} معارضنا: حطين · الصحراء، الرياض</a></div></div></aside>
<aside id="srch-sheet" class="sheet" aria-label="البحث"><div class="dh">البحث<button class="ic" data-close aria-label="إغلاق">{I['x']}</button></div><div class="db"><form class="srch" action="shop.html" role="search"><input name="q" aria-label="ابحث" placeholder="ابحث عن كنبة، طاولة، كرسي..."><button aria-label="بحث">{I['search']}</button></form><div class="tabs" style="margin:14px 0 0;padding:0;flex-wrap:wrap"><a href="shop.html?q=مارينا">مارينا</a><a href="shop.html?c=living">كنب</a><a href="shop.html?c=tables">طاولات قهوة</a><a href="shop.html?c=textiles">سجاد خارجي</a><a href="shop.html?c=decor">ورد معطّر</a></div></div></aside>
<aside id="mc" class="drawer l" aria-label="سلة التسوق"><div class="dh">سلة التسوق<button class="ic" data-close aria-label="إغلاق">{I['x']}</button></div><div class="db"><div id="mc-added" class="added" hidden></div><div id="mc-b"></div></div><div class="df" id="mc-f" hidden><div class="row"><span>المجموع</span><b id="mc-t"></b></div><p class="mut">شامل الضريبة · قسّطها مع tabby أو tamara</p><a href="checkout.html" class="btn-now xl"><span>إتمام الطلب</span></a><a href="cart.html" class="btn-o">عرض السلة</a></div></aside>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<main id="main">'''


def footer(active=''):
    def on(k): return ' class="on" aria-current="page"' if k == active else ''
    return f'''</main>
<footer class="ft">
<div class="wrap">
<div class="ft-g">
<div><a href="index.html" class="logo"><small>LA MAISON</small><b>DORÉE</b><i></i></a><p style="margin:16px 0 0;max-width:320px;line-height:1.8">وجهتك للأثاث العصري الفاخر في الرياض. نختار قطعنا من علامات عالمية ونوصلها ونركّبها في منزلك بعناية.</p><div class="pay"><span>mada</span><span>VISA</span><span>Mastercard</span><span>Apple Pay</span><span>tabby</span><span>tamara</span></div></div>
<div><h4>تسوّق</h4><ul><li><a href="shop.html?c=living">غرف المعيشة</a></li><li><a href="shop.html?c=outdoor">الجلسات الخارجية</a></li><li><a href="shop.html?c=tables">الطاولات</a></li><li><a href="shop.html?c=decor">الديكور والعطور</a></li><li><a href="shop.html?c=offers">العروض الحصرية</a></li></ul></div>
<div><h4>خدمة العملاء</h4><ul><li><a href="#">التوصيل والتركيب</a></li><li><a href="#">الاستبدال والإرجاع</a></li><li><a href="#">الضمان</a></li><li><a href="#">الأسئلة الشائعة</a></li><li><a href="{WA}" target="_blank" rel="noopener">واتساب: 053 330 1664</a></li></ul></div>
<div><h4>كن أول من يعرف</h4><p style="margin:0">مجموعات جديدة وعروض خاصة للمشتركين فقط.</p><form class="nl" onsubmit="event.preventDefault();this.innerHTML='<p style=\\'margin:0;color:#E3C995\\'>شكرًا لك، سنراسلك قريبًا.</p>'"><label for="nl" class="sr">بريدك الإلكتروني</label><input id="nl" type="email" required placeholder="بريدك الإلكتروني"><button>اشترك</button></form><p style="margin:16px 0 0;display:flex;gap:8px;align-items:center">{I['pin']} معارضنا: حطين · الصحراء — الرياض</p></div>
</div>
<div class="ft-b"><span>© 2026 La Maison Dorée. جميع الحقوق محفوظة.</span><span>السجل التجاري والرقم الضريبي يظهران هنا من بيانات المتجر.</span></div>
</div>
</footer>
<nav class="bn" aria-label="التنقل السفلي">
<a href="index.html"{on('home')}>{I['home']}<span>الرئيسية</span></a>
<button type="button" data-open="menu"{on('shop')}>{I['grid']}<span>الأقسام</span></button>
<a href="wishlist.html"{on('wish')}>{I['heart']}<span>المفضلة</span><b class="cnt" data-wn hidden></b></a>
<button type="button" data-open="cart"{on('cart')}>{I['bag']}<span>السلة</span><b class="cnt" data-cn data-cart-n hidden></b></button>
</nav>
<script src="../assets/data.js?v={V}"></script><script src="../v4/ps.js?v={V}"></script><script src="img.js?v={V}"></script><script src="config.js?v={V}"></script><script src="looks.js?v={V}"></script><script src="v5.js?v={V}"></script><script src="v6.js?v={V}"></script><script src="../v4/co.js?v={V}"></script>
</body></html>'''


def sh(ey, h, p='', more=''):
    return f'<div class="sh rv-up"><div><span class="ey">{ey}</span><h2>{h}</h2>{f"<p>{p}</p>" if p else ""}</div>{more}</div>'


USP = f'''<section class="usp"><div class="wrap"><ul>
<li>{I['truck']}توصيل وتركيب مجاني للأثاث داخل الرياض</li>
<li>{I['card']}قسّط على 4 دفعات بلا فوائد</li>
<li>{I['shield']}منتجات أصلية من الوكيل المعتمد</li>
<li>{I['chat']}مستشار تصميم عبر واتساب</li>
</ul></div></section>'''

HOME = f'''
<nav class="cnav hide-d" aria-label="الأقسام"><a href="shop.html?c=offers" class="sale">العروض</a><a href="shop.html?c=living">غرف المعيشة</a><a href="shop.html?c=outdoor">الجلسات الخارجية</a><a href="shop.html?c=chairs">الكراسي</a><a href="shop.html?c=tables">الطاولات</a><a href="shop.html?c=textiles">السجاد والوسائد</a><a href="shop.html?c=lighting">الإضاءة</a><a href="shop.html?c=decor">الديكور</a></nav>
<section class="hero sl" data-auto="6500" aria-roledescription="carousel" aria-label="مجموعات مميزة">
<div class="hero-s sl-s on"><picture><source media="(max-width:767px)" srcset="../assets/img/look/hero-living-m.jpg"><img src="../assets/img/look/hero-living.jpg" alt="صالة معيشة بكنبة مخملية كحلية وطاولة قهوة" fetchpriority="high"></picture>
<div class="hero-c"><span class="ey">مجموعة الشتاء 2026</span><h1>ارتقِ بتفاصيل منزلك</h1><p>تصاميم عصرية تجمع بين الفخامة والراحة</p><a href="shop.html?c=living" class="btn-g">اكتشف المجموعة</a></div></div>
<div class="hero-s sl-s dark"><img src="../assets/img/l/lux_terrace.jpg" alt="جلسة خارجية فاخرة على تراس مضاء ليلًا" loading="lazy">
<div class="hero-c"><span class="ey">Indian Ocean · مجموعة مارينا</span><h2>أمسيات التراس تبدأ هنا</h2><p>أثاث خارجي بريطاني من الألمنيوم والساج، صُمّم ليعيش تحت شمس الرياض.</p><a href="shop.html?c=outdoor" class="btn-g">تسوّق الجلسات الخارجية</a></div></div>
<div class="hero-s sl-s dark"><img src="../assets/img/l/mk_od_sofa.jpg" alt="صوفا مارينا على تراس عند الغروب" loading="lazy">
<div class="hero-c"><span class="ey">مختارات الموسم</span><h2>قطع تستحق مكانًا في منزلك</h2><p>أسعار خاصة بالموقع على قطع مختارة من مارينا وبيمليكو وكاليفورنيا.</p><a href="shop.html?c=offers" class="btn-g">شاهد المختارات</a></div></div>
<div class="hero-d sl-d" role="tablist"><button class="on" aria-label="الشريحة 1"><i></i></button><button aria-label="الشريحة 2"><i></i></button><button aria-label="الشريحة 3"><i></i></button></div>
</section>
{USP}
<section class="sec s-cats"><div class="wrap">{sh('تسوّق حسب الغرفة', 'الأقسام', '', '<a class="lnk" href="shop.html">كل المنتجات</a>')}<div class="tiles" id="cats"></div></div></section>
<section class="wrap"><div class="cb sl" data-auto="5200">
<a class="cb-s sl-s on" href="shop.html?q=مارينا"><img src="../assets/img/l/cl_outdoor.jpg" alt="" loading="lazy"><div><span class="ey">Indian Ocean</span><h2>مجموعة مارينا</h2><p>خطوط بريطانية معاصرة بروح الساحل.</p><span class="btn-g">اكتشف المجموعة</span></div></a>
<a class="cb-s sl-s" href="shop.html?c=living"><img src="../assets/img/look/living.jpg" alt="" loading="lazy"><div><span class="ey">غرف المعيشة</span><h2>صالونات بلمسة إيطالية</h2><p>كنب بمقاسات وأقمشة حسب الطلب.</p><span class="btn-g">تسوّق الكنب</span></div></a>
<a class="cb-s sl-s" href="shop.html?c=decor"><img src="../assets/img/l/cA_noir.jpg" alt="" loading="lazy"><div><span class="ey">Côte Noire · Baobab</span><h2>اللمسة الأخيرة</h2><p>زهور معطّرة لا تذبل وشموع فاخرة.</p><span class="btn-g">تسوّق الديكور</span></div></a>
<div class="sl-d cb-d"><button class="on" aria-label="1"><i></i></button><button aria-label="2"><i></i></button><button aria-label="3"><i></i></button></div>
</div></section>
<section class="sec"><div class="wrap">{sh('Indian Ocean', 'الجلسات الخارجية', 'قطع بريطانية مصمّمة لتعيش في الخارج.', '<a class="lnk" href="shop.html?c=outdoor">عرض الكل</a>')}<div class="rail-w"><div class="rail" data-rail="outdoor"></div></div></div></section>
<section class="px-b"><a href="shop.html?c=offers" class="px"><img src="../assets/img/l/cB_sand.jpg" alt="" loading="lazy"><div class="wrap"><span class="ey">حصري أونلاين</span><h2>تشكيلة مختارة بأسعار الموقع فقط</h2><span class="btn-g">تسوّق الآن</span></div></a></section>
<section class="sec look"><div class="wrap">{sh('SHOP THE LOOK', 'تسوّق الإطلالة', 'استلهم من تنسيقاتنا وتسوّق كل قطع الإطلالة مرة واحدة.')}
<div class="tabs" id="look-tabs" role="tablist"></div>
<div class="lk-w"><div class="lk-img rv-up"><img id="look-img" src="../assets/img/look/terrace.jpg" alt="إطلالة مقترحة"><div id="look-pins"></div></div>
<div><div class="lk-l" id="look-list"></div><div class="lk-tot"><span>إجمالي إطلالة «<span id="look-name"></span>»</span><b id="look-t"></b></div><a id="look-cta" class="btn-now wa xl" href="#" target="_blank" rel="noopener">{WAI}<span>اطلب الإطلالة كاملة</span></a></div></div>
</div></section>
<section class="sec"><div class="wrap">{sh('اختيارات عملائنا', 'اختياراتنا لك', '', '<a class="lnk" href="shop.html">عرض الكل</a>')}
<div class="tabs" id="tabs" role="tablist"><button data-t="best" class="on">الأكثر طلبًا</button><button data-t="living">غرف المعيشة</button><button data-t="outdoor">الجلسات الخارجية</button><button data-t="decor">الديكور</button></div>
<div class="rail-w"><div class="rail" id="best"></div></div></div></section>
<section class="wrap duo">
<a class="pr2 rv-up" href="shop.html"><img src="../assets/img/l/mk_outdoor.jpg" alt="" loading="lazy"><div><span class="ey">دفع مرن</span><h3>قسّطها على 4 دفعات</h3><p>بلا فوائد مع tabby و tamara</p><span class="pr2-l"><b class="tb">tabby</b><b class="tm">tamara</b></span></div></a>
<a class="pr2 dk rv-up" href="{WA}?text=السلام عليكم، أرغب في حجز استشارة تصميم" target="_blank" rel="noopener"><img src="../assets/img/l/cC_classique.jpg" alt="" loading="lazy"><div><span class="ey">مجانًا</span><h3>استشارة تصميم داخلي</h3><p>أرسل صورة مساحتك ونقترح لك القطع والمقاسات.</p><span class="lnk">احجز استشارتك</span></div></a>
</section>
<section class="sec"><div class="wrap">{sh('La Maison Dorée', 'غرف المعيشة', 'كنب إيطالي معاصر بمقاسات وأقمشة حسب الطلب.', '<a class="lnk" href="shop.html?c=living">عرض الكل</a>')}<div class="rail-w"><div class="rail" data-rail="living"></div></div></div></section>
<section class="wrap"><div class="trio">
<a class="t3 rv-up" href="shop.html?c=textiles"><img src="../assets/img/look/pimlico.jpg" alt="" loading="lazy"><b>السجاد والوسائد</b></a>
<a class="t3 rv-up" href="shop.html?c=tables"><img src="../assets/img/l/mk_od_dining.jpg" alt="" loading="lazy"><b>الطاولات</b></a>
<a class="t3 rv-up" href="shop.html?c=decor"><img src="../assets/img/l/lux_dining.jpg" alt="" loading="lazy"><b>الديكور والعطور</b></a>
</div></section>
<section class="sec"><div class="wrap">
<div class="offh rv-up"><div><span class="ey">مختارات بأسعار خاصة</span><h2 style="font-size:26px">أسعار خاصة على قطع مختارة</h2><small>السعر السابق يظهر كما هو مسجّل في المتجر. <span id="off-n"></span> قطعة ضمن المختارات حاليًا.</small></div><div class="offh-r"><a class="lnk" href="shop.html?c=offers">كل المختارات</a><b id="off-max" hidden></b></div></div>
<div class="rail-w"><div class="rail" id="offers"></div></div>
</div></section>
<section class="sec soul"><div class="wrap"><div class="soul-h rv-up"><span class="ey">روح لا ميزون دوريه</span><h2>التفاصيل الصغيرة، هي ما يصنع الفرق الكبير</h2><p>نؤمن بأن المنزل الجميل لا يكتمل بكثرة القطع، بل بحسن اختيارها.</p></div>
<ol class="pillars">
<li class="rv-up"><em>01</em><b>الخامة أولًا</b><p>خشب الساج والألمنيوم المعالج وأقمشة مقاومة للبهتان، مختارة لتعيش سنوات.</p></li>
<li class="rv-up"><em>02</em><b>تصميم يدوم</b><p>خطوط هادئة لا ترتبط بموضة موسم، تتناغم مع منزلك اليوم وبعد عشر سنوات.</p></li>
<li class="rv-up"><em>03</em><b>راحة يومية</b><p>مقاعد وثيرة ومقاسات مدروسة، لأن الفخامة الحقيقية أن ترتاح.</p></li>
<li class="rv-up"><em>04</em><b>معك حتى الاستقرار</b><p>من الاستشارة إلى التركيب في منزلك، فريق واحد يرافقك.</p></li>
</ol></div></section>
<section class="sec craft"><div class="wrap craft-w">
<div class="craft-i rv-up"><img src="../assets/img/l/mk_od_chair.webp" alt="تفاصيل خامات كرسي مارينا" loading="lazy"><img src="../assets/img/l/cC_classique.webp" alt="" loading="lazy"></div>
<div class="craft-t rv-up"><span class="ey">جمال تراه، جودة تلمسها</span><h2>خامات لها حضور</h2><p>من نسيج المقعد إلى انحناءة الخشب، كل تفصيل يدعوك إلى الاقتراب.</p><ul><li><b>ملمس غني</b>أقمشة أكريليك خارجية ومخمل داخلي عالي الكثافة.</li><li><b>تفاصيل خشبية</b>ساج طبيعي يزداد جمالًا مع الوقت.</li><li><b>ألوان هادئة</b>درجات رملية وكحلية تناسب كل مساحة.</li></ul><a class="btn-o" href="shop.html">اكتشف القطع</a></div>
</div></section>
<section class="sec revs"><div class="wrap">{sh('من منازل تشبه منزلك', 'ماذا يقول عملاؤنا', 'تقييمات نموذجية لعرض التصميم، تُستبدل بتقييمات العملاء الموثّقة عند الربط بالمتجر.')}
<div class="rvc-w" id="home-revs"></div></div></section>
<section class="sec steps-s"><div class="wrap">{sh('من الاختيار إلى الاستقرار', 'راحة بالك، جزء من التجربة')}
<ol class="flow">
<li class="rv-up"><i>1</i><b>اختر قطعتك</b><p>تسوّق أونلاين أو اسأل مستشارًا عبر واتساب عن المقاس والخامة.</p></li>
<li class="rv-up"><i>2</i><b>أكّد طلبك</b><p>ادفع بأمان بمدى أو Apple Pay أو قسّطها مع tabby و tamara.</p></li>
<li class="rv-up"><i>3</i><b>نحدد الموعد</b><p>نتواصل معك لتحديد يوم وفترة التوصيل المناسبة لك.</p></li>
<li class="rv-up"><i>4</i><b>توصيل وتركيب</b><p>فريقنا يوصل ويركّب القطعة داخل الرياض ويرفع التغليف.</p></li>
</ol></div></section>
<section class="sec faq"><div class="wrap faq-w">{sh('قبل أن تختار', 'كل ما تودّ معرفته')}
<div class="acc">
<details open><summary>كيف أعرف أن القطعة تناسب مساحتي؟</summary><div class="ab"><p>أرسل لنا صورة المساحة ومقاساتها عبر واتساب، ويقترح عليك مستشار التصميم القطع والمقاسات المناسبة مجانًا.</p></div></details>
<details><summary>هل تتوفر ألوان وخامات أخرى؟</summary><div class="ab"><p>نعم، معظم الكنب متوفر بأقمشة وألوان ومقاسات حسب الطلب. نرسل لك عينات الأقمشة قبل التأكيد.</p></div></details>
<details><summary>متى يصل طلبي؟</summary><div class="ab"><p>القطع المتوفرة تصل خلال 2–4 أيام داخل الرياض، والقطع حسب الطلب يُحدَّد موعدها مع المستشار.</p></div></details>
<details><summary>هل يشمل السعر التوصيل والتركيب؟</summary><div class="ab"><p>التوصيل والتركيب مجاني للأثاث داخل الرياض. المدن الأخرى تُحدَّد رسومها قبل تأكيد الطلب.</p></div></details>
<details><summary>هل يمكنني الاستبدال أو الإرجاع؟</summary><div class="ab"><p>خلال 7 أيام للقطع غير المخصّصة وبحالتها الأصلية.</p></div></details>
</div></div></section>
<section class="sec svc"><div class="wrap">{sh('لماذا لا ميزون دوريه', 'خدمات تليق بقطعك')}
<div class="svcs">
<div class="sv rv-up"><span class="sv-i"><img src="../assets/img/l/cC_classique.jpg" alt="" loading="lazy"></span><b>خدمة التصميم الداخلي</b><p>مستشار يساعدك في اختيار القطع والمقاسات والأقمشة.</p><a class="btn-o" href="{WA}" target="_blank" rel="noopener">احجز استشارتك</a></div>
<div class="sv rv-up"><span class="sv-i"><img src="../assets/img/l/cl_outdoor.jpg" alt="" loading="lazy"></span><b>تفضّل بزيارة معارضنا</b><p>شاهد القطع والأقمشة على الطبيعة في حطين والصحراء.</p><a class="btn-o" href="#">أقرب معرض إليك</a></div>
<div class="sv rv-up"><span class="sv-i"><img src="../assets/img/look/living.jpg" alt="" loading="lazy"></span><b>توصيل وتركيب مجاني</b><p>فريقنا يوصل ويركّب الأثاث داخل الرياض ويرفع التغليف.</p><a class="btn-o" href="#">تفاصيل التوصيل</a></div>
<div class="sv rv-up"><span class="sv-i"><img src="../assets/img/l/mk_od_chair.jpg" alt="" loading="lazy"></span><b>أصلي ومضمون</b><p>وكيل معتمد لعلامات عالمية مع ضمان ضد عيوب التصنيع.</p><a class="btn-o" href="#">سياسة الضمان</a></div>
</div></div></section>
<section class="brands"><div class="wrap"><span>علامات عالمية نمثّلها في المملكة</span><ul><li class="latin">INDIAN OCEAN</li><li class="latin">CÔTE NOIRE</li><li class="latin">BAOBAB COLLECTION</li></ul></div></section>
<section class="sec" hidden><div class="wrap">{sh('شاهدتها مؤخرًا', 'تابع من حيث توقفت')}<div class="grid" id="rv-grid"></div></div></section>
'''

SHOP = f'''<div class="wrap">
<nav class="crumb" aria-label="مسار التصفح"><a href="index.html">الرئيسية</a><span id="crumb-c"></span></nav>
<div class="shh"><h1 id="sh-t"></h1><p id="sh-d"></p></div>
<div class="tabs" id="sh-cats"></div>
<div class="shop">
<aside id="filters" class="sheet" aria-label="الفلاتر"><div class="dh">الفلاتر<button class="ic" data-close aria-label="إغلاق">{I['x']}</button></div>
<div class="db">
<div class="fg"><h4>طريقة الطلب</h4><label class="ck"><input type="radio" name="fm" value="" checked><i>{I['x'] and ''}</i>الكل</label><label class="ck"><input type="radio" name="fm" value="cart"><i></i>أضف للسلة وادفع أونلاين</label><label class="ck"><input type="radio" name="fm" value="whatsapp"><i></i>اطلب عبر واتساب (قطع مرتفعة القيمة)</label></div>
<div class="fg"><h4>النوع</h4><div id="f-types"></div></div>
<div class="fg"><h4>السعر</h4><input type="range" id="f-max" class="rg" min="0" aria-label="أقصى سعر"><div class="rg-v"><span>حتى</span><b id="f-maxv"></b></div></div>
<div class="fg" style="border:0"><h4>العلامة والمجموعة</h4><div id="f-brands"></div></div>
</div>
<div class="df f-act"><button class="btn-o" id="f-clear">مسح</button><button class="btn-now" id="f-apply">عرض</button></div>
</aside>
<div>
<div class="tb2"><button class="fbtn" data-open="filters">{I['filter']}الفلاتر<b class="cnt" id="f-cnt" hidden></b></button>
<label class="sel"><span class="sr">ترتيب حسب</span><select id="sort"><option value="best">الأكثر طلبًا</option><option value="low">السعر: من الأقل</option><option value="high">السعر: من الأعلى</option><option value="disc">أعلى خصم</option></select>{I['chev']}</label>
<span id="sh-n"></span></div>
<div class="grid" id="grid" aria-live="polite"></div>
</div>
</div>
</div>'''

PRODUCT = f'''<div class="wrap">
<nav class="crumb" aria-label="مسار التصفح"><a href="index.html">الرئيسية</a><span id="crumb-c"></span><span id="crumb-p"></span></nav>
<div class="pdp">
<div class="gal" id="gal"><div class="g-track" id="g-track"></div><div class="g-thumbs" id="g-thumbs"></div><div class="g-dots" id="g-dots"></div><span class="g-z">{I['zoom']}</span></div>
<div class="pi">
<div class="pi-top"><div><div id="p-rv" class="p-rv"></div><span class="pi-br" id="p-br"></span><h1 id="p-n"></h1></div><button class="ic" id="p-wish" aria-label="أضف للمفضلة">{I['heart']}</button></div>
<div class="p-pr" id="p-pr"></div>
<div class="p-inst" id="p-inst"></div>
<div id="p-av"></div>
<div id="p-col"></div>
<div id="p-cust"></div>
<div id="p-buy"></div>
<a class="p-ask" id="p-ask" href="#" target="_blank" rel="noopener">{WAI} عندك سؤال عن القطعة؟ اسأل مستشار التصميم</a>
<ul class="p-ship" id="p-ship"></ul>
<div class="acc">
<details open><summary>الوصف</summary><div class="ab"><p id="p-desc"></p></div></details>
<details><summary>المواصفات</summary><div class="ab"><ul class="spec" id="p-specs"></ul></div></details>
<details><summary>المقاسات</summary><div class="ab" id="p-dim"></div></details>
<details><summary>العناية بالقطعة</summary><div class="ab"><ul class="care" id="p-care"></ul></div></details>
</div>
</div>
</div>
</div>
<section class="sec"><div class="wrap">{sh('آراء العملاء', 'التقييمات')}<div id="p-reviews"></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div id="p-revlist"></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">{sh('قد يعجبك أيضًا', 'قطع تكمل المساحة')}<div class="rail" id="rel"></div></div></section>
<section class="sec" style="padding-top:0" hidden><div class="wrap">{sh('شاهدتها مؤخرًا', 'تابع من حيث توقفت')}<div class="grid" id="rv-grid"></div></div></section>
<div class="sb" id="sb"></div>
<div class="zoom" id="zoom" role="dialog" aria-label="تكبير الصورة"><button class="zoom-x" id="zoom-x" aria-label="إغلاق">{I['x']}</button><img id="zoom-img" alt=""></div>'''

CART = '''<div class="wrap"><nav class="crumb" aria-label="مسار التصفح"><a href="index.html">الرئيسية</a><span>سلة التسوق</span></nav><div class="pg-h"><h1>سلة التسوق</h1></div><ol class="steps"><li class="on"><b>1</b>السلة</li><li><b>2</b>بياناتك والتسليم</li><li><b>3</b>الدفع</li></ol><div class="cp" id="cart-page"></div></div>
<section class="sec" hidden><div class="wrap">'''+sh('أكمل إطلالتك', 'عادة ما يتم شراؤها معًا')+'''<div class="rail" id="cart-ups"></div></div></section>'''
WISH = '''<div class="wrap"><div class="pg-h"><h1>المفضلة</h1><p>القطع التي أعجبتك محفوظة هنا على هذا الجهاز.</p></div><div class="grid" id="wish-grid" style="padding-bottom:40px"></div></div>'''
CO = '''<div class="wrap co2"><div id="co-flow"></div></div>'''

PAGES = [
    ('index.html', 'La Maison Dorée | أثاث عصري فاخر في الرياض', 'home', HOME, 'home'),
    ('shop.html', 'تسوّق الأثاث | La Maison Dorée', 'shop', SHOP, 'shop'),
    ('product.html', 'المنتج | La Maison Dorée', 'product', PRODUCT, 'shop'),
    ('cart.html', 'سلة التسوق | La Maison Dorée', 'cart', CART, 'cart'),
    ('wishlist.html', 'المفضلة | La Maison Dorée', 'wish', WISH, 'wish'),
    ('checkout.html', 'إتمام الطلب | La Maison Dorée', 'co2', CO, ''),
]
for fn, title, page, body, act in PAGES:
    if page == 'co2':
        html = head(title, page) + f'''
<header class="hd"><div class="wrap hd-in"><a class="ic" href="cart.html" aria-label="العودة للسلة">{I['chev'].replace('M15 6l-6 6 6 6','M9 6l6 6-6 6')}</a><a href="index.html" class="logo"><small>LA MAISON</small><b>DORÉE</b><i></i></a><span class="hd-t" style="font-size:12px;color:#766052;gap:6px">{I['shield']}<span class="hide-m">دفع آمن</span></span></div></header>
<div id="scrim" class="scrim"></div><div id="toast" class="toast"></div><main id="main">''' + body + footer(act)
        html = html.replace('<nav class="bn"', '<nav hidden class="bn"')
    else:
        html = head(title, page) + header(act) + body + footer(act)
    import re
    html=re.sub(r'(assets/img/(?:l|look|bn|ps|sc)/[A-Za-z0-9_-]+)\.jpg',r'\1.webp',html)
    open(os.path.join(OUT, fn), 'w').write(html)
print('built', len(PAGES), 'pages')
