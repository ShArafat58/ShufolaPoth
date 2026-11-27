import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getDistricts, getDivisions, getUpazilas } from "../../services/geo";
import type { GeoItem } from "../../types";
import { nameOf } from "../../utils/i18nName";
import Select from "../ui/Select";

type LocationSelectProps = {
  upazilaId: number | null;
  onChange: (upazilaId: number | null) => void;
  error?: string;
};

/** Three linked dropdowns: division -> district -> upazila. */
export default function LocationSelect({ upazilaId, onChange, error }: LocationSelectProps) {
  const { t, i18n } = useTranslation();
  const [divisions, setDivisions] = useState<GeoItem[]>([]);
  const [districts, setDistricts] = useState<GeoItem[]>([]);
  const [upazilas, setUpazilas] = useState<GeoItem[]>([]);
  const [divisionId, setDivisionId] = useState<number | null>(null);
  const [districtId, setDistrictId] = useState<number | null>(null);
  const [loading, setLoading] = useState<"division" | "district" | "upazila" | null>("division");

  useEffect(() => {
    getDivisions()
      .then(setDivisions)
      .finally(() => setLoading(null));
  }, []);

  function pickDivision(value: string) {
    const id = value ? Number(value) : null;
    setDivisionId(id);
    setDistrictId(null);
    setDistricts([]);
    setUpazilas([]);
    onChange(null);
    if (id) {
      setLoading("district");
      getDistricts(id)
        .then(setDistricts)
        .finally(() => setLoading(null));
    }
  }

  function pickDistrict(value: string) {
    const id = value ? Number(value) : null;
    setDistrictId(id);
    setUpazilas([]);
    onChange(null);
    if (id) {
      setLoading("upazila");
      getUpazilas(id)
        .then(setUpazilas)
        .finally(() => setLoading(null));
    }
  }

  const sortByName = (items: GeoItem[]) =>
    [...items].sort((a, b) => nameOf(a, i18n.language).localeCompare(nameOf(b, i18n.language), i18n.language));
  const toOptions = (items: GeoItem[]) => sortByName(items).map((i) => ({ value: i.id, label: nameOf(i, i18n.language) }));

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Select
        label={t("location.division")}
        required
        value={divisionId ?? ""}
        onChange={(e) => pickDivision(e.target.value)}
        placeholder={loading === "division" ? t("location.loading") : t("location.pickDivision")}
        options={toOptions(divisions)}
      />
      <Select
        label={t("location.district")}
        required
        value={districtId ?? ""}
        onChange={(e) => pickDistrict(e.target.value)}
        disabled={!divisionId}
        placeholder={
          !divisionId ? t("location.firstDivision") : loading === "district" ? t("location.loading") : t("location.pickDistrict")
        }
        options={toOptions(districts)}
      />
      <Select
        label={t("location.upazila")}
        required
        value={upazilaId ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        disabled={!districtId}
        error={error}
        placeholder={
          !districtId ? t("location.firstDistrict") : loading === "upazila" ? t("location.loading") : t("location.pickUpazila")
        }
        options={toOptions(upazilas)}
      />
    </div>
  );
}
