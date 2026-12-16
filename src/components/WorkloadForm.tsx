"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  MODEL_CATALOG,
  ProviderId,
  QualityRequirement,
  TaskType,
} from "../lib/pricing";
import {
  calculateWorkloadSavings,
  WorkloadInput,
} from "../lib/costEngine";

const STORAGE_KEY = "meterline_workloads_v2";

const PROVIDERS: { id: ProviderId; label: string }[] = [
  { id: "openai", label: "OpenAI" },
  { id: "anthropic", label: "Anthropic" },
  { id: "google", label: "Google Gemini" },
  { id: "mistral", label: "Mistral" },
  { id: "deepseek", label: "DeepSeek" },
  { id: "llama", label: "Llama (Groq/Together)" },
];

const TASK_TYPES: TaskType[] = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
];

const QUALITY_OPTIONS: QualityRequirement[] = [
  "good enough is fine",
  "cheapest that works",
  "must stay frontier",
];

const DEFAULT_WORKLOADS: WorkloadInput[] = [
  {
    id: "wl-1",
    name: "Support Chat",
    currentProvider: "openai",
    currentModelId: "openai-flagship",
    monthlyRequests: 50000,
    avgInputTokens: 600,
    avgOutputTokens: 250,
    taskType: "chat",
    qualityRequirement: "good enough is fine",
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0.2,
  },
];

