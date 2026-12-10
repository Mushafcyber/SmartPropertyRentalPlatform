/*
 * Smart Property Rental and Community Platform
 * End-to-end API smoke test.
 *
 * Run against a disposable, freshly seeded database:
 *   API_BASE=http://localhost:3100/api JWT_SECRET=... node documentation/scripts/api-smoke-test.js
 *
 * The script only uses public HTTP endpoints. It records the real status code,
 * response time and a short excerpt so the results can be pasted into
 * documentation/TEST_RESULTS.md without inventing evidence.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BASE = process.env.API_BASE || 'http://localhost:3000/api';
const JWT_SECRET =
  process.env.JWT_SECRET || 'smart-rental-lab-dev-secret-change-before-deployment';
const OUT =
  process.env.TEST_OUTPUT ||
  path.join(__dirname, '..', 'test-artifacts', 'api-test-results.json');
const RUN = Date.now().toString(36);

const results = [];
const tokens = {};
const ids = {};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

function signToken(payload) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

async function request(method, endpoint, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  let body;
  if (options.form) {
    body = options.form;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const started = Date.now();
  const response = await fetch(`${BASE}${endpoint}`, {
    method,
    headers,
    body,
    redirect: 'manual',
  });
  const duration = Date.now() - started;
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    text,
    json,
    duration,
  };
}

function record(id, area, method, endpoint, expected, response, detail, predicate) {
  const expectedList = Array.isArray(expected) ? expected : [expected];
  const statusOk = expectedList.includes(response.status);
  let predicateOk = true;
  let predicateNote = '';
  if (predicate) {
    try {
      predicateOk = Boolean(predicate(response));
    } catch (error) {
      predicateOk = false;
      predicateNote = error.message;
    }
  }
  const pass = statusOk && predicateOk;
  let excerpt = (response.text || '').replace(/\s+/g, ' ').trim();
  if (excerpt.length > 220) excerpt = `${excerpt.slice(0, 217)}...`;
  results.push({
    id,
    area,
    method,
    endpoint,
    expected: expectedList.join(' or '),
    actual: response.status,
    pass,
    ms: response.duration,
    detail: detail || '',
    predicateNote,
    excerpt,
  });
  const marker = pass ? 'PASS' : 'FAIL';
  console.log(
    `${marker} ${id} ${method} ${endpoint} -> ${response.status} (${response.duration} ms)${
      pass ? '' : ` expected ${expectedList.join('/')} ${predicateNote}`
    }`,
  );
  return response;
}

async function login(email, password) {
  const response = await request('POST', '/auth/login', {
    body: { email, password },
  });
  if (!response.json || !response.json.token) {
    throw new Error(`Login failed for ${email}: HTTP ${response.status}`);
  }
  return response.json;
}

function pngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lZc9WQAAAABJRU5ErkJggg==',
    'base64',
  );
}

async function main() {
  console.log(`API smoke test against ${BASE}`);
  console.log(`Started ${new Date().toISOString()}\n`);

  // ---------- health ----------
  const health = await request('GET', '/health');
  record('SYS-01', 'Health', 'GET', '/health', 200, health, 'Public health endpoint', (r) => r.json && r.json.status === 'ok');

  // ---------- registration and login ----------
  const shortPassword = await request('POST', '/auth/register', {
    body: {
      name: 'API Test User',
      email: `api.short.${RUN}@example.test`,
      password: '12345',
      role: 'tenant',
    },
  });
  record('AUTH-01', 'Auth', 'POST', '/auth/register', 400, shortPassword, 'Password shorter than 6 characters');

  const badEmail = await request('POST', '/auth/register', {
    body: {
      name: 'API Test User',
      email: 'not-an-email',
      password: 'Test@123',
      role: 'tenant',
    },
  });
  record('AUTH-02', 'Auth', 'POST', '/auth/register', 400, badEmail, 'Malformed email');

  const placeholder = await request('POST', '/auth/register', {
    body: {
      name: 'Anonymous',
      email: `api.anon.${RUN}@example.test`,
      password: 'Test@123',
      role: 'tenant',
    },
  });
  record('AUTH-03', 'Auth', 'POST', '/auth/register', 400, placeholder, 'Placeholder name "Anonymous"');

  const duplicate = await request('POST', '/auth/register', {
    body: {
      name: 'API Test User',
      email: 'tenant@rental.test',
      password: 'Test@123',
      role: 'tenant',
    },
  });
  record('AUTH-04', 'Auth', 'POST', '/auth/register', 409, duplicate, 'Existing email');

  const testEmail = `api.tenant.${RUN}@example.test`;
  const validRegister = await request('POST', '/auth/register', {
    body: {
      name: 'API Test Tenant',
      email: testEmail,
      password: 'Test@123',
      role: 'tenant',
    },
  });
  record('AUTH-05', 'Auth', 'POST', '/auth/register', 201, validRegister, 'Valid tenant registration', (r) => r.json && r.json.token && r.json.user && r.json.user.email === testEmail);
  if (validRegister.json && validRegister.json.token) {
    tokens.apiTenant = validRegister.json.token;
    ids.apiTenant = validRegister.json.user.id;
  }

  const wrongPassword = await request('POST', '/auth/login', {
    body: { email: 'tenant@rental.test', password: 'Wrong@123' },
  });
  record('AUTH-06', 'Auth', 'POST', '/auth/login', 401, wrongPassword, 'Wrong password');

  const unknownEmail = await request('POST', '/auth/login', {
    body: { email: 'nobody@rental.test', password: 'Tenant@123' },
  });
  record('AUTH-07', 'Auth', 'POST', '/auth/login', 401, unknownEmail, 'Unknown email');

  const tenantLogin = await request('POST', '/auth/login', {
    body: { email: 'tenant@rental.test', password: 'Tenant@123' },
  });
  let tenantPayload = null;
  if (tenantLogin.json && tenantLogin.json.token) {
    tenantPayload = JSON.parse(Buffer.from(tenantLogin.json.token.split('.')[1], 'base64url').toString('utf8'));
  }
  record(
    'AUTH-08',
    'Auth',
    'POST',
    '/auth/login',
    200,
    tenantLogin,
    'Valid tenant login; JWT carries sub, email and role',
    (r) =>
      r.json &&
      r.json.token &&
      tenantPayload &&
      typeof tenantPayload.sub === 'number' &&
      tenantPayload.email === 'tenant@rental.test' &&
      tenantPayload.role === 'tenant',
  );
  if (tenantLogin.json) tokens.tenant = tenantLogin.json.token;
  const ownerLogin = await login('owner@rental.test', 'Owner@123');
  tokens.owner = ownerLogin.token;
  ids.owner = ownerLogin.user.id;
  const owner2Login = await login('owner2@rental.test', 'Owner@123');
  tokens.owner2 = owner2Login.token;
  const adminLogin = await login('admin@rental.test', 'Admin@123');
  tokens.admin = adminLogin.token;

  const meNone = await request('GET', '/auth/me');
  record('AUTH-09', 'Auth', 'GET', '/auth/me', 401, meNone, 'No bearer token');

  const meInvalid = await request('GET', '/auth/me', { token: 'not-a-jwt' });
  record('AUTH-10', 'Auth', 'GET', '/auth/me', 401, meInvalid, 'Malformed bearer token');

  const expired = signToken({
    sub: 4,
    email: 'tenant@rental.test',
    role: 'tenant',
    iat: Math.floor(Date.now() / 1000) - 7200,
    exp: Math.floor(Date.now() / 1000) - 3600,
  });
  const meExpired = await request('GET', '/auth/me', { token: expired });
  record('AUTH-11', 'Auth', 'GET', '/auth/me', 401, meExpired, 'Correctly signed but expired JWT');

  const me = await request('GET', '/auth/me', { token: tokens.tenant });
  record('AUTH-12', 'Auth', 'GET', '/auth/me', 200, me, 'Valid token', (r) => r.json && r.json.email === 'tenant@rental.test' && !('passwordHash' in r.json));

  // ---------- users/profile ----------
  const profile = await request('GET', '/users/profile', { token: tokens.tenant });
  record('USER-01', 'Users', 'GET', '/users/profile', 200, profile, 'Authenticated profile');

  const badProfile = await request('PATCH', '/users/profile', {
    token: tokens.apiTenant,
    body: { name: 'Anonymous' },
  });
  record('USER-02', 'Users', 'PATCH', '/users/profile', 400, badProfile, 'Placeholder name rejected on profile update');

  const goodProfile = await request('PATCH', '/users/profile', {
    token: tokens.apiTenant,
    body: { name: 'API Test Tenant Updated' },
  });
  record('USER-03', 'Users', 'PATCH', '/users/profile', 200, goodProfile, 'Valid profile rename', (r) => r.json && /Updated/.test(r.json.name || ''));

  const usersAdmin = await request('GET', '/users?page=1&limit=5', { token: tokens.admin });
  record('USER-04', 'Users', 'GET', '/users', 200, usersAdmin, 'Admin user list', (r) => r.json && r.json.meta && Array.isArray(r.json.data));

  const usersTenant = await request('GET', '/users', { token: tokens.tenant });
  record('USER-05', 'Users', 'GET', '/users', 403, usersTenant, 'Tenant blocked from admin user list');

  // ---------- properties ----------
  const list = await request('GET', '/properties?page=1&limit=5');
  record('PROP-01', 'Properties', 'GET', '/properties', 200, list, 'Public list with pagination envelope', (r) => r.json && Array.isArray(r.json.data) && r.json.meta && r.json.meta.page === 1 && r.json.meta.limit === 5);

  const filtered = await request('GET', '/properties?city=Islamabad&type=apartment&bedrooms=2');
  record('PROP-02', 'Properties', 'GET', '/properties?city=...', 200, filtered, 'City/type/bedroom filter', (r) => r.json && Array.isArray(r.json.data));

  const search = await request('GET', '/properties?q=Gulberg');
  record('PROP-03', 'Properties', 'GET', '/properties?q=Gulberg', 200, search, 'Keyword search', (r) => r.json && Array.isArray(r.json.data) && r.json.data.length > 0);

  const detail = await request('GET', '/properties/5');
  record('PROP-04', 'Properties', 'GET', '/properties/5', 200, detail, 'Property detail with owner/images/amenities', (r) => r.json && r.json.id === 5 && Array.isArray(r.json.amenities));

  const missingProperty = await request('GET', '/properties/999999');
  record('PROP-05', 'Properties', 'GET', '/properties/999999', 404, missingProperty, 'Unknown property');

  const mine = await request('GET', '/properties/mine', { token: tokens.owner });
  record('PROP-06', 'Properties', 'GET', '/properties/mine', 200, mine, 'Owner listings', (r) => r.json && Array.isArray(r.json.data));

  const tenantCreate = await request('POST', '/properties', {
    token: tokens.tenant,
    body: {
      title: 'Forbidden listing',
      description: 'This request must be rejected by the role guard.',
      rent: 10000,
      address: 'Test address',
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 1,
      bathrooms: 1,
    },
  });
  record('PROP-07', 'Properties', 'POST', '/properties', 403, tenantCreate, 'Tenant cannot create a listing');

  const createBody = {
    title: `API Test Listing ${RUN}`,
    description: 'A temporary listing created by the automated API smoke test.',
    rent: 45000,
    address: 'House 1, Test Street',
    city: 'Islamabad',
    type: 'apartment',
    bedrooms: 2,
    bathrooms: 1,
    amenityIds: [],
  };
  const created = await request('POST', '/properties', { token: tokens.owner, body: createBody });
  record('PROP-08', 'Properties', 'POST', '/properties', 201, created, 'Owner creates a listing', (r) => r.json && r.json.id && r.json.owner && r.json.owner.id === ids.owner);
  if (created.json) ids.property = created.json.id;

  const updated = await request('PATCH', `/properties/${ids.property}`, {
    token: tokens.owner,
    body: { rent: 46000 },
  });
  record('PROP-09', 'Properties', 'PATCH', `/properties/${ids.property}`, 200, updated, 'Owner updates own listing', (r) => r.json && r.json.rent === 46000);

  const tenantDelete = await request('DELETE', `/properties/${ids.property}`, { token: tokens.tenant });
  record('PROP-10', 'Properties', 'DELETE', `/properties/${ids.property}`, 403, tenantDelete, 'Tenant cannot delete a listing');

  // ---------- image uploads ----------
  const validForm = new FormData();
  validForm.append('images', new Blob([pngBuffer()], { type: 'image/png' }), 'pixel.png');
  const uploadValid = await request('POST', '/properties/5/images', {
    token: tokens.owner2,
    form: validForm,
  });
  record('UPLOAD-01', 'Uploads', 'POST', '/properties/5/images', 201, uploadValid, 'Valid 1x1 PNG upload', (r) => r.json && Array.isArray(r.json.images) && r.json.images.length > 0);

  const fakeForm = new FormData();
  fakeForm.append('images', new Blob([Buffer.from('this is not a real png')], { type: 'image/png' }), 'fake.png');
  const uploadFake = await request('POST', '/properties/5/images', {
    token: tokens.owner2,
    form: fakeForm,
  });
  record('UPLOAD-02', 'Uploads', 'POST', '/properties/5/images', 400, uploadFake, 'File extension/MIME spoofing rejected by magic-byte check');

  const bigForm = new FormData();
  bigForm.append('images', new Blob([Buffer.alloc(2 * 1024 * 1024 + 1024, 1)], { type: 'image/png' }), 'big.png');
  const uploadBig = await request('POST', '/properties/5/images', {
    token: tokens.owner2,
    form: bigForm,
  });
  record('UPLOAD-03', 'Uploads', 'POST', '/properties/5/images', [400, 413], uploadBig, 'File over the 2 MB limit rejected');

  const roleForm = new FormData();
  roleForm.append('images', new Blob([pngBuffer()], { type: 'image/png' }), 'pixel.png');
  const uploadRole = await request('POST', '/properties/5/images', {
    token: tokens.tenant,
    form: roleForm,
  });
  record('UPLOAD-04', 'Uploads', 'POST', '/properties/5/images', 403, uploadRole, 'Tenant cannot upload to an owner listing');

  const deleted = await request('DELETE', `/properties/${ids.property}`, { token: tokens.owner });
  record('PROP-11', 'Properties', 'DELETE', `/properties/${ids.property}`, 200, deleted, 'Owner deletes own listing');

  // ---------- favourites ----------
  const favAdd = await request('POST', '/favourites/5', { token: tokens.tenant });
  record('FAV-01', 'Favourites', 'POST', '/favourites/5', 201, favAdd, 'Tenant saves a property');

  const favAgain = await request('POST', '/favourites/5', { token: tokens.tenant });
  record('FAV-02', 'Favourites', 'POST', '/favourites/5', 201, favAgain, 'Saving again is idempotent');

  const favList = await request('GET', '/favourites?page=1&limit=10', { token: tokens.tenant });
  record('FAV-03', 'Favourites', 'GET', '/favourites', 200, favList, 'Favourite list includes property 5', (r) => r.json && r.json.data && r.json.data.some((f) => f.propertyId === 5));

  const favRemove = await request('DELETE', '/favourites/5', { token: tokens.tenant });
  record('FAV-04', 'Favourites', 'DELETE', '/favourites/5', 200, favRemove, 'Tenant removes a favourite');

  const favRemoveAgain = await request('DELETE', '/favourites/5', { token: tokens.tenant });
  record('FAV-05', 'Favourites', 'DELETE', '/favourites/5', 404, favRemoveAgain, 'Removing a missing favourite');

  // ---------- enquiries ----------
  const enquiry = await request('POST', '/enquiries', {
    token: tokens.tenant,
    body: {
      propertyId: 2,
      message: 'Automated smoke-test enquiry. Please ignore.',
    },
  });
  record('ENQ-01', 'Enquiries', 'POST', '/enquiries', 201, enquiry, 'Tenant submits an enquiry; owner derived from property', (r) => r.json && r.json.tenant && r.json.property && r.json.status === 'pending');
  if (enquiry.json) ids.enquiry = enquiry.json.id;

  const duplicateEnquiry = await request('POST', '/enquiries', {
    token: tokens.tenant,
    body: {
      propertyId: 2,
      message: 'Second pending enquiry for the same property.',
    },
  });
  record('ENQ-02', 'Enquiries', 'POST', '/enquiries', 409, duplicateEnquiry, 'Second pending enquiry blocked');

  const mineEnquiries = await request('GET', '/enquiries/mine', { token: tokens.tenant });
  record('ENQ-03', 'Enquiries', 'GET', '/enquiries/mine', 200, mineEnquiries, 'Tenant enquiry list', (r) => r.json && r.json.data && r.json.data.some((e) => e.id === ids.enquiry));

  const received = await request('GET', '/enquiries/received', { token: tokens.owner });
  record('ENQ-04', 'Enquiries', 'GET', '/enquiries/received', 200, received, 'Owner receives enquiry for own property', (r) => r.json && r.json.data && r.json.data.some((e) => e.id === ids.enquiry));

  const otherOwner = await request('PATCH', `/enquiries/${ids.enquiry}/status`, {
    token: tokens.owner2,
    body: { status: 'accepted' },
  });
  record('ENQ-05', 'Enquiries', 'PATCH', `/enquiries/${ids.enquiry}/status`, 403, otherOwner, 'Different owner cannot change the enquiry');

  const invalidStatus = await request('PATCH', `/enquiries/${ids.enquiry}/status`, {
    token: tokens.owner,
    body: { status: 'pending' },
  });
  record('ENQ-06', 'Enquiries', 'PATCH', `/enquiries/${ids.enquiry}/status`, 400, invalidStatus, 'Invalid status value');

  const accepted = await request('PATCH', `/enquiries/${ids.enquiry}/status`, {
    token: tokens.owner,
    body: { status: 'accepted' },
  });
  record('ENQ-07', 'Enquiries', 'PATCH', `/enquiries/${ids.enquiry}/status`, 200, accepted, 'Property owner accepts the enquiry', (r) => r.json && r.json.status === 'accepted');

  const tenantStatus = await request('PATCH', `/enquiries/${ids.enquiry}/status`, {
    token: tokens.tenant,
    body: { status: 'closed' },
  });
  record('ENQ-08', 'Enquiries', 'PATCH', `/enquiries/${ids.enquiry}/status`, 403, tenantStatus, 'Tenant cannot change enquiry status');

  // ---------- preferences and recommendations ----------
  const getPrefs = await request('GET', '/preferences', { token: tokens.tenant });
  record('PREF-01', 'Preferences', 'GET', '/preferences', 200, getPrefs, 'Seeded tenant preferences');

  const putPrefs = await request('PUT', '/preferences', {
    token: tokens.tenant,
    body: {
      minBudget: 30000,
      maxBudget: 70000,
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 2,
      amenityIds: [1, 2],
    },
  });
  record('PREF-02', 'Preferences', 'PUT', '/preferences', 200, putPrefs, 'Valid preference update', (r) => r.json && r.json.maxBudget === 70000);

  const badPrefs = await request('PUT', '/preferences', {
    token: tokens.tenant,
    body: {
      minBudget: 90000,
      maxBudget: 50000,
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 2,
    },
  });
  record('PREF-03', 'Preferences', 'PUT', '/preferences', 400, badPrefs, 'minBudget greater than maxBudget');

  const recommendations = await request('GET', '/recommendations', { token: tokens.tenant });
  const recSorted =
    recommendations.json &&
    Array.isArray(recommendations.json) &&
    recommendations.json.every(
      (item, index, array) =>
        index === 0 || array[index - 1].score >= item.score,
    );
  record('REC-01', 'Recommendations', 'GET', '/recommendations', 200, recommendations, 'Ranked recommendations', (r) => recSorted && recommendations.json.every((x) => x.score >= 0 && x.score <= 100 && Array.isArray(x.reasons)));

  const recOwner = await request('GET', '/recommendations', { token: tokens.owner });
  record('REC-02', 'Recommendations', 'GET', '/recommendations', 403, recOwner, 'Owner cannot request tenant recommendations');

  // ---------- community ----------
  const posts = await request('GET', '/posts?page=1&limit=5');
  record('COMM-01', 'Community', 'GET', '/posts', 200, posts, 'Public community posts', (r) => r.json && Array.isArray(r.json.data) && r.json.meta);

  const newPost = await request('POST', '/posts', {
    token: tokens.tenant,
    body: {
      title: `API Test Post ${RUN}`,
      content: 'Temporary content created by the automated API smoke test.',
    },
  });
  record('COMM-02', 'Community', 'POST', '/posts', 201, newPost, 'Authenticated user creates a post', (r) => r.json && r.json.id);
  if (newPost.json) ids.post = newPost.json.id;

  const postDetail = await request('GET', `/posts/${ids.post}`);
  record('COMM-03', 'Community', 'GET', `/posts/${ids.post}`, 200, postDetail, 'Post detail with comments', (r) => r.json && r.json.id === ids.post && Array.isArray(r.json.comments));

  const comment = await request('POST', `/posts/${ids.post}/comments`, {
    token: tokens.owner,
    body: { content: 'Automated smoke-test comment.' },
  });
  record('COMM-04', 'Community', 'POST', `/posts/${ids.post}/comments`, 201, comment, 'Authenticated user comments');

  const deleteOtherPost = await request('DELETE', `/posts/${ids.post}`, { token: tokens.owner });
  record('COMM-05', 'Community', 'DELETE', `/posts/${ids.post}`, 403, deleteOtherPost, 'Non-author cannot delete a post');

  const deleteOwnPost = await request('DELETE', `/posts/${ids.post}`, { token: tokens.tenant });
  record('COMM-06', 'Community', 'DELETE', `/posts/${ids.post}`, 200, deleteOwnPost, 'Author deletes own post');

  // ---------- notifications ----------
  const notifications = await request('GET', '/notifications', { token: tokens.tenant });
  record('NOTIF-01', 'Notifications', 'GET', '/notifications', 200, notifications, 'Notification list', (r) => r.json && Array.isArray(r.json.data));

  const readAll = await request('PATCH', '/notifications/read-all', { token: tokens.tenant });
  record('NOTIF-02', 'Notifications', 'PATCH', '/notifications/read-all', 200, readAll, 'Mark all notifications read');

  const readMissing = await request('PATCH', '/notifications/999999/read', { token: tokens.tenant });
  record('NOTIF-03', 'Notifications', 'PATCH', '/notifications/999999/read', 404, readMissing, 'Unknown notification');

  // ---------- reports and admin ----------
  const report = await request('POST', '/reports', {
    token: tokens.tenant,
    body: {
      targetType: 'property',
      targetId: 5,
      reason: 'Automated smoke-test report. Please ignore.',
    },
  });
  record('REPORT-01', 'Reports', 'POST', '/reports', 201, report, 'Authenticated user files a report', (r) => r.json && r.json.status === 'open');
  if (report.json) ids.report = report.json.id;

  const reports = await request('GET', '/reports', { token: tokens.admin });
  record('REPORT-02', 'Reports', 'GET', '/reports', 200, reports, 'Admin moderation queue', (r) => r.json && Array.isArray(r.json.data));

  const resolve = await request('PATCH', `/reports/${ids.report}`, {
    token: tokens.admin,
    body: { status: 'resolved' },
  });
  record('REPORT-03', 'Reports', 'PATCH', `/reports/${ids.report}`, 200, resolve, 'Admin resolves report', (r) => r.json && r.json.status === 'resolved');

  const reportsTenant = await request('GET', '/reports', { token: tokens.tenant });
  record('REPORT-04', 'Reports', 'GET', '/reports', 403, reportsTenant, 'Tenant blocked from moderation queue');

  const stats = await request('GET', '/admin/stats', { token: tokens.admin });
  record('ADMIN-01', 'Admin', 'GET', '/admin/stats', 200, stats, 'Dashboard statistics', (r) => r.json && r.json.users && r.json.properties && r.json.enquiries);

  const statsTenant = await request('GET', '/admin/stats', { token: tokens.tenant });
  record('ADMIN-02', 'Admin', 'GET', '/admin/stats', 403, statsTenant, 'Tenant blocked from admin stats');

  const audit = await request('GET', '/admin/audit-logs?page=1&limit=5', { token: tokens.admin });
  record('ADMIN-03', 'Admin', 'GET', '/admin/audit-logs', 200, audit, 'Audit log list');

  const pdf = await request('GET', '/admin/report/pdf', { token: tokens.admin });
  record('ADMIN-04', 'Admin', 'GET', '/admin/report/pdf', 200, pdf, 'Admin PDF report', (r) => r.headers['content-type'] && r.headers['content-type'].includes('application/pdf') && r.text.startsWith('%PDF'));

  // ---------- system behaviour ----------
  const unknownRoute = await request('GET', '/does-not-exist');
  record('SYS-02', 'System', 'GET', '/does-not-exist', 404, unknownRoute, 'Unknown API route');

  const preflight = await request('OPTIONS', '/properties', {
    headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
  });
  record(
    'SYS-03',
    'System',
    'OPTIONS',
    '/properties',
    [200, 204],
    preflight,
    'CORS preflight from the configured frontend origin',
    (r) => r.headers['access-control-allow-origin'] === 'http://localhost:5173',
  );

  const invalidJson = await request('POST', '/auth/login', {
    headers: { 'Content-Type': 'application/json' },
    body: undefined,
  });
  record('SYS-04', 'System', 'POST', '/auth/login', 400, invalidJson, 'Missing JSON body is rejected');

  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  const summary = {
    base: BASE,
    startedAt: new Date().toISOString(),
    node: process.version,
    total: results.length,
    passed,
    failed,
    passRate: `${Math.round((passed / results.length) * 100)}%`,
    results,
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(summary, null, 2), 'utf8');
  console.log(`\n${passed}/${results.length} checks passed (${summary.passRate}); ${failed} failed.`);
  console.log(`Saved ${OUT}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error('API smoke test crashed:', error);
  process.exit(1);
});
