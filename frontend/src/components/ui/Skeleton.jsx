import './Skeleton.css';

export function Skeleton({ className = '', variant = 'rectangular', ...props }) {
  return (
    <div 
      className={`skeleton skeleton-${variant} ${className}`}
      {...props}
    />
  );
}
