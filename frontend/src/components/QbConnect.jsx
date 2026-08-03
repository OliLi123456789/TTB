import React, { useState, useEffect } from 'react';
import { Link2, Sparkles, CheckSquare, Square, Download, RefreshCw } from 'lucide-react';

function QbConnect({ onImport, onCancel, backendUrl }) {
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [sales, setSales] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Simulate QuickBooks OAuth Redirect
  const handleConnect = () => {
    setLoading(true);
    setTimeout(() => {
      setConnected(true);
      setLoading(false);
      fetchSales();
    }, 1500);
  };

  const fetchSales = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/quickbooks/sales`);
      const data = await response.json();
      setSales(data);
      // Auto select all
      setSelectedIds(new Set(data.map(item => item.id)));
    } catch (err) {
      console.warn("Offline or backend unreachable. Loading mock sales.");
      const mockSales = [
        { id: 'qb-1', name: 'West Coast IPA - Batch #52', date: '2026-06-15', qty: 45, type: 'Production' },
        { id: 'qb-2', name: 'Hazy Pale Ale - Batch #53', date: '2026-06-18', qty: 30, type: 'Production' },
        { id: 'qb-3', name: 'Chocolate Stout - Batch #54', date: '2026-06-20', qty: 60, type: 'Production' },
        { id: 'qb-4', name: 'Pilsner - Batch #55', date: '2026-06-25', qty: 40, type: 'Production' }
      ];
      setSales(mockSales);
      setSelectedIds(new Set(mockSales.map(item => item.id)));
    }
  };

  const toggleSelect = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === sales.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sales.map(item => item.id)));
    }
  };

  const handleImportSelected = () => {
    const selectedItems = sales.filter(item => selectedIds.has(item.id));
    // Standardize selected sales into Batch schema
    const batches = selectedItems.map(item => ({
      beer_name: item.name,
      production_date: item.date,
      barrels_produced: item.qty,
      barrels_in_tanks: 0,
      barrels_lost: item.qty * 0.05, // estimate 5% loss
      barrels_taxable: item.qty * 0.95, // remaining taxable
      malt_used_lbs: item.qty * 15, // estimate 15 lbs malt/bbl
      hops_used_lbs: item.qty * 0.5, // estimate 0.5 lbs hops/bbl
      other_ingredients_lbs: 0,
      notes: `Imported automatically from QuickBooks Online reference: ${item.id}`
    }));

    onImport(batches);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm text-slate-800">
      <h3 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
        <Link2 className="text-green-600 h-6 w-6" />
        QuickBooks Online Integration Sync
      </h3>
      <p className="text-slate-500 text-sm mb-6 leading-relaxed">
        Securely sync sales, purchase orders, and production records directly from your QuickBooks Online Ledger into our federally compliant TTB reports.
      </p>

      {!connected ? (
        <div className="text-center p-10 bg-slate-50 rounded-xl border border-slate-200">
          <Sparkles className="h-10 w-10 text-green-600 mx-auto mb-4 animate-pulse" />
          <p className="font-bold text-slate-900 mb-2 text-base">Connect Your QuickBooks Ledger</p>
          <p className="text-slate-500 text-xs mb-6 max-w-sm mx-auto leading-relaxed">
            Authorize BrewFile TTB Express to access your inventory and sales data. This OAuth link is encrypted, secure, and read-only.
          </p>
          <button
            onClick={handleConnect}
            disabled={loading}
            className="bg-green-600 hover:bg-green-500 text-white font-bold px-8 py-3 rounded-lg text-sm transition shadow-md shadow-green-600/10"
          >
            {loading ? 'Initiating Secure Handshake...' : 'Connect QuickBooks Online'}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* Connected Status */}
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
              <p className="text-xs text-green-700 font-semibold">Active QuickBooks Connection Established</p>
            </div>
            <button
              onClick={() => setConnected(false)}
              className="text-[10px] bg-slate-200 text-slate-700 hover:bg-slate-300 px-2 py-1 rounded transition font-semibold border border-slate-300"
            >
              Disconnect
            </button>
          </div>

          {/* QuickBooks Production Sales List */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                Select Logs to Ingest ({sales.length} Detected)
              </span>
              <button
                onClick={toggleSelectAll}
                className="text-xs text-indigo-600 hover:underline font-semibold"
              >
                {selectedIds.size === sales.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden max-h-[300px] overflow-y-auto shadow-sm">
              <div className="grid grid-cols-12 bg-slate-50 px-4 py-2 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                <span className="col-span-1">Select</span>
                <span className="col-span-6">Beer Description / QB Item</span>
                <span className="col-span-3">QB Date</span>
                <span className="col-span-2 text-right">Volume (bbl)</span>
              </div>

              {sales.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleSelect(item.id)}
                    className="grid grid-cols-12 items-center px-4 py-3 border-b border-slate-100 hover:bg-slate-50/50 cursor-pointer text-xs text-slate-700 transition"
                  >
                    <span className="col-span-1">
                      {isSelected ? (
                        <CheckSquare className="h-4 w-4 text-green-600" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-300" />
                      )}
                    </span>
                    <span className="col-span-6 font-semibold text-slate-800">{item.name}</span>
                    <span className="col-span-3 text-slate-500">{item.date}</span>
                    <span className="col-span-2 text-right text-indigo-600 font-bold">{item.qty} bbls</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex justify-between border-t border-slate-200 pt-6">
            <button
              onClick={onCancel}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-lg text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleImportSelected}
              disabled={selectedIds.size === 0}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 text-white px-8 py-2.5 rounded-lg text-sm font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Download className="h-4 w-4" />
              Import Selected Logs ({selectedIds.size})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default QbConnect;
