import { Route, Routes } from "react-router-dom";
import FarmerForm from "../pages/farmer/FarmerForm";
import FarmerResult from "../pages/farmer/FarmerResult";
import Guide from "../pages/public/Guide";
import Landing from "../pages/public/Landing";
import TimeMachine from "../pages/public/TimeMachine";
import NotFound from "../pages/public/NotFound";
import Farmers from "../pages/officer/Farmers";
import OfficerAuth from "../pages/officer/OfficerAuth";
import OfficerDashboard from "../pages/officer/OfficerDashboard";
import AdminCrops from "../pages/admin/AdminCrops";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminMap from "../pages/admin/AdminMap";
import AdminLogin from "../pages/admin/AdminLogin";
import Demand from "../pages/admin/Demand";
import Officers from "../pages/admin/Officers";
import Advice from "../pages/officer/Advice";
import Survey from "../pages/officer/Survey";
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
      <Route path="/admin/map" element={<ProtectedRoute role="admin"><AdminMap /></ProtectedRoute>} />
      <Route path="/admin/crops" element={<ProtectedRoute role="admin"><AdminCrops /></ProtectedRoute>} />
      <Route path="/admin/officers" element={<ProtectedRoute role="admin"><Officers /></ProtectedRoute>} />
      <Route path="/admin/demand" element={<ProtectedRoute role="admin"><Demand /></ProtectedRoute>} />
      <Route path="/time-machine" element={<TimeMachine />} />
      {import.meta.env.DEV && <Route path="/ui-preview" element={<UiPreview />} />}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
