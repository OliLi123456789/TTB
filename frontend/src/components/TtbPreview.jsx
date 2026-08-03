import React from 'react';
import { Download, ChevronLeft, ShieldCheck, Printer } from 'lucide-react';

function TtbPreview({ brewery, batches, reportPeriod, onBack, onDownloadPdf }) {
  // Line calculations from Section 8
  const totalProduced = batches.reduce((sum, b) => sum + parseFloat(b.barrels_produced || 0), 0);
  const totalPackaged = batches.reduce((sum, b) => sum + parseFloat(b.barrels_packaged || 0), 0);
  const totalLost = batches.reduce((sum, b) => sum + parseFloat(b.barrels_lost || 0), 0);
  const totalInTanks = batches.reduce((sum, b) => sum + parseFloat(b.barrels_in_tanks || 0), 0);
  const totalTaxable = batches.reduce((sum, b) => sum + parseFloat(b.barrels_taxable || 0), 0);
  const onPremises = totalPackaged - totalTaxable;

  // Form type guess based on annual production estimate
  const formType = (brewery.annual_production_estimate < 10000) ? '5130.26' : '5130.9';

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-16">
      {/* Top action header */}
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="bg-slate-800 hover:bg-slate-750 text-slate-200 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <ChevronLeft className="h-4 w-4" />
          Go Back
        </button>
        <button
          onClick={onDownloadPdf}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-1.5 transition shadow-lg shadow-amber-500/10"
        >
          <Download className="h-4 w-4" />
          Download PDF Report
        </button>
      </div>

      {/* HTML Replica of TTB Form */}
      <div className="bg-white text-slate-900 p-8 rounded-xl shadow-2xl border border-slate-200 font-sans max-h-[85vh] overflow-y-auto">

        {/* Top Official Header */}
        <div className="border-b-4 border-slate-900 pb-4 text-center">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Official Federal Compliance Copy</span>
          <h2 className="text-xl font-extrabold tracking-tight mt-1 uppercase">Alcohol and Tobacco Tax and Trade Bureau (TTB)</h2>
          <h1 className="text-2xl font-black text-amber-600 mt-1">BREWERY REPORT OF OPERATIONS</h1>
          <p className="text-xs font-semibold text-slate-600">Form {formType} {formType === '5130.26' ? '(Under 10,000 Barrels)' : '(Standard Operations)'}</p>
        </div>

        {/* Form Identity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 divide-y md:divide-y-0 md:divide-x divide-slate-300 text-xs mt-6 bg-slate-50">
          <div className="p-4 space-y-2">
            <div>
              <span className="font-bold text-slate-500 uppercase text-[9px]">1. Brewery Name & Physical Address</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">{brewery.legal_name || 'Golden Valley Brewing Inc'}</p>
              {brewery.dba && <p className="text-slate-500 italic">DBA: {brewery.dba}</p>}
              <p className="text-slate-600 mt-1">{brewery.physical_address}</p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <span className="font-bold text-slate-500 uppercase text-[9px]">Mailing Address (if different)</span>
              <p className="text-slate-600">{brewery.mailing_address || brewery.physical_address}</p>
            </div>
          </div>

          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-bold text-slate-500 uppercase text-[9px]">2. TTB Registry No.</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{brewery.ttb_number || 'CA-12345'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[9px]">3. Employer Identification No.</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{brewery.ein || '12-3456789'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <span className="font-bold text-slate-500 uppercase text-[9px]">4. Reporting Period</span>
                <p className="font-bold text-slate-800 mt-0.5">{reportPeriod.start} to {reportPeriod.end}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[9px]">5. Contact Representative</span>
                <p className="font-semibold text-slate-800 mt-0.5">{brewery.contact_name || 'John Brewer'}</p>
                <p className="text-slate-500">{brewery.contact_phone || '555-0192'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Calculations / Form Rows (Section 8 Mapping Specifications) */}
        <div className="mt-8">
          <h3 className="font-bold text-slate-800 text-sm mb-3 uppercase tracking-wider border-b-2 border-slate-800 pb-1">Part I - Summary of Brewery Operations (in Barrels)</h3>

          <div className="border border-slate-300 rounded-lg overflow-hidden divide-y divide-slate-200 text-xs">
            {/* Table Row Header */}
            <div className="grid grid-cols-12 bg-slate-100 px-4 py-2.5 font-bold text-slate-600 uppercase text-[9px]">
              <span className="col-span-2">Line / Section</span>
              <span className="col-span-8">Description of Operations</span>
              <span className="col-span-2 text-right">Quantity (bbl)</span>
            </div>

            {/* Line 1: Beer Produced */}
            <div className="grid grid-cols-12 px-4 py-3 items-center">
              <span className="col-span-2 font-bold text-slate-700">Line 1</span>
              <span className="col-span-8 text-slate-800 font-semibold">Beer produced by fermentation (Total Produced)</span>
              <span className="col-span-2 text-right font-black text-slate-900">{totalProduced.toFixed(2)}</span>
            </div>

            {/* Line 2: Bottles */}
            <div className="grid grid-cols-12 px-4 py-3 items-center bg-slate-50/40">
              <span className="col-span-2 font-bold text-slate-700">Line 2</span>
              <span className="col-span-8 text-slate-800">Beer bottled (Estimated Bottles & Cans Packaged)</span>
              <span className="col-span-2 text-right font-bold text-slate-900">{(totalPackaged * 0.7).toFixed(2)}</span>
            </div>

            {/* Line 3: Kegs */}
            <div className="grid grid-cols-12 px-4 py-3 items-center">
              <span className="col-span-2 font-bold text-slate-700">Line 3</span>
              <span className="col-span-8 text-slate-800">Beer racked into kegs (Estimated Kegs Packaged)</span>
              <span className="col-span-2 text-right font-bold text-slate-900">{(totalPackaged * 0.3).toFixed(2)}</span>
            </div>

            {/* Line 5: Taxable Removals */}
            <div className="grid grid-cols-12 px-4 py-3 items-center bg-slate-50/40">
              <span className="col-span-2 font-bold text-slate-700">Line 5</span>
              <span className="col-span-8 text-slate-800 font-semibold">Beer removed for consumption or sale (Taxable Removals)</span>
              <span className="col-span-2 text-right font-black text-slate-900">{totalTaxable.toFixed(2)}</span>
            </div>

            {/* Line 6: On premises consumption */}
            <div className="grid grid-cols-12 px-4 py-3 items-center">
              <span className="col-span-2 font-bold text-slate-700">Line 6</span>
              <span className="col-span-8 text-slate-800">Beer removed for consumption on premises (Taproom / Tasting Room)</span>
              <span className="col-span-2 text-right font-bold text-slate-900">{Math.max(0, onPremises).toFixed(2)}</span>
            </div>

            {/* Line 7: Loss */}
            <div className="grid grid-cols-12 px-4 py-3 items-center bg-slate-50/40">
              <span className="col-span-2 font-bold text-slate-700">Line 7</span>
              <span className="col-span-8 text-slate-800">Beer lost (spills, leakage, quality analysis discards)</span>
              <span className="col-span-2 text-right font-bold text-slate-900">{totalLost.toFixed(2)}</span>
            </div>

            {/* Line 8: Inventory at Period End */}
            <div className="grid grid-cols-12 px-4 py-3 items-center">
              <span className="col-span-2 font-bold text-slate-700">Line 8</span>
              <span className="col-span-8 text-slate-800 font-semibold">Beer on hand in fermenters/tanks at end of period</span>
              <span className="col-span-2 text-right font-black text-slate-900">{totalInTanks.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Part II - Signature Blocks (blank placeholders) */}
        <div className="mt-8 border border-slate-300 rounded-lg p-4 bg-slate-50 text-xs text-slate-600">
          <span className="font-bold text-slate-800 block mb-1">Part II - Declaration & Physical Signature</span>
          <p className="leading-relaxed mb-4">Under penalties of perjury, I declare that I have examined this report, and to the best of my knowledge and belief, it is true, correct, and complete.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
            <div className="border-b border-slate-400 h-8 flex items-end">
              <span className="text-[10px] text-slate-400">Signature of Authorized Representative</span>
            </div>
            <div className="border-b border-slate-400 h-8 flex items-end">
              <span className="text-[10px] text-slate-400">Title / Representative Capacity</span>
            </div>
            <div className="border-b border-slate-400 h-8 flex items-end">
              <span className="text-[10px] text-slate-400">Filing Date (MM/DD/YYYY)</span>
            </div>
          </div>
        </div>

        {/* Audit Trail Appendix (Section 8 Specification) */}
        <div className="mt-8 border border-dashed border-slate-300 p-4 bg-amber-500/5 rounded-lg text-xs">
          <span className="font-bold text-amber-800 uppercase text-[9px] tracking-wider flex items-center gap-1.5 mb-2">
            <ShieldCheck className="h-4 w-4" /> Appendix: Data Source Reference (Audit Trail)
          </span>
          <p className="text-slate-600 mb-2 leading-relaxed">
            This TTB report was compiled from the active brew ledger containing <span className="font-semibold text-slate-900">{batches.length} individual batch entries</span> spanning <span className="font-semibold text-slate-900">{reportPeriod.start} to {reportPeriod.end}</span>.
          </p>
          <p className="text-slate-500 font-mono text-[10px]">
            Data source: {brewery.legal_name} batches. Batch log details are kept on-premises and available upon request.
          </p>
        </div>
      </div>
    </div>
  );
}

export default TtbPreview;
