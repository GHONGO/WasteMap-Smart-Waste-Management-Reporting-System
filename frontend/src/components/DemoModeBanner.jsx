import { useNavigate } from 'react-router-dom';
import { resetDemoData, isDemoMode } from '../services/demoService';

const DemoModeBanner = () => {
  const navigate = useNavigate();

  if (!isDemoMode) return null;

  const reset = () => {
    if (window.confirm('Reset local demo accounts, reports, and changes in this browser?')) {
      resetDemoData();
      navigate('/');
      window.location.reload();
    }
  };

  return (
    <aside className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-100 px-4 py-2 text-center text-sm text-amber-950" role="status">
      <span><strong>Local demo</strong> — sample data stays in this browser; no backend or database is connected.</span>
      <button type="button" onClick={reset} className="font-semibold underline underline-offset-2">
        Reset demo data
      </button>
    </aside>
  );
};

export default DemoModeBanner;
