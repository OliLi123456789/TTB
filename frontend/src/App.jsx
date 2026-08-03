import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import CsvMapping from './components/CsvMapping';
import ManualBatchModal from './components/ManualBatchModal';
import QbConnect from './components/QbConnect';
import ValidationView from './components/ValidationView';
import TtbPreview from './components/TtbPreview';
import ReportsHistory from './components/ReportsHistory';
import Settings from './components/Settings';

import {
  LayoutDashboard, FileCheck, Landmark, Link, Settings as SettingsIcon,
  History, LogOut, Menu, X, ArrowRight, UserCheck, HelpCircle, Download
} from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

function App() {
  const [view, setView] = useState('landing'); // 'landing', 'onboarding', 'dashboard', 'csv-upload', 'qb-connect', 'validation', 'ttb-preview', 'history', 'settings'
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [brewery, setBrewery] = useState(null);

  // App state
  const [batches, setBatches] = useState([]);
  const [issues, setIssues] = useState([]);
  const [reports, setReports] = useState([]);

  // Modals / Overlays
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [selectedReportPeriod, setSelectedReportPeriod] = useState({
    start: '2026-04-01',
    end: '2026-06-30'
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-fetch profile and active period data once authenticated
  useEffect(() => {
    if (userId) {
      fetchProfile();
      fetchBatches();
      fetchReports();
    }
  }, [userId]);

  // Re-run validations anytime batches list updates
  useEffect(() => {
    if (userId && brewery) {
      triggerValidation();
    }
  }, [batches, brewery]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/profile`, {
        headers: { 'x-user-id': userId }
      });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        setBrewery(data.brewery);
      }
    } catch (err) {
      console.warn("Offline or backend unreachable. Falling back to Demo Mode.");
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/batches`, {
        headers: { 'x-user-id': userId }
      });
      const data = await res.json();
      setBatches(data);
    } catch (err) {
      console.warn("Offline or backend unreachable.");
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/reports`, {
        headers: { 'x-user-id': userId }
      });
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.warn("Offline or backend unreachable.");
    }
  };

  const triggerValidation = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({
          startDate: selectedReportPeriod.start,
          endDate: selectedReportPeriod.end
        })
      });
      const data = await res.json();
      setIssues(data.issues || []);
    } catch (err) {
      console.warn("Offline validation fallback.");
      // Minimal offline fallback calculations
      setIssues([]);
    }
  };

  const handleOnboardingComplete = (data) => {
    setUserId(data.userId);
    if (data.demoData) {
      // offline fallback
      setUser({ id: data.userId, plan_type: data.planType, subscription_status: 'trial' });
      setBrewery({ id: data.breweryId, ...data.demoData });
    }
    setView('dashboard');
  };

  const handleSaveBatch = async (batchData) => {
    try {
      let url = `${BACKEND_URL}/api/batches`;
      let method = 'POST';
      if (batchData.id) {
        url = `${BACKEND_URL}/api/batches/${batchData.id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(batchData)
      });

      if (res.ok) {
        fetchBatches();
        setIsManualModalOpen(false);
        setEditingBatch(null);
      }
    } catch (err) {
      // Offline Demo Fallback
      if (batchData.id) {
        setBatches(prev => prev.map(b => b.id === batchData.id ? batchData : b));
      } else {
        const localBatch = { ...batchData, id: 'batch-' + Math.random().toString(36).substr(2, 9) };
        setBatches(prev => [...prev, localBatch]);
      }
      setIsManualModalOpen(false);
      setEditingBatch(null);
    }
  };

  const handleDeleteBatch = async (id) => {
    if (confirm("Are you sure you want to delete this batch?")) {
      try {
        await fetch(`${BACKEND_URL}/api/batches/${id}`, {
          method: 'DELETE',
          headers: { 'x-user-id': userId }
        });
        fetchBatches();
      } catch (err) {
        setBatches(prev => prev.filter(b => b.id !== id));
      }
    }
  };

  const handleBulkImport = async (importedBatches) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/batches/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({ batches: importedBatches })
      });
      if (res.ok) {
        fetchBatches();
        setView('dashboard');
      }
    } catch (err) {
      // Offline Fallback
      const withIds = importedBatches.map(b => ({ ...b, id: 'batch-' + Math.random().toString(36).substr(2, 9) }));
      setBatches(prev => [...prev, ...withIds]);
      setView('dashboard');
    }
  };

  const handleDownloadPdf = (report = null) => {
    const start = report ? report.reporting_period_start : selectedReportPeriod.start;
    const end = report ? report.reporting_period_end : selectedReportPeriod.end;
    const formType = (brewery && brewery.annual_production_estimate < 10000) ? '5130.26' : '5130.9';

    // Direct redirection or fetch as file download
    window.open(`${BACKEND_URL}/api/reports/generate?startDate=${start}&endDate=${end}&formType=${formType}&x-user-id=${userId || 'user-mock-123'}`, '_blank');

    // Refresh history
    setTimeout(() => {
      fetchReports();
    }, 2000);
  };

  const handleDeleteReport = async (id) => {
    if (confirm("Are you sure you want to delete this historical report?")) {
      try {
        await fetch(`${BACKEND_URL}/api/reports/${id}`, {
          method: 'DELETE',
          headers: { 'x-user-id': userId }
        });
        fetchReports();
      } catch (err) {
        setReports(prev => prev.filter(r => r.id !== id));
      }
    }
  };

  const handleExportCsvBackup = () => {
    window.open(`${BACKEND_URL}/api/backup/csv?x-user-id=${userId || 'user-mock-123'}`, '_blank');
  };

  // Renders the main view component based on active navigation tab
  const renderView = () => {
    switch (view) {
      case 'landing':
        return <LandingPage onStartTrial={() => setView('onboarding')} />;
      case 'onboarding':
        return <Onboarding onComplete={handleOnboardingComplete} backendUrl={BACKEND_URL} />;

      // Main app states
      case 'dashboard':
        return (
          <Dashboard
            brewery={brewery || {}}
            user={user || {}}
            batches={batches}
            issues={issues}
            onAddBatchClick={() => { setEditingBatch(null); setIsManualModalOpen(true); }}
            onEditBatchClick={(batch) => { setEditingBatch(batch); setIsManualModalOpen(true); }}
            onDeleteBatch={handleDeleteBatch}
            onUploadCsvClick={() => setView('csv-upload')}
            onConnectQbClick={() => setView('qb-connect')}
            onValidateClick={triggerValidation}
            onGenerateReportClick={() => setView('validation')}
            onNavigate={setView}
          />
        );

      case 'csv-upload':
        return (
          <CsvMapping
            onImportComplete={handleBulkImport}
            onCancel={() => setView('dashboard')}
          />
        );

      case 'qb-connect':
        return (
          <QbConnect
            onImport={handleBulkImport}
            onCancel={() => setView('dashboard')}
            backendUrl={BACKEND_URL}
          />
        );

      case 'validation':
        return (
          <ValidationView
            issues={issues}
            batches={batches}
            onEditBatch={(batch) => { setEditingBatch(batch); setIsManualModalOpen(true); }}
            onReValidate={triggerValidation}
            onGenerateReport={() => setView('ttb-preview')}
          />
        );

      case 'ttb-preview':
        return (
          <TtbPreview
            brewery={brewery || {}}
            batches={batches}
            reportPeriod={selectedReportPeriod}
            onBack={() => setView('dashboard')}
            onDownloadPdf={() => handleDownloadPdf()}
          />
        );

      case 'history':
        return (
          <ReportsHistory
            reports={reports}
            onDownloadPdf={(rep) => handleDownloadPdf(rep)}
            onDeleteReport={handleDeleteReport}
          />
        );

      case 'settings':
        return (
          <Settings
            brewery={brewery}
            user={user}
            onSaveProfile={(updatedBrewery) => setBrewery(updatedBrewery)}
            onUpdateSubscription={(updatedUser) => setUser(updatedUser)}
            backendUrl={BACKEND_URL}
          />
        );

      default:
        return <LandingPage onStartTrial={() => setView('onboarding')} />;
    }
  };

  // If we are on landing or onboarding, don't show the dashboard shell layout (sidebar, header, etc.)
  const showShell = view !== 'landing' && view !== 'onboarding';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">

      {showShell ? (
        <div className="flex flex-1 overflow-hidden">

          {/* Sidebar Navigation */}
          <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 shrink-0">
            {/* Logo */}
            <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-2">
              <div className="h-8 w-8 rounded bg-amber-500 flex items-center justify-center font-bold text-slate-900 text-lg">B</div>
              <span className="font-bold text-lg tracking-wide text-white">BrewFile</span>
            </div>

            {/* Nav links */}
            <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
              <button
                onClick={() => setView('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition ${view === 'dashboard' || view === 'csv-upload' || view === 'qb-connect' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </button>

              <button
                onClick={() => setView('validation')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition ${view === 'validation' || view === 'ttb-preview' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <FileCheck className="h-5 w-5" />
                Compliance Report
              </button>

              <button
                onClick={() => setView('history')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition ${view === 'history' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <History className="h-5 w-5" />
                Filing History
              </button>

              <button
                onClick={() => setView('settings')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition ${view === 'settings' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <SettingsIcon className="h-5 w-5" />
                Settings & Profile
              </button>
            </nav>

            {/* Quick backup button */}
            <div className="p-4 border-t border-slate-800 space-y-2">
              <button
                onClick={handleExportCsvBackup}
                className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition border border-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV Backup
              </button>

              <button
                onClick={() => { setUserId(null); setView('landing'); }}
                className="w-full text-slate-500 hover:text-rose-400 py-1.5 text-center text-xs transition flex items-center justify-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
            {/* Top Bar Header */}
            <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/40 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-slate-400 hover:text-white"
              >
                <Menu className="h-6 w-6" />
              </button>

              <div className="flex items-center gap-4 ml-auto">
                {user && (
                  <div className="flex items-center gap-2 bg-slate-800/60 px-3.5 py-1.5 rounded-full border border-slate-700/60 text-xs">
                    <UserCheck className="h-4 w-4 text-emerald-400" />
                    <span className="font-medium text-slate-200">{user.email}</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-amber-500 uppercase font-black tracking-wider text-[9px]">{user.plan_type} Tier</span>
                  </div>
                )}
              </div>
            </header>

            {/* Page view content */}
            <main className="flex-1 overflow-y-auto p-6 md:p-8">
              {renderView()}
            </main>
          </div>

        </div>
      ) : (
        renderView()
      )}

      {/* Manual Batch modal overlay */}
      <ManualBatchModal
        isOpen={isManualModalOpen}
        onClose={() => { setIsManualModalOpen(false); setEditingBatch(null); }}
        onSave={handleSaveBatch}
        editingBatch={editingBatch}
      />
    </div>
  );
}

export default App;
