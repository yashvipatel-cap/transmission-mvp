import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import InspectionReviewPage from '../pages/InspectionReview/InspectionReviewPage';
import data from '../data/inspection.json';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/inspections/:inspectionId" element={<InspectionReviewPage />} />
        <Route path="*" element={<Navigate to={`/inspections/${data.inspection.id}`} replace />} />
      </Route>
    </Routes>
  );
}
