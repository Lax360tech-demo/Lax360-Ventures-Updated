import { useEffect } from 'react';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';

export default function AdminLogs() {
  useCmsVersion();
  useEffect(() => {
    cmsStore.hydrateLogsFromServer();
  }, []);
  const logs = cmsStore.getActivityLogs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-[#141413]">Activity Logs</h1>
        <p className="mt-1 text-xs text-[#57544F]">
          Audit trail of all Add, Update, and Delete actions performed in the Admin Panel.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E5E2DA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#8A867E]">
            <tr>
              <th className="px-4 py-3.5">Timestamp</th>
              <th className="px-4 py-3.5">Admin</th>
              <th className="px-4 py-3.5">Action</th>
              <th className="px-4 py-3.5">Record</th>
              <th className="px-4 py-3.5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE6]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-[#8A867E]">
                  No activity logged yet.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#8A867E]">
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">{l.adminEmail}</td>
                  <td className="px-4 py-3 font-mono text-[10.5px] text-[#1B4332]">{l.action}</td>
                  <td className="px-4 py-3 font-medium">{l.affectedRecord}</td>
                  <td className="px-4 py-3 text-[#57544F]">{l.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
