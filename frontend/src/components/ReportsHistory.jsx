import React from 'react';
import { Calendar, Download, Trash2, FileText, CheckCircle } from 'lucide-react';

function ReportsHistory({ reports, onDownloadPdf, onDeleteReport }) {
  return (
    <div className="bg-white border border-black rounded-none overflow-hidden animate-fade-in text-black shadow-none">
      {/* Title */}
      <div className="p-5 border-b border-black bg-neutral-50">
        <h3 className="text-lg font-bold text-black flex items-center gap-2 uppercase tracking-wide">
          <Calendar className="h-5 w-5 text-black" />
          Filing & Report History
        </h3>
        <p className="text-neutral-500 text-xs mt-1">Access previously generated federal TTB report operations.</p>
      </div>

      {reports.length === 0 ? (
        <div className="p-12 text-center text-neutral-400 bg-white">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-30 text-black" />
          <p className="font-bold text-black text-sm uppercase">No generated reports found</p>
          <p className="text-xs mt-1">Once you complete clean compliance audits, generated forms will be saved here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-left border-collapse text-xs text-black">
            <thead className="bg-slate-50 text-black font-bold border-b border-black uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Filing Period</th>
                <th className="px-5 py-3.5">Form Type</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Generated At</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-neutral-50 transition">
                  <td className="px-5 py-3.5 font-bold text-black">
                    {report.reporting_period_start} to {report.reporting_period_end}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="bg-neutral-100 px-2 py-0.5 rounded-none border border-neutral-300 font-mono text-[10px] text-black">
                      TTB {report.form_type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 text-black font-bold text-[11px] uppercase">
                      <CheckCircle className="h-3 w-3" />
                      Generated
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-neutral-500 font-medium">{report.generated_at}</td>
                  <td className="px-5 py-3.5 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <button
                        onClick={() => onDownloadPdf(report)}
                        className="bg-white hover:bg-neutral-100 text-black border border-black py-1.5 px-3 rounded-none text-xs font-bold transition"
                      >
                        <Download className="h-3.5 w-3.5 text-black" />
                        Download PDF
                      </button>
                      <button
                        onClick={() => onDeleteReport(report.id)}
                        className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-black transition"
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
