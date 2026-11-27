import { Route, Routes } from "react-router-dom";
import FarmerForm from "../pages/farmer/FarmerForm";
import FarmerResult from "../pages/farmer/FarmerResult";
import Landing from "../pages/public/Landing";
import NotFound from "../pages/public/NotFound";
import Farmers from "../pages/officer/Farmers";
import OfficerAuth from "../pages/officer/OfficerAuth";
import OfficerDashboard from "../pages/officer/OfficerDashboard";
import Placeholder from "../pages/public/Placeholder";
import UiPreview from "../pages/public/UiPreview";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      {/* Built in later steps */}
      <Route path="/farmer" element={<FarmerForm />} />
      <Route path="/farmer/result" element={<FarmerResult />} />
      <Route path="/officer/login" element={<OfficerAuth />} />
      <Route path="/officer" element={<ProtectedRoute role="officer"><OfficerDashboard /></ProtectedRoute>} />
      <Route path="/officer/farmers" element={<ProtectedRoute role="officer"><Farmers /></ProtectedRoute>} />
      <Route path="/admin/login" element={<Placeholder image="admin" />} />
      <Route path="/time-machine" element={<Placeholder image="landing" />} />
      {import.meta.env.DEV && <Route path="/ui-preview" element={<UiPreview />} />}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
