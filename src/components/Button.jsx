// Tugma/havola: matn hover'da yuqoriga aylanib almashadi, fon pastdan toʻladi.
export default function Button({
  href,
  children,
  variant = 'primary',
  external = false,
  icon = null,
  magnetic = true,
  className = '',
  ...rest
}) {
  const cls = `btn btn-${variant} ${className}`.trim();
  const ext = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <a href={href} className={cls} data-magnetic={magnetic ? '' : undefined} {...ext} {...rest}>
      <span className="btn-roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
      {icon}
    </a>
  );
}

export function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
