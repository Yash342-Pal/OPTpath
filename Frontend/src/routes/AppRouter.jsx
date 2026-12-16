import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import MainLayout from "../layouts/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import { PageLoader } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";

const LandingPage = lazy(() => import("../pages/LandingPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const BookmarksPage = lazy(() => import("../pages/BookmarksPage"));
const CareersPage = lazy(() => import("../pages/CareersPage"));
const CareerDetailPage = lazy(() => import("../pages/CareerDetailPage"));
const CareerComparePage = lazy(() => import("../pages/CareerComparePage"));
const PathwaysPage = lazy(() => import("../pages/PathwaysPage"));
const BranchesPage = lazy(() => import("../pages/BranchesPage"));
const CareerSwitchPage = lazy(() => import("../pages/CareerSwitchPage"));
const RoadmapPage = lazy(() => import("../pages/RoadmapPage"));
const AiAdvisorPage = lazy(() => import("../pages/AiAdvisorPage"));
const QuizPage = lazy(() => import("../pages/QuizPage"));
const SideIncomePage = lazy(() => import("../pages/SideIncomePage"));
const CollegesExamsPage = lazy(() => import("../pages/CollegesExamsPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader label="Loading page..." />}>
      <AnimatePresence mode="wait">
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>
              }
            />

            <Route path="/careers" element={<CareersPage />} />
            <Route path="/careers/compare" element={<CareerComparePage />} />
            <Route path="/careers/:id" element={<CareerDetailPage />} />
            <Route path="/roadmaps/:careerId" element={<RoadmapPage />} />
            <Route path="/pathways" element={<PathwaysPage />} />
            <Route path="/branches" element={<BranchesPage />} />
            <Route path="/branches/:id" element={<BranchesPage />} />
            <Route path="/career-switch" element={<CareerSwitchPage />} />
            <Route path="/ai-advisor" element={<AiAdvisorPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/side-income" element={<SideIncomePage />} />
            <Route path="/colleges-exams" element={<CollegesExamsPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
          </Route>
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
