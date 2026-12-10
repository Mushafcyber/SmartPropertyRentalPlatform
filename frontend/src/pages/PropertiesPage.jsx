import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import PropertyCard from '../components/PropertyCard';
import { PROPERTY_TYPE_OPTIONS } from '../utils/options';

const EMPTY_FILTERS = {
  q: '',
  city: '',
  minRent: '',
  maxRent: '',
  type: '',
  bedrooms: '',
  amenities: [],
  sortBy: 'createdAt',
  order: 'desc',
};

function filtersFromParams(params) {
  return {
    q: params.get('q') || '',
    city: params.get('city') || '',
    minRent: params.get('minRent') || '',
    maxRent: params.get('maxRent') || '',
    type: params.get('type') || '',
    bedrooms: params.get('bedrooms') || '',
    amenities: (params.get('amenities') || '')
      .split(',')
      .filter(Boolean)
      .map(Number),
    sortBy: params.get('sortBy') || 'createdAt',
    order: params.get('order') || 'desc',
  };
}

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => filtersFromParams(searchParams));
  const [amenities, setAmenities] = useState([]);
  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const paramsKey = searchParams.toString();

  useEffect(() => {
    setFilters(filtersFromParams(searchParams));
    setLoading(true);
    setError('');
    api
      .get(`/properties?${paramsKey}`)
      .then(({ data }) => {
        setProperties(data.data);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
    // searchParams is represented by paramsKey to avoid redundant fetches.
  }, [paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api
      .get('/amenities')
      .then(({ data }) => setAmenities(data.data))
      .catch(() => setAmenities([]));
  }, []);

  const applyFilters = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.city) params.set('city', filters.city);
    if (filters.minRent) params.set('minRent', filters.minRent);
    if (filters.maxRent) params.set('maxRent', filters.maxRent);
    if (filters.type) params.set('type', filters.type);
    if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
    if (filters.amenities.length) params.set('amenities', filters.amenities.join(','));
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.order) params.set('order', filters.order);
    params.set('page', '1');
    params.set('limit', searchParams.get('limit') || '9');
    setSearchParams(params);
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    const params = new URLSearchParams({ page: '1', limit: '9' });
    setSearchParams(params);
  };

  const toggleAmenity = (id) => {
    setFilters((current) => ({
      ...current,
      amenities: current.amenities.includes(id)
        ? current.amenities.filter((value) => value !== id)
        : [...current.amenities, id],
    }));
  };

  const changePage = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    if (!params.get('limit')) params.set('limit', '9');
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="page-heading mb-4">
        <span className="section-kicker">Property discovery</span>
        <h1 className="h2 mb-1">Browse rental properties</h1>
        <p className="text-secondary mb-0">
          Use the filters to narrow by location, rent, property type, bedrooms and amenities.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-3">
          <form className="card filter-card border-0" onSubmit={applyFilters}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">
                  <i className="bi bi-sliders me-1" /> Filters
                </h2>
                <button type="button" className="btn btn-link btn-sm p-0" onClick={resetFilters}>
                  Reset
                </button>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="q">
                  Keyword
                </label>
                <input
                  id="q"
                  className="form-control"
                  placeholder="Title, address, city"
                  value={filters.q}
                  onChange={(event) => setFilters({ ...filters, q: event.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  className="form-control"
                  placeholder="e.g. Islamabad"
                  value={filters.city}
                  onChange={(event) => setFilters({ ...filters, city: event.target.value })}
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label" htmlFor="minRent">
                    Min rent
                  </label>
                  <input
                    id="minRent"
                    type="number"
                    min="0"
                    className="form-control"
                    value={filters.minRent}
                    onChange={(event) => setFilters({ ...filters, minRent: event.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label" htmlFor="maxRent">
                    Max rent
                  </label>
                  <input
                    id="maxRent"
                    type="number"
                    min="0"
                    className="form-control"
                    value={filters.maxRent}
                    onChange={(event) => setFilters({ ...filters, maxRent: event.target.value })}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="type">
                  Property type
                </label>
                <select
                  id="type"
                  className="form-select"
                  value={filters.type}
                  onChange={(event) => setFilters({ ...filters, type: event.target.value })}
                >
                  <option value="">Any type</option>
                  {PROPERTY_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="bedrooms">
                  Minimum bedrooms
                </label>
                <select
                  id="bedrooms"
                  className="form-select"
                  value={filters.bedrooms}
                  onChange={(event) => setFilters({ ...filters, bedrooms: event.target.value })}
                >
                  <option value="">Any</option>
                  {[0, 1, 2, 3, 4, 5].map((count) => (
                    <option key={count} value={count}>
                      {count}+
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <span className="form-label d-block">Amenities</span>
                <div className="d-flex flex-column gap-2 filter-amenities">
                  {amenities.map((amenity) => (
                    <label className="form-check mb-0" key={amenity.id}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={filters.amenities.includes(amenity.id)}
                        onChange={() => toggleAmenity(amenity.id)}
                      />
                      <span className="form-check-label small">{amenity.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-7">
                  <label className="form-label" htmlFor="sortBy">
                    Sort by
                  </label>
                  <select
                    id="sortBy"
                    className="form-select"
                    value={filters.sortBy}
                    onChange={(event) => setFilters({ ...filters, sortBy: event.target.value })}
                  >
                    <option value="createdAt">Newest</option>
                    <option value="rent">Rent</option>
                    <option value="bedrooms">Bedrooms</option>
                    <option value="title">Title</option>
                  </select>
                </div>
                <div className="col-5">
                  <label className="form-label" htmlFor="order">
                    Order
                  </label>
                  <select
                    id="order"
                    className="form-select"
                    value={filters.order}
                    onChange={(event) => setFilters({ ...filters, order: event.target.value })}
                  >
                    <option value="desc">Desc</option>
                    <option value="asc">Asc</option>
                  </select>
                </div>
              </div>

              <button className="btn btn-primary w-100" type="submit">
                <i className="bi bi-funnel me-1" /> Apply filters
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-9">
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-secondary mt-3">Loading properties...</p>
            </div>
          )}
          {error && <div className="alert alert-danger">{error}</div>}
          {!loading && !error && properties.length === 0 && (
            <EmptyState
              icon="bi-search"
              title="No properties match these filters"
              text="Try a wider rent range, a different city, or fewer amenities."
              action={
                <button className="btn btn-outline-primary" type="button" onClick={resetFilters}>
                  Clear filters
                </button>
              }
            />
          )}
          {!loading && !error && properties.length > 0 && (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <p className="text-secondary mb-0">
                  Showing <strong>{properties.length}</strong> of{' '}
                  <strong>{meta?.total ?? 0}</strong> properties
                </p>
                <span className="small text-secondary d-none d-md-inline">
                  Page {meta?.page ?? 1} / {meta?.totalPages ?? 1}
                </span>
              </div>
              <div className="row g-4">
                {properties.map((property) => (
                  <div className="col-md-6" key={property.id}>
                    <PropertyCard property={property} />
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Pagination meta={meta} onPageChange={changePage} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
