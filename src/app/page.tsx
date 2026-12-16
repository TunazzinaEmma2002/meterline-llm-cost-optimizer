"use client";

import WorkloadForm from "../components/WorkloadForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-6">
        <header>
          <h1 className="text-2xl font-bold">Meterline — LLM Cost Optimizer</h1>
          <p className="text-sm text-slate-400">
            Estimate and optimize monthly API spend across LLM providers.
          </p>
        </header>

        <WorkloadForm />
      </div>
    </main>
  );
}
