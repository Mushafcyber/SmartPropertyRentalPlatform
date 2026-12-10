import { scoreProperty, ScoringPreference } from './recommendation.scoring';

const basePreference: ScoringPreference = {
  minBudget: 20000,
  maxBudget: 50000,
  city: 'Islamabad',
  type: 'apartment',
  bedrooms: 2,
  amenityIds: [1, 2],
};

describe('scoreProperty', () => {
  it('gives 100 for a perfect match', () => {
    const result = scoreProperty(basePreference, {
      rent: 40000,
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 2,
      amenityIds: [1, 2, 3],
    });
    expect(result.score).toBe(100);
    expect(result.reasons.length).toBe(5);
  });

  it('matches city and type case-insensitively where applicable', () => {
    const result = scoreProperty(basePreference, {
      rent: 40000,
      city: 'islamabad',
      type: 'apartment',
      bedrooms: 2,
      amenityIds: [1, 2],
    });
    expect(result.score).toBe(100);
  });

  it('penalises a rent above the maximum budget', () => {
    const result = scoreProperty(basePreference, {
      rent: 75000,
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 2,
      amenityIds: [1, 2],
    });
    expect(result.score).toBe(85);
    expect(result.reasons).toContain('Slightly above your maximum budget');
  });

  it('gives partial bedroom credit for a one-bedroom difference', () => {
    const result = scoreProperty(basePreference, {
      rent: 40000,
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 3,
      amenityIds: [1, 2],
    });
    expect(result.score).toBe(93);
  });

  it('scores unmatched city, type and bedrooms at zero', () => {
    const result = scoreProperty(basePreference, {
      rent: 40000,
      city: 'Lahore',
      type: 'house',
      bedrooms: 5,
      amenityIds: [],
    });
    expect(result.score).toBe(30);
  });

  it('treats empty amenity preferences as neutral', () => {
    const result = scoreProperty(
      { ...basePreference, amenityIds: [] },
      {
        rent: 40000,
        city: 'Islamabad',
        type: 'apartment',
        bedrooms: 2,
        amenityIds: [9],
      },
    );
    expect(result.score).toBe(100);
    expect(result.reasons).toContain('No specific amenity preferences');
  });

  it('never returns a score below 0 or above 100', () => {
    const result = scoreProperty(
      { ...basePreference, maxBudget: 0 },
      {
        rent: 1000000,
        city: 'Karachi',
        type: 'shop',
        bedrooms: 9,
        amenityIds: [],
      },
    );
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});
