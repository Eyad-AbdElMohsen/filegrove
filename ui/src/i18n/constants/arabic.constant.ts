import type { Messages } from '../types/messages.type.js';

export const ARABIC: Messages = {
  driveLabel: 'الملفات',
  loading: 'جارٍ التحميل…',
  retry: 'إعادة المحاولة',
  signedInAs: (name) => `تم تسجيل الدخول باسم ${name}`,
  networkFailed: 'لا يوجد اتصال. تحقق من الشبكة ثم أعد المحاولة.',
  tokenFailed: 'تعذّر تسجيل دخولك. أعد تحميل الصفحة.',
  userSuspended: 'حسابك موقوف.',
  somethingFailed: 'حدث خطأ. أعد المحاولة.',
};
