import { Car } from 'lucide-react';
import MyJobs from './dashboards/mechanic/MyJobs';
import OwnerDashboardLayout from './dashboards/owner/OwnerDashboardLayout';
import CustomerPortal from './features/customer/CustomerPortal';
import CustomerExperienceRouter from './features/admin/customer-experience/CustomerExperienceRouter';

function App() {
  const jobs = window.location.pathname.match(/^\/mechanic\/jobs(?:\/([^/]+))?\/?$/);
  if (jobs) return <MyJobs id={jobs[1]} />;

  const owner = window.location.pathname.match(/^\/owner(?:\/.*)?$/);
  if (owner) return <OwnerDashboardLayout />;

  const customer = window.location.pathname.match(/^\/customer(?:\/.*)?$/);
  if (customer) return <CustomerPortal />;

  const adminCx = window.location.pathname.match(
    /^\/admin\/(?:customers|support-tickets|complaints|reviews|notifications|campaigns)(?:\/.*)?$/
  );
  if (adminCx) return <CustomerExperienceRouter />;

  return (
    <div className="min-h-screen bg-[#F4F8FD] text-[#10233F] flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-6">
        <div className="inline-flex items-center gap-3 justify-center">
          <div className="h-11 w-11 rounded-2xl bg-[#1769D2] flex items-center justify-center">
            <Car className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">AutoCare</h1>
        </div>
        <p className="text-slate-600 text-sm sm:text-base">
          Car Wash &amp; Vehicle Service Booking Platform — Manage your garage, discover approved centers, book slots, and track repairs live.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <a
            href="/customer"
            className="rounded-xl bg-[#1769D2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0]"
          >
            Customer Dashboard
          </a>
          <a
            href="/customer/services"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#10233F] hover:bg-slate-50"
          >
            Find Services
          </a>
          <a
            href="/customer/book"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#10233F] hover:bg-slate-50"
          >
            Book Appointment
          </a>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-500">
          <a href="/owner" className="hover:text-[#1769D2]">Owner Portal</a>
          <a href="/mechanic/jobs" className="hover:text-[#1769D2]">Mechanic Jobs</a>
          <a href="/admin/customers" className="hover:text-[#1769D2]">Admin CX Portal</a>
        </div>
      </div>
    </div>
  );
}

export default App;
