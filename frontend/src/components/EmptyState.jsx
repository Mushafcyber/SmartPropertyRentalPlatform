export default function EmptyState({ icon = 'bi-inbox', title, text, action }) {
  return (
    <div className="empty-state text-center py-5 px-3">
      <div className="empty-icon mx-auto mb-3">
        <i className={`bi ${icon}`} />
      </div>
      <h3 className="h5 mb-2">{title}</h3>
      {text && <p className="text-secondary mb-3">{text}</p>}
      {action}
    </div>
  );
}
