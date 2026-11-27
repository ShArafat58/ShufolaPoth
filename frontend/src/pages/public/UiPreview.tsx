import { useState } from "react";
import LanguageSwitcher from "../../components/layout/LanguageSwitcher";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";
import LogoBadge from "../../components/ui/LogoBadge";
import Select from "../../components/ui/Select";
import type { BackgroundKey } from "../../config/backgrounds";

const BACKGROUND_KEYS: BackgroundKey[] = ["landing", "farmerLogin", "farmerApp", "officerLogin", "officerApp", "admin"];

/** Developer-only page to check every UI component. Open /ui-preview in dev mode. */
export default function UiPreview() {
  const [bg, setBg] = useState<BackgroundKey>("farmerApp");
  const [loading, setLoading] = useState(false);

  return (
    <main className="min-h-screen p-4 md:p-10">
      <ResponsiveBackground image={bg} overlay="none" />
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoBadge size="sm" />
            <h1 className="text-2xl text-leaf-800">UI Preview</h1>
          </div>
          <LanguageSwitcher tone="light" />
        </header>

        <GlassCard className="flex flex-col gap-4">
          <h2 className="text-xl text-leaf-800">Backgrounds</h2>
          <div className="flex flex-wrap gap-2">
            {BACKGROUND_KEYS.map((key) => (
              <Button key={key} variant={key === bg ? "primary" : "secondary"} onClick={() => setBg(key)}>
                {key}
              </Button>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col gap-4">
          <h2 className="text-xl text-leaf-800">Buttons</h2>
          <div className="flex flex-wrap gap-3">
            <Button>প্রাথমিক</Button>
            <Button variant="secondary">দ্বিতীয়</Button>
            <Button variant="gold">সোনালি</Button>
            <Button variant="ghost">ঘোস্ট</Button>
            <Button variant="danger">বিপদ</Button>
            <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>
              লোডিং টেস্ট
            </Button>
          </div>
          <Button size="lg" fullWidth variant="gold">বড় বাটন</Button>
        </GlassCard>

        <GlassCard className="grid gap-4 md:grid-cols-2">
          <Input label="কৃষকের নাম" placeholder="যেমন: রহিম মিয়া" hint="পুরো নাম লিখুন" />
          <Input label="জমির পরিমাণ (বিঘা)" type="number" error="সঠিক সংখ্যা দিন" />
          <Select label="বিভাগ" placeholder="বিভাগ বাছুন" options={[{ value: 1, label: "রাজশাহী" }, { value: 2, label: "ঢাকা" }]} />
          <Select label="জেলা" placeholder="আগে বিভাগ বাছুন" options={[]} disabled />
        </GlassCard>

        <GlassCard tone="dark" className="flex items-center gap-4">
          <Loader label="লোড হচ্ছে…" />
          <span>Dark glass card</span>
        </GlassCard>

        <EmptyState title="এখনো কোনো পরামর্শ নেই" description="অফিসার পরামর্শ পাঠালে এখানে দেখা যাবে।" />
      </div>
    </main>
  );
}