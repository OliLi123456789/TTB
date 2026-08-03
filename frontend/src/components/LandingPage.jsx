import React from 'react';
import { Upload, Shuffle, CheckCircle, FileText, ChevronRight } from 'lucide-react';

function LandingPage({ onStartTrial }) {
  const features = [
    {
      icon: <Upload className="h-10 w-10 text-amber-500" />,
      title: "Smart CSV Import",
      desc: "Drag & drop your existing brew log. Our intelligent mapping guesses volume columns instantly."
    },
    {
      icon: <Shuffle className="h-10 w-10 text-blue-500" />,
      title: "QuickBooks Online Sync",
      desc: "Connect your accounting data. Automatically pull sales receipts and production runs."
    },
    {
      icon: <CheckCircle className="h-10 w-10 text-emerald-500" />,
      title: "Automated Compliance Audits",
      desc: "Checks production balance, missing ingredients, TTB formatting, and alerts you to potential errors before you file."
    },
    {
      icon: <FileText className="h-10 w-10 text-purple-500" />,
      title: "Pixel-Perfect TTB PDF",
      desc: "Generates fully compliant TTB Form 5130.9 or 5130.26 with complete signature and audit trailing."
    }
  ];

  return (
    <div className="bg-slate-900 text-white min-h-screen">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded bg-amber-500 flex items-center justify-center font-bold text-slate-900 text-lg">B</div>
          <span className="font-bold text-xl tracking-wide">BrewFile <span className="text-amber-500">TTB Express</span></span>
        </div>
        <button
          onClick={() => onStartTrial()}
          className="bg-amber-500 text-slate-950 px-5 py-2 rounded-md font-semibold hover:bg-amber-400 transition"
        >
          Start Free Trial
        </button>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight max-w-4xl mx-auto mb-6">
          Stop spending 8 hours on TTB reports.
        </h1>
        <p className="text-amber-400 text-2xl font-bold mb-8">
          Upload your brew log. Get your TTB report in 30 seconds.
        </p>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-12">
          Say goodbye to quarterly stress. Automatically ingest batches, run instant compliance audits, and download signed, audit-proof official TTB forms.
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            onClick={() => onStartTrial()}
            className="w-full sm:w-auto bg-amber-500 text-slate-950 px-8 py-4 rounded-lg font-bold text-lg hover:bg-amber-400 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
          >
            Start 14-Day Free Trial
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="text-slate-500 text-sm">No credit card required to start</span>
        </div>
      </section>

      {/* Features Grid - Icon + short phrase (no bullets) */}
      <section className="bg-slate-950 py-24 border-t border-slate-850">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">The Full MVP Feature Set</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <div key={idx} className="bg-slate-900/60 p-6 rounded-xl border border-slate-800/80 hover:border-amber-500/30 transition">
                <div className="mb-4">{feat.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-slate-100">{feat.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 text-center text-slate-500 text-sm border-t border-slate-900">
        <p>&copy; {new Date().getFullYear()} BrewFile. All rights reserved. Built for federal TTB Form 5130.9 and 5130.26 compliance.</p>
      </footer>
    </div>
  );
}

export default LandingPage;
