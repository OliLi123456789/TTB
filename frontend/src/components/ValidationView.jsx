import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Edit, ArrowRight, RefreshCw } from 'lucide-react';

function ValidationView({ issues, batches, onEditBatch, onReValidate, onGenerateReport }) {
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;
  const infoCount = issues.filter(i => i.severity === 'info').length;

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Compliance Validation Report</h3>
          <p className="text-slate-500 text-sm">Real-time auditing against official federal TTB filing parameters.</p>
        </div>
        <button
          onClick={onReValidate}
          className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200 shadow-sm"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Re-validate Log
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center">
            <AlertCircle className="text-rose-600 h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Critical Errors</p>
            <p className="text-xl font-black text-slate-900">{errorCount}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center">
            <AlertTriangle className="text-amber-600 h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Compliance Warnings</p>
            <p className="text-xl font-black text-slate-900">{warningCount}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <CheckCircle className="text-indigo-600 h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Info Logs / Estimations</p>
            <p className="text-xl font-black text-slate-900">{infoCount}</p>
          </div>
        </div>
      </div>

      {/* Issues Detailed Listing */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Active Audit Trail Findings</span>
        </div>

        {issues.length === 0 ? (
          <div className="p-12 text-center text-slate-500 bg-white">
            <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3 opacity-80" />
            <p className="font-semibold text-slate-900 text-lg">Your data is completely clean!</p>
            <p className="text-xs mt-1">There are no errors, warnings, or anomalies flagged. Ready to output PDF.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 bg-white">
            {issues.map((issue, idx) => {
              const severityColor =
                issue.severity === 'error' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                issue.severity === 'warning' ? 'text-amber-700 bg-amber-50 border-amber-200' :
                'text-indigo-700 bg-indigo-50 border-indigo-200';

              const icon =
                issue.severity === 'error' ? <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" /> :
                issue.severity === 'warning' ? <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" /> :
                <CheckCircle className="h-5 w-5 text-indigo-600 shrink-0" />;

              return (
                <div key={idx} className={`p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 ${issue.severity === 'error' ? 'border-l-rose-500 bg-rose-50/10' : issue.severity === 'warning' ? 'border-l-amber-500 bg-amber-50/10' : 'border-l-indigo-500 bg-indigo-50/10'}`}>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{icon}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-500">
                          {issue.trigger}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">Rule: {issue.rule}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-800 mt-1">{issue.message}</p>
                    </div>
                  </div>

                  {/* Edit action inline if tied to batch */}
                  {issue.batchId && (
                    <button
                      onClick={() => {
                        const batch = batches.find(b => b.id === issue.batchId);
                        if (batch) onEditBatch(batch);
                      }}
                      className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 transition shadow-sm"
                    >
                      <Edit className="h-3.5 w-3.5 text-indigo-600" />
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
      <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h4 className="font-bold text-slate-900 text-sm">Are you ready to lock Operations?</h4>
          <p className="text-xs text-slate-500">Generating report compiles standard line calculations into the official format.</p>
        </div>
        <button
          onClick={onGenerateReport}
          disabled={errorCount > 0}
          className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition ${errorCount > 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10'}`}
        >
          {errorCount > 0 ? 'Resolve Errors to Generate Form' : 'Generate TTB Form'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default ValidationView;
