import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/landing/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import Dashboard from './pages/owner/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProfile from './pages/admin/AdminProfile';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminBilling from './pages/admin/AdminBilling';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminPetOwners from './pages/admin/AdminPetOwners';
import AdminStaff from './pages/admin/AdminStaff';
import AdminPendingAppointments from './pages/admin/AdminPendingAppointments';
import AdminConfirmedAppointments from './pages/admin/AdminConfirmedAppointments';
import AdminCompletedAppointments from './pages/admin/AdminCompletedAppointments';
import AdminPaidBills from './pages/admin/AdminPaidBills';
import AdminPendingBills from './pages/admin/AdminPendingBills';
import AdminHighRatedFeedback from './pages/admin/AdminHighRatedFeedback';
import AdminCriticalFeedback from './pages/admin/AdminCriticalFeedback';
import AdminEditProfile from './pages/admin/AdminEditProfile';
import AdminSettings from './pages/admin/AdminSettings';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminPetRecords from './pages/admin/AdminPetRecords';
import AdminReports from './pages/admin/AdminReports';
import AdminServices from './pages/admin/AdminServices';
import VetDashboard from './pages/vet/VetDashboard';
import VetAppointments from './pages/vet/VetAppointments';
import VetMedicalRecords from './pages/vet/VetMedicalRecords';
import VetVaccinations from './pages/vet/VetVaccinations';
import VetProfile from './pages/vet/VetProfile';
import VetEditProfile from './pages/vet/VetEditProfile';
import VetCalendar from './pages/vet/VetCalendar';
import VetUpcomingAppointments from './pages/vet/VetUpcomingAppointments';
import VetHistoryAppointments from './pages/vet/VetHistoryAppointments';
import VetRecentRecords from './pages/vet/VetRecentRecords';
import VetCriticalRecords from './pages/vet/VetCriticalRecords';
import VetCompletedVaccinations from './pages/vet/VetCompletedVaccinations';
import VetOverdueVaccinations from './pages/vet/VetOverdueVaccinations';
import VetSettings from './pages/vet/VetSettings';
import VetNotifications from './pages/vet/VetNotifications';
import VetPrescriptions from './pages/vet/VetPrescriptions';
import MyAppointments from './pages/owner/MyAppointments';
import PetRecords from './pages/owner/PetRecords';
import Payments from './pages/owner/Payments';
import Feedback from './pages/owner/Feedback';
import Reminders from './pages/owner/Reminders';
import OwnerSettings from './pages/owner/OwnerSettings';
import Notifications from './pages/owner/Notifications';

import DevVisualMode from './DevVisualMode';

function App() {
  return (
    <>
      <DevVisualMode />
      <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/appointments" element={<MyAppointments />} />
      <Route path="/pet-records" element={<PetRecords />} />
      <Route path="/payments" element={<Payments />} />
      <Route path="/feedback" element={<Feedback />} />
      <Route path="/reminders" element={<Reminders />} />
      <Route path="/settings" element={<OwnerSettings />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/profile" element={<AdminProfile />} />
      <Route path="/admin/appointments" element={<AdminAppointments />} />
      <Route path="/admin/billing" element={<AdminBilling />} />
      <Route path="/admin/feedback" element={<AdminFeedback />} />
      <Route path="/admin/users/pet-owners" element={<AdminPetOwners />} />
      <Route path="/admin/staff" element={<AdminStaff />} />
      <Route path="/admin/appointments/pending" element={<AdminPendingAppointments />} />
      <Route path="/admin/appointments/confirmed" element={<AdminConfirmedAppointments />} />
      <Route path="/admin/appointments/completed" element={<AdminCompletedAppointments />} />
      <Route path="/admin/billing/paid" element={<AdminPaidBills />} />
      <Route path="/admin/billing/pending" element={<AdminPendingBills />} />
      <Route path="/admin/feedback/high-rated" element={<AdminHighRatedFeedback />} />
      <Route path="/admin/feedback/critical" element={<AdminCriticalFeedback />} />
      <Route path="/admin/profile/edit" element={<AdminEditProfile />} />
      <Route path="/admin/settings" element={<AdminSettings />} />
      <Route path="/admin/notifications" element={<AdminNotifications />} />
      <Route path="/admin/pet-records" element={<AdminPetRecords />} />
      <Route path="/admin/reports" element={<AdminReports />} />
      <Route path="/admin/services" element={<AdminServices />} />
      <Route path="/vet-dashboard" element={<VetDashboard />} />
      <Route path="/vet/appointments" element={<VetAppointments />} />
      <Route path="/vet/medical-records" element={<VetMedicalRecords />} />
      <Route path="/vet/vaccinations" element={<VetVaccinations />} />
      <Route path="/vet/profile" element={<VetProfile />} />
      <Route path="/vet/edit-profile" element={<VetEditProfile />} />
      <Route path="/vet/calendar" element={<VetCalendar />} />
      <Route path="/vet/appointments/upcoming" element={<VetUpcomingAppointments />} />
      <Route path="/vet/appointments/history" element={<VetHistoryAppointments />} />
      <Route path="/vet/medical-records/recent" element={<VetRecentRecords />} />
      <Route path="/vet/medical-records/critical" element={<VetCriticalRecords />} />
      <Route path="/vet/vaccinations/completed" element={<VetCompletedVaccinations />} />
      <Route path="/vet/vaccinations/overdue" element={<VetOverdueVaccinations />} />
      <Route path="/vet/settings" element={<VetSettings />} />
      <Route path="/vet/notifications" element={<VetNotifications />} />
      <Route path="/vet/prescriptions" element={<VetPrescriptions />} />
    </Routes>
    </>
  );
}

export default App;
