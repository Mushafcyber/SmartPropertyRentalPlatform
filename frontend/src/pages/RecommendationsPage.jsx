import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import PropertyCard from '../components/PropertyCard';
import { PROPERTY_TYPE_OPTIONS } from '../utils/options';

const DEFAULT_FORM = {
  minBudget: 20000,
  maxBudget: 60000,
  city: 'Islamabad',
  type: 'apartment',
  bedrooms: 2,
  amenityIds: [],
};

function scoreVariant(score) {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'secondary';
}

export default function RecommendationsPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [preferences, setPreferences] = useState(null);
  const [amenities, setAmenities] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api
      .get('/amenities')
      .then(({ data }) => setAmenities(data.data || []))
      .catch(() => setAmenities([]));
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: preference } = await api.get('/preferences');
        if (!active) return;
        setPreferences(preference);
        setForm({
          minBudget: preference.minBudget,
          maxBudget: preference.maxBudget,
          city: preference.city,
          type: preference.type,
          bedrooms: preference.bedrooms,
          amenityIds: preference.amenityIds || [],
        });
        const { data: results } = await api.get('/recommendations');
        if (active) setRecommendations(results || []);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          setPreferences(null);
          setRecommendations([]);
        } else {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const fetchRecommendations = async () => {
    const { data } = await api.get('/recommendations');
    setRecommendations(data || []);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (Number(form.maxBudget) < Number(form.minBudget)) {
      setError('Maximum budget must be greater than or equal to the minimum budget.');
      return;
    }
    if (!form.city.trim()) {
      setError('Please enter your preferred city.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        minBudget: Number(form.minBudget),
        maxBudget: Number(form.maxBudget),
        city: form.city.trim(),
        type: form.type,
        bedrooms: Number(form.bedrooms),
        amenityIds: form.amenityIds,
      };
      const { data: saved } = await api.put('/preferences', payload);
      setPreferences(saved);
      await fetchRecommendations();
      setSuccess('Preferences saved and recommendations refreshed.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleAmenity = (id) => {
    setForm((current) => ({
      ...current,
      amenityIds: current.amenityIds.includes(id)
        ? current.amenityIds.filter((value) => value !== id)
        : [...current.amenityIds, id],
    }));
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="mb-4">
        <span className="section-kicker">Intelligent matching</span>
        <h1 className="h2 mb-1">Recommended for you</h1>
        <p className="text-secondary mb-0">
          Listings are scored out of 100 using your budget, city, property type, bedrooms and
          selected amenities. Only available properties are considered.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <form className="card border-0 preference-card sticky-lg-top" onSubmit={handleSubmit}>
            <div className="card-body p-4">
              <h2 className="h6 mb-1">
                <i className="bi bi-sliders me-1" /> Your preferences
              </h2>
              <p className="small text-secondary mb-3">
                Update these at any time. Saving recalculates the match scores immediately.
              </p>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label" htmlFor="minBudget">
                    Min budget
                  </label>
                  <input
                    id="minBudget"
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={form.minBudget}
                    onChange={(event) => setForm({ ...form, minBudget: event.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label" htmlFor="maxBudget">
                    Max budget
                  </label>
                  <input
                    id="maxBudget"
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={form.maxBudget}
                    onChange={(event) => setForm({ ...form, maxBudget: event.target.value })}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="prefCity">
                  Preferred city
                </label>
                <input
                  id="prefCity"
                  className="form-control"
                  required
                  minLength="2"
                  value={form.city}
                  onChange={(event) => setForm({ ...form, city: event.target.value })}
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label" htmlFor="prefType">
                    Property type
                  </label>
                  <select
                    id="prefType"
                    className="form-select"
                    value={form.type}
                    onChange={(event) => setForm({ ...form, type: event.target.value })}
                  >
                    {PROPERTY_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label" htmlFor="prefBedrooms">
                    Bedrooms
                  </label>
                  <input
                    id="prefBedrooms"
                    type="number"
                    min="0"
                    max="50"
                    className="form-control"
                    value={form.bedrooms}
                    onChange={(event) => setForm({ ...form, bedrooms: event.target.value })}
                  />
                </div>
              </div>

              <div className="mb-4">
                <span className="form-label d-block">Preferred amenities</span>
                <div className="d-flex flex-column gap-2 preference-amenities">
                  {amenities.map((amenity) => (
                    <label className="form-check mb-0" key={amenity.id}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={form.amenityIds.includes(amenity.id)}
                        onChange={() => toggleAmenity(amenity.id)}
                      />
                      <span className="form-check-label small">{amenity.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary w-100" type="submit" disabled={saving}>
                {saving ? 'Scoring properties...' : preferences ? 'Update preferences' : 'Save and view matches'}
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-8">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-secondary mt-3">Calculating recommendations...</p>
            </div>
          ) : !preferences ? (
            <EmptyState
              icon="bi-bullseye"
              title="Set your preferences to begin"
              text="Tell us your budget, city, property type and amenities. We will score every available listing and explain the match."
            />
          ) : recommendations.length === 0 ? (
            <EmptyState
              icon="bi-house-search"
              title="No available properties to recommend"
              text="There are currently no available listings. Try again once owners publish properties."
            />
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <p className="text-secondary mb-0">
                  <strong>{recommendations.length}</strong> available properties scored for{' '}
                  <strong>{preferences.city}</strong>
                </p>
                <span className="badge text-bg-light border">Highest score first</span>
              </div>
              <div className="row g-4">
                {recommendations.map((item) => (
                  <div className="col-md-6" key={item.property.id}>
                    <PropertyCard
                      property={item.property}
                      showCompare={false}
                      extra={
                        <div className="score-panel mb-3">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="small fw-semibold">Match score</span>
                            <span className={`badge text-bg-${scoreVariant(item.score)}`}>
                              {item.score}/100
                            </span>
                          </div>
                          <div className="progress score-progress" role="progressbar" aria-valuenow={item.score} aria-valuemin="0" aria-valuemax="100">
                            <div
                              className={`progress-bar bg-${scoreVariant(item.score)}`}
                              style={{ width: `${item.score}%` }}
                            />
                          </div>
                          <ul className="score-reasons mb-0 mt-2">
                            {item.reasons.map((reason) => (
                              <li key={reason}>
                                <i className="bi bi-check2-circle me-1" />
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      }
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
