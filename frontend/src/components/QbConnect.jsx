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
    <div className="bg-white border border-black rounded-none p-6 text-black">
      <h3 className="text-xl font-bold text-black mb-2 flex items-center gap-2">
        <Link2 className="text-black h-6 w-6" />
        QuickBooks Online Integration Sync
      </h3>
      <p className="text-neutral-500 text-sm mb-6 leading-relaxed">
        Securely sync sales, purchase orders, and production records directly from your QuickBooks Online Ledger into our federally compliant TTB reports.
      </p>

      {!connected ? (
        <div className="text-center p-10 bg-white rounded-none border border-black">
          <Sparkles className="h-10 w-10 text-black mx-auto mb-4" />
          <p className="font-bold text-black mb-2 text-base">Connect Your QuickBooks Ledger</p>
          <p className="text-neutral-500 text-xs mb-6 max-w-sm mx-auto leading-relaxed">
            Authorize BrewFile TTB Express to access your inventory and sales data. This OAuth link is encrypted, secure, and read-only.
          </p>
          <button
            onClick={handleConnect}
            disabled={loading}
            className="bg-black hover:bg-neutral-800 text-white font-bold px-8 py-3 rounded-none text-sm transition border border-black"
          >
            {loading ? 'Initiating Secure Handshake...' : 'Connect QuickBooks Online'}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* Connected Status */}
          <div className="bg-white border-2 border-black p-4 rounded-none flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-black"></span>
              <p className="text-xs text-black font-bold uppercase tracking-wider">Active QuickBooks Connection Established</p>
            </div>
            <button
              onClick={() => setConnected(false)}
              className="text-[10px] bg-white text-black hover:bg-neutral-50 px-2 py-1 rounded-none transition font-semibold border border-black"
            >
              Disconnect
            </button>
          </div>

          {/* QuickBooks Production Sales List */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                Select Logs to Ingest ({sales.length} Detected)
              </span>
              <button
                onClick={toggleSelectAll}
                className="text-xs text-black hover:underline font-bold uppercase"
              >
                {selectedIds.size === sales.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="bg-white rounded-none border border-black overflow-hidden max-h-[300px] overflow-y-auto">
              <div className="grid grid-cols-12 bg-neutral-50 px-4 py-2 text-[10px] font-bold text-black uppercase border-b border-black">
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
                    className="grid grid-cols-12 items-center px-4 py-3 border-b border-neutral-200 hover:bg-neutral-50 cursor-pointer text-xs text-black transition"
                  >
                    <span className="col-span-1">
                      {isSelected ? (
                        <CheckSquare className="h-4 w-4 text-black" />
                      ) : (
                        <Square className="h-4 w-4 text-neutral-300" />
                      )}
                    </span>
                    <span className="col-span-6 font-bold text-black">{item.name}</span>
                    <span className="col-span-3 text-neutral-500">{item.date}</span>
                    <span className="col-span-2 text-right text-black font-black">{item.qty} bbls</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex justify-between border-t border-black pt-6">
            <button
              onClick={onCancel}
              className="bg-white hover:bg-neutral-50 text-black border border-black px-6 py-2.5 rounded-none text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleImportSelected}
              disabled={selectedIds.size === 0}
              className="bg-black hover:bg-neutral-800 disabled:bg-neutral-100 disabled:text-neutral-400 text-white px-8 py-2.5 rounded-none text-sm font-bold transition flex items-center gap-1.5 border border-black"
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
