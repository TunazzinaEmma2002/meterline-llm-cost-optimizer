"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateWorkloadSavings = void 0;
const pricing_1 = require("./pricing");
const clampShare = (value) => {
    if (Number.isNaN(value))
        return 0;
    return Math.max(0, Math.min(1, value));
};
const computeRawMonthlyCost = (model, monthlyRequests, avgInputTokens, avgOutputTokens) => {
    const totalInputTokens = monthlyRequests * avgInputTokens;
    const totalOutputTokens = monthlyRequests * avgOutputTokens;
    const inputCost = (totalInputTokens / 1_000_000) * model.inputPer1M;
    const outputCost = (totalOutputTokens / 1_000_000) * model.outputPer1M;
    return inputCost + outputCost;
};
const selectTargetModel = (currentModel, taskType, quality) => {
    if (quality === "must stay frontier") {
        return currentModel;
    }
    const sameProviderModels = pricing_1.MODEL_CATALOG.filter((m) => m.provider === currentModel.provider);
    const tierOrder = ["smallest", "mid-tier", "flagship"];
    const currentIdx = tierOrder.indexOf(currentModel.tier);
    if (quality === "cheapest that works") {
        const smallestSameProvider = sameProviderModels.find((m) => m.tier === "smallest");
        if (smallestSameProvider)
            return smallestSameProvider;
    }
    // "good enough is fine": step down one tier for non-frontier tasks
    if (taskType === "classification/extraction" ||
        taskType === "summarisation" ||
        taskType === "chat") {
        for (let i = 0; i < currentIdx; i++) {
            const candidate = sameProviderModels.find((m) => m.tier === tierOrder[i]);
            if (candidate)
                return candidate;
        }
    }
    return currentModel;
};
const calculateWorkloadSavings = (input) => {
    const requests = Math.max(0, input.monthlyRequests);
    const inputTokens = Math.max(0, input.avgInputTokens);
    const outputTokens = Math.max(0, input.avgOutputTokens);
    const cacheShare = clampShare(input.repeatedPrefixShare);
    const batchShare = clampShare(input.batchEligibleShare);
    const currentModel = pricing_1.MODEL_CATALOG.find((m) => m.id === input.currentModelId) ??
        pricing_1.MODEL_CATALOG[0];
    const currentMonthlyCost = computeRawMonthlyCost(currentModel, requests, inputTokens, outputTokens);
    // Step 1: Model downgrade (non-overlapping with subsequent levers)
    const recommendedModel = selectTargetModel(currentModel, input.taskType, input.qualityRequirement);
    const afterDowngradeCost = computeRawMonthlyCost(recommendedModel, requests, inputTokens, outputTokens);
    // Step 2: Prompt caching on repeated input prefix
    const totalInputTokens = requests * inputTokens;
    const cachedInputTokens = totalInputTokens * cacheShare;
    const uncachedInputTokens = totalInputTokens - cachedInputTokens;
    const cacheDiscountPerToken = (recommendedModel.inputPer1M *
        (1 - recommendedModel.cachedInputMultiplier)) /
        1_000_000;
    const cachingSavings = cachedInputTokens * cacheDiscountPerToken;
    const afterCachingCost = Math.max(0, afterDowngradeCost - cachingSavings);
    // Step 3: Batch pricing on non-cached batch-eligible portion (prevents double discount)
    const batchRequests = requests * batchShare;
    const batchInputCost = ((batchRequests * inputTokens) / 1_000_000) *
        recommendedModel.inputPer1M *
        (1 - cacheShare * (1 - recommendedModel.cachedInputMultiplier));
    const batchOutputCost = ((batchRequests * outputTokens) / 1_000_000) *
        recommendedModel.outputPer1M;
    const batchSavings = (batchInputCost + batchOutputCost) *
        (1 - recommendedModel.batchMultiplier);
    const afterBatchCost = Math.max(0, afterCachingCost - batchSavings);
    // Step 4: Smart routing (e.g., routing 25% of remaining non-frontier requests to smallest model)
    const smallModel = pricing_1.MODEL_CATALOG.find((m) => m.provider === recommendedModel.provider && m.tier === "smallest") ?? recommendedModel;
    let routingSavings = 0;
    if (input.qualityRequirement !== "must stay frontier" &&
        smallModel.id !== recommendedModel.id &&
        uncachedInputTokens >= 0) {
        const routedShare = 0.25;
        const unitCostRecommended = afterBatchCost > 0 ? afterBatchCost / Math.max(1, requests) : 0;
        const unitCostSmall = computeRawMonthlyCost(smallModel, 1, inputTokens, outputTokens);
        if (unitCostSmall < unitCostRecommended) {
            routingSavings =
                requests * routedShare * (unitCostRecommended - unitCostSmall);
        }
    }
    const afterRoutingCost = Math.max(0, afterBatchCost - routingSavings);
    // Step 5: Meterline 20% platform discount on remaining spend
    const meterlineOptimizedCost = afterRoutingCost * 0.8;
    const totalMonthlySavings = Math.max(0, currentMonthlyCost - meterlineOptimizedCost);
    return {
        workloadId: input.id,
        workloadName: input.name,
        currentMonthlyCost,
        recommendedModel,
        afterDowngradeCost,
        afterCachingCost,
        afterBatchCost,
        afterRoutingCost,
        meterlineOptimizedCost,
        totalMonthlySavings,
    };
};
exports.calculateWorkloadSavings = calculateWorkloadSavings;
