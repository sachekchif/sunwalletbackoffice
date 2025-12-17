import { Link } from 'react-router-dom';
import { prefetchRoute } from '../../routes';

export default function PrefetchLink({ 
  to, 
  children, 
  className = '',
  prefetchOn = ['hover', 'touch'],
  ...props 
}) {
  const handlePrefetch = () => {
    if (prefetchOn.includes('hover') || prefetchOn.includes('touch')) {
      prefetchRoute(to);
    }
  };

  return (
    <Link
      to={to}
      onMouseEnter={handlePrefetch}
      onTouchStart={handlePrefetch}
      className={className}
      {...props}
    >
      {children}
    </Link>
  );
}