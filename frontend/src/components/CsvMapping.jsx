import React, { useState } from 'react';
import { Upload, ArrowRight, Table as TableIcon, FileSpreadsheet, Check } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

// Target system fields for mapping
const TARGET_FIELDS = [
  { value: 'beer_name', label: 'Beer Name (text)' },
  { value: 'production_date', label: 'Production Date (YYYY-MM-DD)' },
  { value: 'barrels_produced', label: 'Barrels Produced (number)' },
  { value: 'barrels_in_tanks', label: 'Barrels in Tanks (number)' },
  { value: 'barrels_lost', label: 'Barrels Lost (number)' },
  { value: 'barrels_taxable', label: 'Barrels Taxable (number)' },
  { value: 'malt_used_lbs', label: 'Malt Used (lbs)' },
  { value: 'hops_used_lbs', label: 'Hops Used (lbs)' },
  { value: 'other_ingredients_lbs', label: 'Other Ingredients (lbs)' },
  { value: 'notes', label: 'Notes (text)' }
];

function CsvMapping({ onImportComplete, onCancel }) {
  const [fileData, setFileData] = useState(null); // original file parsed as JSON
  const [headers, setHeaders] = useState([]);
  const [mappings, setMappings] = useState({}); // source_header -> target_field
  const [previewRows, setPreviewRows] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const autoGuessMappings = (cols) => {
    const guess = {};
    cols.forEach(col => {
      const lower = col.toLowerCase();
      if (lower.includes('name') || lower.includes('beer') || lower.includes('brand')) {
        guess[col] = 'beer_name';
      } else if (lower.includes('date') || lower.includes('brewed') || lower.includes('time')) {
        guess[col] = 'production_date';
      } else if (lower.includes('produced') || lower.includes('bbl') || lower.includes('volume') || lower.includes('amount') || lower.includes('qty') || lower.includes('barrels')) {
        guess[col] = 'barrels_produced';
      } else if (lower.includes('tank') || lower.includes('cellar')) {
        guess[col] = 'barrels_in_tanks';
      } else if (lower.includes('loss') || lower.includes('lost') || lower.includes('waste')) {
        guess[col] = 'barrels_lost';
      } else if (lower.includes('tax') || lower.includes('removals')) {
        guess[col] = 'barrels_taxable';
      } else if (lower.includes('malt') || lower.includes('grain')) {
        guess[col] = 'malt_used_lbs';
      } else if (lower.includes('hops') || lower.includes('hop')) {
        guess[col] = 'hops_used_lbs';
      } else if (lower.includes('other') || lower.includes('adjunct')) {
        guess[col] = 'other_ingredients_lbs';
      } else if (lower.includes('note') || lower.includes('comment') || lower.includes('log')) {
        guess[col] = 'notes';
      }
    });
    setMappings(guess);
  };

  const processFile = (file) => {
    const extension = file.name.split('.').pop().toLowerCase();

    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            const cols = Object.keys(results.data[0]);
            setHeaders(cols);
            setFileData(results.data);
            setPreviewRows(results.data.slice(0, 5));
            autoGuessMappings(cols);
          }
        }
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);

        if (json.length > 0) {
          const cols = Object.keys(json[0]);
          setHeaders(cols);
          setFileData(json);
          setPreviewRows(json.slice(0, 5));
          autoGuessMappings(cols);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleMappingChange = (header, targetField) => {
    setMappings(prev => ({
      ...prev,
      [header]: targetField
    }));
  };

  const handleConfirmImport = () => {
    if (!fileData) return;

    // Map rows to system fields
    const importedBatches = fileData.map(row => {
      const mappedRow = {};

      // Default empty structures
      TARGET_FIELDS.forEach(f => {
        mappedRow[f.value] = f.value.includes('name') || f.value.includes('notes') ? '' : 0;
      });

      // Override with mapped source columns
      Object.keys(row).forEach(header => {
        const target = mappings[header];
        if (target) {
          let value = row[header];
          // Simple parsing based on types
          if (target === 'production_date') {
            // format standard dates
            mappedRow[target] = value;
          } else if (target === 'beer_name' || target === 'notes') {
            mappedRow[target] = String(value);
          } else {
            // numeric mapping
            const parsedNum = parseFloat(value);
            mappedRow[target] = isNaN(parsedNum) ? 0 : parsedNum;
          }
        }
      });

      return mappedRow;
    });

    onImportComplete(importedBatches);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm text-slate-800">
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        <FileSpreadsheet className="text-indigo-600 h-6 w-6" />
        Import Brew Log Spreadsheets
      </h3>

      {!fileData ? (
        // File Drag & Drop Screen
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition flex flex-col items-center justify-center cursor-pointer ${dragActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-350 hover:border-slate-400 bg-slate-50'}`}
        >
          <Upload className="h-12 w-12 text-slate-400 mb-4" />
          <p className="text-slate-800 font-semibold mb-2">Drag & Drop your Brew Log (.csv or .xlsx)</p>
          <p className="text-slate-500 text-xs mb-6">Standard excel workbooks and text CSV formats are supported</p>

          <label className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg font-bold text-sm cursor-pointer transition shadow-sm">
            Browse Files
            <input type="file" accept=".csv, .xlsx, .xls" onChange={handleFileChange} className="hidden" />
          </label>
        </div>
      ) : (
        // Mapping Screen
        <div className="space-y-8 animate-fade-in">
          {/* File Upload Summary */}
          <div className="bg-slate-50 p-4 rounded-lg flex justify-between items-center border border-slate-200">
            <div>
              <p className="text-sm font-bold text-slate-800">File loaded successfully</p>
              <p className="text-xs text-slate-500">{fileData.length} rows, {headers.length} columns detected</p>
            </div>
            <button
              onClick={() => { setFileData(null); setHeaders([]); setMappings({}); }}
              className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1.5 rounded transition font-semibold"
            >
              Choose different file
            </button>
          </div>

          {/* Raw Data Preview (First 5 Rows) */}
          <div>
            <span className="text-xs text-slate-400 font-bold tracking-wider block mb-3 uppercase flex items-center gap-1.5">
              <TableIcon className="h-4 w-4" /> Raw Data Preview (First 5 Rows)
            </span>
            <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-[220px]">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                  <tr>
                    {headers.map((h, i) => <th key={i} className="px-4 py-2.5">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {previewRows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {headers.map((h, hIdx) => <td key={hIdx} className="px-4 py-2.5">{row[h] !== undefined ? String(row[h]) : ''}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Column Mapping Section */}
          <div>
            <span className="text-xs text-slate-400 font-bold tracking-wider block mb-4 uppercase">
              Map Columns to TTB Report Fields
            </span>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 shadow-sm">
              <div className="grid grid-cols-2 bg-slate-50 px-6 py-3 text-xs font-bold text-slate-500 border-b border-slate-200">
                <span>Spreadsheet Column Header</span>
                <span>System Field Mapping</span>
              </div>

              {headers.map((header, idx) => (
                <div key={idx} className="grid grid-cols-2 items-center px-6 py-4 gap-4">
                  <span className="text-sm font-semibold text-slate-800 truncate">{header}</span>
                  <div className="flex items-center gap-2">
                    <select
                      value={mappings[header] || ''}
                      onChange={(e) => handleMappingChange(header, e.target.value)}
                      className="w-full max-w-xs bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                    >
                      <option value="">-- Skip Column --</option>
                      {TARGET_FIELDS.map((t, tIdx) => (
                        <option key={tIdx} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    {mappings[header] && (
                      <span className="bg-emerald-50 text-emerald-600 rounded-full p-1 border border-emerald-250" title="Mapped">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between border-t border-slate-200 pt-6">
            <button
              onClick={onCancel}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-lg text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmImport}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-2.5 rounded-lg text-sm font-bold transition flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
            >
              Confirm & Import Batches
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CsvMapping;
