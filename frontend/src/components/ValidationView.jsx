import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Edit, ArrowRight, RefreshCw } from 'lucide-react';

function ValidationView({ issues, batches, onEditBatch, onReValidate, onGenerateReport }) {
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;
  const infoCount = issues.filter(i => i.severity === 'info').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-white">Compliance Validation Report</h3>
          <p className="text-slate-400 text-sm">Real-time auditing against official federal TTB filing parameters.</p>
        </div>
        <button
          onClick={onReValidate}
          className="bg-slate-800 hover:bg-slate-750 text-slate-200 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Re-validate Log
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
            <AlertCircle className="text-rose-500 h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Critical Errors</p>
            <p className="text-xl font-black text-white">{errorCount}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <AlertTriangle className="text-amber-500 h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Compliance Warnings</p>
            <p className="text-xl font-black text-white">{warningCount}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <CheckCircle className="text-indigo-500 h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Info Logs / Estimations</p>
            <p className="text-xl font-black text-white">{infoCount}</p>
          </div>
        </div>
      </div>

      {/* Issues Detailed Listing */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-950/40 border-b border-slate-800">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Audit Trail Findings</span>
        </div>

        {issues.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3 opacity-80" />
            <p className="font-semibold text-slate-200 text-lg">Your data is completely clean!</p>
            <p className="text-xs mt-1">There are no errors, warnings, or anomalies flagged. Ready to output PDF.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {issues.map((issue, idx) => {
              const severityColor =
                issue.severity === 'error' ? 'text-rose-400 bg-rose-950/25 border-rose-900/60' :
                issue.severity === 'warning' ? 'text-amber-400 bg-amber-950/20 border-amber-900/50' :
                'text-indigo-400 bg-indigo-950/20 border-indigo-900/50';

              const icon =
                issue.severity === 'error' ? <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" /> :
                issue.severity === 'warning' ? <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" /> :
                <CheckCircle className="h-5 w-5 text-indigo-400 shrink-0" />;

              return (
                <div key={idx} className={`p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 ${issue.severity === 'error' ? 'border-l-rose-500' : issue.severity === 'warning' ? 'border-l-amber-500' : 'border-l-indigo-500'} bg-slate-900/30`}>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{icon}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-slate-950 border border-slate-850 text-slate-400">
                          {issue.trigger}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">Rule: {issue.rule}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-100 mt-1">{issue.message}</p>
                    </div>
                  </div>

                  {/* Edit action inline if tied to batch */}
                  {issue.batchId && (
                    <button
                      onClick={() => {
                        const batch = batches.find(b => b.id === issue.batchId);
                        if (batch) onEditBatch(batch);
                      }}
                      className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 border border-slate-700 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 transition"
                    >
                      <Edit className="h-3.5 w-3.5 text-amber-500" />
                      Fix Batch
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Next Step Control */}
      <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h4 className="font-bold text-white text-sm">Are you ready to lock Operations?</h4>
          <p className="text-xs text-slate-500">Generating report compiles standard line calculations into the official format.</p>
        </div>
        <button
          onClick={onGenerateReport}
          disabled={errorCount > 0}
          className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition ${errorCount > 0 ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'}`}
        >
          {errorCount > 0 ? 'Resolve Errors to Generate Form' : 'Generate TTB Form'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default ValidationView;
