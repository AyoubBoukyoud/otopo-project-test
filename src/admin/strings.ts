import type { LeadStatus } from '../../shared/leads'
import { useSite } from '../content/useSite'
import { usePreferences } from '../preferences/store'
import type { StatusFilter } from './api'

const en = {
  admin: 'Admin',
  checking: 'Checking your session…',
  disabledTitle: 'The lead inbox is switched off',
  disabledBody: (variable: string) =>
    `Set ${variable} (12 characters or more) on the server and restart it to turn it on.`,
  unreachableTitle: 'Can’t reach the server',
  unreachableBody: 'Check that the app server is running, then try again.',
  tryAgain: 'Try again',

  loginTitle: 'Lead inbox',
  loginIntro: 'Messages sent through the contact form land here.',
  passwordLabel: 'Admin password',
  passwordMissing: 'Enter the admin password.',
  passwordWrong: 'That password is not right. Try again.',
  tooManyAttempts: 'Too many attempts. Wait 15 minutes, then try again.',
  signInFailed: 'Could not sign in. Check your connection and try again.',
  signIn: 'Sign in',
  signingIn: 'Signing in…',

  pageTitle: 'Lead inbox',
  refresh: 'Refresh',
  refreshing: 'Refreshing…',
  exportCsv: 'Export CSV',
  signOut: 'Sign out',
  leads: 'Leads',
  newOfTotal: (newCount: number, total: number) => `${newCount} new of ${total}`,
  filterLabel: 'Filter by status',
  search: 'Search',
  searchPlaceholder: 'Name, email or any word',
  loadingLeads: 'Loading leads',
  loadFailed: 'Could not load leads.',
  loadFailedHint: 'Check your connection and try again.',
  noMatch: (query: string) => `No leads match “${query}”`,
  noMatchHint: 'Try a shorter search or another status.',
  noLeadsYet: 'No leads yet',
  noLeadsWithStatus: (status: string) => `No ${status.toLowerCase()} leads`,
  emptyHint:
    'Messages sent through the contact form show up here. The list refreshes every 30 seconds.',
  noSelection: 'No lead selected',
  noSelectionHint: 'Choose a lead from the list to read the full message.',
  leadDetails: 'Lead details',
  newLeads: (count: number) =>
    `${count} new ${count === 1 ? 'lead' : 'leads'} received.`,
  refreshFailed: 'Could not refresh the inbox. Showing the last loaded leads.',
  movedTo: (status: string) => `Moved to ${status}.`,
  deleted: 'Lead deleted.',

  allLeads: 'All leads',
  received: 'Received',
  service: 'Service',
  budget: 'Budget',
  message: 'Message',
  reply: 'Reply by email',
  replySubject: (studio: string) => `Your enquiry to ${studio}`,
  saving: 'Saving…',
  updateFailed: 'Could not update this lead. Try again.',
  deleteFailed: 'Could not delete this lead. Try again.',
  deleteLead: 'Delete lead',
  confirmDeleteLabel: 'Confirm delete',
  confirmDelete: 'Delete this lead for good?',
  delete: 'Delete',
  deleting: 'Deleting…',
  keep: 'Keep it',
  justNow: 'just now',

  status: { new: 'New', contacted: 'Contacted', archived: 'Archived' } as Record<
    LeadStatus,
    string
  >,
  filters: {
    new: 'New',
    contacted: 'Contacted',
    archived: 'Archived',
    all: 'All',
  } as Record<StatusFilter, string>,
  moveTo: {
    new: 'Mark as new',
    contacted: 'Mark contacted',
    archived: 'Archive',
  } as Record<LeadStatus, string>,
}

export type AdminStrings = typeof en

