import { Route, Routes } from "react-router-dom";
import Landing from "../pages/public/Landing";
import NotFound from "../pages/public/NotFound";
import UiPreview from "../pages/public/UiPreview";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      {import.meta.env.DEV && <Route path="/ui-preview" element={<UiPreview />} />}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}