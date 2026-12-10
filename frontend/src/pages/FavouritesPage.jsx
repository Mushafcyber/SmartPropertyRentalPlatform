import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import PropertyCard from '../components/PropertyCard';

export default function FavouritesPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/favourites?page=${page}&limit=6`)
      .then(({ data }) => {
        setItems(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const removeFavourite = async (propertyId) => {
    setRemoving(propertyId);
    setError('');
    try {
      await api.delete(`/favourites/${propertyId}`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <span className="section-kicker">Your shortlist</span>
          <h1 className="h2 mb-0">Saved properties</h1>
        </div>
        <Link to="/properties" className="btn btn-outline-primary btn-sm">
          Find more <i className="bi bi-arrow-right ms-1" />
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon="bi-heart"
          title="No saved properties yet"
          text="Tap the heart on any property you like and it will appear here."
          action={
            <Link to="/properties" className="btn btn-primary">
              Browse properties
            </Link>
          }
        />
      ) : (
        <>
          <div className="row g-4">
            {items.map((item) => (
              <div className="col-md-6 col-xl-4" key={item.id}>
                <PropertyCard
                  property={item.property}
                  showCompare={false}
                  extra={
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger mb-2"
                      disabled={removing === item.propertyId}
                      onClick={() => removeFavourite(item.propertyId)}
                    >
                      <i className="bi bi-heartbreak me-1" />
                      {removing === item.propertyId ? 'Removing...' : 'Remove from favourites'}
                    </button>
                  }
                />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
