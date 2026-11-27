import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getDistricts, getDivisions, getUpazilas } from "../../services/geo";
import type { GeoItem } from "../../types";
import { nameOf } from "../../utils/i18nName";
import Select from "../ui/Select";

export type Location = { divisionId: number | null; districtId: number | null; upazilaId: number | null };
export const EMPTY_LOCATION: Location = { divisionId: null, districtId: null, upazilaId: null };

type LocationSelectProps = {
  value: Location;
  onChange: (value: Location) => void;
  error?: string;
};

/** Three linked dropdowns: division -> district -> upazila. Controlled, so it keeps its value between form steps. */
export default function LocationSelect({ value, onChange, error }: LocationSelectProps) {
  const { t, i18n } = useTranslation();
  const [divisions, setDivisions] = useState<GeoItem[]>([]);
  const [districts, setDistricts] = useState<GeoItem[]>([]);
  const [upazilas, setUpazilas] = useState<GeoItem[]>([]);
  const [loading, setLoading] = useState<"division" | "district" | "upazila" | null>("division");

  useEffect(() => {
    getDivisions()
      .then(setDivisions)
      .finally(() => setLoading(null));
  }, []);

  useEffect(() => {
    setDistricts([]);
    if (!value.divisionId) return;
    setLoading("district");
    getDistricts(value.divisionId)
      .then(setDistricts)
      .finally(() => setLoading(null));
  }, [value.divisionId]);

  useEffect(() => {
    setUpazilas([]);
    if (!value.districtId) return;
    setLoading("upazila");
    getUpazilas(value.districtId)
      .then(setUpazilas)
      .finally(() => setLoading(null));
  }, [value.districtId]);

  const toId = (v: string) => (v ? Number(v) : null);
  const sortByName = (items: GeoItem[]) =>
    [...items].sort((a, b) => nameOf(a, i18n.language).localeCompare(nameOf(b, i18n.language), i18n.language));
  const toOptions = (items: GeoItem[]) => sortByName(items).map((i) => ({ value: i.id, label: nameOf(i, i18n.language) }));

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Select
        label={t("location.division")}
        required
        value={value.divisionId ?? ""}
        onChange={(e) => onChange({ divisionId: toId(e.target.value), districtId: null, upazilaId: null })}
        placeholder={loading === "division" ? t("location.loading") : t("location.pickDivision")}
        options={toOptions(divisions)}
      />
      <Select
        label={t("location.district")}
        required
        value={districts.length ? value.districtId ?? "" : ""}
        onChange={(e) => onChange({ ...value, districtId: toId(e.target.value), upazilaId: null })}
        disabled={!value.divisionId}
        placeholder={
          !value.divisionId ? t("location.firstDivision") : loading === "district" ? t("location.loading") : t("location.pickDistrict")
        }
        options={toOptions(districts)}
      />
      <Select
        label={t("location.upazila")}
        required
        value={upazilas.length ? value.upazilaId ?? "" : ""}
        onChange={(e) => onChange({ ...value, upazilaId: toId(e.target.value) })}
        disabled={!value.districtId}
        error={error}
        placeholder={
          !value.districtId ? t("location.firstDistrict") : loading === "upazila" ? t("location.loading") : t("location.pickUpazila")
        }
        options={toOptions(upazilas)}
      />
    </div>
  );
}
