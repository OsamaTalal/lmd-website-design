/* SAMPLE DATA ONLY. Used when CONFIG.demo is true, to show how the design behaves.
   Nothing in this file is a real customer, review, discount or stock figure.
   To go live: set CONFIG.demo = false and load real reviews into REAL_REVIEWS
   using the same shape that buildDemoReviews() returns. */
const REAL_REVIEWS = {};   // { productId: [review, ...] }

/* Sample overrides so that every badge can be seen. variantId: {stock, stockConfirmed} */
const DEMO_VARIANTS = { 6664: { stock: 0 }, 2749: { stock: 2, stockConfirmed: true }, 2281: { stock: 1, stockConfirmed: true }, 6656: { stock: 3, stockConfirmed: true } };
const DEMO_PRODUCTS = { 2749: { compareAt: 841500 }, 6694: { addedDaysAgo: 9 }, 6786: { addedDaysAgo: 16 }, 6756: { addedDaysAgo: 22 }, 6724: { exclusive: true } };

/* How many sample reviews each product gets: [5 stars, 4, 3, 2, 1]. Averages are always computed from the list. */
const DEMO_SPREAD = {
  6723: [9, 2, 0, 0, 0], 6695: [7, 3, 1, 0, 0], 4549: [8, 3, 1, 1, 1], 2281: [5, 2, 1, 0, 0], 2662: [7, 3, 2, 1, 0], 6694: [3, 1, 0, 0, 0], 92: [9, 2, 0, 0, 0], 103: [2, 1, 1, 0, 0],
  6674: [9, 1, 1, 0, 0], 4547: [6, 2, 1, 0, 0], 6671: [4, 2, 0, 0, 0], 1822: [3, 2, 0, 0, 0], 6645: [2, 1, 2, 1, 0], 1357: [4, 2, 0, 1, 0],
  2749: [10, 2, 0, 0, 0], 6686: [4, 1, 1, 0, 0], 2766: [5, 3, 0, 0, 0], 85: [9, 3, 1, 0, 0], 3362: [10, 3, 1, 1, 0], 6276: [8, 2, 0, 0, 0], 6718: [2, 1, 0, 0, 0],
  457: [10, 3, 0, 1, 0], 1087: [10, 3, 1, 0, 1], 1851: [10, 3, 0, 0, 0], 444: [6, 3, 1, 0, 0], 1493: [9, 3, 2, 0, 0], 6414: [5, 2, 0, 1, 0], 6438: [9, 1, 1, 0, 0], 6786: [8, 2, 0, 0, 0], 6451: [4, 1, 0, 0, 0],
  2344: [10, 2, 0, 0, 0], 2342: [7, 3, 1, 0, 0], 2345: [6, 2, 1, 0, 1], 3662: [6, 2, 0, 0, 0], 2427: [4, 2, 1, 0, 0], 6272: [8, 3, 0, 1, 0], 2214: [3, 1, 0, 0, 0], 3703: [5, 2, 0, 0, 0], 3736: [4, 1, 1, 0, 0]
};
const DEMO_NAMES = [['نورة', 'Noura'], ['عبدالله', 'Abdullah'], ['سارة', 'Sarah'], ['فهد', 'Fahad'], ['ريم', 'Reem'], ['خالد', 'Khalid'], ['منيرة', 'Munira'], ['سلطان', 'Sultan'], ['لطيفة', 'Latifa'], ['ماجد', 'Majed'], ['هند', 'Hind'], ['تركي', 'Turki'], ['العنود', 'Alanoud'], ['يوسف', 'Yousef'], ['دانة', 'Dana'], ['بندر', 'Bandar'], ['مها', 'Maha']];
/* Rating-only entries, used once the written ones run out. */
const DEMO_SHORT = { 5: [['ممتازة', 'Excellent'], ['أنصح بها', 'Recommended'], ['كما في الصور', 'As pictured'], ['رائعة', 'Wonderful']], 4: [['جيدة جدًا', 'Very good']], 3: [['مقبولة', 'Fair']], 2: [['أقل من المتوقع', 'Below expectations']], 1: [['غير راضٍ', 'Not satisfied']] };
/* [title ar, title en, text ar, text en] */
const DEMO_TEXTS = { "seat": { "5": [[ "مريحة وشكلها فخم", "Comfortable and elegant", "جلستها ثابتة ومريحة حتى في الزيارات الطويلة، واللون مطابق تمامًا للصور.", "The seat is firm and comfortable even on long visits, and the colour matches the photos."],
[ "غيّرت شكل المجلس", "It changed the room", "القطعة أكبر وأجمل على الطبيعة. رتّبنا المجلس كله حولها.", "It looks bigger and better in person. We arranged the whole room around it."],
[ "الخياطة نظيفة", "Neat stitching", "دقّقت في الخياطة والأطراف ولم أجد أي عيب. التغليف كان ممتازًا.", "I checked the seams and edges and found no flaw. The packaging was excellent."],
[ "تستحق السعر", "Worth the price", "ترددت أسبوعين بسبب السعر، وبعد الاستلام اطمأننت لقراري.", "I hesitated for two weeks over the price. Once it arrived I was glad I went ahead."],
[ "توصيل مرتب", "Careful delivery", "وصلوا في الموعد وحملوا القطعة بعناية وأخذوا الكراتين معهم.", "They came on time, carried it with care and took the boxes away."],
[ "المقاسات صحيحة", "Accurate dimensions", "قست المكان حسب الأرقام في الصفحة وجاءت مضبوطة على الجدار.", "I measured using the numbers on the page and it fit the wall exactly."]], "4": [[ "جميلة وتحتاج مساحة", "Lovely, needs space", "جودتها عالية، لكن انتبه للعمق إذا كانت غرفتك صغيرة.", "High quality, but check the depth if your room is small."],
[ "مريحة ولونها أهدأ", "Comfortable, calmer colour", "اللون في الواقع أهدأ قليلًا من الشاشة، وما زلت راضية عنها.", "The colour is slightly calmer than on screen. I am still happy with it."],
[ "ممتازة والتنسيق تأخر", "Great, slow scheduling", "القطعة ممتازة، وتنسيق موعد التوصيل احتاج أكثر من مكالمة.", "Excellent piece. Arranging the delivery slot took more than one call."]], "3": [[ "أقسى مما توقعت", "Firmer than expected", "الشكل جميل، لكن الجلسة أقسى مما أفضّل. جرّبوها في المعرض أولًا.", "It looks good but sits firmer than I like. Try it in the showroom first."],
[ "جيدة إجمالًا", "Good overall", "الخامة جيدة، وكنت أتمنى صورًا أكثر للجهة الخلفية قبل الشراء.", "Good material. I wish there had been more photos of the back before buying."]], "2": [[ "تأخر التوصيل", "Late delivery", "الموعد تغيّر مرتين. القطعة نفسها جيدة، لكن التجربة أتعبتني.", "The slot changed twice. The piece is fine but the experience was tiring."]], "1": [[ "لم تناسب الباب", "Did not fit the door", "لم تدخل من باب الغرفة واضطررنا لتغيير مكانها. قيسوا الأبواب قبل الطلب.", "It did not fit through the room door and we had to place it elsewhere. Measure your doors first."]]
}, "piece": { "5": [[ "تفاصيلها دقيقة", "Precise details", "التشطيب نظيف من كل الجهات، والوزن يعطي إحساسًا بالجودة.", "Clean finishing on every side, and the weight feels like quality."],
[ "أجمل من الصور", "Better than the photos", "الصور جيدة، لكن اللمعة على الطبيعة شيء آخر.", "The photos are good, but the finish in person is something else."],
[ "أكملت الركن", "It completed the corner", "كانت القطعة الناقصة في الصالة. كل ضيف يسأل عنها.", "It was the missing piece in our living room. Every guest asks about it."],
[ "تغليف محكم", "Secure packaging", "وصلت بدون أي خدش، والتغليف كان على أكثر من طبقة.", "It arrived without a scratch, wrapped in several layers."],
[ "مقاس مناسب", "Right size", "المقاس مناسب جدًا للمساحات المتوسطة ولا يزحم المكان.", "A very good size for a medium room without crowding it."],
[ "سهلة العناية", "Easy to care for", "أمسحها بقطعة قماش ناعمة وترجع كما كانت.", "I wipe it with a soft cloth and it looks new again."]], "4": [[ "جميلة وسعرها مرتفع", "Beautiful but pricey", "الجودة واضحة، وسعرها أعلى قليلًا مما خططت له.", "The quality is clear, though it cost a little more than I planned."],
[ "أصغر قليلًا", "Slightly smaller", "جميلة جدًا، وظننتها أكبر من الصورة. راجعوا المقاسات.", "Very pretty. I imagined it larger from the photo, so check the dimensions."],
[ "ممتازة", "Very good", "قطعة أنيقة، وكنت أتمنى لو توفرت بلون ثانٍ.", "An elegant piece. I wish it came in a second colour."]], "3": [[ "تترك أثر البصمات", "Shows fingerprints", "شكلها راقٍ، لكن السطح يحتاج مسحًا متكررًا.", "It looks refined, but the surface needs frequent wiping."],
[ "مقبولة", "Acceptable", "جيدة، واللون مختلف قليلًا عن الشاشة.", "Good, though the colour is slightly different from the screen."]], "2": [[ "وصلت بخدش صغير", "Arrived with a small scratch", "لاحظت خدشًا بسيطًا في القاعدة وتواصلت مع خدمة العملاء.", "I noticed a small scratch on the base and contacted customer care."]], "1": [[ "لم تناسبني", "Not for me", "توقعت لونًا أفتح، ولم تتناسق مع بقية الغرفة.", "I expected a lighter colour and it did not go with the rest of the room."]]
}, "scent": { "5": [[ "رائحة تبقى", "A lasting scent", "الرائحة هادئة وتملأ المدخل بدون إزعاج، ومستمرة معي من أسابيع.", "A calm scent that fills the entrance without being heavy. It has lasted for weeks."],
[ "هدية راقية", "An elegant gift", "قدّمتها هدية لبيت جديد وأعجبتهم العبوة قبل الرائحة.", "I gave it for a new home. They loved the bottle even before the scent."],
[ "ضيوفي يسألون عنها", "Guests keep asking", "كل من دخل البيت سأل عن اسم العطر.", "Everyone who comes in asks for the name of the fragrance."],
[ "شكلها ديكور", "It is decor too", "حتى بدون الرائحة شكلها يكفي على الطاولة.", "Even without the scent it looks beautiful on the table."],
[ "تغليف فاخر", "Luxurious packaging", "العلبة جاهزة للإهداء ولم أحتج أي تغليف إضافي.", "The box is ready to give. I needed no extra wrapping."],
[ "أعدت الطلب", "I ordered again", "هذه المرة الثانية، والجودة نفسها.", "This is my second order and the quality is the same."]], "4": [[ "جميلة وهادئة", "Lovely and soft", "مناسبة لغرفة متوسطة. للمساحات الكبيرة أنصح بالحجم الأكبر.", "Right for a medium room. For large spaces I would take the bigger size."],
[ "ممتازة وسعرها مرتفع", "Excellent, a bit pricey", "الجودة تستحق، لكن السعر يجعلني أشتريها للمناسبات فقط.", "The quality is worth it, but the price keeps it for occasions."],
[ "أقوى في الأيام الأولى", "Stronger at first", "كانت قوية أول أسبوع ثم هدأت، وما زالت جميلة.", "Strong in the first week, then it settled. Still lovely."]], "3": [[ "ليست على ذوقي", "Not quite my taste", "الشكل رائع، لكن الرائحة أثقل مما توقعت.", "It looks wonderful, but the scent is heavier than I expected."],
[ "جيدة", "Good", "جيدة، وتمنيت وصفًا أوضح للرائحة قبل الشراء.", "Good. I wish the scent had been described more clearly."]], "2": [[ "العلبة وصلت مضغوطة", "The box arrived dented", "المنتج سليم، لكن العلبة لم تكن مناسبة للإهداء.", "The product was intact, but the box was no longer fit for a gift."]], "1": [[ "رائحتها خفيفة", "Too light", "لم أشعر بها في الصالة الكبيرة.", "I could not smell it in our large living room."]]
}, "gift": { "5": [[ "هدية مشرّفة", "A gift to be proud of", "أهديتها لعمي بعد نجاح عمليته، وكانت محل تقدير كبير.", "I gave it to my uncle after his recovery and he truly appreciated it."],
[ "وصلت قبل الموعد", "Arrived early", "طلبتها قبل المناسبة بيومين ووصلت قبلها بيوم.", "I ordered two days before the occasion and it came a day early."],
[ "شكلها أفخم من سعرها", "Looks above its price", "الكل ظن أن سعرها أعلى بكثير.", "Everyone thought it cost far more."],
[ "جاهزة للإهداء", "Ready to give", "العلبة مرتبة ولا تحتاج أي إضافة.", "The box is neat and needs nothing added."],
[ "تفاصيل جميلة", "Beautiful details", "كل تفصيلة فيها مدروسة، من العلبة إلى القطعة نفسها.", "Every detail is considered, from the box to the piece itself."],
[ "اختيار سهل", "An easy choice", "اخترتها حسب الميزانية خلال دقائق، وكانت موفقة.", "I chose it by budget in a few minutes and it was the right pick."]], "4": [[ "جميلة والعلبة كبيرة", "Lovely, large box", "الهدية راقية، والعلبة أكبر من المتوقع عند الحمل.", "An elegant gift. The box is larger to carry than I expected."],
[ "راضية عنها", "Happy with it", "أعجبت أختي كثيرًا، وتمنيت خيارات ألوان أكثر.", "My sister loved it. I wish there were more colours."],
[ "ممتازة", "Very good", "جودة عالية، والتوصيل كان في اليوم الثالث.", "High quality. Delivery came on the third day."]], "3": [[ "جيدة", "Good", "جيدة كهدية رمزية، وتوقعت حجمًا أكبر.", "Good as a small gift. I expected it to be larger."],
[ "مناسبة", "Fine", "لا بأس بها، والوصف يحتاج تفاصيل أكثر.", "It is fine. The description needs more detail."]], "2": [[ "تأخرت عن المناسبة", "Late for the occasion", "الهدية جميلة لكنها وصلت بعد المناسبة بيوم.", "The gift is nice, but it came a day after the occasion."]], "1": [[ "لم تكن كما توقعت", "Not what I expected", "ظننت أن المقاس أكبر من خلال الصور.", "From the photos I thought it was larger."]]
}
};

