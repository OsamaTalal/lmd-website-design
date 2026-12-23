// What Google Maps shows for the Hittin showroom, read on 23 Dec 2026. Reviews are word for word, with the writer's name and a link to it.
// ph: the writer's own photo (shop/img/g-<ph>.webp). It belongs to them: ask before it goes on the live store. n: how many photos they posted.
const by = id => `https://www.google.com/maps/contrib/${id}/reviews?hl=ar`;
export const PLACE = { name: 'لاميزون دوري', rating: 4.2, count: 161, url: 'https://goo.gl/maps/gEGLuHJuoTV7WEYz9', address: 'حي حطين، الرياض 13513', phone: '+966 11 479 0007', map: 'https://www.google.com/maps?q=24.7452292,46.6081289&z=15&hl=ar&output=embed', dir: 'https://www.google.com/maps/dir/?api=1&destination=24.7452292,46.6081289' };
export const MALL = { name: 'صحارى مول، بوابة 5', url: 'https://maps.app.goo.gl/AUzoGBrgd1hKjKvaA' };
export const GOOGLE = [
  { n: 'أمل عبدالله', u: by('100120317126471054526'), w: 'قبل 4 سنوات', ph: 'amal', t: 'محل جميل جداً أنصح بزيارته متعة بصرية وتغذية أفكار .. اثاث راقي جداً ومميز وجودته عالية .. شموعهم وعطورهم مميزة .. اسعاره من مرتفعة إلى مرتفعة جداً لكن يستاهل قطعه لا تتكرر .. الموظفين سعوديين راقين في التعامل وخدومين .. الدور الثاني غرف نوم' },
  { n: 'Bee blogg', u: by('108182801111920587505'), w: 'قبل 3 سنوات', ph: 'bee', t: 'احب هذا المحل جميل جميل جداً ومختصين في قطع واكسسوارات الحدايق انا اذا دخلت المحل مستحيل اطلع وماخذ شي من جمال القطع 🤩' },
  { n: 'alanood', u: by('115204643212150341495'), w: 'قبل 5 سنوات', ph: 'alanood', t: 'معرض رائع جداً من اثاث واشجار وورود صناعيه جوده خورافيه 👍اخذت منه مجموعه من الاشجار 😍' },
  { n: 'munira', u: by('108455040409506841188'), w: 'قبل 4 سنوات', ph: 'munira', t: 'جميل القطع حلوة ومميزة 😍😍' },
  { n: 'Atheer Almousa', u: by('114125355040451820943'), w: 'قبل سنتين', ph: 'atheer', t: 'My to go place for diffusers 🤍 great collection!', en: 1 },
  { n: 'Maha Sa', u: by('110763704680326936134'), w: 'قبل 3 سنوات', t: 'المحل جداً راقي ومتوفر خيارات كثيره والموظفين الموجودين الان شابين سعوديين جدا جدا خدومين ونفسيتهم جداً مريحه وسريعين في الخدمه يعطيهم الف عافيه ماقصرو معي' },
  { n: 'Hessa HM', u: by('112711530750437756953'), w: 'قبل سنتين', t: 'اجمل محل اثاث،جوده و شكل مميز و مختلف' },
  { n: 'Aroob', u: by('103423099105051586915'), w: 'قبل 4 سنوات', t: 'من افضل الوجهات في تنوع الاختيارات غير التعامل الرائع !' },
  { n: 'Awad Majeed', u: by('118168151260786034160'), w: 'قبل سنتين', t: 'جميل جدا وراقى واثاث عصرى يناسب جميع الازواق' }
];
// all nine writers gave 5 stars, checked on Google Maps on 23 Dec 2026
// photos of the showroom by visitors, each with its owner's page
export const ROOMS = [['g-room1', '113533674417871815739'], ['g-room2', '113533674417871815739'], ['g-front', '113533674417871815739']].map(([k, id]) => ({ k, u: `https://www.google.com/maps/contrib/${id}/photos?hl=ar` }));