const ar: AdminStrings = {
  admin: 'الإدارة',
  checking: 'جارٍ التحقق من جلستك…',
  disabledTitle: 'صندوق العملاء المحتملين متوقف',
  disabledBody: (variable) =>
    `اضبط ${variable} (12 حرفًا أو أكثر) على الخادم ثم أعد تشغيله لتفعيله.`,
  unreachableTitle: 'تعذّر الوصول إلى الخادم',
  unreachableBody: 'تأكد من أن خادم التطبيق يعمل، ثم حاول مرة أخرى.',
  tryAgain: 'حاول مرة أخرى',

  loginTitle: 'صندوق العملاء المحتملين',
  loginIntro: 'تصل إلى هنا الرسائل المرسلة عبر نموذج التواصل.',
  passwordLabel: 'كلمة مرور الإدارة',
  passwordMissing: 'أدخل كلمة مرور الإدارة.',
  passwordWrong: 'كلمة المرور غير صحيحة. حاول مرة أخرى.',
  tooManyAttempts: 'محاولات كثيرة. انتظر 15 دقيقة ثم حاول مرة أخرى.',
  signInFailed: 'تعذّر تسجيل الدخول. تحقق من اتصالك وحاول مرة أخرى.',
  signIn: 'تسجيل الدخول',
  signingIn: 'جارٍ تسجيل الدخول…',

  pageTitle: 'صندوق العملاء المحتملين',
  refresh: 'تحديث',
  refreshing: 'جارٍ التحديث…',
  exportCsv: 'تصدير CSV',
  signOut: 'تسجيل الخروج',
  leads: 'الطلبات',
  newOfTotal: (newCount, total) => `${newCount} جديد من ${total}`,
  filterLabel: 'التصفية حسب الحالة',
  search: 'بحث',
  searchPlaceholder: 'الاسم أو البريد أو أي كلمة',
  loadingLeads: 'جارٍ تحميل العملاء المحتملين',
  loadFailed: 'تعذّر تحميل العملاء المحتملين.',
  loadFailedHint: 'تحقق من اتصالك وحاول مرة أخرى.',
  noMatch: (query) => `لا توجد نتائج تطابق «${query}»`,
  noMatchHint: 'جرّب بحثًا أقصر أو حالة أخرى.',
  noLeadsYet: 'لا يوجد عملاء محتملون بعد',
  noLeadsWithStatus: (status) => `لا يوجد عملاء محتملون بحالة «${status}»`,
  emptyHint: 'تظهر هنا الرسائل المرسلة عبر نموذج التواصل. تتحدّث القائمة كل 30 ثانية.',
  noSelection: 'لم يتم اختيار أي عميل',
  noSelectionHint: 'اختر عميلًا من القائمة لقراءة الرسالة كاملة.',
  leadDetails: 'تفاصيل العميل',
  newLeads: (count) =>
    count === 1 ? 'وصل عميل محتمل جديد.' : `وصل ${count} عملاء محتملين جدد.`,
  refreshFailed: 'تعذّر تحديث الصندوق. نعرض آخر قائمة تم تحميلها.',
  movedTo: (status) => `نُقل إلى «${status}».`,
  deleted: 'تم حذف العميل.',

  allLeads: 'كل العملاء',
  received: 'وصل في',
  service: 'الخدمة',
  budget: 'الميزانية',
  message: 'الرسالة',
  reply: 'الرد بالبريد',
  replySubject: (studio) => `استفسارك إلى ${studio}`,
  saving: 'جارٍ الحفظ…',
  updateFailed: 'تعذّر تحديث هذا العميل. حاول مرة أخرى.',
  deleteFailed: 'تعذّر حذف هذا العميل. حاول مرة أخرى.',
  deleteLead: 'حذف العميل',
  confirmDeleteLabel: 'تأكيد الحذف',
  confirmDelete: 'حذف هذا العميل نهائيًا؟',
  delete: 'حذف',
  deleting: 'جارٍ الحذف…',
  keep: 'إبقاء',
  justNow: 'الآن',

  status: { new: 'جديد', contacted: 'تم التواصل', archived: 'مؤرشف' },
  filters: { new: 'جديد', contacted: 'تم التواصل', archived: 'مؤرشف', all: 'الكل' },
  moveTo: { new: 'إعادة إلى جديد', contacted: 'تم التواصل', archived: 'أرشفة' },
}

const strings = { en, ar }

export function useAdminStrings() {
  return strings[usePreferences().locale]
}

/** Translates the English service and budget values that leads are stored with. */
export function useLeadLabels() {
  const site = useSite()
  const services: Record<string, string> = site.serviceLabels
  const budgets: Record<string, string> = site.budgetLabels
  return {
    studio: site.name,
    service: (value: string) => services[value] ?? value,
    budget: (value: string) => budgets[value] ?? value,
  }
}
