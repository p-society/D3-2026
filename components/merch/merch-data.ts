export const MERCH_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfcCFMN4upCFDdkd0vwyOGZk30p2-oArHHRHmEw02QiyE-jhQ/viewform?usp=dialog";

export const OFFER_DEADLINE_ISO = "2027-01-01T23:59:59+05:30";

export type TeeColor = "red" | "blue";
export type TeeSize = "S" | "M" | "L" | "XL" | "XXL";

export interface SizeSpec {
  size: TeeSize;
  chest: string;
  length: string;
  sleeve: string;
  extraFee: number;
}

export const OVERSIZED_SIZE_CHART: SizeSpec[] = [
  { size: "S", chest: "38", length: "27", sleeve: "9", extraFee: 0 },
  { size: "M", chest: "40", length: "28", sleeve: "9.5", extraFee: 0 },
  { size: "L", chest: "42", length: "29", sleeve: "9.5", extraFee: 0 },
  { size: "XL", chest: "44", length: "30", sleeve: "10", extraFee: 0 },
  { size: "XXL", chest: "46", length: "32", sleeve: "10.5", extraFee: 20 },
];

export const SALE_PRICES = {
  singleNoName: 409,
  singleWithName: 429,
  bothNoName: 769,
  bothWithName: 799,
} as const;

export const NORMAL_PRICES = {
  singleNoName: 449,
  singleWithName: 469,
  bothNoName: 849,
  bothWithName: 879,
} as const;

export const XXL_EXTRA_FEE = 20;
export const NAME_PRINT_EXTRA_FEE = 20;

export function getDiscountPercent(og: number, sale: number): number {
  if (og <= 0 || sale >= og) return 0;
  return Math.round(((og - sale) / og) * 100);
}

export const SALE_DISCOUNT_PCT = getDiscountPercent(
  NORMAL_PRICES.singleNoName,
  SALE_PRICES.singleNoName
); // 9% off (₹449 → ₹409)

export const MERCH_ASSETS = {
  logo: "/assets/d3fest-logo.png",
  logo2: "/assets/Merch/sprites/d3fest-logo2-trim.png",
  logoD3: "/assets/Merch/sprites/d3-mark.png",
  logoFest: "/assets/Merch/sprites/fest-mark.png",
  redFront: "/assets/Merch/sprites/red-front.png",
  redBack: "/assets/Merch/sprites/red-back.png",
  blueFront: "/assets/Merch/sprites/blue-front.png",
  blueBack: "/assets/Merch/sprites/blue-back.png",
  modelRed: "/assets/Merch/sprites/model-red.png",
  modelBlue: "/assets/Merch/sprites/model-blue.png",
  coupleModels: "/assets/Merch/sprites/couple-models.png",
  posterGroup: "/assets/Merch/Group 44955.png",
  posterGrid: "/assets/Merch/Gemini_Generated_Image_4686fa43adc41074.png",
  promoSingleVideo: "/assets/Merch/Sale T-shirt promo.mp4",
  promoCoupleVideo: "/assets/Merch/Sale couple T-shirt promo.mp4",
} as const;

export const NPC_DIALOGUES = [
  // Developer humor (requested by senior!)
  "I heard the developer works here for free.",
  "Apparently, the project was supposed to be small.",
  "Bro deserves a salary, not another task.",
  "Don't report bugs. He's already suffering.",
  // Fun merch comments
  "That 240 GSM oversized cotton feels insanely heavy and clean!",
  "Getting my name printed on the back for ₹20 extra — no brainer.",
  "Red or Blue? Honestly the combo deal is the easiest W here.",
  "The back Rainbow Road artwork is actually crazy good up close.",
  "Check the oversized size chart — chest runs nice and roomy!",
  "External buyers pick up at IIIT BBSR during 5–7 Feb. Don't forget!",
  "Lowkey wearing this straight to Craft N Code.",
  "Wait till you see how soft the collar ribbing is on these tees.",
  "Both colours match literally any cargo or denim.",
  "Pro tip: flip the tee in the preview to test how your name looks!",
] as const;
