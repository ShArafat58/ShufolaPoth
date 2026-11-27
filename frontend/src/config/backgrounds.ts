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
  landing: { desktop: `${W}/landing-bg.jpg`, mobile: `${M}/landing-bg.jpg`, focus: "60% 55%" },
  farmerLogin: { desktop: `${W}/farmer-login-bg.jpg`, mobile: `${M}/landing-bg.jpg`, focus: "50% 65%" },
  farmerApp: { desktop: `${W}/farmer-app-bg.jpg`, mobile: `${M}/farmer-app-bg.jpg`, focus: "55% 75%" },
  officerLogin: { desktop: `${W}/officer-login-bg.png`, mobile: `${M}/officer-login-bg.png`, focus: "75% 60%" },
  officerApp: { desktop: `${W}/officer-app-bg.jpg`, mobile: `${M}/officer-app-bg.jpg`, focus: "50% 45%" },
  admin: { desktop: "/images/admin-bg.jpg", mobile: "/images/admin-bg.jpg", focus: "45% 50%" },
  guide: { desktop: `${W}/guide-bg.png`, mobile: `${M}/guide-bg.png`, focus: "50% 50%" },
};

export const MOBILE_QUERY = "(max-width: 767px)";
