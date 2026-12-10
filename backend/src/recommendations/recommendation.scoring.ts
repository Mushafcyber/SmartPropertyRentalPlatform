import { PropertyType } from '../entities/enums';

export interface ScoringPreference {
  minBudget: number;
  maxBudget: number;
  city: string;
  type: PropertyType;
  bedrooms: number;
  amenityIds: number[];
}

export interface ScoringProperty {
  rent: number;
  city: string;
  type: PropertyType;
  bedrooms: number;
  amenityIds: number[];
}

export interface ScoreResult {
  score: number;
  reasons: string[];
}

const WEIGHTS = {
  budget: 30,
  city: 20,
  type: 15,
  bedrooms: 15,
  amenities: 20,
};

export function scoreProperty(
  preference: ScoringPreference,
  property: ScoringProperty,
): ScoreResult {
  let score = 0;
  const reasons: string[] = [];

  if (property.rent <= preference.maxBudget) {
    score += WEIGHTS.budget;
    reasons.push('Within your maximum budget');
  } else {
    const excess = property.rent - preference.maxBudget;
    const ratio = preference.maxBudget > 0 ? Math.min(1, excess / preference.maxBudget) : 1;
    const budgetScore = Math.max(0, Math.round(WEIGHTS.budget * (1 - ratio)));
    score += budgetScore;
    if (budgetScore > 0) {
      reasons.push('Slightly above your maximum budget');
    }
  }

  if (property.city.trim().toLowerCase() === preference.city.trim().toLowerCase()) {
    score += WEIGHTS.city;
    reasons.push(`Located in ${preference.city}`);
  }

  if (property.type === preference.type) {
    score += WEIGHTS.type;
    reasons.push(`Property type matches (${preference.type})`);
  }

  const bedroomDifference = Math.abs(property.bedrooms - preference.bedrooms);
  if (bedroomDifference === 0) {
    score += WEIGHTS.bedrooms;
    reasons.push(`${property.bedrooms} bedroom(s) as requested`);
  } else if (bedroomDifference === 1) {
    score += 8;
    reasons.push('Close to your preferred bedroom count');
  }

  if (preference.amenityIds.length === 0) {
    score += WEIGHTS.amenities;
    reasons.push('No specific amenity preferences');
  } else {
    const preferred = new Set(preference.amenityIds);
    const matched = property.amenityIds.filter((id) => preferred.has(id)).length;
    const amenityScore = Math.round(
      (matched / preference.amenityIds.length) * WEIGHTS.amenities,
    );
    score += amenityScore;
    if (matched > 0) {
      reasons.push(
        `${matched} of ${preference.amenityIds.length} preferred amenities available`,
      );
    }
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons,
  };
}
