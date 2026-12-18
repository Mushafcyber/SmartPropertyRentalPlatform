import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, assetUrl, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import {
  formatDate,
  formatRent,
  getCompareIds,
  titleCase,
  toggleCompare,
} from '../utils/format';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favourites, setFavourites] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inCompare, setInCompare] = useState(() => getCompareIds().includes(Number(id)));

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/properties/${id}`)
      .then(({ data }) => {
        setProperty(data);
        setActiveImage(0);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.role !== 'tenant') {
      setFavourites([]);
      return;
    }
    api
      .get('/favourites?limit=100')
      .then(({ data }) => setFavourites(data.data || []))
      .catch(() => setFavourites([]));
  }, [user, id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Property not found.'}</div>
        <Link to="/properties" className="btn btn-outline-primary">
          Back to properties
        </Link>
      </div>
    );
  }

  const images = property.images || [];
  const propertyImages = {
  '2 marla house': '/images/2-marla.jpeg',
  'Penthouse Apartment in Clifton': '/images/penthouse.jpeg',
  'Cozy Room in Satellite Town': '/images/cozy-room.jpeg',
  '3-Bed House in DHA Phase 2': '/images/dha-house.jpeg',
  'Modern 1-Bed Apartment in Gulberg': '/images/gulberg-apartment.jpeg',
  'Ground Floor Shop in Blue Area': '/images/blue-area-shop.jpeg',
};

const fallbackImage = propertyImages[property.title];
  const isFavourite = favourites.some((item) => item.propertyId === property.id);
  const isOwnProperty = user?.role === 'owner' && user.id === property.ownerId;

  const toggleFavourite = async () => {
    setActionError('');
    setActionSuccess('');
    try {
      if (isFavourite) {
        await api.delete(`/favourites/${property.id}`);
      } else {
        await api.post(`/favourites/${property.id}`);
      }
      const { data } = await api.get('/favourites?limit=100');
      setFavourites(data.data || []);
      setActionSuccess(isFavourite ? 'Removed from favourites.' : 'Saved to favourites.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const sendEnquiry = async (event) => {
    event.preventDefault();
    setActionError('');
    setActionSuccess('');
    const message = enquiryMessage.trim();
    if (message.length < 5) {
      setActionError('Please write a message of at least 5 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/enquiries', { propertyId: property.id, message });
      setEnquiryMessage('');
      setShowEnquiry(false);
      setActionSuccess('Your enquiry has been sent to the owner.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const sendReport = async (event) => {
    event.preventDefault();
    setActionError('');
    setActionSuccess('');
    const reason = reportReason.trim();
    if (reason.length < 5) {
      setActionError('Please provide a reason of at least 5 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/reports', {
        targetType: 'property',
        targetId: property.id,
        reason,
      });
      setReportReason('');
      setShowReport(false);
      setActionSuccess('Thank you. The report has been sent to the administrators.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProperty = async () => {
    if (!window.confirm('Delete this property and all of its images? This cannot be undone.')) {
      return;
    }
    try {
      await api.delete(`/properties/${property.id}`);
      navigate(user?.role === 'admin' ? '/admin' : '/owner/properties');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleCompare = () => {
    const result = toggleCompare(property.id);
    setInCompare(result.ids.includes(property.id));
    if (result.limitReached) {
      setActionError('You can compare at most 3 properties at a time.');
    } else {
      setActionError('');
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to="/">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/properties">Properties</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {property.title}
          </li>
        </ol>
      </nav>

      {actionError && <div className="alert alert-danger">{actionError}</div>}
      {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card overflow-hidden detail-gallery">
            <div className="detail-main-image">
              {images.length > 0 || fallbackImage ? (
  <img
    src={
      images.length > 0
        ? assetUrl(images[Math.min(activeImage, images.length - 1)]?.url)
        : fallbackImage
    }
    alt={images.length > 0 ? property.title : 'Sample property photo'}
  />
) : (
  <div className="detail-placeholder">
    <i className="bi bi-buildings" />
    <span>No photos uploaded yet</span>
  </div>
)}
              <StatusBadge
                status={property.status}
                className="position-absolute top-0 start-0 m-3"
              />
            </div>
            {images.length > 1 && (
              <div className="d-flex gap-2 p-2 overflow-auto">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    className={`gallery-thumb${index === activeImage ? ' active' : ''}`}
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={assetUrl(image.url)} alt={`${property.title} view ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card border-0 mt-4">
            <div className="card-body p-4">
              <span className="section-kicker">About this property</span>
              <h2 className="h5 mt-1">Description</h2>
              <p className="text-secondary mb-0 property-description">{property.description}</p>
            </div>
          </div>

          <div className="card border-0 mt-4">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Property facts</h2>
              <div className="row g-3">
                {[
                  { icon: 'bi-house', label: 'Type', value: titleCase(property.type) },
                  { icon: 'bi-door-closed', label: 'Bedrooms', value: property.bedrooms },
                  { icon: 'bi-droplet', label: 'Bathrooms', value: property.bathrooms },
                  { icon: 'bi-calendar3', label: 'Listed', value: formatDate(property.createdAt) },
                ].map((fact) => (
                  <div className="col-6 col-md-3" key={fact.label}>
                    <div className="fact-box">
                      <i className={`bi ${fact.icon}`} />
                      <div className="small text-secondary">{fact.label}</div>
                      <div className="fw-semibold">{fact.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="h6 mt-4 mb-2">Amenities</h3>
              {property.amenities?.length ? (
                <div className="d-flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <span className="badge amenity-badge" key={amenity.id}>
                      <i className="bi bi-check2 me-1" />
                      {amenity.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="small text-secondary mb-0">No amenities were listed.</p>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 detail-summary sticky-lg-top">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start gap-3">
                <div>
                  <h1 className="h4 mb-1">{property.title}</h1>
                  <p className="text-secondary mb-0">
                    <i className="bi bi-geo-alt me-1" />
                    {property.address}, {property.city}
                  </p>
                </div>
                <StatusBadge status={property.status} />
              </div>

              <div className="rent-line fs-3 mt-3">
                {formatRent(property.rent)}
                <span className="small text-secondary fw-normal"> / month</span>
              </div>

              <hr />

              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="avatar-circle avatar-lg">
                  {property.owner?.name?.charAt(0)?.toUpperCase() || 'O'}
                </div>
                <div>
                  <div className="small text-secondary">Listed by</div>
                  <div className="fw-semibold">{property.owner?.name || 'Property owner'}</div>
                </div>
              </div>

              {user?.role === 'tenant' && (
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    className={`btn ${showEnquiry ? 'btn-outline-primary' : 'btn-primary'}`}
                    onClick={() => setShowEnquiry((value) => !value)}
                    disabled={property.status !== 'available'}
                  >
                    <i className="bi bi-chat-left-text me-2" />
                    {property.status === 'available'
                      ? showEnquiry
                        ? 'Close enquiry form'
                        : 'Contact owner'
                      : 'Not currently available'}
                  </button>
                  <button
                    type="button"
                    className={`btn ${isFavourite ? 'btn-danger' : 'btn-outline-danger'}`}
                    onClick={toggleFavourite}
                  >
                    <i className={`bi ${isFavourite ? 'bi-heart-fill' : 'bi-heart'} me-2`} />
                    {isFavourite ? 'Remove from favourites' : 'Save to favourites'}
                  </button>
                </div>
              )}

              {!user && (
                <div className="d-grid gap-2">
                  <Link
                    to="/login"
                    state={{ from: `/properties/${property.id}` }}
                    className="btn btn-primary"
                  >
                    Log in to enquire or save
                  </Link>
                </div>
              )}

              {showEnquiry && user?.role === 'tenant' && (
                <form className="mt-3 border rounded-3 p-3 bg-light" onSubmit={sendEnquiry}>
                  <label className="form-label" htmlFor="enquiry-message">
                    Your message
                  </label>
                  <textarea
                    id="enquiry-message"
                    className="form-control"
                    rows="4"
                    minLength="5"
                    maxLength="1000"
                    required
                    placeholder="Introduce yourself and ask about visiting the property..."
                    value={enquiryMessage}
                    onChange={(event) => setEnquiryMessage(event.target.value)}
                  />
                  <button className="btn btn-primary btn-sm mt-2" type="submit" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send enquiry'}
                  </button>
                </form>
              )}

              <div className="d-grid gap-2 mt-2">
                <button
                  type="button"
                  className={`btn btn-sm ${inCompare ? 'btn-warning' : 'btn-outline-secondary'}`}
                  onClick={handleCompare}
                >
                  <i className={`bi ${inCompare ? 'bi-check2-square' : 'bi-square'} me-1`} />
                  {inCompare ? 'Added to comparison' : 'Add to comparison'}
                </button>
                {user && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setShowReport((value) => !value)}
                  >
                    <i className="bi bi-flag me-1" /> Report this listing
                  </button>
                )}
              </div>

              {showReport && user && (
                <form className="mt-3 border rounded-3 p-3 bg-light" onSubmit={sendReport}>
                  <label className="form-label" htmlFor="report-reason">
                    Why are you reporting this listing?
                  </label>
                  <textarea
                    id="report-reason"
                    className="form-control"
                    rows="3"
                    minLength="5"
                    maxLength="1000"
                    required
                    value={reportReason}
                    onChange={(event) => setReportReason(event.target.value)}
                  />
                  <button className="btn btn-danger btn-sm mt-2" type="submit" disabled={submitting}>
                    Submit report
                  </button>
                </form>
              )}

              {isOwnProperty && (
                <div className="d-flex gap-2 mt-3">
                  <Link to={`/owner/properties/${property.id}/edit`} className="btn btn-sm btn-outline-primary flex-grow-1">
                    <i className="bi bi-pencil me-1" /> Edit
                  </Link>
                  <button className="btn btn-sm btn-outline-danger flex-grow-1" type="button" onClick={deleteProperty}>
                    <i className="bi bi-trash me-1" /> Delete
                  </button>
                </div>
              )}

              {user?.role === 'admin' && (
                <button className="btn btn-sm btn-outline-danger w-100 mt-3" type="button" onClick={deleteProperty}>
                  <i className="bi bi-trash me-1" /> Delete property (admin)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
