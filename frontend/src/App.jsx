import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/AuthContext';
import { FestivalProvider } from './hooks/FestivalContext';
import { ToastProvider } from './components/ToastProvider';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import CommandCenterPage from './pages/CommandCenterPage';
import VolunteersPage from './pages/VolunteersPage';
import TeamsPage from './pages/TeamsPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ShiftsPage from './pages/ShiftsPage';
import AttendancePage from './pages/AttendancePage';
import TasksPage from './pages/TasksPage';
import AllocationManagementPage from './pages/AllocationManagementPage';
import ResultsPage from './pages/ResultsPage';
import EmergencyPage from './pages/EmergencyPage';
import NotificationsPage from './pages/NotificationsPage';
import CertificatesPage from './pages/CertificatesPage';
import AiAssistantPage from './pages/AiAssistantPage';
import SettingsPage from './pages/SettingsPage';
import VolunteerPortalPage from './pages/VolunteerPortalPage';
import VerifyCertificatePage from './pages/VerifyCertificatePage';

function RequireRole({ allowedRoles, children }) {
  const { user, token, homePathForRole } = useAuth();
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }
  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <FestivalProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/verify-certificate/:certificateId" element={<VerifyCertificatePage />} />

                {/* ROLE 1: ADMIN PORTAL */}
                <Route
                  path="/admin"
                  element={
                    <RequireRole allowedRoles={['ROLE_ADMIN']}>
                      <DashboardLayout />
                    </RequireRole>
                  }
                >
                  <Route index element={<OverviewPage />} />
                  <Route path="command-center" element={<CommandCenterPage />} />
                  <Route path="volunteers" element={<VolunteersPage />} />
                  <Route path="teams" element={<TeamsPage />} />
                  <Route path="activities" element={<ActivitiesPage />} />
                  <Route path="shifts" element={<ShiftsPage />} />
                  <Route path="attendance" element={<AttendancePage />} />
                  <Route path="tasks" element={<TasksPage />} />
                  <Route path="allocation" element={<AllocationManagementPage />} />
                  <Route path="results" element={<ResultsPage />} />
                  <Route path="emergency" element={<EmergencyPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="certificates" element={<CertificatesPage />} />
                  <Route path="assistant" element={<AiAssistantPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                {/* ROLE 2: TEAM LEADER PORTAL */}
                <Route
                  path="/leader"
                  element={
                    <RequireRole allowedRoles={['ROLE_TEAM_LEADER', 'ROLE_ADMIN']}>
                      <DashboardLayout />
                    </RequireRole>
                  }
                >
                  <Route index element={<CommandCenterPage />} />
                  <Route path="team" element={<TeamsPage myTeamOnly />} />
                  <Route path="attendance" element={<AttendancePage />} />
                  <Route path="tasks" element={<TasksPage />} />
                  <Route path="shifts" element={<ShiftsPage />} />
                  <Route path="emergency" element={<EmergencyPage />} />
                  <Route path="activities" element={<ActivitiesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                </Route>

                {/* ROLE 3: VOLUNTEER PORTAL */}
                <Route
                  path="/volunteer"
                  element={
                    <RequireRole allowedRoles={['ROLE_VOLUNTEER', 'ROLE_TEAM_LEADER', 'ROLE_ADMIN']}>
                      <DashboardLayout />
                    </RequireRole>
                  }
                >
                  <Route index element={<VolunteerPortalPage section="dashboard" />} />
                  <Route path="profile" element={<VolunteerPortalPage section="profile" />} />
                  <Route path="assignment" element={<VolunteerPortalPage section="assignment" />} />
                  <Route path="schedule" element={<VolunteerPortalPage section="schedule" />} />
                  <Route path="qr" element={<VolunteerPortalPage section="qr" />} />
                  <Route path="tasks" element={<TasksPage myTasksOnly />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="certificate" element={<CertificatesPage myCertificatesOnly />} />
                </Route>

                <Route path="/dashboard/*" element={<Navigate to="/login" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </FestivalProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
