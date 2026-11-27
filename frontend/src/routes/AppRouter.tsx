import { Route, Routes } from "react-router-dom";
import Landing from "../pages/public/Landing";
import NotFound from "../pages/public/NotFound";
export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}