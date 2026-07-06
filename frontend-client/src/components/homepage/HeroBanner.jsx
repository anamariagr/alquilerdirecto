import { Link } from 'react-router-dom';

export default function HeroBanner({ banner }) {
  return (
    <div className="relative bg-primary text-white overflow-hidden">
      {banner.media_url && (
        <img
          src={banner.media_url}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
      )}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">{banner.title}</h1>
        {banner.subtitle && <p className="text-gray-200 mb-8 max-w-xl mx-auto">{banner.subtitle}</p>}
        {banner.link_url && (
          <Link to={banner.link_url} className="btn-primary inline-block">
            {banner.link_text || 'Ver más'}
          </Link>
        )}
      </div>
    </div>
  );
}
