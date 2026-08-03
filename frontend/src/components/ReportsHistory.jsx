import React from 'react';
import { Calendar, Download, Trash2, FileText, CheckCircle } from 'lucide-react';

function ReportsHistory({ reports, onDownloadPdf, onDeleteReport }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden animate-fade-in">
      {/* Title */}
      <div className="p-5 border-b border-slate-800 bg-slate-950/45">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Calendar className="h-5 w-5 text-amber-500" />
          Filing & Report History
        </h3>
        <p className="text-slate-400 text-xs mt-1">Access previously generated federal TTB report operations.</p>
      </div>

      {reports.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-35" />
          <p className="font-semibold text-slate-300">No generated reports found</p>
          <p className="text-xs mt-1">Once you complete clean compliance audits, generated forms will be saved here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Filing Period</th>
                <th className="px-5 py-3.5">Form Type</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Generated At</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-800/20 transition">
                  <td className="px-5 py-3.5 font-semibold text-slate-200">
                    {report.reporting_period_start} to {report.reporting_period_end}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-mono text-[10px] text-slate-300">
                      TTB {report.form_type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-bold text-[11px]">
                      <CheckCircle className="h-3 w-3" />
                      Generated
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400">{report.generated_at}</td>
                  <td className="px-5 py-3.5 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <button
                        onClick={() => onDownloadPdf(report)}
                        className="bg-slate-800 hover:bg-slate-750 hover:text-white text-slate-200 border border-slate-700 py-1.5 px-3 rounded-md text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <Download className="h-3.5 w-3.5 text-amber-500" />
                        Download PDF
                      </button>
                      <button
                        onClick={() => onDeleteReport(report.id)}
                        className="p-1.5 hover:bg-slate-800 rounded text-slate-500 hover:text-rose-400 transition"
                        title="Delete record"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ReportsHistory;
