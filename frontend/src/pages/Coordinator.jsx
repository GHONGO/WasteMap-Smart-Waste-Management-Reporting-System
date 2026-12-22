import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { reportService } from '../services/reportService';
import { adminService } from '../services/adminService';

const statuses = ['pending', 'assigned', 'in-progress', 'completed'];
const rank = { high: 0, medium: 1, low: 2 };

const Coordinator = () => {
  const [reports, setReports] = useState(null);
  const [teams, setTeams] = useState([]);
  const [filter, setFilter] = useState('pending');

  const load = () =>
    Promise.all([reportService.getReports({ limit: 200 }), adminService.getTeams()])
      .then(([data, list]) => { setReports(data.reports); setTeams(list); })
      .catch(() => { setReports([]); toast.error('Could not load reports'); });

  useEffect(() => { load(); }, []);

  const assign = async (id, teamId) => {
    try {
      await reportService.assignReport(id, { teamId });
      toast.success('Team assigned');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not assign');
    }
  };

  if (!reports) return <p className="p-8 text-slate-600">Loading reports...</p>;
  const rows = reports.filter((r) => r.status === filter).sort((a, b) => rank[a.priority] - rank[b.priority]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <Link to="/dashboard/manage" className="text-sm font-medium text-primary-700 underline">Stats, users and teams</Link>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}
            className={`rounded-md border px-3 py-2 text-sm capitalize ${filter === s ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-300 text-slate-700'}`}>
            {s} ({reports.filter((r) => r.status === s).length})
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="mt-8 text-slate-600">No {filter} reports.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>{['Report', 'Location', 'Priority', 'Team'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id} className="border-t border-slate-200">
                  <td className="px-4 py-3"><Link to={`/reports/${r._id}`} className="font-medium text-slate-900 underline">{r.description.slice(0, 60)}</Link></td>
                  <td className="px-4 py-3 text-slate-600">{r.address || 'Map pin'}</td>
                  <td className={`px-4 py-3 capitalize ${r.priority === 'high' ? 'font-semibold text-red-700' : 'text-slate-600'}`}>{r.priority}</td>
                  <td className="px-4 py-3">
                    <select aria-label="Assign team" className="rounded-md border border-slate-300 px-2 py-1" value={r.assignedTeam?._id || ''}
                      disabled={r.status === 'completed'} onChange={(e) => e.target.value && assign(r._id, e.target.value)}>
                      <option value="">Assign...</option>
                      {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default Coordinator;
