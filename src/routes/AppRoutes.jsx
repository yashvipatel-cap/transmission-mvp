import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import LandingPage from '../pages/LandingPage';
import InspectionReviewPage from '../pages/InspectionReviewPage';
import SeniorReviewPage from '../pages/SeniorReviewPage';
import ReportsPage from '../pages/ReportsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/inspections/:inspectionId" element={<InspectionReviewPage />} />
        <Route path="/reviews/:inspectionId" element={<SeniorReviewPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
