function buildPages(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      result.push(`gap-${page}`);
    }
    result.push(page);
  });
  return result;
}

export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null;
  const current = meta.page;
  const pages = buildPages(current, meta.totalPages);

  return (
    <nav aria-label="Pagination" className="d-flex justify-content-between align-items-center flex-wrap gap-2">
      <span className="small text-secondary">
        Page {meta.page} of {meta.totalPages} | {meta.total} result{meta.total === 1 ? '' : 's'}
      </span>
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item${current === 1 ? ' disabled' : ''}`}>
          <button className="page-link" type="button" onClick={() => onPageChange(current - 1)}>
            Previous
          </button>
        </li>
        {pages.map((page) =>
          typeof page === 'string' ? (
            <li key={page} className="page-item disabled">
              <span className="page-link">...</span>
            </li>
          ) : (
            <li key={page} className={`page-item${page === current ? ' active' : ''}`}>
              <button className="page-link" type="button" onClick={() => onPageChange(page)}>
                {page}
              </button>
            </li>
          ),
        )}
        <li className={`page-item${current === meta.totalPages ? ' disabled' : ''}`}>
          <button
            className="page-link"
            type="button"
            onClick={() => onPageChange(current + 1)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}
