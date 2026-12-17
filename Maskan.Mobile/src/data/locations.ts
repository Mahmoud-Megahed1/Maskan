import { CityOption } from '../types';

/**
 * Complete Egyptian governorates and major districts/cities catalog.
 * IDs are 0 in fallback entries so clients only send `districtId` when fetched from `/api/locations`.
 */
export const FALLBACK_CITIES: CityOption[] = [
  {
    id: 0,
    nameEn: 'Cairo',
    nameAr: 'القاهرة',
    districts: [
      { id: 0, nameEn: 'New Cairo - El Lotus', nameAr: 'التجمع الخامس - منطقة اللوتس' },
      { id: 0, nameEn: 'New Cairo - El Narges', nameAr: 'التجمع الخامس - النرجس والنرجس الجديدة' },
      { id: 0, nameEn: 'New Cairo - El Banafsaj', nameAr: 'التجمع الخامس - منطقة البنفسج' },
      { id: 0, nameEn: 'New Cairo - El Yasmine', nameAr: 'التجمع الخامس - منطقة الياسمين' },
      { id: 0, nameEn: 'New Cairo - South Academy', nameAr: 'التجمع الخامس - منطقة جنوب الأكاديمية' },
      { id: 0, nameEn: 'New Cairo - Choueifat & West Golf', nameAr: 'التجمع الخامس - منطقة الشويفات وغرب الجولف' },
      { id: 0, nameEn: 'New Cairo - Beit El Watan', nameAr: 'التجمع الخامس - منطقة بيت الوطن' },
      { id: 0, nameEn: 'New Cairo - Al Andalus', nameAr: 'التجمع الخامس - منطقة الأندلس' },
      { id: 0, nameEn: 'New Cairo - Investors Area', nameAr: 'التجمع الخامس - المستثمرين الشمالية والجنوبية' },
      { id: 0, nameEn: 'Compound Mivida (Emaar)', nameAr: 'كمبوند ميفيدا (إعمار مصر)' },
      { id: 0, nameEn: 'Compound Hyde Park New Cairo', nameAr: 'كمبوند هايد بارك التجمع' },
      { id: 0, nameEn: 'Compound Palm Hills New Cairo', nameAr: 'كمبوند بالم هيلز التجمع' },
      { id: 0, nameEn: 'Compound Mountain View iCity', nameAr: 'كمبوند ماونتن فيو آي سيتي' },
      { id: 0, nameEn: 'Compound Villette (SODIC)', nameAr: 'كمبوند فيليت (سوديك)' },
      { id: 0, nameEn: 'Compound Eastown', nameAr: 'كمبوند إيست تاون (سوديك)' },
      { id: 0, nameEn: 'Al Rehab City', nameAr: 'مدينة الرحاب' },
      { id: 0, nameEn: 'Madinaty', nameAr: 'مدينتي' },
      { id: 0, nameEn: 'Mostakbal City', nameAr: 'مدينة المستقبل (مستقبل سيتي)' },
      { id: 0, nameEn: 'El Shorouk City', nameAr: 'مدينة الشروق' },
      { id: 0, nameEn: 'Badr City', nameAr: 'مدينة بدر' },
      { id: 0, nameEn: 'New Capital - R3', nameAr: 'العاصمة الإدارية الجديدة - الحي السكني R3' },
      { id: 0, nameEn: 'New Capital - R7', nameAr: 'العاصمة الإدارية الجديدة - الحي السكني R7' },
      { id: 0, nameEn: 'New Capital - R8', nameAr: 'العاصمة الإدارية الجديدة - الحي السكني R8' },
      { id: 0, nameEn: 'Maadi - Degla & Sarayat', nameAr: 'المعادي - دجلة والمعادي القديمة' },
      { id: 0, nameEn: 'Zahraa El Maadi', nameAr: 'المعادي - زهراء المعادي' },
      { id: 0, nameEn: 'Nasr City', nameAr: 'مدينة نصر' },
      { id: 0, nameEn: 'Heliopolis', nameAr: 'مصر الجديدة' },
      { id: 0, nameEn: 'Mokattam', nameAr: 'المقطم والهضبة الوسطى' },
      { id: 0, nameEn: 'Zamalek', nameAr: 'الزمالك' },
    ],
  },
  {
    id: 0,
    nameEn: 'Giza',
    nameAr: 'الجيزة',
    districts: [
      { id: 0, nameEn: 'Sheikh Zayed - Residential Districts', nameAr: 'مدينة الشيخ زايد - الأحياء السكنية (1 إلى 16)' },
      { id: 0, nameEn: 'New Zayed', nameAr: 'مدينة الشيخ زايد - منطقة زايد الجديدة' },
      { id: 0, nameEn: 'Compound Beverly Hills (SODIC)', nameAr: 'كمبوند بيفرلي هيلز (سوديك)' },
      { id: 0, nameEn: 'Compound Zayed Dunes', nameAr: 'كمبوند زايد ديونز' },
      { id: 0, nameEn: 'Compound Allegria (SODIC)', nameAr: 'كمبوند أليجريا (سوديك)' },
      { id: 0, nameEn: 'Compound Etapa Sheikh Zayed', nameAr: 'كمبوند إيتابا الشيخ زايد' },
      { id: 0, nameEn: '6th of October - Districts 1 to 12', nameAr: 'مدينة 6 أكتوبر - الأحياء من الأول إلى الثاني عشر' },
      { id: 0, nameEn: '6th of October - Northern Expansions', nameAr: 'مدينة 6 أكتوبر - منطقة التوسعات الشمالية' },
      { id: 0, nameEn: '6th of October - Green Belt', nameAr: 'مدينة 6 أكتوبر - منطقة الحزام الأخضر' },
      { id: 0, nameEn: 'Compound Palm Hills October', nameAr: 'كمبوند بالم هيلز أكتوبر' },
      { id: 0, nameEn: 'Compound Mountain View Chillout Park', nameAr: 'كمبوند ماونتن فيو تشيل أوت بارك' },
      { id: 0, nameEn: 'Hadayek Al Ahram', nameAr: 'حدائق الأهرام' },
      { id: 0, nameEn: 'October Gardens', nameAr: 'حدائق أكتوبر' },
      { id: 0, nameEn: 'Dokki', nameAr: 'الدقي' },
      { id: 0, nameEn: 'Mohandessin', nameAr: 'المهندسين' },
      { id: 0, nameEn: 'Agouza', nameAr: 'العجوزة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Alexandria',
    nameAr: 'الإسكندرية',
    districts: [
      { id: 0, nameEn: 'Smouha', nameAr: 'سموحة' },
      { id: 0, nameEn: 'Kafr Abdo', nameAr: 'كفر عبده' },
      { id: 0, nameEn: 'Roushdy', nameAr: 'رشدي' },
      { id: 0, nameEn: 'Loran', nameAr: 'لوران' },
      { id: 0, nameEn: 'Sidi Gaber', nameAr: 'سيدي جابر' },
      { id: 0, nameEn: 'San Stefano & Glim', nameAr: 'سان ستيفانو وجليم' },
      { id: 0, nameEn: 'Miami & Sidi Bishr', nameAr: 'ميامي وسيدي بشر' },
      { id: 0, nameEn: 'Montazah & Mamoura', nameAr: 'المنتزه والمعمورة' },
      { id: 0, nameEn: 'King Mariout', nameAr: 'كينج مريوط' },
      { id: 0, nameEn: 'New Borg El Arab', nameAr: 'برج العرب الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Qalyubia',
    nameAr: 'القليوبية',
    districts: [
      { id: 0, nameEn: 'Banha', nameAr: 'بنها' },
      { id: 0, nameEn: 'Obour City', nameAr: 'مدينة العبور' },
      { id: 0, nameEn: 'New Obour City', nameAr: 'مدينة العبور الجديدة' },
      { id: 0, nameEn: 'Shubra El Kheima', nameAr: 'شبرا الخيمة' },
      { id: 0, nameEn: 'Qalyub & El Qanater', nameAr: 'قليوب والقناطر الخيرية' },
    ],
  },
  {
    id: 0,
    nameEn: 'North Coast & Matrouh',
    nameAr: 'الساحل الشمالي ومطروح',
    districts: [
      { id: 0, nameEn: 'New Alamein City & Towers', nameAr: 'مدينة العلمين الجديدة والأبراج الشاطئية' },
      { id: 0, nameEn: 'Sidi Abdel Rahman - Marassi & Amwaj', nameAr: 'سيدي عبد الرحمن - مراسي وأمواج' },
      { id: 0, nameEn: 'Ras El Hekma', nameAr: 'منطقة رأس الحكمة' },
      { id: 0, nameEn: 'Hacienda Bay & White', nameAr: 'منطقة هاسيندا باي وهاسيندا وايت' },
      { id: 0, nameEn: 'Marina El Alamein', nameAr: 'مارينا العلمين' },
      { id: 0, nameEn: 'Marsa Matrouh', nameAr: 'مرسى مطروح' },
    ],
  },
  {
    id: 0,
    nameEn: 'Red Sea & South Sinai',
    nameAr: 'البحر الأحمر وجنوب سيناء',
    districts: [
      { id: 0, nameEn: 'El Gouna', nameAr: 'مدينة الجونة' },
      { id: 0, nameEn: 'Sahl Hasheesh', nameAr: 'منطقة سهل حشيش' },
      { id: 0, nameEn: 'Hurghada - Touristic Promenade', nameAr: 'الغردقة - الممشى السياحي والكوثر' },
      { id: 0, nameEn: 'Soma Bay & Makadi', nameAr: 'خليج سوما باي ومكادي' },
      { id: 0, nameEn: 'Sharm El Sheikh', nameAr: 'مدينة شرم الشيخ' },
      { id: 0, nameEn: 'Dahab & Nuweiba', nameAr: 'دهب ونويبع' },
    ],
  },
  {
    id: 0,
    nameEn: 'Damietta & Dakahlia',
    nameAr: 'دمياط والدقهلية',
    districts: [
      { id: 0, nameEn: 'New Damietta City', nameAr: 'مدينة دمياط الجديدة' },
      { id: 0, nameEn: 'Ras El Bar City', nameAr: 'مدينة رأس البر' },
      { id: 0, nameEn: 'Damietta City', nameAr: 'مدينة دمياط' },
      { id: 0, nameEn: 'New Mansoura City', nameAr: 'مدينة المنصورة الجديدة' },
      { id: 0, nameEn: 'Mansoura - University Area', nameAr: 'المنصورة - منطقة المشاية والجامعة' },
      { id: 0, nameEn: 'Talkha & Mit Ghamr', nameAr: 'طلخا وميت غمر' },
    ],
  },
  {
    id: 0,
    nameEn: 'Sharqia',
    nameAr: 'الشرقية',
    districts: [
      { id: 0, nameEn: 'Zagazig', nameAr: 'الزقازيق' },
      { id: 0, nameEn: '10th of Ramadan City', nameAr: 'مدينة العاشر من رمضان' },
      { id: 0, nameEn: 'Belbeis & Minya El Qamh', nameAr: 'بلبيس ومنيا القمح' },
      { id: 0, nameEn: 'Faqous', nameAr: 'فاقوس' },
    ],
  },
  {
    id: 0,
    nameEn: 'Gharbia',
    nameAr: 'الغربية',
    districts: [
      { id: 0, nameEn: 'Tanta', nameAr: 'طنطا' },
      { id: 0, nameEn: 'El Mahalla El Kubra', nameAr: 'المحلة الكبرى' },
      { id: 0, nameEn: 'Kafr El Zayat & Zefta', nameAr: 'كفر الزيات وزفتى' },
    ],
  },
  {
    id: 0,
    nameEn: 'Monufia',
    nameAr: 'المنوفية',
    districts: [
      { id: 0, nameEn: 'Shibin El Kom', nameAr: 'شبين الكوم' },
      { id: 0, nameEn: 'Sadat City', nameAr: 'مدينة السادات' },
      { id: 0, nameEn: 'Menouf & Ashmoun', nameAr: 'منوف وأشمون' },
    ],
  },
  {
    id: 0,
    nameEn: 'Beheira',
    nameAr: 'البحيرة',
    districts: [
      { id: 0, nameEn: 'Damanhur', nameAr: 'دمنهور' },
      { id: 0, nameEn: 'Kafr El Dawwar', nameAr: 'كفر الدوار' },
      { id: 0, nameEn: 'Rashid & Edko', nameAr: 'رشيد وإدكو' },
      { id: 0, nameEn: 'New Nubaria', nameAr: 'مدينة النوبارية الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Kafr El Sheikh',
    nameAr: 'كفر الشيخ',
    districts: [
      { id: 0, nameEn: 'Kafr El Sheikh City', nameAr: 'مدينة كفر الشيخ' },
      { id: 0, nameEn: 'Desouk', nameAr: 'دسوق' },
      { id: 0, nameEn: 'Baltim', nameAr: 'مصيف بلطيم' },
    ],
  },
  {
    id: 0,
    nameEn: 'Port Said',
    nameAr: 'بورسعيد',
    districts: [
      { id: 0, nameEn: 'Al Sharq & Port Fouad', nameAr: 'حي الشرق وبورفؤاد' },
      { id: 0, nameEn: 'Al Arab & Al Zohour', nameAr: 'حي العرب والزهور' },
      { id: 0, nameEn: 'New Port Said', nameAr: 'مدينة شرق بورسعيد الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Ismailia',
    nameAr: 'الإسماعيلية',
    districts: [
      { id: 0, nameEn: 'Ismailia City', nameAr: 'مدينة الإسماعيلية' },
      { id: 0, nameEn: 'Fayed', nameAr: 'فايد' },
      { id: 0, nameEn: 'El Qantara', nameAr: 'القنطرة غرب وشرق' },
    ],
  },
  {
    id: 0,
    nameEn: 'Suez',
    nameAr: 'السويس',
    districts: [
      { id: 0, nameEn: 'Suez City', nameAr: 'مدينة السويس' },
      { id: 0, nameEn: 'Ain Sokhna', nameAr: 'العين السخنة' },
      { id: 0, nameEn: 'Galala & Ataqa', nameAr: 'الجلالة وعتاقة' },
    ],
  },
  {
    id: 0,
    nameEn: 'North Sinai',
    nameAr: 'شمال سيناء',
    districts: [
      { id: 0, nameEn: 'El Arish', nameAr: 'العريش' },
      { id: 0, nameEn: 'Bir El Abd', nameAr: 'بئر العبد والشيخ زويد' },
    ],
  },
  {
    id: 0,
    nameEn: 'Fayoum',
    nameAr: 'الفيوم',
    districts: [
      { id: 0, nameEn: 'Fayoum City', nameAr: 'مدينة الفيوم' },
      { id: 0, nameEn: 'New Fayoum City', nameAr: 'مدينة الفيوم الجديدة' },
      { id: 0, nameEn: 'Tunis & Lake Qarun', nameAr: 'تونس وبحيرة قارون' },
    ],
  },
  {
    id: 0,
    nameEn: 'Beni Suef',
    nameAr: 'بني سويف',
    districts: [
      { id: 0, nameEn: 'Beni Suef City', nameAr: 'مدينة بني سويف' },
      { id: 0, nameEn: 'New Beni Suef City', nameAr: 'مدينة بني سويف الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Minya',
    nameAr: 'المنيا',
    districts: [
      { id: 0, nameEn: 'Minya City', nameAr: 'مدينة المنيا' },
      { id: 0, nameEn: 'New Minya City', nameAr: 'مدينة المنيا الجديدة' },
      { id: 0, nameEn: 'Mallawi & Samalut', nameAr: 'ملوي وسمالوط' },
    ],
  },
  {
    id: 0,
    nameEn: 'Assiut',
    nameAr: 'أسيوط',
    districts: [
      { id: 0, nameEn: 'Assiut City', nameAr: 'مدينة أسيوط' },
      { id: 0, nameEn: 'New Assiut City', nameAr: 'مدينة أسيوط الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Sohag',
    nameAr: 'سوهاج',
    districts: [
      { id: 0, nameEn: 'Sohag City', nameAr: 'مدينة سوهاج' },
      { id: 0, nameEn: 'New Sohag City', nameAr: 'مدينة سوهاج الجديدة' },
      { id: 0, nameEn: 'Girga & Akhmim', nameAr: 'جرجا وأخميم' },
    ],
  },
  {
    id: 0,
    nameEn: 'Qena',
    nameAr: 'قنا',
    districts: [
      { id: 0, nameEn: 'Qena City', nameAr: 'مدينة قنا' },
      { id: 0, nameEn: 'New Qena City', nameAr: 'مدينة قنا الجديدة' },
      { id: 0, nameEn: 'Nag Hammadi', nameAr: 'نجع حمادي' },
    ],
  },
  {
    id: 0,
    nameEn: 'Luxor',
    nameAr: 'الأقصر',
    districts: [
      { id: 0, nameEn: 'Luxor City', nameAr: 'مدينة الأقصر' },
      { id: 0, nameEn: 'New Tiba City', nameAr: 'مدينة طيبة الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'Aswan',
    nameAr: 'أسوان',
    districts: [
      { id: 0, nameEn: 'Aswan City', nameAr: 'مدينة أسوان' },
      { id: 0, nameEn: 'New Aswan City', nameAr: 'مدينة أسوان الجديدة' },
    ],
  },
  {
    id: 0,
    nameEn: 'New Valley',
    nameAr: 'الوادي الجديد',
    districts: [
      { id: 0, nameEn: 'El Kharga', nameAr: 'الخارجة' },
      { id: 0, nameEn: 'El Dakhla & Farafra', nameAr: 'الداخلة والفرافرة' },
    ],
  },
];

const CITY_CENTER_COORDS: Record<string, { latitude: number; longitude: number }> = {
  cairo: { latitude: 30.0444, longitude: 31.2357 },
  giza: { latitude: 30.0131, longitude: 30.974 },
  alexandria: { latitude: 31.2001, longitude: 29.9187 },
  qalyubia: { latitude: 30.4591, longitude: 31.1786 },
  'north coast & matrouh': { latitude: 30.8342, longitude: 28.9524 },
  'red sea & south sinai': { latitude: 27.2579, longitude: 33.8116 },
  'damietta & dakahlia': { latitude: 31.4347, longitude: 31.6626 },
  sharqia: { latitude: 30.5877, longitude: 31.502 },
  gharbia: { latitude: 30.7865, longitude: 31.0004 },
  monufia: { latitude: 30.5526, longitude: 31.0101 },
  beheira: { latitude: 31.0341, longitude: 30.4682 },
  'kafr el sheikh': { latitude: 31.1107, longitude: 30.9388 },
  'port said': { latitude: 31.2653, longitude: 32.3019 },
  ismailia: { latitude: 30.5965, longitude: 32.2715 },
  suez: { latitude: 29.9668, longitude: 32.5498 },
  'north sinai': { latitude: 31.1321, longitude: 33.8033 },
  fayoum: { latitude: 29.3084, longitude: 30.8428 },
  'beni suef': { latitude: 29.0661, longitude: 31.0994 },
  minya: { latitude: 28.1099, longitude: 30.7503 },
  assiut: { latitude: 27.1783, longitude: 31.1859 },
  sohag: { latitude: 26.5569, longitude: 31.6948 },
  qena: { latitude: 26.1551, longitude: 32.716 },
  luxor: { latitude: 25.6872, longitude: 32.6396 },
  aswan: { latitude: 24.0889, longitude: 32.8998 },
  'new valley': { latitude: 25.439, longitude: 30.5586 },
};

const DISTRICT_COORDS: Record<string, { latitude: number; longitude: number }> = {
  'new cairo': { latitude: 30.025, longitude: 31.49 },
  mivida: { latitude: 30.0145, longitude: 31.5318 },
  'hyde park': { latitude: 30.0115, longitude: 31.52 },
  'mountain view icity': { latitude: 30.0442, longitude: 31.5648 },
  rehab: { latitude: 30.0598, longitude: 31.4955 },
  madinaty: { latitude: 30.107, longitude: 31.635 },
  'new capital': { latitude: 30.007, longitude: 31.735 },
  maadi: { latitude: 29.9602, longitude: 31.2569 },
  'nasr city': { latitude: 30.0561, longitude: 31.3301 },
  heliopolis: { latitude: 30.0911, longitude: 31.3225 },
  zamalek: { latitude: 30.0618, longitude: 31.2194 },
  'sheikh zayed': { latitude: 30.036, longitude: 30.985 },
  '6th of october': { latitude: 29.95, longitude: 30.92 },
  dokki: { latitude: 30.038, longitude: 31.212 },
  mohandessin: { latitude: 30.056, longitude: 31.201 },
  obour: { latitude: 30.205, longitude: 31.458 },
  banha: { latitude: 30.4659, longitude: 31.1848 },
  'el gouna': { latitude: 27.3941, longitude: 33.6782 },
  marassi: { latitude: 30.9695, longitude: 28.7651 },
  'new damietta': { latitude: 31.4347, longitude: 31.6626 },
  'ras el bar': { latitude: 31.5112, longitude: 31.8384 },
  'damietta city': { latitude: 31.4175, longitude: 31.8144 },
  mansoura: { latitude: 31.0409, longitude: 31.3785 },
  sharm: { latitude: 27.9158, longitude: 34.3299 },
  '10th of ramadan': { latitude: 30.2995, longitude: 31.7418 },
  tanta: { latitude: 30.7865, longitude: 31.0004 },
  'ain sokhna': { latitude: 29.6002, longitude: 32.3167 },
};

/**
 * Merges server-provided cities with any missing Egyptian governorates from FALLBACK_CITIES.
 */
export function mergeLocationsWithFallback(remote: CityOption[]): CityOption[] {
  const byCity = new Map<string, CityOption>();
  for (const c of remote) {
    byCity.set(c.nameEn.toLowerCase(), { ...c, districts: [...c.districts] });
  }
  for (const fb of FALLBACK_CITIES) {
    const key = fb.nameEn.toLowerCase();
    const existing = byCity.get(key);
    if (!existing) {
      byCity.set(key, fb);
    } else {
      const existingDistNames = new Set(existing.districts.map((d) => d.nameEn.toLowerCase()));
      for (const d of fb.districts) {
        if (!existingDistNames.has(d.nameEn.toLowerCase())) {
          existing.districts.push(d);
        }
      }
    }
  }
  return Array.from(byCity.values());
}

/**
 * Returns realistic default coordinates for a selected Egyptian city/district.
 */
export function getDefaultCoordsForLocation(cityName: string, districtName?: string): { latitude: number; longitude: number } {
  const distLower = (districtName ?? '').toLowerCase();
  for (const [key, coords] of Object.entries(DISTRICT_COORDS)) {
    if (distLower.includes(key)) {
      return coords;
    }
  }
  const cityKey = cityName.trim().toLowerCase();
  return CITY_CENTER_COORDS[cityKey] ?? { latitude: 30.0444, longitude: 31.2357 };
}

/**
 * Parses an existing property's "District, City" string into matching catalog items.
 */
export function matchCityAndDistrict(
  cities: CityOption[],
  locationText?: string,
): { cityName: string; districtName: string; districtId?: number } {
  const raw = (locationText ?? '').trim();
  const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const first = parts[0]?.toLowerCase() ?? '';
  const second = parts[1]?.toLowerCase() ?? '';

  for (const city of cities) {
    const cityMatches = second && city.nameEn.toLowerCase().includes(second);
    for (const d of city.districts) {
      if (first && (d.nameEn.toLowerCase() === first || d.nameEn.toLowerCase().includes(first) || (cityMatches && first.includes(d.nameEn.toLowerCase())))) {
        return { cityName: city.nameEn, districtName: d.nameEn, districtId: d.id > 0 ? d.id : undefined };
      }
    }
  }

  for (const city of cities) {
    if (second && city.nameEn.toLowerCase().includes(second)) {
      const firstDist = city.districts[0];
      return {
        cityName: city.nameEn,
        districtName: firstDist?.nameEn ?? '',
        districtId: firstDist && firstDist.id > 0 ? firstDist.id : undefined,
      };
    }
  }

  const defaultCity = cities[0];
  const defaultDist = defaultCity?.districts[0];
  return {
    cityName: defaultCity?.nameEn ?? 'Cairo',
    districtName: defaultDist?.nameEn ?? 'New Cairo - El Lotus',
    districtId: defaultDist && defaultDist.id > 0 ? defaultDist.id : undefined,
  };
}
