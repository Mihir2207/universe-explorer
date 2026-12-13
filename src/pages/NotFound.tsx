import { Link } from 'react-router-dom';
import { buttonClass } from '../components/ui';
import { useTitle } from '../lib/hooks';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <div className="wrap grid min-h-[80vh] content-center">
      <h1 className="text-6xl sm:text-8xl">This branch was pruned</h1>
      <p className="mt-5 max-w-lg text-lg text-mute">There is no page at this address. It may have been moved or mistyped.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link to="/" className={buttonClass.primary}>Go home</Link><Link to="/search" className={buttonClass.ghost}>Search</Link></div>
    </div>
  );
}
