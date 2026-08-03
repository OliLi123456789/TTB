import React, { useState } from 'react';
import {
  Calendar, AlertTriangle, CheckCircle, Clock,
  Upload, Plus, RefreshCw, Trash2, Edit2,
  Download, FileText, ArrowRight, Settings as SettingsIcon, Database, Link as LinkIcon
} from 'lucide-react';

function Dashboard({
  brewery, user, batches, issues, onAddBatchClick, onEditBatchClick,
  onDeleteBatch, onUploadCsvClick, onConnectQbClick, onValidateClick,
  onGenerateReportClick, onNavigate, onViewReportsHistory
}) {

  const [searchTerm, setSearchTerm] = useState('');
  const [beerFilter, setBeerFilter] = useState('');

  // Auto calculations for dashboard
  const activePeriodBatches = batches; // For simplicity we assume full set or period-filtered set is passed
  const totalProduced = activePeriodBatches.reduce((sum, b) => sum + parseFloat(b.barrels_produced || 0), 0);
  const totalPackaged = activePeriodBatches.reduce((sum, b) => sum + parseFloat(b.barrels_packaged || 0), 0);

  // Calculate validation issue counts
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;

  // Filter batches
  const filteredBatches = activePeriodBatches.filter(b => {
    const matchesSearch = (b.beer_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBeer = beerFilter ? (b.beer_name === beerFilter) : true;
    return matchesSearch && matchesBeer;
  });

  // Unique beers for filter
  const uniqueBeers = [...new Set(activePeriodBatches.map(b => b.beer_name).filter(Boolean))];

  // Countdown Mock
  const deadlineDays = 10; // We can show 10 days countdown as standard mockup or compute based on frequency

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Info / Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">{brewery.legal_name || 'Brewery Profile'}</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400 text-sm">
            <span>TTB: <span className="font-semibold text-slate-200">{brewery.ttb_number || 'Missing Profile Info'}</span></span>
            <span className="text-slate-600">•</span>
            <span>EIN: <span className="font-semibold text-slate-200">{brewery.ein || 'Missing Profile Info'}</span></span>
            <span className="text-slate-600">•</span>
            <span className="capitalize">Reporting: <span className="font-semibold text-slate-200">{brewery.reporting_frequency || 'quarterly'}</span></span>
          </div>
        </div>

        {/* Next Deadline Countdown Card */}
        <div className="bg-slate-950 px-5 py-3.5 rounded-lg border border-slate-800 flex items-center gap-4 w-full md:w-auto">
          <Clock className="text-amber-500 h-8 w-8 shrink-0" />
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">TTB Filing Deadline</p>
            <p className="text-base font-bold text-white">{deadlineDays} Days Until TTB Filing</p>
            <p className="text-[11px] text-slate-400">Due on the 15th of next month</p>
          </div>
        </div>
      </div>

      {/* Stats and Validation Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Metric 1: Batches This Period */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Batches Logged</p>
            <p className="text-3xl font-black text-white">{activePeriodBatches.length}</p>
            <p className="text-xs text-slate-400 mt-1">Total volume: {totalProduced.toFixed(1)} bbls</p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Calendar className="text-amber-500 h-6 w-6" />
          </div>
        </div>

        {/* Metric 2: Validation Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Validation Status</p>
            {errorCount > 0 ? (
              <div className="flex items-center gap-1.5 text-rose-500 font-bold">
                <AlertTriangle className="h-5 w-5" />
                <span>{errorCount} Error{errorCount > 1 ? 's' : ''}</span>
              </div>
            ) : warningCount > 0 ? (
              <div className="flex items-center gap-1.5 text-amber-500 font-bold">
                <AlertTriangle className="h-5 w-5" />
                <span>{warningCount} Warning{warningCount > 1 ? 's' : ''}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-emerald-500 font-bold">
                <CheckCircle className="h-5 w-5" />
                <span>All Clean (OK)</span>
              </div>
            )}
            <p className="text-xs text-slate-400 mt-1">
              {errorCount} errors, {warningCount} warnings active
            </p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <AlertTriangle className={errorCount > 0 ? 'text-rose-500 h-6 w-6' : 'text-indigo-500 h-6 w-6'} />
          </div>
        </div>

        {/* Metric 3: Quick Action Launchpad */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-3">Compliance Hub</span>
          <button
            onClick={onGenerateReportClick}
            disabled={errorCount > 0}
            className={`w-full py-2 px-4 rounded-lg font-bold text-sm transition flex items-center justify-center gap-1.5 ${errorCount > 0 ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/10'}`}
          >
            <FileText className="h-4 w-4" />
            Generate TTB Report
          </button>
        </div>
      </div>

      {/* Actions Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
        <span className="text-sm font-semibold text-slate-300">Operations Toolbox:</span>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button
            onClick={onUploadCsvClick}
            className="flex-1 sm:flex-none bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <Upload className="h-3.5 w-3.5 text-amber-500" />
            Upload CSV/Log
          </button>
          <button
            onClick={onAddBatchClick}
            className="flex-1 sm:flex-none bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Batch Manually
          </button>
          {user.plan_type === 'brewery' && (
            <button
              onClick={onConnectQbClick}
              className="flex-1 sm:flex-none bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <LinkIcon className="h-3.5 w-3.5 text-green-500" />
              Connect QuickBooks
            </button>
          )}
        </div>
      </div>

      {/* Batches Table & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-950/40">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <Database className="h-5 w-5 text-amber-500" />
            Log of Current Batches
          </h3>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search beer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-750 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            />
            <select
              value={beerFilter}
              onChange={(e) => setBeerFilter(e.target.value)}
              className="bg-slate-900 border border-slate-750 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="">All Beers</option>
              {uniqueBeers.map((beer, i) => (
                <option key={i} value={beer}>{beer}</option>
              ))}
            </select>
            <button
              onClick={onValidateClick}
              className="bg-slate-800 hover:bg-slate-750 text-slate-200 p-2 rounded-lg transition"
              title="Re-validate data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Batches Table */}
        {filteredBatches.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold text-slate-300">No batches recorded</p>
            <p className="text-xs mt-1">Add a batch manually or import a log CSV to begin auditing.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Beer Name</th>
                  <th className="px-5 py-3.5">Brew Date</th>
                  <th className="px-5 py-3.5 text-right">Produced (bbl)</th>
                  <th className="px-5 py-3.5 text-right">In Tanks</th>
                  <th className="px-5 py-3.5 text-right">Loss</th>
                  <th className="px-5 py-3.5 text-right">Packaged</th>
                  <th className="px-5 py-3.5 text-right">Taxable</th>
                  <th className="px-5 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/10">
                {filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3.5 font-semibold text-slate-200">{batch.beer_name}</td>
                    <td className="px-5 py-3.5 text-slate-400">{batch.production_date}</td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-200">{parseFloat(batch.barrels_produced || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-slate-400">{parseFloat(batch.barrels_in_tanks || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-rose-400">{parseFloat(batch.barrels_lost || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-emerald-400 font-bold">{parseFloat(batch.barrels_packaged || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-slate-300">{parseFloat(batch.barrels_taxable || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex justify-center items-center gap-1.5">
                        <button
                          onClick={() => onEditBatchClick(batch)}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteBatch(batch.id)}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-rose-400 transition"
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
    </div>
  );
}

export default Dashboard;
