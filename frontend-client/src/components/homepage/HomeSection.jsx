import { Link } from 'react-router-dom';
import PropertyCard from '../properties/PropertyCard';

function FeaturedProperties({ section }) {
  const properties = section.properties || [];
  if (properties.length === 0) return null;

  return (
    <div>
      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${section.columns || 3} gap-6`}>
        {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
      </div>
    </div>
  );
}

function AreasGrid({ section }) {
  const areas = section.areas || [];
  if (areas.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {areas.map((area) => (
        <Link
          key={area.name}
          to={`/propiedades?neighborhood=${encodeURIComponent(area.name)}`}
          className="flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-accent hover:shadow-sm transition-all"
        >
          <span className="text-sm font-medium text-primary truncate">{area.name}</span>
          <span className={`text-xs font-semibold rounded-full px-2 py-0.5 flex-shrink-0 ${
            area.count > 0 ? 'bg-accent/20 text-primary' : 'bg-gray-100 text-gray-400'
          }`}>
            {area.count}
          </span>
        </Link>
      ))}
    </div>
  );
}

function PromoBanner({ section }) {
  const imageUrl = section.configuration?.image_url;
  const linkUrl = section.configuration?.link_url;
  const linkText = section.configuration?.link_text;

  return (
    <div className="rounded-2xl overflow-hidden bg-primary text-white flex flex-col sm:flex-row items-center">
      {imageUrl && <img src={imageUrl} alt="" className="w-full sm:w-1/3 h-48 sm:h-full object-cover" />}
      <div className="p-8 flex-1">
        {section.title && <h3 className="text-xl font-bold mb-2">{section.title}</h3>}
        {section.subtitle && <p className="text-gray-300 mb-4">{section.subtitle}</p>}
        {linkUrl && (
          <Link to={linkUrl} className="btn-primary inline-block">{linkText || 'Ver más'}</Link>
        )}
      </div>
    </div>
  );
}

function Testimonials({ section }) {
  const items = section.items || [];
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {items.map((item, i) => (
        <div key={i} className="card">
          <p className="text-gray-600 italic mb-4">"{item.text}"</p>
          <div className="flex items-center gap-3">
            {item.avatar && <img src={item.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />}
            <span className="font-medium text-primary">{item.name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Cta({ section }) {
  return (
    <div className="text-center bg-gray-50 rounded-2xl py-12 px-6">
      {section.title && <h3 className="text-xl font-bold text-primary mb-2">{section.title}</h3>}
      {section.subtitle && <p className="text-gray-500 mb-6">{section.subtitle}</p>}
      <Link to="/register" className="btn-primary inline-block">Crear cuenta gratis</Link>
    </div>
  );
}

function CustomHtml({ section }) {
  const html = section.configuration?.html;
  if (!html) return null;
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

const RENDERERS = {
  featured_properties: FeaturedProperties,
  areas: AreasGrid,
  banner: PromoBanner,
  testimonials: Testimonials,
  newsletter: Cta,
  custom_html: CustomHtml,
};

export default function HomeSection({ section }) {
  const Renderer = RENDERERS[section.type];
  if (!Renderer) return null;

  const showHeader = section.title && section.type !== 'banner' && section.type !== 'newsletter';

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      style={{
        backgroundColor: section.background_color !== '#ffffff' ? section.background_color : undefined,
        paddingTop: section.padding_top,
        paddingBottom: section.padding_bottom,
      }}
    >
      {showHeader && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-primary">{section.title}</h2>
          {section.subtitle && <p className="text-gray-500 mt-1">{section.subtitle}</p>}
        </div>
      )}
      <Renderer section={section} />
    </section>
  );
}
