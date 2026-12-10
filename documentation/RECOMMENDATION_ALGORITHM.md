# Recommendation Algorithm

**Module:** `backend/src/recommendations/`
**Scoring function:** `recommendation.scoring.ts` (`scoreProperty`)
**Endpoint:** `GET /api/recommendations` (tenant role)
**Tests:** `recommendation.scoring.spec.ts` — 7 deterministic Jest cases

---

## 1. What the feature does

A tenant saves a preference record once: a budget range, a city, a property type, a bedroom
count and a set of preferred amenities. When the tenant opens **Recommended for you**, the API
loads every **available** listing, scores each one against that record out of 100, and returns
the list ordered by score. Every result carries a short list of reasons so the tenant can see
*why* it ranked where it did.

It is a content-based, rule-driven scorer — not machine learning. That is a deliberate design
choice: the weights can be explained in a viva, audited by a reviewer, and tested without a
training dataset.

---

## 2. Inputs

### 2.1 Preference record (`tenant_preferences`)

| Field | Type | Used by the scorer |
| --- | --- | --- |
| `minBudget` | integer, PKR per month | Stored and validated; **not currently used in scoring** (see §7) |
| `maxBudget` | integer, PKR per month | Yes — budget component |
| `city` | string | Yes — exact, case-insensitive comparison |
| `type` | enum (`apartment`, `house`, `flat`, `room`, `plot`, `commercial`) | Yes — exact comparison |
| `bedrooms` | integer | Yes — exact or one-step credit |
| `amenityIds` | integer array | Yes — proportion of preferred amenities present |

The API validates that `minBudget <= maxBudget`, that both are positive, that bedrooms is
between 0 and 20 and that amenity IDs exist. A tenant has at most one preference row
(unique `tenant_id`).

### 2.2 Candidate listings

The service selects every property with `status = 'available'`, loading the owner, images and
amenity links in the same query. Unavailable listings are excluded before scoring, so a
suspended or rented home never appears in a recommendation. There is no pre-filter by city or
budget: scoring the whole available set lets the explanation say "matches 2 of 3 amenities"
even when the listing is in another city.

### 2.3 Property fields used

`rent`, `city`, `type`, `bedrooms` and the set of linked amenity IDs.

---

## 3. The score

Weights are constants in one object:

```ts
const WEIGHTS = {
  budget: 30,
  city: 20,
  type: 15,
  bedrooms: 15,
  amenities: 20,
};
```

The maximum is therefore 100. Components are computed independently and summed; the final
value is clamped to `[0, 100]` and rounded.

### 3.1 Budget — up to 30 points

```
if rent <= maxBudget:
    points = 30
    reason = "Within your maximum budget"
else:
    excess = rent - maxBudget
    ratio  = min(1, excess / maxBudget)      # 1 when maxBudget is 0
    points = max(0, round(30 * (1 - ratio)))
    if points > 0:
        reason = "Slightly above your maximum budget"
```

A listing at the budget earns 30; one 10% over earns 27; one 50% over earns 15; one at or
above twice the budget earns 0. The linear decay is intentionally steep, because budget is the
strongest constraint in rental search.

### 3.2 City — 20 points

```
if lower(trim(property.city)) == lower(trim(preference.city)):
    points = 20
    reason = "Located in <city>"
```

Exact match only, case-insensitive and whitespace-trimmed. "Rawalpindi" does not match
"Islamabad", and a neighbouring area does not earn partial credit. This is documented as a
limitation rather than hidden: distance-based matching would need geocoding.

### 3.3 Property type — 15 points

```
if property.type == preference.type:
    points = 15
    reason = "Property type matches (<type>)"
```

No partial credit; a house is not "almost" a flat.

### 3.4 Bedrooms — 15 points, with a one-step allowance

```
difference = abs(property.bedrooms - preference.bedrooms)
if difference == 0:
    points = 15
    reason = "<n> bedroom(s) as requested"
elif difference == 1:
    points = 8
    reason = "Close to your preferred bedroom count"
else:
    points = 0
```

One extra or one missing bedroom is common and often acceptable, so it keeps just over half
the weight. Two or more steps away earns nothing.

### 3.5 Amenities — 20 points

```
if preference.amenityIds is empty:
    points = 20
    reason = "No specific amenity preferences"
else:
    matched = count of property amenity IDs present in the preference set
    points  = round((matched / len(preference.amenityIds)) * 20)
    if matched > 0:
        reason = "<matched> of <n> preferred amenities available"
```

The component is proportional. Asking for four amenities and finding two earns 10. Asking for
none awards the full 20, because there is nothing to miss; this is the behaviour asserted by
the "neutral preference" unit test.

### 3.6 Assembling the result

```
score = clamp(round(sum of components), 0, 100)
```

Reasons are appended in component order (budget, city, type, bedrooms, amenities), so the
explanation reads consistently.

---

## 4. Ranking and response

```ts
.sort((a, b) => b.score - a.score || b.property.id - a.property.id)
```

Higher score first; ties are broken by newer listing (higher ID). The comparator is total and
deterministic, which is why the unit tests can assert exact output.

