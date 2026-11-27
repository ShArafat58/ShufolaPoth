export type Risk = "low" | "mid" | "high" | "unknown";
export type LandType = "high" | "medium" | "low";

export type GeoItem = { id: number; name_bn: string; name_en: string };

export type Crop = {
  code: string;
  name_bn: string;
  name_en: string;
  icon: string;
  seasons: string[];
  yield_ton_per_bigha: string;
  suitable_land_types: LandType[];
  needs_irrigation: boolean;
  avg_price_tk_per_kg: string | null;
};

export type SeasonCrops = { season: string; year: number; crops: Crop[]; all_crops: Crop[] };

export type FarmerAdvice = { text: string; source: "ai" | "rules"; provider: string | null; lang: "bn" | "en" };

export type CropCrowd = {
  crop_code: string;
  name_bn: string;
  name_en: string;
  icon: string;
  planned_bigha: number;
  planned_tonnes: number;
  demand_tonnes: number | null;
  ratio: number | null;
  share: number;
  farmers: number;
  room_bigha: number | null;
  risk: Risk;
  basis: "demand" | "share" | "national";
  national: NationalSignal;
};

/** Country-level market signal for one crop, with its news or data source. */
export type NationalSignal = {
  risk: Risk;
  reason_bn: string;
  reason_en: string;
  source: string;
  url: string;
};

export type Advisory = {
  id: number;
  from_crop: string;
  to_crop: string;
  area_bigha: number;
  reason_bn: string;
  reason_en: string;
  status: "sent" | "accepted" | "declined";
  created_at: string;
};

export type FarmerSummary = {
  farmer: {
    id: string;
    name: string;
    village: string;
    upazila: GeoItem;
    district: Omit<GeoItem, "id">;
    division: Omit<GeoItem, "id">;
  };
  plan: {
    id: number;
    crop: string;
    crop_name_bn: string;
    crop_name_en: string;
    crop_icon: string;
    area_bigha: number;
    land_type: LandType | "";
    has_irrigation: boolean | null;
    previous_crop: string | null;
    season: string;
    year: number;
  };
  crowd: CropCrowd | null;
  upazila_crops: CropCrowd[];
  alternatives: CropCrowd[];
  demo_area: boolean;
  advisories: Advisory[];
};

export type FarmerPlanInput = {
  name: string;
  upazila_id: number;
  village?: string;
  crop_code: string;
  area_bigha: number;
  land_type?: LandType | "";
  has_irrigation?: boolean | null;
  previous_crop_code?: string | null;
};
