#!/usr/bin/env python3
"""Build La Maison Dorée v5 — luxury modern furniture storefront (mobile-first, RTL)."""
import os
OUT = '/home/user/lmd-site/v5/'
V = '5'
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
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Kufi+Arabic:wght@400;500;600&family=Cormorant+Garamond:wght@500;600&display=swap">'


def head(title, page, desc='La Maison Dorée — أثاث عصري فاخر في الرياض: غرف معيشة، جلسات خارجية، طاولات، وإكسسوارات ديكور من علامات عالمية.'):
    return f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#F5F0E8">
{FONTS}
<link rel="stylesheet" href="../v4/co.css?v={V}"><link rel="stylesheet" href="v5.css?v={V}">
</head>
<body data-page="{page}">
<a class="sr" href="#main">تخطَّ إلى المحتوى</a>'''


def header(active=''):
    nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    mn = ''.join(f'<a href="shop.html?c={k}"><img src="../assets/img/ps/{img}.jpg" alt="" loading="lazy">{n}<em>›</em></a>' for k, n, img in MNAV)
    return f'''
<div class="ann" role="region" aria-label="إعلانات"><span class="on">توصيل وتركيب مجاني للأثاث داخل الرياض</span><span>خصم 100 <i class="rs">&#x20C1;</i> على طلبك الأول بالكود <b>WELCOME100</b></span><span>قسّط مشترياتك على 4 دفعات مع tabby و tamara</span></div>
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
<script src="../assets/data.js?v={V}"></script><script src="../v4/ps.js?v={V}"></script><script src="config.js?v={V}"></script><script src="looks.js?v={V}"></script><script src="v5.js?v={V}"></script><script src="../v4/co.js?v={V}"></script>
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
<section class="hero" aria-roledescription="carousel" aria-label="مجموعات مميزة">
<div class="hero-s on"><picture><source media="(max-width:767px)" srcset="../assets/img/look/hero-living-m.jpg"><img src="../assets/img/look/hero-living.jpg" alt="صالة معيشة بكنبة مخملية كحلية وطاولة قهوة" fetchpriority="high"></picture>
<div class="hero-c"><span class="ey">مجموعة الشتاء 2026</span><h1>ارتقِ بتفاصيل منزلك</h1><p>تصاميم عصرية تجمع بين الفخامة والراحة</p><a href="shop.html?c=living" class="btn-g">اكتشف المجموعة</a></div></div>
<div class="hero-s dark"><img src="../assets/img/l/lux_terrace.jpg" alt="جلسة خارجية فاخرة على تراس مضاء ليلًا" loading="lazy">
<div class="hero-c"><span class="ey">Indian Ocean · مجموعة مارينا</span><h2>أمسيات التراس تبدأ هنا</h2><p>أثاث خارجي بريطاني من الألمنيوم والساج، صُمّم ليعيش تحت شمس الرياض.</p><a href="shop.html?c=outdoor" class="btn-g">تسوّق الجلسات الخارجية</a></div></div>
<div class="hero-s dark"><img src="../assets/img/l/mk_od_sofa.jpg" alt="صوفا مارينا بوسائد خضراء" loading="lazy">
<div class="hero-c"><span class="ey">عروض حقيقية · لفترة محدودة</span><h2>خصومات على قطع مختارة</h2><p>أسعار مخفّضة فعلًا على قطع من مارينا وبيمليكو وكاليفورنيا.</p><a href="shop.html?c=offers" class="btn-g">شاهد العروض</a></div></div>
<div class="hero-d" role="tablist"><button class="on" aria-label="الشريحة 1"></button><button aria-label="الشريحة 2"></button><button aria-label="الشريحة 3"></button></div>
</section>
{USP}
<section class="sec"><div class="wrap">{sh('تسوّق حسب الغرفة', 'الأقسام', '', '<a class="lnk hide-m" href="shop.html">كل المنتجات</a>')}<div class="cats rv-up" id="cats"></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">{sh('اختيارات عملائنا', 'الأكثر طلبًا', 'قطع يختارها عملاؤنا مرة بعد مرة.', '<a class="lnk" href="shop.html">عرض الكل</a>')}
<div class="tabs" id="tabs" role="tablist"><button data-t="best" class="on">الكل</button><button data-t="living">غرف المعيشة</button><button data-t="outdoor">الجلسات الخارجية</button><button data-t="decor">الديكور</button></div>
<div class="grid" id="best"></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">{sh('المجموعات', 'حكايات تصميم', 'مجموعات متكاملة صُمّمت قطعها لتعيش معًا.')}
<div class="eds">
<a class="ed big rv-up" href="shop.html?q=مارينا"><img src="../assets/img/l/cl_outdoor.jpg" alt="" loading="lazy"><div><span class="ey" style="color:#E3C995">Indian Ocean</span><h3>مجموعة مارينا</h3><p>خطوط بريطانية معاصرة بروح الساحل: إطار كحلي نحيف ووسائد بيضاء وثيرة.</p><span class="lnk">اكتشف المجموعة</span></div></a>
<a class="ed rv-up" href="shop.html?c=living"><img src="../assets/img/look/living.jpg" alt="" loading="lazy"><div><span class="ey" style="color:#E3C995">غرف المعيشة</span><h3>صالونات بلمسة إيطالية</h3><p>كنب بمقاسات وأقمشة حسب الطلب.</p><span class="lnk">تسوّق الكنب</span></div></a>
<a class="ed rv-up" href="shop.html?c=decor"><img src="../assets/img/l/cC_classique.jpg" alt="" loading="lazy"><div><span class="ey" style="color:#E3C995">Côte Noire · Baobab</span><h3>اللمسة الأخيرة</h3><p>زهور معطّرة لا تذبل وشموع فاخرة.</p><span class="lnk">تسوّق الديكور</span></div></a>
</div></div></section>
<section class="sec look"><div class="wrap">{sh('SHOP THE LOOK', 'تسوّق الإطلالة', 'اضغط على النقاط لتعرف كل قطعة، أو اطلب الإطلالة كاملة عبر واتساب.')}
<div class="tabs" id="look-tabs" role="tablist"></div>
<div class="lk-w"><div class="lk-img rv-up"><img id="look-img" src="../assets/img/look/terrace.jpg" alt="إطلالة مقترحة"><div id="look-pins"></div></div>
<div><div class="lk-l" id="look-list"></div><div class="lk-tot"><span>إجمالي إطلالة «<span id="look-name"></span>»</span><b id="look-t"></b></div><a id="look-cta" class="btn-now wa xl" href="#" target="_blank" rel="noopener">{WAI}<span>اطلب الإطلالة كاملة</span></a></div></div>
</div></section>
<section class="sec"><div class="wrap">
<div class="offh rv-up"><div><span class="ey">العروض الحصرية</span><h2 style="font-size:26px">خصومات حقيقية، بلا مبالغة</h2><small>نعرض السعر قبل الخصم كما هو مسجّل في المتجر. <span id="off-n"></span> قطعة مخفّضة حاليًا.</small></div><div>حتى <b id="off-max"></b></div></div>
<div class="rail" id="offers"></div>
<p style="text-align:center;margin:22px 0 0"><a class="btn-o" href="shop.html?c=offers">كل العروض</a></p>
</div></section>
<section class="sec trust"><div class="wrap">{sh('لماذا لا ميزون دوريه', 'خدمة تليق بقطعك')}
<div class="tr rv-up">
<div>{I['truck']}<b>توصيل وتركيب مجاني</b><p>فريقنا يوصل ويركّب الأثاث داخل الرياض، ويرفع التغليف بعد التركيب.</p></div>
<div>{I['shield']}<b>أصلي ومضمون</b><p>وكيل معتمد لعلامات عالمية، مع ضمان ضد عيوب التصنيع.</p></div>
<div>{I['card']}<b>دفع مرن وآمن</b><p>مدى، فيزا، Apple Pay، أو قسّط على 4 دفعات مع tabby و tamara.</p></div>
<div>{I['store']}<b>زُر معارضنا</b><p>شاهد القطع والأقمشة على الطبيعة في حطين والصحراء.</p></div>
</div>
<div class="cons rv-up"><div><h3>تحتاج مساعدة في اختيار القطعة المناسبة؟</h3><p>أرسل لنا صورة مساحتك ومقاساتها، ويقترح عليك مستشار التصميم القطع والمقاسات المناسبة مجانًا.</p></div><a class="btn-now wa" href="{WA}?text={'السلام عليكم، أحتاج مساعدة في اختيار أثاث لمساحتي'}" target="_blank" rel="noopener">{WAI}<span>تحدّث مع مستشار</span></a></div>
</div></section>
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
<div class="pi-top"><div><span class="pi-br" id="p-br"></span><h1 id="p-n"></h1></div><button class="ic" id="p-wish" aria-label="أضف للمفضلة">{I['heart']}</button></div>
<div id="p-rv"></div>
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
<section class="sec" style="padding-top:0"><div class="wrap">{sh('قد يعجبك أيضًا', 'قطع تكمل المساحة')}<div class="rail" id="rel"></div></div></section>
<section class="sec" style="padding-top:0" hidden><div class="wrap">{sh('شاهدتها مؤخرًا', 'تابع من حيث توقفت')}<div class="grid" id="rv-grid"></div></div></section>
<div class="sb" id="sb"></div>
<div class="zoom" id="zoom" role="dialog" aria-label="تكبير الصورة"><button class="zoom-x" id="zoom-x" aria-label="إغلاق">{I['x']}</button><img id="zoom-img" alt=""></div>'''

CART = '''<div class="wrap"><div class="pg-h"><h1>سلة التسوق</h1><p>راجع قطعك قبل إتمام الطلب.</p></div><div class="cp" id="cart-page"></div></div>'''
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
    open(os.path.join(OUT, fn), 'w').write(html)
print('built', len(PAGES), 'pages')
