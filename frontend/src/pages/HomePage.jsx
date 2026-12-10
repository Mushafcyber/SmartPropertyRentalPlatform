import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import PropertyCard from '../components/PropertyCard';
import { PROPERTY_TYPE_OPTIONS } from '../utils/options';

export default function HomePage() {
  const navigate = useNavigate();
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState({ q: '', city: '', type: '', maxRent: '' });

  useEffect(() => {
    api
      .get('/properties?limit=6&sortBy=createdAt&order=desc')
      .then(({ data }) => setLatest(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    Object.entries(search).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <>
      <section className="hero-section">
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="hero-eyebrow">
                <i className="bi bi-stars me-2" />
                Smarter rental discovery
              </span>
              <h1 className="hero-title mt-3">
                Find a place that feels <span className="text-warning">like home.</span>
              </h1>
              <p className="hero-lead">
                Search verified rental listings, talk directly to owners, save your favourites,
                and get recommendations matched to your budget and lifestyle.
              </p>
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link to="/properties" className="btn btn-warning btn-lg fw-semibold">
                  Browse properties <i className="bi bi-arrow-right ms-1" />
                </Link>
                <Link to="/community" className="btn btn-outline-light btn-lg">
                  Visit community
                </Link>
              </div>
              <div className="d-flex flex-wrap gap-4 small text-white-50">
                <span>
                  <i className="bi bi-shield-check me-1 text-warning" /> Role-based accounts
                </span>
                <span>
                  <i className="bi bi-lightning-charge me-1 text-warning" /> Instant enquiries
                </span>
                <span>
                  <i className="bi bi-graph-up-arrow me-1 text-warning" /> Preference scoring
                </span>
              </div>
            </div>

            <div className="col-lg-5">
              <form className="card hero-search-card border-0 shadow-lg" onSubmit={handleSearch}>
                <div className="card-body p-4">
                  <h2 className="h5 mb-1">Start your search</h2>
                  <p className="small text-secondary mb-4">
                    Tell us what you need and explore matching rentals.
                  </p>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="hero-q">
                      Keyword
                    </label>
                    <input
                      id="hero-q"
                      className="form-control form-control-lg"
                      placeholder="e.g. furnished, NUST, F-11"
                      value={search.q}
                      onChange={(event) => setSearch({ ...search, q: event.target.value })}
                    />
                  </div>
                  <div className="row g-3">
                    <div className="col-sm-6">
                      <label className="form-label" htmlFor="hero-city">
                        City
                      </label>
                      <input
                        id="hero-city"
                        className="form-control"
                        placeholder="Islamabad"
                        value={search.city}
                        onChange={(event) => setSearch({ ...search, city: event.target.value })}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label" htmlFor="hero-type">
                        Property type
                      </label>
                      <select
                        id="hero-type"
                        className="form-select"
                        value={search.type}
                        onChange={(event) => setSearch({ ...search, type: event.target.value })}
                      >
                        <option value="">Any type</option>
                        {PROPERTY_TYPE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="form-label" htmlFor="hero-max">
                      Maximum rent (PKR)
                    </label>
                    <input
                      id="hero-max"
                      type="number"
                      min="0"
                      className="form-control"
                      placeholder="60000"
                      value={search.maxRent}
                      onChange={(event) => setSearch({ ...search, maxRent: event.target.value })}
                    />
                  </div>
                  <button className="btn btn-primary w-100 mt-4" type="submit">
                    <i className="bi bi-search me-2" />
                    Search rentals
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-4 mb-5">
          {[
            {
              icon: 'bi-funnel',
              title: 'Search with real filters',
              text: 'Filter by city, rent range, type, bedrooms and amenities, then sort the results that matter.',
            },
            {
              icon: 'bi-heart',
              title: 'Save and compare',
              text: 'Keep your shortlist in favourites and compare up to three properties side by side.',
            },
            {
              icon: 'bi-bullseye',
              title: 'Recommendations with reasons',
              text: 'Set your preferences once and get scored listings that explain why they match.',
            },
          ].map((feature) => (
            <div className="col-md-4" key={feature.title}>
              <div className="card feature-card h-100 border-0">
                <div className="card-body p-4">
                  <div className="feature-icon mb-3">
                    <i className={`bi ${feature.icon}`} />
                  </div>
                  <h2 className="h6">{feature.title}</h2>
                  <p className="small text-secondary mb-0">{feature.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-end mb-3">
          <div>
            <span className="section-kicker">Freshly listed</span>
            <h2 className="h3 mb-0">Latest properties</h2>
          </div>
          <Link to="/properties" className="btn btn-sm btn-outline-primary">
            View all <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
          </div>
        )}
        {error && <div className="alert alert-danger">Could not load properties. {error}</div>}
        {!loading && !error && latest.length === 0 && (
          <div className="alert alert-light border">No properties have been listed yet.</div>
        )}
        <div className="row g-4">
          {latest.map((property) => (
            <div className="col-md-6 col-xl-4" key={property.id}>
              <PropertyCard property={property} />
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-4">
        <div className="cta-band p-4 p-md-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <h2 className="h3 text-white mb-2">Are you a property owner?</h2>
              <p className="text-white-50 mb-0">
                Publish listings, upload photos, update availability and manage every enquiry from
                one dashboard.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <Link to="/register" className="btn btn-warning fw-semibold">
                List your property
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
