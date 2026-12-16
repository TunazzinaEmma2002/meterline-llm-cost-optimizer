"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const costEngine_1 = require("./costEngine");
const closeTo = (actual, expected, tolerance = 1e-6) => {
    strict_1.default.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} to be within ${tolerance} of ${expected}`);
};
// Test 1: Zero requests returns $0 across all steps
{
    const input = {
        id: "t1",
        name: "Zero Traffic",
        currentProvider: "openai",
        currentModelId: "openai-flagship",
        monthlyRequests: 0,
        avgInputTokens: 1000,
        avgOutputTokens: 500,
        taskType: "chat",
        qualityRequirement: "good enough is fine",
        repeatedPrefixShare: 0.5,
        batchEligibleShare: 0.5,
    };
    const res = (0, costEngine_1.calculateWorkloadSavings)(input);
    strict_1.default.equal(res.currentMonthlyCost, 0);
    strict_1.default.equal(res.meterlineOptimizedCost, 0);
    strict_1.default.equal(res.totalMonthlySavings, 0);
}
// Test 2: "must stay frontier" prevents model downgrade and smart routing
{
    const input = {
        id: "t2",
        name: "Critical Reasoning",
        currentProvider: "openai",
        currentModelId: "openai-flagship", // $2/1M in, $8/1M out
        monthlyRequests: 100_000,
        avgInputTokens: 1000, // 100M input tokens = $200
        avgOutputTokens: 500, // 50M output tokens = $400 -> base = $600
        taskType: "agentic/multi-step",
        qualityRequirement: "must stay frontier",
        repeatedPrefixShare: 0,
        batchEligibleShare: 0,
    };
    const res = (0, costEngine_1.calculateWorkloadSavings)(input);
    strict_1.default.equal(res.recommendedModel.id, "openai-flagship");
    closeTo(res.currentMonthlyCost, 600);
    closeTo(res.afterDowngradeCost, 600);
    closeTo(res.afterRoutingCost, 600);
    // Step 5 applies 20% Meterline discount: 600 * 0.8 = 480
    closeTo(res.meterlineOptimizedCost, 480);
    closeTo(res.totalMonthlySavings, 120);
}
// Test 3: Non-overlapping Caching + Batching avoids double-discounting
{
    const input = {
        id: "t3",
        name: "High Cache & Batch",
        currentProvider: "google",
        currentModelId: "google-small", // $0.075/1M in, $0.30/1M out, cached=0.25, batch=0.5
        monthlyRequests: 1_000_000,
        avgInputTokens: 1000, // 1000M in = $75
        avgOutputTokens: 0, // $0 out -> base = $75
        taskType: "classification/extraction",
        qualityRequirement: "cheapest that works",
        repeatedPrefixShare: 1.0, // 100% cached -> 75 * 0.25 = $18.75
        batchEligibleShare: 1.0, // 100% batch on already-cached spend -> 18.75 * 0.5 = $9.375
    };
    const res = (0, costEngine_1.calculateWorkloadSavings)(input);
    closeTo(res.currentMonthlyCost, 75);
    closeTo(res.afterCachingCost, 18.75);
    closeTo(res.afterBatchCost, 9.375);
    // Already smallest model -> no routing discount
    closeTo(res.afterRoutingCost, 9.375);
    // 20% platform discount -> 9.375 * 0.8 = 7.5
    closeTo(res.meterlineOptimizedCost, 7.5);
    strict_1.default.ok(res.meterlineOptimizedCost > 0, "Cost must never go negative");
}
// Test 4: Out-of-range shares (>1 or <0) clamp cleanly
{
    const input = {
        id: "t4",
        name: "Clamped Shares",
        currentProvider: "anthropic",
        currentModelId: "anthropic-mid",
        monthlyRequests: 10_000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
        taskType: "summarisation",
        qualityRequirement: "good enough is fine",
        repeatedPrefixShare: 1.8,
        batchEligibleShare: -0.4,
    };
    const res = (0, costEngine_1.calculateWorkloadSavings)(input);
    strict_1.default.ok(res.meterlineOptimizedCost >= 0);
    strict_1.default.ok(res.totalMonthlySavings <= res.currentMonthlyCost);
}
console.log("✅ All costEngine unit tests passed!");