function buildDemoReviews(products, today) {
  const out = {}, cities = Object.keys(CITIES).slice(0, 6);
  for (const p of products) {
    const spread = DEMO_SPREAD[p.id]; if (!spread) continue;
    let seed = +p.id * 7919 % 2147483647;
    const rnd = n => (seed = seed * 48271 % 2147483647) % n;
    const pool = SEATING.includes(p.kind) ? 'seat' : p.section === 'scent' ? 'scent' : p.section === 'gifts' ? 'gift' : 'piece';
    const list = [], n0 = rnd(DEMO_NAMES.length);
    spread.forEach((count, i) => {
      const stars = 5 - i, texts = DEMO_TEXTS[pool][stars], start = rnd(texts.length);
      for (let k = 0; k < count; k++) {
        const written = k < texts.length, s = DEMO_SHORT[stars], x = written ? texts[(start + k) % texts.length] : [...s[(k - texts.length) % s.length], '', ''];
        const v = p.variants[rnd(p.variants.length)], n = list.length;
        const near = d => Math.max(1, Math.min(5, stars - d));
        const r = {
          id: p.id + '-' + n, name: DEMO_NAMES[(n0 + n) % DEMO_NAMES.length], city: cities[[0, 0, 0, 1, 4, 0, 5, 2, 0, 3][rnd(10)]],
          date: new Date(today - (5 + rnd(330)) * 864e5).toISOString().slice(0, 10), stars, title: [x[0], x[1]], text: [x[2], x[3]],
          verified: rnd(5) > 0, variant: v.id, helpful: written ? rnd(stars === 5 ? 19 : 26) : rnd(3), photos: [], sub: { quality: near(rnd(4) === 0 ? 1 : 0), match: near(rnd(3) === 0 ? 1 : 0), delivery: near(rnd(3) === 0 ? 1 : 0) }
        };
        if (pool === 'seat') r.sub.comfort = near(rnd(3) === 0 ? 1 : 0);
        if (written && stars >= 4 && k < 2) { const im = v.img.filter(g => g[1] !== 'c').map(g => g[0]); if (im.length) r.photos = im.slice(0, 1 + rnd(2)); }
        if (stars <= 2) r.reply = ['نعتذر عن هذه التجربة. تواصلنا معك لمعرفة التفاصيل وإيجاد الحل المناسب.', 'We are sorry about this experience. We have contacted you to understand the details and put it right.'];
        list.push(r);
      }
    });
    out[p.id] = list;
  }
  return out;
}
