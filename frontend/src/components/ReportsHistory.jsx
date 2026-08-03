import React from 'react';
import { Calendar, Download, Trash2, FileText, CheckCircle } from 'lucide-react';

function ReportsHistory({ reports, onDownloadPdf, onDeleteReport }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-fade-in shadow-sm text-slate-800">
      {/* Title */}
      <div className="p-5 border-b border-slate-200 bg-slate-50">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-600" />
          Filing & Report History
        </h3>
        <p className="text-slate-500 text-xs mt-1">Access previously generated federal TTB report operations.</p>
      </div>

      {reports.length === 0 ? (
        <div className="p-12 text-center text-slate-400 bg-white">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-30 text-slate-600" />
          <p className="font-semibold text-slate-600 text-sm">No generated reports found</p>
          <p className="text-xs mt-1">Once you complete clean compliance audits, generated forms will be saved here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-left border-collapse text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Filing Period</th>
                <th className="px-5 py-3.5">Form Type</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Generated At</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-5 py-3.5 font-semibold text-slate-800">
                    {report.reporting_period_start} to {report.reporting_period_end}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono text-[10px] text-slate-600">
                      TTB {report.form_type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                      <CheckCircle className="h-3 w-3" />
                      Generated
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">{report.generated_at}</td>
                  <td className="px-5 py-3.5 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <button
                        onClick={() => onDownloadPdf(report)}
                        className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 py-1.5 px-3 rounded-md text-xs font-semibold flex items-center gap-1 transition shadow-sm"
                      >
                        <Download className="h-3.5 w-3.5 text-indigo-600" />
                        Download PDF
                      </button>
                      <button
                        onClick={() => onDeleteReport(report.id)}
                        className="p-1.5 hover:bg-slate-105 rounded text-slate-400 hover:text-rose-600 transition"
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
