import { countInArabic } from '../utilities/count-in-arabic.utility.js';
import type { Messages } from '../types/messages.type.js';

export const ARABIC: Messages = {
  driveLabel: 'الملفات',
  loading: 'جارٍ التحميل…',
  retry: 'إعادة المحاولة',
  myFiles: 'ملفاتي',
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
  me: 'أنا',
  emptyFolder: 'هذا المجلد فارغ.',
  selectedCount: (count) =>
    countInArabic(count, {
      one: 'عنصر واحد محدد',
      two: 'عنصران محددان',
      few: 'عناصر محددة',
      many: 'عنصرًا محددًا',
      other: 'عنصر محدد',
    }),
  clearSelection: 'إلغاء التحديد',
  networkFailed: 'لا يوجد اتصال. تحقق من الشبكة ثم أعد المحاولة.',
  notFound: 'لم يعد هذا العنصر موجودًا، أو لم يعد لديك إذن للوصول إليه.',
  tokenFailed: 'تعذّر تسجيل دخولك. أعد تحميل الصفحة.',
  userSuspended: 'حسابك موقوف.',
  somethingFailed: 'حدث خطأ. أعد المحاولة.',
};