Each item in the response is:

```json
{
  "property": { "id": 5, "title": "Modern 1-Bed Apartment in Gulberg", "rent": 42000, "city": "Lahore", "…": "…" },
  "score": 66,
  "reasons": [
    "Within your maximum budget",
    "Property type matches (apartment)",
    "Close to your preferred bedroom count",
    "2 of 3 preferred amenities available"
  ]
}
```

The property object is produced by the same serializer as the public listing endpoint, so the
client renders recommendation cards with the same component as search results.

---

## 5. Worked example with seeded data

The values below were read from the running seeded database on 10 December 2026 (tenant
`tenant@rental.test`, property 5 and property 6).

Saved preference: minimum budget PKR 30,000, maximum PKR 60,000, city Islamabad, type
apartment, bedrooms 2, amenities `[WiFi, Parking, Furnished]` (IDs 1, 2, 3).

**Listing 5 — “Modern 1-Bed Apartment in Gulberg”**

Gulberg, Lahore · apartment · 1 bedroom · PKR 42,000 · amenities Air Conditioning, Elevator,
Furnished, WiFi.

| Component | Calculation | Points |
| --- | --- | ---: |
| Budget | 42,000 ≤ 60,000 | 30 |
| City | Lahore ≠ Islamabad | 0 |
| Type | apartment = apartment | 15 |
| Bedrooms | difference of 1 → partial credit | 8 |
| Amenities | WiFi and Furnished matched → round(2/3 × 20) = 13 | 13 |
| **Total** | | **66** |

**Listing 6 — “3-Bed House in DHA Phase 2”**

DHA Phase 2, Islamabad · house · 3 bedrooms · PKR 150,000 · amenities Air Conditioning,
Garden, Parking, Security.

| Component | Calculation | Points |
| --- | --- | ---: |
| Budget | 150,000 > 60,000; ratio = 90,000/60,000 = 1.5 → capped at 1 → 30 × 0 = 0 | 0 |
| City | Islamabad = Islamabad | 20 |
| Type | house ≠ apartment | 0 |
| Bedrooms | difference of 1 → partial credit | 8 |
| Amenities | Parking matched → round(1/3 × 20) = 7 | 7 |
| **Total** | | **35** |

The affordable part-match (66) ranks above the over-budget, wrong-type house (35), and the
reasons explain both results without the tenant reading the formula. Listings that match all
five components score 100; the seven Jest cases assert these boundaries.

---

## 6. Complexity and behaviour

- **Time:** one query for preferences, one query for available properties with three
  relations, then O(n) scoring and an O(n log n) sort. With the seeded eight listings the
  endpoint responds in single-digit milliseconds after warm-up; it is not a bottleneck at
  this scale.
- **Space:** the full available set is loaded and serialized. A production version would
  paginate after ranking or pre-filter by city and budget.
- **Determinism:** identical inputs always produce identical order and reasons.
- **Failure modes:** no preference row → `400` with "Set your preferences before requesting
  recommendations"; non-tenant role → `403` from the role guard.

---

## 7. Known limitations

1. **`minBudget` is stored but not scored.** The UI collects a range, and the range is
   validated, but the scorer only rewards being below `maxBudget`. A listing far below the
   minimum (for example a room when the tenant wants a family apartment) is not penalised.
   This is an honest gap and the first item on the improvement list.
2. **City is exact.** No distance, no neighbouring-area tolerance.
3. **Fixed weights.** They encode judgement, not learned behaviour; there is no feedback loop
   from enquiries or acceptances.
4. **No personalisation beyond the preference row.** Two tenants with identical preferences
   receive identical rankings.
5. **No freshness or quality signal.** A stale listing and a newly verified one score the
   same.

---

## 8. How it is tested

`npm test` runs seven Jest cases against the pure function:

| Test | What it proves |
| --- | --- |
| Perfect match scores 100 | All five components add correctly and clamp at 100 |
| City and type match case-insensitively | Normalisation of user input |
| Over-budget rent is penalised | Linear decay and zero floor |
| One-bedroom difference gets partial credit | The 8-point branch |
| Unmatched city, type and bedrooms score zero | No accidental credit |
| Empty amenity preferences are neutral | Full amenity component without a list |
| Score never leaves 0–100 | Clamp behaviour |

The API suite adds `REC-01` (ranked array for the seeded tenant) and `REC-02` (owner blocked
with `403`). The UI capture shows the ranked cards and reasons on `/recommendations`.

---

## 9. Future improvements

1. Use `minBudget` as a penalty band and allow a tolerance around the maximum.
2. Learn weights from enquiry and acceptance data once real usage exists.
3. Add distance to a preferred area using geocoded coordinates.
4. Penalise stale listings and boost verified ones.
5. Support multiple preferred cities or a list of acceptable areas.
6. Evaluate ranking quality with precision@k and nDCG on a labelled set.

---

*Source of truth: `backend/src/recommendations/recommendation.scoring.ts` and
`recommendations.service.ts`. If the weights change, update this document and the Jest cases
together.*
