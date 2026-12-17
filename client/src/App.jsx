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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6">
      <div className="flex items-center gap-3 mb-3">
        <Car className="w-8 h-8 text-blue-600" />
        <h1 className="text-3xl font-bold tracking-tight">AutoCare</h1>
      </div>
      <p className="text-slate-600 text-center max-w-md">
        Car Wash &amp; Vehicle Service Booking Platform — Initial project setup complete.
      </p>
    </div>
  );
}

export default App;
