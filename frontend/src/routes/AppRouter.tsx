import { Route, Routes } from "react-router-dom";
import FarmerForm from "../pages/farmer/FarmerForm";
import FarmerResult from "../pages/farmer/FarmerResult";
import Guide from "../pages/public/Guide";
import Landing from "../pages/public/Landing";
import NotFound from "../pages/public/NotFound";
import Farmers from "../pages/officer/Farmers";
import OfficerAuth from "../pages/officer/OfficerAuth";
import OfficerDashboard from "../pages/officer/OfficerDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLogin from "../pages/admin/AdminLogin";
import Demand from "../pages/admin/Demand";
import Officers from "../pages/admin/Officers";
import Advice from "../pages/officer/Advice";
import Survey from "../pages/officer/Survey";
import Placeholder from "../pages/public/Placeholder";
import UiPreview from "../pages/public/UiPreview";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/guide" element={<Guide />} />
      {/* Built in later steps */}
      <Route path="/farmer" element={<FarmerForm />} />
      <Route path="/farmer/result" element={<FarmerResult />} />
      <Route path="/officer/login" element={<OfficerAuth />} />
      <Route path="/officer" element={<ProtectedRoute role="officer"><OfficerDashboard /></ProtectedRoute>} />
      <Route path="/officer/survey" element={<ProtectedRoute role="officer"><Survey /></ProtectedRoute>} />
      <Route path="/officer/advice" element={<ProtectedRoute role="officer"><Advice /></ProtectedRoute>} />
      <Route path="/officer/farmers" element={<ProtectedRoute role="officer"><Farmers /></ProtectedRoute>} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/officers" element={<ProtectedRoute role="admin"><Officers /></ProtectedRoute>} />
      <Route path="/admin/demand" element={<ProtectedRoute role="admin"><Demand /></ProtectedRoute>} />
      <Route path="/time-machine" element={<Placeholder image="landing" />} />
      {import.meta.env.DEV && <Route path="/ui-preview" element={<UiPreview />} />}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
