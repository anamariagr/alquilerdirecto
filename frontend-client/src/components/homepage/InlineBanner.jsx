import { Link } from 'react-router-dom';

export default function InlineBanner({ banner }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Link
        to={banner.link_url || '#'}
        className="flex flex-col sm:flex-row items-center gap-6 bg-accent/10 border border-accent/30 rounded-2xl overflow-hidden hover:bg-accent/20 transition-colors"
      >
        {banner.media_url && (
          <img src={banner.media_url} alt="" className="w-full sm:w-64 h-40 object-cover" />
        )}
        <div className="p-6 flex-1">
          <h3 className="font-bold text-primary text-lg mb-1">{banner.title}</h3>
          {banner.subtitle && <p className="text-gray-600">{banner.subtitle}</p>}
          {banner.link_text && <span className="text-accent font-medium mt-2 inline-block">{banner.link_text} →</span>}
        </div>
      </Link>
    </div>
  );
}
