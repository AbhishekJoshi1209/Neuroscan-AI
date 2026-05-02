const DOMAIN_WEIGHTS = { memory: 0.30, attention: 0.25, speech: 0.25, visuospatial: 0.20 };

const AGE_BASELINES = {
  '0-49': { memory: 90, attention: 92, speech: 95, visuospatial: 90 },
  '50-59': { memory: 85, attention: 88, speech: 92, visuospatial: 85 },
  '60-69': { memory: 78, attention: 82, speech: 88, visuospatial: 78 },
  '70-79': { memory: 70, attention: 75, speech: 82, visuospatial: 70 },
  '80+': { memory: 60, attention: 65, speech: 75, visuospatial: 60 }
};

function getAgeGroup(age) {
  if (!age || age < 50) return '0-49';
  if (age < 60) return '50-59';
  if (age < 70) return '60-69';
  if (age < 80) return '70-79';
  return '80+';
}

export function calculateRiskScore(testResults, userAge) {
  const ageGroup = getAgeGroup(userAge);
  const baselines = AGE_BASELINES[ageGroup];
  const domainPerformance = {};
  const domainScores = {};

  for (const result of testResults) {
    domainPerformance[result.test_type] = (result.score / result.max_score) * 100;
  }

  let weightedRiskSum = 0;
  let totalWeight = 0;

  for (const [domain, weight] of Object.entries(DOMAIN_WEIGHTS)) {
    if (domainPerformance[domain] !== undefined) {
      const baseline = baselines[domain];
      const performance = domainPerformance[domain];
      let domainRisk = performance >= baseline ? 0 : Math.min(100, ((baseline - performance) / baseline) * 150);

      domainScores[domain] = {
        performance: Math.round(performance * 10) / 10,
        baseline,
        risk: Math.round(domainRisk * 10) / 10
      };
      weightedRiskSum += domainRisk * weight;
      totalWeight += weight;
    }
  }

  const compositeScore = totalWeight > 0 ? Math.round((weightedRiskSum / totalWeight) * 10) / 10 : 0;

  let riskLevel, recommendation;
  if (compositeScore <= 20) {
    riskLevel = 'low';
    recommendation = 'Your cognitive performance is within normal range. Continue regular cognitive exercises and maintain a healthy lifestyle. Re-assess in 6-12 months.';
  } else if (compositeScore <= 45) {
    riskLevel = 'moderate';
    recommendation = 'Some areas show mild deviation from expected baselines. Discuss these results with your healthcare provider. Consider monitoring every 3-6 months.';
  } else {
    riskLevel = 'high';
    recommendation = 'Significant deviations detected. We strongly recommend a comprehensive evaluation with a neurologist or geriatrician. Early intervention can significantly improve outcomes.';
  }

  return { compositeScore, riskLevel, domainScores, recommendation, ageGroup, assessmentDate: new Date().toISOString() };
}