function persistWorkloads(items: WorkloadInput[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export default function WorkloadForm() {
  const [workloads, setWorkloads] = useState<WorkloadInput[]>(DEFAULT_WORKLOADS);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => setWorkloads(parsed));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const applyChange = (updater: (prev: WorkloadInput[]) => WorkloadInput[]) => {
    setWorkloads((prev) => {
      const next = updater(prev);
      persistWorkloads(next);
      return next;
    });
  };

  const addWorkload = () => {
    applyChange((prev) => [
      ...prev,
      {
        id: `wl-${Date.now()}`,
        name: `Workload ${prev.length + 1}`,
        currentProvider: "google",
        currentModelId: "google-flagship",
        monthlyRequests: 30000,
        avgInputTokens: 800,
        avgOutputTokens: 300,
        taskType: "summarisation",
        qualityRequirement: "good enough is fine",
        repeatedPrefixShare: 0.3,
        batchEligibleShare: 0.4,
      },
    ]);
  };

  const updateProvider = (id: string, provider: ProviderId) => {
    const firstModel =
      MODEL_CATALOG.find((m) => m.provider === provider)?.id ??
      MODEL_CATALOG[0].id;
    applyChange((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, currentProvider: provider, currentModelId: firstModel }
          : item
      )
    );
  };

  const updateField = <K extends keyof WorkloadInput>(
    id: string,
    field: K,
    value: WorkloadInput[K]
  ) => {
    applyChange((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeWorkload = (id: string) => {
    applyChange((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev
    );
  };

  const breakdowns = useMemo(
    () => workloads.map((wl) => calculateWorkloadSavings(wl)),
    [workloads]
  );

  const totals = useMemo(() => {
    const current = breakdowns.reduce((s, b) => s + b.currentMonthlyCost, 0);
    const optimized = breakdowns.reduce(
      (s, b) => s + b.meterlineOptimizedCost,
      0
    );
    const saved = Math.max(0, current - optimized);
    const pct = current > 0 ? (saved / current) * 100 : 0;
    return { current, optimized, saved, pct };
  }, [breakdowns]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Current Monthly Spend
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-100">
            ${totals.current.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/30 p-4">
          <p className="text-xs uppercase tracking-wider text-emerald-300">
            Meterline Optimized
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">
            ${totals.optimized.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-indigo-800/60 bg-indigo-950/30 p-4">
          <p className="text-xs uppercase tracking-wider text-indigo-300">
            Estimated Savings
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-400">
            ${totals.saved.toFixed(2)}/mo{" "}
            <span className="text-sm font-medium">
              ({totals.pct.toFixed(1)}%)
            </span>
          </p>
        </div>
      </div>

      {/* Workload Inputs */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">
            Workloads (Saved Locally)
          </h2>
          <button
            type="button"
            onClick={addWorkload}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            + Add Workload
          </button>
        </div>

        {workloads.map((wl) => {
          const providerModels = MODEL_CATALOG.filter(
            (m) => m.provider === wl.currentProvider
          );

          return (
            <div
              key={wl.id}
              className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={wl.name}
                  onChange={(e) => updateField(wl.id, "name", e.target.value)}
                  placeholder="Workload name"
                  className="w-full max-w-xs rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm font-medium text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => removeWorkload(wl.id)}
                  className="rounded border border-red-800/80 px-2.5 py-1 text-xs text-red-400 hover:bg-red-950"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1 text-xs text-slate-400">
                  <span>Provider</span>
                  <select
                    value={wl.currentProvider}
                    onChange={(e) =>
                      updateProvider(wl.id, e.target.value as ProviderId)
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs text-slate-400">
                  <span>Current Model</span>
                  <select
                    value={wl.currentModelId}
                    onChange={(e) =>
                      updateField(wl.id, "currentModelId", e.target.value)
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs text-slate-400">
                  <span>Task Type</span>
                  <select
                    value={wl.taskType}
                    onChange={(e) =>
                      updateField(wl.id, "taskType", e.target.value as TaskType)
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs text-slate-400">
                  <span>Quality Requirement</span>
                  <select
                    value={wl.qualityRequirement}
                    onChange={(e) =>
                      updateField(
                        wl.id,
                        "qualityRequirement",
                        e.target.value as QualityRequirement
                      )
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs text-slate-400">
                  <span>Monthly Requests</span>
                  <input
                    type="number"
                    min={0}
                    value={wl.monthlyRequests}
                    onChange={(e) =>
                      updateField(
                        wl.id,
                        "monthlyRequests",
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  />
                </label>

                <label className="space-y-1 text-xs text-slate-400">
                  <span>Avg Input Tokens</span>
                  <input
                    type="number"
                    min={0}
                    value={wl.avgInputTokens}
                    onChange={(e) =>
                      updateField(
                        wl.id,
                        "avgInputTokens",
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  />
                </label>

                <label className="space-y-1 text-xs text-slate-400">
                  <span>Avg Output Tokens</span>
                  <input
                    type="number"
                    min={0}
                    value={wl.avgOutputTokens}
                    onChange={(e) =>
                      updateField(
                        wl.id,
                        "avgOutputTokens",
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1 text-xs text-slate-400">
                    <span>Cache %</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={Math.round(wl.repeatedPrefixShare * 100)}
                      onChange={(e) =>
                        updateField(
                          wl.id,
                          "repeatedPrefixShare",
                          Math.min(100, Math.max(0, Number(e.target.value) || 0)) /
                            100
                        )
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 text-xs text-slate-400">
                    <span>Batch %</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={Math.round(wl.batchEligibleShare * 100)}
                      onChange={(e) =>
                        updateField(
                          wl.id,
                          "batchEligibleShare",
                          Math.min(100, Math.max(0, Number(e.target.value) || 0)) /
                            100
                        )
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-100"
                    />
                  </label>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step-by-Step Savings Breakdown */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-lg font-semibold text-slate-100">
          5-Step Optimization Breakdown
        </h2>
        <div className="space-y-3">
          {breakdowns.map((b) => (
            <div
              key={b.workloadId}
              className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <span className="font-semibold text-slate-100">
                  {b.workloadName}
                </span>
                <span className="text-xs text-emerald-400">
                  Target: {b.recommendedModel.name}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-300 sm:grid-cols-6">
                <div>Base: ${b.currentMonthlyCost.toFixed(2)}</div>
                <div>1. Downgrade: ${b.afterDowngradeCost.toFixed(2)}</div>
                <div>2. Caching: ${b.afterCachingCost.toFixed(2)}</div>
                <div>3. Batch: ${b.afterBatchCost.toFixed(2)}</div>
                <div>4. Routing: ${b.afterRoutingCost.toFixed(2)}</div>
                <div className="font-semibold text-emerald-400">
                  5. Meterline (-20%): ${b.meterlineOptimizedCost.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}