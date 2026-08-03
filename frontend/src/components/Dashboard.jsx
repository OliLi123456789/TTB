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
    <div className="space-y-8 animate-fade-in text-slate-800">
      {/* Header Info / Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">{brewery.legal_name || 'Brewery Profile'}</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-sm">
            <span>TTB: <span className="font-semibold text-slate-800">{brewery.ttb_number || 'Missing Profile Info'}</span></span>
            <span className="text-slate-300">•</span>
            <span>EIN: <span className="font-semibold text-slate-800">{brewery.ein || 'Missing Profile Info'}</span></span>
            <span className="text-slate-300">•</span>
            <span className="capitalize">Reporting: <span className="font-semibold text-slate-800">{brewery.reporting_frequency || 'quarterly'}</span></span>
          </div>
        </div>

        {/* Next Deadline Countdown Card */}
        <div className="bg-slate-50 px-5 py-3.5 rounded-lg border border-slate-200 flex items-center gap-4 w-full md:w-auto">
          <Clock className="text-amber-500 h-8 w-8 shrink-0" />
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">TTB Filing Deadline</p>
            <p className="text-base font-bold text-slate-800">{deadlineDays} Days Until TTB Filing</p>
            <p className="text-[11px] text-slate-500">Due on the 15th of next month</p>
          </div>
        </div>
      </div>

      {/* Stats and Validation Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Metric 1: Batches This Period */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Batches Logged</p>
            <p className="text-3xl font-black text-slate-900">{activePeriodBatches.length}</p>
            <p className="text-xs text-slate-500 mt-1">Total volume: {totalProduced.toFixed(1)} bbls</p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <Calendar className="text-indigo-600 h-6 w-6" />
          </div>
        </div>

        {/* Metric 2: Validation Status */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Validation Status</p>
            {errorCount > 0 ? (
              <div className="flex items-center gap-1.5 text-rose-600 font-bold">
                <AlertTriangle className="h-5 w-5" />
                <span>{errorCount} Error{errorCount > 1 ? 's' : ''}</span>
              </div>
            ) : warningCount > 0 ? (
              <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                <AlertTriangle className="h-5 w-5" />
                <span>{warningCount} Warning{warningCount > 1 ? 's' : ''}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                <CheckCircle className="h-5 w-5" />
                <span>All Clean (OK)</span>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">
              {errorCount} errors, {warningCount} warnings active
            </p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
            <AlertTriangle className={errorCount > 0 ? 'text-rose-600 h-6 w-6' : 'text-slate-600 h-6 w-6'} />
          </div>
        </div>

        {/* Metric 3: Quick Action Launchpad */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between shadow-sm">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-3">Compliance Hub</span>
          <button
            onClick={onGenerateReportClick}
            disabled={errorCount > 0}
            className={`w-full py-2 px-4 rounded-lg font-bold text-sm transition flex items-center justify-center gap-1.5 ${errorCount > 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10'}`}
          >
            <FileText className="h-4 w-4" />
            Generate TTB Report
          </button>
        </div>
      </div>

      {/* Actions Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <span className="text-sm font-semibold text-slate-600">Operations Toolbox:</span>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button
            onClick={onUploadCsvClick}
            className="flex-1 sm:flex-none bg-white border border-slate-200 hover:border-slate-350 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Upload className="h-3.5 w-3.5 text-indigo-600" />
            Upload CSV/Log
          </button>
          <button
            onClick={onAddBatchClick}
            className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Batch Manually
          </button>
          {user.plan_type === 'brewery' && (
            <button
              onClick={onConnectQbClick}
              className="flex-1 sm:flex-none bg-white border border-slate-200 hover:border-slate-350 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <LinkIcon className="h-3.5 w-3.5 text-green-600" />
              Connect QuickBooks
            </button>
          )}
        </div>
      </div>

      {/* Batches Table & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/40">
          <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
            <Database className="h-5 w-5 text-indigo-600" />
            Log of Current Batches
          </h3>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search beer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
            />
            <select
              value={beerFilter}
              onChange={(e) => setBeerFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Beers</option>
              {uniqueBeers.map((beer, i) => (
                <option key={i} value={beer}>{beer}</option>
              ))}
            </select>
            <button
              onClick={onValidateClick}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-lg transition border border-slate-200"
              title="Re-validate data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Batches Table */}
        {filteredBatches.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30 text-slate-600" />
            <p className="font-semibold text-slate-600 text-sm">No batches recorded</p>
            <p className="text-xs mt-1">Add a batch manually or import a log CSV to begin auditing.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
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
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{batch.beer_name}</td>
                    <td className="px-5 py-3.5 text-slate-500">{batch.production_date}</td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-800">{parseFloat(batch.barrels_produced || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-slate-500">{parseFloat(batch.barrels_in_tanks || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-rose-600">{parseFloat(batch.barrels_lost || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-indigo-600 font-bold">{parseFloat(batch.barrels_packaged || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-right text-slate-700">{parseFloat(batch.barrels_taxable || 0).toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex justify-center items-center gap-1.5">
                        <button
                          onClick={() => onEditBatchClick(batch)}
                          className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600 transition"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteBatch(batch.id)}
                          className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-rose-600 transition"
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
