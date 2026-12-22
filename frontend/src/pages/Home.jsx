import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DEMO_PASSWORD_HINT, isDemoMode } from '../services/demoService';

const steps = [
  ['Report', 'Take a photo, mark the spot and describe the problem.'],
  ['Assign', 'A coordinator reviews the report and sends a team.'],
  ['Track', 'Follow the status until the site is marked as cleaned.'],
];

const Home = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const demoAccounts = [
    { role: 'Resident', email: 'resident@demo.wastemap', path: '/reports' },
    { role: 'Coordinator', email: 'coordinator@demo.wastemap', path: '/dashboard' },
    { role: 'Worker', email: 'worker.a@demo.wastemap', path: '/map' },
    { role: 'Superadmin', email: 'superadmin@demo.wastemap', path: '/superadmin' },
  ];
  const demo = async (account) => {
    try {
      await login({ email: account.email, password: DEMO_PASSWORD_HINT });
      navigate(account.path);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Demo sign-in failed');
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Report dumped waste and follow it until it is cleared.</h1>
      <p className="mt-5 max-w-xl text-lg text-slate-600">WasteMap connects residents with the teams who clean up, using photos and map locations.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to={isAuthenticated ? '/map' : '/register'} className="rounded-md bg-primary-700 px-5 py-3 font-semibold text-white hover:bg-primary-800">Report waste</Link>
        <Link to={isAuthenticated ? '/reports' : '/login'} className="rounded-md border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">
          {isAuthenticated ? 'View reports' : 'Log in'}
        </Link>
      </div>
      {!isAuthenticated && isDemoMode && (
        <section className="mt-10 rounded-xl border border-amber-200 bg-white p-5 shadow-sm" aria-labelledby="demo-access-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="demo-access-heading" className="text-lg font-semibold text-slate-900">Explore with a demo account</h2>
            <p className="text-sm text-slate-600">Password: <code className="font-semibold">{DEMO_PASSWORD_HINT}</code></p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {demoAccounts.map((account) => (
              <button key={account.email} type="button" onClick={() => demo(account)} className="rounded-md border border-primary-700 px-3 py-2 text-sm font-medium text-primary-800 hover:bg-primary-50">
                Continue as {account.role}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Demo changes are saved in this browser only. They are not sent to a server.</p>
        </section>
      )}
      <ol className="mt-16 grid gap-8 border-t border-slate-200 pt-10 sm:grid-cols-3">
        {steps.map(([title, text], i) => (
          <li key={title}>
            <p className="text-sm font-semibold text-primary-700">{i + 1}. {title}</p>
            <p className="mt-2 text-slate-600">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-12 text-sm text-slate-500">Built in support of UN Sustainable Development Goal 11: sustainable cities and communities.</p>
    </main>
  );
};

export default Home;
