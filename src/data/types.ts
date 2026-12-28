export type LevelKey = 'T1' | 'T2' | 'Tum' | 'Mai';
export interface Room { id: string; level: LevelKey; name: string; x: [number, number]; y: [number, number]; areaLabel_m2: number | null; kind: 'room' | 'wet' | 'outdoor' | 'stair'; detail?: string }
export interface EstimateItem { code: string; name: string; unit: string; qty: number; unitPrice: number; amount: number; note?: string; material?: string; highlighted?: boolean; choiceItem?: string; base?: number; addedAt?: string; qtyContract?: number; amountContract?: number; qtySource?: string; qtyNote?: string; kind?: 'adjust'; normReference?: { label: string; amount_approx: number; source: string } }
export interface EstimateGroup { code: string; name: string; subtotal: number; items: EstimateItem[] }
export interface EstimateSection { code: string; name: string; subtotal: number; includedInTotal?: boolean; note?: string; items?: EstimateItem[]; groups?: EstimateGroup[] }
export interface ChoiceOption { label: string; amount: number; unitPrice?: number; delta?: number; priceSource?: string; note?: string | null }
export interface ChoiceQuote { label: string; unitPrice: number; unitPriceGross: number; amount: number; delta: number; range: string; source: string; url: string; note: string | null; default: boolean }
/** A9: ảnh tĩnh hạng mục A/B (public/<visualDir><img>-<rộng>.webp); imgB = ảnh riêng phương án B (lan can) */
export interface ChoiceVisual { img: string; imgB?: string; w: number; h: number; note?: string }
export interface ChoiceItem { id: string; name: string; lines: string[]; qty: number; qtyContract?: number; unit: string; qtyLabel: string; selected: 'A' | 'B'; defaultQuote: number; optionA: ChoiceOption; optionB: ChoiceOption; quotes: ChoiceQuote[]; visual: ChoiceVisual }
export interface AuxRule { default: boolean; text: string; lines: Record<string, { rate: number; of: string[] }> }
export interface VatPeriod { ratePercent: number; validFrom: string; validTo: string | null; basis: string }
export interface ScheduleTask { id: string; name: string; start: number; end: number; zones: string[] }
export interface Milestone { stage: number; day: number }
export interface PaymentStage { stage: number; percent: number; amount: number; milestone: string }

/* ───────── A7: hồ sơ thiết kế, xin phép, hợp đồng, liên hệ */
export interface Sheet { no: string; name: string; scale: string | null; kind: string }
export interface DesignDocs { note: string; free: { amount: number; qty: number; unitPrice: number; text: string }; normValue: { amount: number; text: string }; deliverables: { id: string; name: string; days: number; from: string; note: string | null }[]; handover: string[]; copyright: string; sets: { code: string; name: string; file: string; sheets: Sheet[] }[] }
export type Who = 'A' | 'B' | 'AB' | 'CQ';
export interface PermitStep { id: string; name: string; who: Who; start: number; end: number; note: string; pay?: number }
export interface Permit { required: boolean; conclusion: string; reason: string; verifyNote: string; confirmed?: { date: string; by: string; text: string }; authority: string; submit: string; legal: string[]; service: { amount: number; vat: boolean; text: string }; steps: PermitStep[]; totalNote: string; ownerDocs: { name: string; note: string; required: boolean }[]; contractorDocs: string[]; faq: { q: string; a: string }[] }
export interface CStage { percent: number | null; amount: number | null; milestone: string }
export interface Contract {
  id: string; name: string; short: string; no: string; recommended?: boolean; tagline: string; priceType: string; fixed: boolean;
  base: number; vat: number; gross: number; perM2: string; vatNote?: string;
  breakdown: { code: string; name: string; amount: number }[];
  ownerBuys?: { lines: string[]; text: string };
  payments: { advance: string; advanceAmount?: number; pre?: { label: string; amount: number; vat: number; milestone: string }[]; stages: CStage[]; retention: { percent: number; amount: number | null; months: number; perPayment?: boolean }; byQuantity: boolean; note: string };
  scope: string[]; excludes: string[]; warranty: { item: string; years?: number; months?: number }[]; risk: string; penalty: string; fits: string; doc: string;
}
export type MatrixCell = [string, string?];
export interface Contracts { note: string; vatRateContract: number; maskNote: string; items: Contract[]; matrix: ({ item: string } & Record<string, MatrixCell | string>)[]; matrixNote: string }
export interface FormField { name: string; label: string; type: 'text' | 'tel' | 'select' | 'textarea'; required: boolean; placeholder?: string; pattern?: string; options?: string[] }
export interface Contact { phone: string; phoneE164: string; zalo: string; zaloStatus: string; mapUrl: string; services: string[]; form: { status: string; table: string; consent: string; fields: FormField[]; endpoint: { url: string; publishableKey: string }; fallback: string; privacyNote: string } }

// A9: thư viện ảnh sa bàn (project.json → gallery)
export interface GalleryItem { id: string; group: string; caption: string; w: number; h: number; widths: number[]; level?: LevelKey }
/** Ảnh tiến độ: label = tên ảnh (1A, 2B, 3…); day = ngày thi công của ảnh (0 = trước khởi công); top = ảnh cùng lúc nhìn từ trên cao */
export interface ProgressItem { stage: number; id: string; label: string; day: number; caption: string; top?: string }
export interface Gallery {
  note: string; label: string; dir: string;
  groups: { id: string; name: string }[];
  items: GalleryItem[];
  dayNight: { day: string; night: string };
  planBox: { left: number; top: number; width: number; height: number; lotLength_m: number; lotWidth_m: number; front: 'left'; axisA: 'top' };
  progress: { note: string; dir: string; w: number; h: number; widths: number[]; items: ProgressItem[]; done: string };
}
export interface Locations { note: string; partLabels: Record<string, string>; partLevels: Record<string, LevelKey[]>; map: Record<string, string[]> }

// A10
export interface PastProject { name: string; place: string; year: number; img?: string }
export interface About { years: number | null; photo: { dir: string; id: string; w: number; h: number; widths: number[]; alt: string } | null; projects: PastProject[] }
export interface LegalPart { h: string; t: string[] }
export interface Legal { updatedAt: string; terms: LegalPart[]; privacy: LegalPart[] }
// A11: báo giá nhanh + gói vật tư
export interface QuickFactor { id: string; name: string; percent: number; note?: string }
export interface QuickPack { id: string; name: string; price: number; note?: string; pick: Record<string, 'A' | number> }
export interface QuickQuote {
  disclaimer: string; rangePercent: number;
  limits: { width: number[]; length: number[]; floors: number[]; tumPercent: number[] };
  sample: { width: number; length: number; floors: number; tum: boolean; tumPercent: number; foundation: string; roof: string; pack: string };
  foundations: QuickFactor[]; roofs: QuickFactor[]; packs: QuickPack[];
  brands: { id: string; name: string; values: string[] }[]; brandsNote: string; included: string[]; excluded: string[];
}
