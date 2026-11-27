import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
export default function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-leaf-900 p-6 text-white">
      <h1 className="text-4xl">{t("notFound.title")}</h1>
      <Link to="/" className="rounded-full bg-gold-500 px-5 py-2 font-semibold text-leaf-900">
        {t("notFound.back")}
      </Link>
    </main>
  );
}