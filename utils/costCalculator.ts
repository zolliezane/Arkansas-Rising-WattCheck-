
import { RateStructure } from '../types';

export const calculateEstimatedCost = (kwh: number, rateStructure: RateStructure): number => {
  let cost = 0;

  switch (rateStructure.type) {
    case 'flat':
      cost = kwh * (rateStructure.flatRate || 0);
      break;
    case 'tiered':
      if (rateStructure.tiers) {
        let remainingKwh = kwh;
        let lastTierLimit = 0;
        const sortedTiers = [...rateStructure.tiers].sort((a, b) => a.upToKwh - b.upToKwh);

        for (const tier of sortedTiers) {
          const tierLimit = tier.upToKwh;
          const kwhInThisTier = Math.min(remainingKwh, tierLimit - lastTierLimit);
          
          if (kwhInThisTier > 0) {
            cost += kwhInThisTier * tier.rate;
            remainingKwh -= kwhInThisTier;
          }

          if (remainingKwh <= 0) break;

          lastTierLimit = tierLimit;
        }
      }
      break;
    case 'tou':
      // Time-of-Use calculation is more complex and would require
      // detailed usage data throughout the day. This is a placeholder.
      // We can use an average rate as a rough estimate.
      if (rateStructure.timeOfUse && rateStructure.timeOfUse.length > 0) {
        const avgRate = rateStructure.timeOfUse.reduce((sum, r) => sum + r.rate, 0) / rateStructure.timeOfUse.length;
        cost = kwh * avgRate;
      }
      break;
    default:
      cost = 0;
  }

  // Add demand charge if applicable (simplified)
  if (rateStructure.demandCharge) {
    // This is a simplification. Real demand charges are based on peak kW, not total kWh.
    // For this app, we'll just add it as a flat fee for simplicity unless more data is provided.
    // cost += rateStructure.demandCharge; 
  }

  return cost;
};
