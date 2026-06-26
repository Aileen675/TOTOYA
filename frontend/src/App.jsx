import { Routes, Route, Navigate } from 'react-router-dom'
import RoleRoute, { GuestRoute } from './components/RoleRoute'
import AppLayout from './components/layout/AppLayout'

import LoginView from './views/LoginView'
import RegisterView from './views/RegisterView'
import DashboardView from './views/DashboardView'
import ProfileView from './views/ProfileView'

import EvaluationManageView from './views/hr/EvaluationManageView'
import IndicatorManageView from './views/hr/IndicatorManageView'
import UserManageView from './views/hr/UserManageView'
import AssignCommitteeView from './views/hr/AssignCommitteeView'
import TrackingView from './views/hr/TrackingView'
import ReportView from './views/hr/ReportView'
import StatisticsView from './views/hr/StatisticsView'
import ActivityLogView from './views/hr/ActivityLogView'
import BackupView from './views/hr/BackupView'

import SelfAssessmentView from './views/evaluatee/SelfAssessmentView'
import ProgressView from './views/evaluatee/ProgressView'
import FeedbackView from './views/evaluatee/FeedbackView'

import AssignedListView from './views/committee/AssignedListView'
import ScoreFormView from './views/committee/ScoreFormView'
import ResultsView from './views/committee/ResultsView'

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<GuestRoute><LoginView /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><RegisterView /></GuestRoute>} />

      {/* Authenticated (shared layout) */}
      <Route element={<RoleRoute><AppLayout /></RoleRoute>}>
        <Route path="/" element={<DashboardView />} />
        <Route path="/profile" element={<ProfileView />} />
      </Route>

      {/* HR */}
      <Route element={<RoleRoute role="hr"><AppLayout /></RoleRoute>}>
        <Route path="/hr/evaluations" element={<EvaluationManageView />} />
        <Route path="/hr/indicators/:periodId" element={<IndicatorManageView />} />
        <Route path="/hr/users" element={<UserManageView />} />
        <Route path="/hr/assignments" element={<AssignCommitteeView />} />
        <Route path="/hr/tracking" element={<TrackingView />} />
        <Route path="/hr/reports" element={<ReportView />} />
        <Route path="/hr/statistics" element={<StatisticsView />} />
        <Route path="/hr/activity" element={<ActivityLogView />} />
        <Route path="/hr/backup" element={<BackupView />} />
      </Route>

      {/* Evaluatee */}
      <Route element={<RoleRoute role="evaluatee"><AppLayout /></RoleRoute>}>
        <Route path="/evaluatee/assessment" element={<SelfAssessmentView />} />
        <Route path="/evaluatee/progress" element={<ProgressView />} />
        <Route path="/evaluatee/feedback" element={<FeedbackView />} />
      </Route>

      {/* Committee */}
      <Route element={<RoleRoute role="committee"><AppLayout /></RoleRoute>}>
        <Route path="/committee/evaluations" element={<AssignedListView />} />
        <Route path="/committee/score/:assignmentId" element={<ScoreFormView />} />
        <Route path="/committee/results" element={<ResultsView />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
