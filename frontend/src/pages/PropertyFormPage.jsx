import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, assetUrl, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { PROPERTY_STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from '../utils/options';

const EMPTY_FORM = {
  title: '',
  description: '',
  rent: '',
  address: '',
  city: '',
  type: 'apartment',
  bedrooms: 1,
  bathrooms: 1,
  status: 'available',
  amenityIds: [],
};

export default function PropertyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [property, setProperty] = useState(null);
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.created ? 'Listing created. You can now upload photos.' : '');

  useEffect(() => {
    api
      .get('/amenities')
      .then(({ data }) => setAmenities(data.data || []))
      .catch(() => setAmenities([]));
  }, []);

  useEffect(() => {
    let active = true;
    if (!isEdit) {
      setForm(EMPTY_FORM);
      setProperty(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }
    setLoading(true);
    setError('');
    api
      .get(`/properties/${id}`)
      .then(({ data }) => {
        if (!active) return;
        if (data.ownerId !== user.id) {
          setError('You can only edit your own listings.');
          return;
        }
        setProperty(data);
        setForm({
          title: data.title,
          description: data.description,
          rent: data.rent,
          address: data.address,
          city: data.city,
          type: data.type,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          status: data.status,
          amenityIds: (data.amenities || []).map((amenity) => amenity.id),
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit, user.id]);

  useEffect(() => {
    if (location.state?.created) {
      setSuccess('Listing created. You can now upload photos.');
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const toggleAmenity = (amenityId) => {
    setForm((current) => ({
      ...current,
      amenityIds: current.amenityIds.includes(amenityId)
        ? current.amenityIds.filter((value) => value !== amenityId)
        : [...current.amenityIds, amenityId],
    }));
  };

  const buildPayload = () => ({
    title: form.title.trim(),
    description: form.description.trim(),
    rent: Number(form.rent),
    address: form.address.trim(),
    city: form.city.trim(),
    type: form.type,
    bedrooms: Number(form.bedrooms),
    bathrooms: Number(form.bathrooms),
    status: form.status,
    amenityIds: form.amenityIds,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters long.');
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        const { data } = await api.patch(`/properties/${id}`, buildPayload());
        setProperty(data);
        setSuccess('Listing updated successfully.');
      } else {
        const { data } = await api.post('/properties', buildPayload());
        navigate(`/owner/properties/${data.id}/edit`, {
          replace: true,
          state: { created: true },
        });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const uploadImages = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    const files = Array.from(fileInputRef.current?.files || []);
    if (files.length === 0) {
      setError('Choose at least one image to upload.');
      return;
    }
    const invalid = files.find(
      (file) =>
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
        file.size > 2 * 1024 * 1024,
    );
    if (invalid) {
      setError(`${invalid.name} must be a JPG, PNG or WEBP file no larger than 2 MB.`);
      return;
    }
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    setUploading(true);
    try {
    const { data } = await api.post(
  `/properties/${property.id}/images`,
  formData,
  {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }
);
setProperty(data);
      fileInputRef.current.value = '';
      setSuccess('Photos uploaded successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (imageId) => {
    setError('');
    setSuccess('');
    try {
      await api.delete(`/properties/${property.id}/images/${imageId}`);
      setProperty((current) => ({
        ...current,
        images: current.images.filter((image) => image.id !== imageId),
      }));
      setSuccess('Photo removed.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to="/owner">Dashboard</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/owner/properties">Listings</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {isEdit ? 'Edit listing' : 'New listing'}
          </li>
        </ol>
      </nav>

      <div className="mb-4">
        <span className="section-kicker">{isEdit ? 'Update listing' : 'Publish listing'}</span>
        <h1 className="h2 mb-0">{isEdit ? 'Edit property' : 'Add a new property'}</h1>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-8">
          <form className="card border-0" onSubmit={handleSubmit}>
            <div className="card-body p-4">
              <h2 className="h6 mb-3">Listing details</h2>

              <div className="mb-3">
                <label className="form-label" htmlFor="title">
                  Title
                </label>
                <input
                  id="title"
                  className="form-control"
                  required
                  minLength="3"
                  maxLength="150"
                  placeholder="e.g. Spacious 2-bed apartment in F-11"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  className="form-control"
                  rows="5"
                  required
                  minLength="10"
                  maxLength="5000"
                  placeholder="Describe the property, utilities, nearby facilities and any conditions..."
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                />
                <div className="form-text">{form.description.length}/5000 characters</div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="rent">
                    Monthly rent (PKR)
                  </label>
                  <input
                    id="rent"
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={form.rent}
                    onChange={(event) => setForm({ ...form, rent: event.target.value })}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="status">
                    Availability
                  </label>
                  <select
                    id="status"
                    className="form-select"
                    value={form.status}
                    onChange={(event) => setForm({ ...form, status: event.target.value })}
                  >
                    {PROPERTY_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="address">
                  Street address
                </label>
                <input
                  id="address"
                  className="form-control"
                  required
                  minLength="3"
                  maxLength="200"
                  placeholder="House / street / sector"
                  value={form.address}
                  onChange={(event) => setForm({ ...form, address: event.target.value })}
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="city">
                    City
                  </label>
                  <input
                    id="city"
                    className="form-control"
                    required
                    minLength="2"
                    maxLength="100"
                    value={form.city}
                    onChange={(event) => setForm({ ...form, city: event.target.value })}
                  />
                </div>
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="type">
                    Property type
                  </label>
                  <select
                    id="type"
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
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="bedrooms">
                    Bedrooms
                  </label>
                  <input
                    id="bedrooms"
                    type="number"
                    min="0"
                    max="50"
                    className="form-control"
                    value={form.bedrooms}
                    onChange={(event) => setForm({ ...form, bedrooms: event.target.value })}
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="bathrooms">
                    Bathrooms
                  </label>
                  <input
                    id="bathrooms"
                    type="number"
                    min="0"
                    max="50"
                    className="form-control"
                    value={form.bathrooms}
                    onChange={(event) => setForm({ ...form, bathrooms: event.target.value })}
                  />
                </div>
              </div>

              <div className="mb-4">
                <span className="form-label d-block">Amenities</span>
                <div className="row g-2">
                  {amenities.map((amenity) => (
                    <div className="col-sm-6 col-lg-4" key={amenity.id}>
                      <label className="form-check mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={form.amenityIds.includes(amenity.id)}
                          onChange={() => toggleAmenity(amenity.id)}
                        />
                        <span className="form-check-label small">{amenity.name}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create listing'}
                </button>
                <Link to="/owner/properties" className="btn btn-outline-secondary">
                  Cancel
                </Link>
              </div>
            </div>
          </form>

          {isEdit && property && (
            <div className="card border-0 mt-4">
              <div className="card-body p-4">
                <h2 className="h6 mb-1">Property photos</h2>
                <p className="small text-secondary">
                  JPG, PNG or WEBP only. Maximum 2 MB per image, up to 10 images per upload.
                </p>

                {property.images?.length > 0 ? (
                  <div className="row g-3 mb-3">
                    {property.images.map((image) => (
                      <div className="col-6 col-md-4" key={image.id}>
                        <div className="uploaded-image">
                          <img src={assetUrl(image.url)} alt="Property upload" />
                          <button
                            type="button"
                            className="btn btn-sm btn-danger remove-image"
                            onClick={() => removeImage(image.id)}
                            aria-label="Remove image"
                          >
                            <i className="bi bi-x-lg" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="small text-secondary">No photos uploaded yet.</p>
                )}

                <form onSubmit={uploadImages}>
                  <div className="input-group">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="form-control"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                    />
                    <button className="btn btn-outline-primary" type="submit" disabled={uploading}>
                      {uploading ? 'Uploading...' : 'Upload photos'}
                    </button>
                  </div>
                </form>
                {success === 'Photos uploaded successfully.' && (
  <div className="alert alert-success mt-3 mb-0" role="status">
    <i className="bi bi-check-circle-fill me-2" />
    Images uploaded successfully!
  </div>
)}
              </div>
            </div>
          )}
        </div>

        <div className="col-lg-4">
          <div className="card border-0 sticky-lg-top">
            <div className="card-body p-4">
              <h2 className="h6">Listing tips</h2>
              <ul className="small text-secondary ps-3 mb-4">
                <li className="mb-2">Use a clear title with the area and bedroom count.</li>
                <li className="mb-2">State whether utilities are included in the rent.</li>
                <li className="mb-2">Describe nearby transport, schools and markets.</li>
                <li className="mb-2">Keep availability up to date to avoid wasted enquiries.</li>
                <li>Add well-lit photos to improve trust.</li>
              </ul>

              {property && (
                <div className="border-top pt-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small text-secondary">Current status</span>
                    <StatusBadge status={property.status} />
                  </div>
                  <Link
                    to={`/properties/${property.id}`}
                    className="btn btn-sm btn-outline-primary w-100"
                  >
                    View public page
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
