import React, { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';

function ManualBatchModal({ isOpen, onClose, onSave, editingBatch = null }) {
  const [beerName, setBeerName] = useState('');
  const [productionDate, setProductionDate] = useState('');
  const [barrelsProduced, setBarrelsProduced] = useState('0');
  const [barrelsInTanks, setBarrelsInTanks] = useState('0');
  const [barrelsLost, setBarrelsLost] = useState('0');
  const [barrelsTaxable, setBarrelsTaxable] = useState('0');
  const [maltUsed, setMaltUsed] = useState('0');
  const [hopsUsed, setHopsUsed] = useState('0');
  const [otherIngredients, setOtherIngredients] = useState('0');
  const [notes, setNotes] = useState('');

  // Auto-calculated fields
  const [barrelsPackaged, setBarrelsPackaged] = useState(0);

  useEffect(() => {
    if (editingBatch) {
      setBeerName(editingBatch.beer_name || '');
      setProductionDate(editingBatch.production_date || '');
      setBarrelsProduced(String(editingBatch.barrels_produced || '0'));
      setBarrelsInTanks(String(editingBatch.barrels_in_tanks || '0'));
      setBarrelsLost(String(editingBatch.barrels_lost || '0'));
      setBarrelsTaxable(String(editingBatch.barrels_taxable || '0'));
      setMaltUsed(String(editingBatch.malt_used_lbs || '0'));
      setHopsUsed(String(editingBatch.hops_used_lbs || '0'));
      setOtherIngredients(String(editingBatch.other_ingredients_lbs || '0'));
      setNotes(editingBatch.notes || '');
    } else {
      // Defaults
      setBeerName('');
      setProductionDate(new Date().toISOString().split('T')[0]);
      setBarrelsProduced('10');
      setBarrelsInTanks('0');
      setBarrelsLost('0.5');
      setBarrelsTaxable('9.5');
      setMaltUsed('150');
      setHopsUsed('5');
      setOtherIngredients('0');
      setNotes('');
    }
  }, [editingBatch, isOpen]);

  // Handle auto-calculation: Packaged = Produced - InTanks - Lost
  useEffect(() => {
    const prod = parseFloat(barrelsProduced || 0);
    const tanks = parseFloat(barrelsInTanks || 0);
    const lost = parseFloat(barrelsLost || 0);
    const packaged = Math.max(0, prod - tanks - lost);
    setBarrelsPackaged(packaged);

    // If taxable hasn't been manually altered too much, or is 0, auto-match packaged
    if (parseFloat(barrelsTaxable) === 0 || isNaN(parseFloat(barrelsTaxable))) {
      setBarrelsTaxable(String(packaged));
    }
  }, [barrelsProduced, barrelsInTanks, barrelsLost]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const batchData = {
      beer_name: beerName,
      production_date: productionDate,
      barrels_produced: parseFloat(barrelsProduced || 0),
      barrels_in_tanks: parseFloat(barrelsInTanks || 0),
      barrels_lost: parseFloat(barrelsLost || 0),
      barrels_packaged: barrelsPackaged,
      barrels_taxable: parseFloat(barrelsTaxable || 0),
      malt_used_lbs: parseFloat(maltUsed || 0),
      hops_used_lbs: parseFloat(hopsUsed || 0),
      other_ingredients_lbs: parseFloat(otherIngredients || 0),
      notes
    };

    if (editingBatch) {
      batchData.id = editingBatch.id;
    }

    onSave(batchData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white border border-black rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center bg-zinc-50 px-6 py-4 border-b border-zinc-200">
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <Plus className="h-5 w-5 text-black" />
            {editingBatch ? 'Edit Brew Batch' : 'Add New Brew Batch'}
          </h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-black transition">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Beer Name */}
            <div>
              <label htmlFor="beer-name" className="block text-zinc-700 text-xs font-semibold mb-1">Beer Name</label>
              <input
                id="beer-name"
                type="text"
                required
                value={beerName}
                onChange={(e) => setBeerName(e.target.value)}
                placeholder="Hazy IPA, Stout, etc."
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            {/* Date Picker */}
            <div>
              <label htmlFor="production-date" className="block text-zinc-700 text-xs font-semibold mb-1">Production Date</label>
              <input
                id="production-date"
                type="date"
                required
                value={productionDate}
                onChange={(e) => setProductionDate(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            {/* Production Numbers */}
            <div>
              <label htmlFor="barrels-produced" className="block text-zinc-700 text-xs font-semibold mb-1">Barrels Produced</label>
              <input
                id="barrels-produced"
                type="number"
                step="0.01"
                min="0"
                value={barrelsProduced}
                onChange={(e) => setBarrelsProduced(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="barrels-in-tanks" className="block text-zinc-700 text-xs font-semibold mb-1">Barrels in Tanks</label>
              <input
                id="barrels-in-tanks"
                type="number"
                step="0.01"
                min="0"
                value={barrelsInTanks}
                onChange={(e) => setBarrelsInTanks(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="barrels-lost" className="block text-zinc-700 text-xs font-semibold mb-1">Barrels Lost</label>
              <input
                id="barrels-lost"
                type="number"
                step="0.01"
                min="0"
                value={barrelsLost}
                onChange={(e) => setBarrelsLost(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-zinc-600 text-xs font-semibold mb-1">Barrels Packaged (Auto-Calc)</label>
              <div className="w-full bg-zinc-50 border border-zinc-200 rounded-lg py-2 px-3 text-sm text-black font-bold">
                {barrelsPackaged.toFixed(2)} bbls
              </div>
            </div>

            <div>
              <label htmlFor="barrels-taxable" className="block text-zinc-700 text-xs font-semibold mb-1">Barrels Taxable</label>
              <input
                id="barrels-taxable"
                type="number"
                step="0.01"
                min="0"
                value={barrelsTaxable}
                onChange={(e) => setBarrelsTaxable(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            {/* Ingredients */}
            <div className="md:col-span-2 border-t border-zinc-200 pt-4 mt-2">
              <span className="text-xs text-zinc-500 font-bold block mb-3">INGREDIENTS USED</span>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label htmlFor="malt-used" className="block text-zinc-700 text-[10px] font-semibold mb-1">Malt (lbs)</label>
                  <input
                    id="malt-used"
                    type="number"
                    step="0.1"
                    min="0"
                    value={maltUsed}
                    onChange={(e) => setMaltUsed(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label htmlFor="hops-used" className="block text-zinc-700 text-[10px] font-semibold mb-1">Hops (lbs)</label>
                  <input
                    id="hops-used"
                    type="number"
                    step="0.1"
                    min="0"
                    value={hopsUsed}
                    onChange={(e) => setHopsUsed(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label htmlFor="other-ingredients" className="block text-zinc-700 text-[10px] font-semibold mb-1">Other Ingredients (lbs)</label>
                  <input
                    id="other-ingredients"
                    type="number"
                    step="0.1"
                    min="0"
                    value={otherIngredients}
                    onChange={(e) => setOtherIngredients(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="md:col-span-2">
              <label htmlFor="batch-notes" className="block text-zinc-700 text-xs font-semibold mb-1">Batch Notes (Anomalies, tank leaks, etc.)</label>
              <textarea
                id="batch-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Lost 5 bbls due to a gasket rupture on FV #3."
                rows="2"
                className="w-full bg-white border border-zinc-300 rounded-lg py-2 px-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 border-t border-zinc-200 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-zinc-200 hover:bg-zinc-300 text-black px-5 py-2 rounded-lg text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-black hover:bg-zinc-800 text-white border border-black px-6 py-2 rounded-lg text-sm font-bold transition flex items-center gap-1.5"
            >
              <Save className="h-4 w-4" />
              Save Batch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ManualBatchModal;
