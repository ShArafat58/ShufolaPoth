/** Background image for each page. Mobile images are used below 768px. */
export type BackgroundKey = "landing" | "farmerLogin" | "farmerApp" | "officerLogin" | "officerApp" | "admin" | "guide";

type BackgroundSet = {
  desktop: string;
  mobile: string;
  /** Which part of the photo must stay visible when the screen crops it (CSS object-position). */
  focus: string;
};

const W = "/images/website";
const M = "/images/mobile";

export const BACKGROUNDS: Record<BackgroundKey, BackgroundSet> = {
  landing: { desktop: `${W}/landing-bg.webp`, mobile: `${M}/landing-bg.webp`, focus: "60% 55%" },
  farmerLogin: { desktop: `${W}/farmer-login-bg.webp`, mobile: `${M}/landing-bg.webp`, focus: "50% 65%" },
  farmerApp: { desktop: `${W}/farmer-app-bg.webp`, mobile: `${M}/farmer-app-bg.webp`, focus: "55% 75%" },
  officerLogin: { desktop: `${W}/officer-login-bg.webp`, mobile: `${M}/officer-login-bg.webp`, focus: "75% 60%" },
  officerApp: { desktop: `${W}/officer-app-bg.webp`, mobile: `${M}/officer-app-bg.webp`, focus: "50% 45%" },
  admin: { desktop: "/images/admin-bg.webp", mobile: "/images/admin-bg.webp", focus: "45% 50%" },
  guide: { desktop: `${W}/guide-bg.webp`, mobile: `${M}/guide-bg.webp`, focus: "50% 50%" },
};

export const MOBILE_QUERY = "(max-width: 767px)";
