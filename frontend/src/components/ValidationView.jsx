import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Edit, ArrowRight, RefreshCw } from 'lucide-react';

function ValidationView({ issues, batches, onEditBatch, onReValidate, onGenerateReport }) {
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;
  const infoCount = issues.filter(i => i.severity === 'info').length;

  return (
    <div className="space-y-6 animate-fade-in text-black bg-white">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-black text-black uppercase tracking-wider">Compliance Validation Report</h3>
          <p className="text-neutral-500 text-sm">Real-time auditing against official federal TTB filing parameters.</p>
        </div>
        <button
          onClick={onReValidate}
          className="bg-white hover:bg-neutral-100 text-black px-4 py-2 rounded-none text-xs font-semibold flex items-center gap-1.5 transition border border-black"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Re-validate Log
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-black p-4 rounded-none flex items-center gap-4">
          <div className="h-10 w-10 rounded-none bg-neutral-100 border border-black flex items-center justify-center">
            <AlertCircle className="text-black h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Critical Errors</p>
            <p className="text-xl font-black text-black">{errorCount}</p>
          </div>
        </div>

        <div className="bg-white border border-black p-4 rounded-none flex items-center gap-4">
          <div className="h-10 w-10 rounded-none bg-neutral-100 border border-black flex items-center justify-center">
            <AlertTriangle className="text-black h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Compliance Warnings</p>
            <p className="text-xl font-black text-black">{warningCount}</p>
          </div>
        </div>

        <div className="bg-white border border-black p-4 rounded-none flex items-center gap-4">
          <div className="h-10 w-10 rounded-none bg-neutral-100 border border-black flex items-center justify-center">
            <CheckCircle className="text-black h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Info Logs / Estimations</p>
            <p className="text-xl font-black text-black">{infoCount}</p>
          </div>
        </div>
      </div>

      {/* Issues Detailed Listing */}
      <div className="bg-white border border-black rounded-none overflow-hidden">
        <div className="p-4 bg-neutral-50 border-b border-black">
          <span className="text-xs text-black font-bold uppercase tracking-wider">Active Audit Trail Findings</span>
        </div>

        {issues.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 bg-white">
            <CheckCircle className="h-12 w-12 text-black mx-auto mb-3" />
            <p className="font-bold text-black text-lg uppercase tracking-wide">Your data is completely clean!</p>
            <p className="text-xs mt-1">There are no errors, warnings, or anomalies flagged. Ready to output PDF.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-200 bg-white">
            {issues.map((issue, idx) => {
              const icon =
                issue.severity === 'error' ? <AlertCircle className="h-5 w-5 text-black shrink-0" /> :
                issue.severity === 'warning' ? <AlertTriangle className="h-5 w-5 text-black shrink-0" /> :
                <CheckCircle className="h-5 w-5 text-black shrink-0" />;

              return (
                <div key={idx} className={`p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 border-l-black bg-white`}>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{icon}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded-none bg-neutral-100 border border-neutral-300 text-black">
                          {issue.trigger}
                        </span>
                        <span className="text-xs font-bold text-neutral-500">Rule: {issue.rule}</span>
                      </div>
                      <p className="text-sm font-semibold text-black mt-1">{issue.message}</p>
                    </div>
                  </div>

                  {/* Edit action inline if tied to batch */}
                  {issue.batchId && (
                    <button
                      onClick={() => {
                        const batch = batches.find(b => b.id === issue.batchId);
                        if (batch) onEditBatch(batch);
                      }}
                      className="bg-white hover:bg-neutral-100 text-black border border-black py-1.5 px-3 rounded-none text-xs font-bold flex items-center gap-1 shrink-0 transition"
                    >
                      <Edit className="h-3.5 w-3.5 text-black" />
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
      <div className="bg-neutral-50 border border-black p-5 rounded-none flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h4 className="font-bold text-black text-sm uppercase">Are you ready to lock Operations?</h4>
          <p className="text-xs text-neutral-500">Generating report compiles standard line calculations into the official format.</p>
        </div>
        <button
          onClick={onGenerateReport}
          disabled={errorCount > 0}
          className={`w-full sm:w-auto px-8 py-3 rounded-none font-bold text-sm flex items-center justify-center gap-2 transition border ${errorCount > 0 ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed border-neutral-300' : 'bg-black hover:bg-neutral-800 text-white border-black'}`}
        >
          {errorCount > 0 ? 'Resolve Errors to Generate Form' : 'Generate TTB Form'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default ValidationView;
