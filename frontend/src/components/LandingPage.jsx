import React from 'react';
import { Upload, Shuffle, CheckCircle, FileText, ChevronRight } from 'lucide-react';

function LandingPage({ onStartTrial }) {
  const features = [
    {
      icon: <Upload className="h-10 w-10 text-black" />,
      title: "Smart CSV Import",
      desc: "Drag & drop your existing brew log. Our intelligent mapping guesses volume columns instantly."
    },
    {
      icon: <Shuffle className="h-10 w-10 text-black" />,
      title: "QuickBooks Online Sync",
      desc: "Connect your accounting data. Automatically pull sales receipts and production runs."
    },
    {
      icon: <CheckCircle className="h-10 w-10 text-black" />,
      title: "Automated Compliance Audits",
      desc: "Checks production balance, missing ingredients, TTB formatting, and alerts you to potential errors before you file."
    },
    {
      icon: <FileText className="h-10 w-10 text-black" />,
      title: "Pixel-Perfect TTB PDF",
      desc: "Generates fully compliant TTB Form 5130.9 or 5130.26 with complete signature and audit trailing."
    }
  ];

  return (
    <div className="bg-white text-black min-h-screen">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-black bg-white">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded bg-black flex items-center justify-center font-bold text-white text-lg">B</div>
          <span className="font-bold text-xl tracking-tight text-black">BrewFile <span className="font-light">TTB Express</span></span>
        </div>
        <button
          onClick={() => onStartTrial()}
          className="bg-black text-white px-5 py-2 rounded-none font-semibold hover:bg-neutral-800 transition border border-black"
        >
          Start Free Trial
        </button>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <span className="bg-white text-black text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-none border border-black">FEDERAL TTB COMPLIANCE SYSTEM</span>
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight max-w-4xl mx-auto mb-6 mt-6 text-black">
          Stop spending 8 hours on TTB reports.
        </h1>
        <p className="text-black text-2xl font-light mb-8">
          Upload your brew log. Get your TTB report in 30 seconds.
        </p>
        <p className="text-neutral-600 text-base max-w-2xl mx-auto mb-12">
          Say goodbye to quarterly stress. Automatically ingest batches, run instant compliance audits, and download signed, audit-proof official TTB forms.
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            onClick={() => onStartTrial()}
            className="w-full sm:w-auto bg-black text-white px-8 py-4 rounded-none font-bold text-lg hover:bg-neutral-800 transition flex items-center justify-center gap-2 border border-black"
          >
            Start 14-Day Free Trial
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="text-neutral-500 text-sm">No credit card required</span>
        </div>
      </section>

      {/* Features Grid - Icon + short phrase (no bullets) */}
      <section className="bg-white py-24 border-t border-black">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16 text-black uppercase tracking-wider">The Full MVP Feature Set</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <div key={idx} className="bg-white p-6 rounded-none border border-black hover:bg-neutral-50 transition">
                <div className="mb-4">{feat.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-black">{feat.title}</h3>
                <p className="text-neutral-600 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 text-center text-neutral-500 text-sm border-t border-neutral-200">
        <p>&copy; {new Date().getFullYear()} BrewFile. All rights reserved. Built for federal TTB Form 5130.9 and 5130.26 compliance.</p>
      </footer>
    </div>
  );
}

export default LandingPage;
