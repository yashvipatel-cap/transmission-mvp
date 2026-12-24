import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import LandingPage from '../pages/LandingPage';
import InspectionReviewPage from '../pages/InspectionReviewPage';
import ReportsPage from '../pages/ReportsPage';

// The separate escalated-review page is gone: super reviewers audit and override on the same inspection page.
function LegacyReviewRedirect() {
  const { inspectionId } = useParams();
  return <Navigate to={`/inspections/${inspectionId}`} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/inspections/:inspectionId" element={<InspectionReviewPage />} />
        <Route path="/reviews/:inspectionId" element={<LegacyReviewRedirect />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
