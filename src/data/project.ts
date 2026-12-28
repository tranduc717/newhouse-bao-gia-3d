import raw from './project.json';
import type { About, Legal, AuxRule, Gallery, Locations, ChoiceItem, Contact, Contracts, DesignDocs, EstimateSection, Milestone, PaymentStage, Permit, QuickQuote, Room, ScheduleTask, VatPeriod } from './types';

export const project = raw;
export const rooms = raw.building.rooms.items as Room[];
export const sections = raw.estimate.sections as EstimateSection[];
export const choiceItems = raw.estimate.choiceItems.items as ChoiceItem[];
export const choiceMeta = raw.estimate.choiceItems;
export const auxRule = raw.estimate.choiceItems.auxRule as AuxRule;
export const locations = raw.estimate.locations as unknown as Locations;
export const vatSchedule = raw.settings.vat.schedule as VatPeriod[];
export const grid = raw.building.grid;
export const levels = raw.building.levels;
export const contractor = raw.parties.contractor;
export const schedule = raw.schedule;
export const tasks = raw.schedule.tasks as ScheduleTask[];
export const milestones = raw.schedule.milestones as Milestone[];
export const paymentStages = raw.paymentSchedule.stages as PaymentStage[];
// A7
export const designDocs = raw.designDocs as DesignDocs;
export const permit = raw.permit as Permit;
export const contracts = raw.contracts as unknown as Contracts;
export const contact = raw.contact as Contact;
export const warranty = raw.warranty;
// D5
export const showNormEstimate = raw.settings.showNormEstimate === true;
export const quantityUpdate = raw.estimate.quantityUpdate;
// A9: thư viện ảnh sa bàn + ảnh bìa (A8 bỏ 3D)
export const gallery = raw.gallery as unknown as Gallery;
export const overview = raw.overview as { heroImage: string; heroAlt: string; heroLabel: string; ogImage: string };
// A10: người phụ trách, điều khoản & bảo mật
export const about = raw.about as About;
export const legal = raw.legal as Legal;
// A11: báo giá nhanh + gói vật tư
export const quick = raw.quickQuote as unknown as QuickQuote;
/** Khối "Người phụ trách" chỉ hiện khi có ảnh hoặc số năm (không bịa số) */
export const showAbout = !!(about.photo || about.years);
export const pastProjects = raw.settings.showPastProjects ? about.projects : [];
