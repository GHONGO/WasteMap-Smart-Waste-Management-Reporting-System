import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const steps = ['pending', 'assigned', 'in-progress', 'completed'];
const labels = ['Reported', 'Assigned', 'Being cleaned', 'Cleared'];

const ReportProgress = ({ report, onDone }) => {
  const { isWorker } = useAuth();
  const current = steps.indexOf(report.status);

  const complete = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.append('status', 'completed');
    body.append('after', file);
    try {
      await api.put(`/reports/${report._id}/status`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Marked as cleared');
      onDone();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
      {report.status === 'cancelled' ? <p className="text-slate-600">This report was cancelled.</p> : (
        <ol className="grid grid-cols-4 gap-2">
          {labels.map((label, i) => (
            <li key={label} className={`border-t-4 pt-2 text-xs sm:text-sm ${i <= current ? 'border-primary-600 font-semibold text-slate-900' : 'border-slate-200 text-slate-500'}`}>{label}</li>
          ))}
        </ol>
      )}
      {report.afterImage?.url && (
        <figure className="mt-4 grid gap-3 sm:grid-cols-2">
          {report.images?.[0] && <div><img src={report.images[0].url} alt="Before cleanup" className="w-full rounded-md" /><figcaption className="text-sm text-slate-500">Before</figcaption></div>}
          <div><img src={report.afterImage.url} alt="After cleanup" className="w-full rounded-md" /><figcaption className="text-sm text-slate-500">After</figcaption></div>
        </figure>
      )}
      {isWorker && current >= 0 && current < 3 && (
        <label className="mt-4 block text-sm font-medium text-slate-700">
          Add an "after" photo to mark this cleared
          <input type="file" accept="image/*" onChange={complete} className="mt-1 block w-full text-sm" />
        </label>
      )}
    </section>
  );
};

export default ReportProgress;
