import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const steps = [
  ['Report', 'Take a photo, mark the spot and describe the problem.'],
  ['Assign', 'A coordinator reviews the report and sends a team.'],
  ['Track', 'Follow the status until the site is marked as cleaned.'],
];

const Home = () => {
  const { isAuthenticated, login } = useAuth();
  const demo = (who) => login({ email: `${who}@demo.wastemap`, password: 'demo1234' }).catch(() => toast.error('Demo is not available'));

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
      {!isAuthenticated && import.meta.env.VITE_DEMO === 'true' && (
        <p className="mt-4 text-sm text-slate-600">
          Try the demo as a{' '}
          <button type="button" className="font-semibold text-primary-700 underline" onClick={() => demo('resident')}>resident</button>{' '}or{' '}
          <button type="button" className="font-semibold text-primary-700 underline" onClick={() => demo('coordinator')}>coordinator</button>
        </p>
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
