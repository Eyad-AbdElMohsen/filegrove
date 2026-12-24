import { countInArabic } from '../utilities/count-in-arabic.utility.js';
import type { Messages } from '../types/messages.type.js';

function countItems(count: number): string {
  return countInArabic(count, {
    one: 'عنصر واحد',
    two: 'عنصرين',
    few: 'عناصر',
    many: 'عنصرًا',
    other: 'عنصر',
  });
}

function countFiles(count: number): string {
  return countInArabic(count, {
    one: 'ملف واحد',
    two: 'ملفين',
    few: 'ملفات',
    many: 'ملفًا',
    other: 'ملف',
  });
}

function countPeople(count: number): string {
  return countInArabic(count, {
    one: 'شخص واحد',
    two: 'شخصين',
    few: 'أشخاص',
    many: 'شخصًا',
    other: 'شخص',
  });
}

export const ARABIC: Messages = {
  driveLabel: 'الملفات',
  loading: 'جارٍ التحميل…',
  retry: 'إعادة المحاولة',
  dismiss: 'إخفاء',
  close: 'إغلاق',
  cancel: 'إلغاء',
  create: 'إنشاء',
  save: 'حفظ',
  showMore: 'عرض المزيد',
  sectionsLabel: 'الأقسام',
  openSections: 'فتح الأقسام',
  myFiles: 'ملفاتي',
  recent: 'الأخيرة',
  sharedWithMe: 'المشتركة معي',
  starred: 'المميزة بنجمة',
  trash: 'سلة المحذوفات',
  storage: 'المساحة',
  search: 'البحث بالاسم',
  clearSearch: 'مسح البحث',
  searchResults: (search) => `نتائج البحث عن «\u2068${search}\u2069»`,
  folder: 'مجلد',
  breadcrumbsLabel: 'المسار',
  retryPath: 'إعادة تحميل المسار',
  itemsLabel: 'العناصر',
  columns: {
    name: 'الاسم',
    owner: 'المالك',
    updatedAt: 'آخر تعديل',
    size: 'الحجم',
  },
  columnOfActions: 'الإجراءات',
  me: 'أنا',
  isStarred: 'مميز بنجمة',
  emptyFolder: 'هذا المجلد فارغ.',
  emptySections: {
    myFiles: 'ليس لديك ملفات بعد.',
    recent: 'تظهر هنا الملفات التي ترفعها أو تعدّلها أو تفتحها.',
    sharedWithMe: 'يظهر هنا ما يشاركه الآخرون معك.',
    starred: 'ميّز عنصرًا بنجمة لتجده هنا.',
    trash: 'سلة المحذوفات فارغة.',
    storage: 'ليس لديك ملفات بعد.',
  },
  emptySearch: 'لا يوجد عنصر بهذا الاسم.',
  actions: {
    open: 'فتح',
    download: 'تنزيل',
    star: 'إضافة نجمة',
    unstar: 'إزالة النجمة',
    rename: 'إعادة التسمية',
    replace: 'استبدال المحتوى',
    move: 'نقل',
    group: 'مجلد جديد بالعناصر المحددة',
    trash: 'نقل إلى سلة المحذوفات',
    restore: 'استعادة',
    delete: 'حذف نهائي',
    remove: 'إزالة من ملفاتي',
    leave: 'إزالة وصولي',
  },
  actionsLabel: (name) => `إجراءات ${name}`,
  itemCount: countItems,
  selectedCount: (count) =>
    countInArabic(count, {
      one: 'عنصر واحد محدد',
      two: 'عنصران محددان',
      few: 'عناصر محددة',
      many: 'عنصرًا محددًا',
      other: 'عنصر محدد',
    }),
  clearSelection: 'إلغاء التحديد',
  tooManySelected: (limit) => `حدد ${countItems(limit)} على الأكثر لتغييرها.`,
  selectionActionsLabel: 'إجراءات العناصر المحددة',
  newFolder: 'مجلد جديد',
  nameNotAllowed:
    'لا يمكن أن يحتوي الاسم على شرطة مائلة، أو أن يكون نقطة أو نقطتين فقط.',
  groupTitle: (count) => `مجلد جديد يضم ${countItems(count)}`,
  moveTitle: (count) => `نقل ${countItems(count)}`,
  moveHere: 'نقل إلى هنا',
  noFolders: 'لا توجد مجلدات هنا.',
  upload: 'رفع',
  uploadFiles: 'ملفات',
  uploadFolder: 'مجلد',
  uploadsLabel: 'عمليات الرفع',
  uploadsRunning: (count) => `جارٍ رفع ${countFiles(count)}`,
  uploadsPaused: (count) => `توقف رفع ${countFiles(count)} مؤقتًا`,
  uploadsFailed: (count) => `تعذّر رفع ${countFiles(count)}`,
  uploadsDone: (count) => `اكتمل رفع ${countFiles(count)}`,
  uploadStatuses: {
    waiting: 'في الانتظار',
    sending: 'جارٍ الرفع',
    finishing: 'جارٍ الإنهاء…',
    paused: 'متوقف مؤقتًا',
    done: 'اكتمل الرفع',
  },
  sentOf: (sent, total) => `${sent} من ${total}`,
  showUploads: 'عرض عمليات الرفع',
  hideUploads: 'إخفاء عمليات الرفع',
  closeUploads: 'إغلاق عمليات الرفع',
  pauseAll: 'إيقاف الكل مؤقتًا',
  resumeAll: 'استئناف الكل',
  cancelAll: 'إلغاء الكل',
  cancelUploadsTitle: 'إلغاء كل عمليات الرفع؟',
  cancelUploadsExplanation:
    'ستبقى الملفات التي اكتمل رفعها. أما البقية فيبدأ رفعها من جديد إذا رفعتها مرة أخرى.',
  keepUploading: 'متابعة الرفع',
  pauseUpload: (name) => `إيقاف رفع ${name} مؤقتًا`,
  resumeUpload: (name) => `استئناف رفع ${name}`,
  retryUpload: (name) => `إعادة محاولة رفع ${name}`,
  cancelUpload: (name) => `إلغاء رفع ${name}`,
  replaceExplanation:
    'يحتفظ العنصر باسمه ومكانه ومن تشاركه معهم. أما المحتوى القديم فيُحذف ولا يمكن استعادته.',
  trashNote: 'ما زالت العناصر هنا تشغل مساحتك، وتُحذف نهائيًا بعد فترة.',
  deleteTitle: (count) => `حذف ${countItems(count)} نهائيًا؟`,
  deleteExplanation:
    'لا يمكن التراجع عن هذا. تُحذف المجلدات بما فيها. وما يملكه آخرون فقط يعود إلى ملفاتهم مع كل ما بداخله.',
  remove: 'إزالة',
  removeTitle: (count) => `إزالة ${countItems(count)} من ملفاتك؟`,
  removeExplanation: 'أنت لا تملك هذا، لذلك يعود إلى ملفات مالكه ولا يُحذف.',
  removalEffect: (itemCount, userCount) =>
    userCount === 0
      ? `الإجمالي: إزالة ${countItems(itemCount)}. لن يفقد أحد غيرك الوصول.`
      : `الإجمالي: إزالة ${countItems(itemCount)}، وقد يتأثر وصول ${countPeople(userCount)}.`,
  leaveTitle: 'إزالة وصولك؟',
  leaveExplanation:
    'لا يستطيع إعادة وصولك إلا من يحق له مشاركة هذا العنصر. وإن كان مجلد أعلى منه مشتركًا معك أيضًا، فسيظل بإمكانك فتحه من هناك.',
  usedOf: (used, limit) => `تم استخدام ${used} من ${limit}`,
  heldForUploads: (size) => `${size} إضافية محجوزة لعمليات رفع لم تكتمل.`,
  storageNote:
    'هذه هي الملفات التي تملكها، الأكبر أولًا. وتشمل ما في سلة المحذوفات وما في مجلدات الآخرين.',
  openUploads: 'عمليات رفع لم تكتمل',
  openUploadsExplanation:
    'توقفت قبل أن تنتهي، أو ما زالت تعمل في صفحة أو على جهاز آخر. ألغِها لتحرير مساحتها.',
  chooseFile: 'اختيار ملف',
  preparingZips: (count) =>
    count === 1
      ? 'جارٍ تجهيز الملف المضغوط. سيبدأ التنزيل تلقائيًا.'
      : 'جارٍ تجهيز الملفات المضغوطة. سيبدأ التنزيل تلقائيًا.',
  noPreview: 'لا يمكن عرض هذا الملف هنا، لكن يمكنك تنزيله.',
  previousFile: 'الملف السابق',
  nextFile: 'الملف التالي',
  networkFailed: 'لا يوجد اتصال. تحقق من الشبكة ثم أعد المحاولة.',
  notFound: 'لم يعد هذا العنصر موجودًا، أو لم يعد لديك إذن للوصول إليه.',
  tokenFailed: 'تعذّر تسجيل دخولك. أعد تحميل الصفحة.',
  userSuspended: 'حسابك موقوف.',
  insufficientRole: 'ليس لديك إذن للقيام بهذا هنا.',
  movedIntoItself: 'لا يمكن نقل مجلد إلى داخله.',
  differentDrives: 'لا يمكن نقل العناصر إلى ملفات شخص آخر.',
  differentFolders: 'يجب أن تكون العناصر في المجلد نفسه.',
  tooDeep: 'عدد المجلدات المتداخلة هنا كبير جدًا.',
  inTrash: 'هذا العنصر في سلة المحذوفات. استعده أولًا.',
  notInTrash: 'لم يعد هذا العنصر في سلة المحذوفات.',
  parentInTrash: 'مجلد هذا العنصر في سلة المحذوفات. استعده أولًا.',
  inheritedRole: 'وصولك يأتي من مجلد أعلى. أزِله من هناك.',
  nameRefused: 'هذا الاسم غير مسموح به.',
  quotaExceeded: 'لا توجد مساحة كافية.',
  fileTooLarge: 'حجم هذا الملف أكبر من المسموح به.',
  fileTypeNotAllowed: 'هذا النوع من الملفات غير مسموح به.',
  fileChanged: 'تغيّر الملف على جهازك. ارفعه من جديد.',
  changedMeanwhile: 'غيّر شخص آخر هذا العنصر في هذه الأثناء. راجعه مرة أخرى.',
  uploadLost: 'توقف الرفع مدة طويلة. أعد المحاولة.',
  zipFailed: 'تعذّر تجهيز الملف المضغوط. أعد المحاولة.',
  tooManyDownloads: 'انتظر حتى تجهز ملفاتك المضغوطة الأخرى.',
  tooManyItems: 'عدد الملفات أكبر من أن يُنزَّل مرة واحدة. حدد عددًا أقل.',
  somethingFailed: 'حدث خطأ. أعد المحاولة.',
};
