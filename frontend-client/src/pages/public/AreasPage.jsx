import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Newspaper } from 'lucide-react';
import { propertyService } from '../../services/api';
import { useDocumentTitle } from '../../utils/useDocumentTitle';

function AreaGrid({ areas }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {areas.map((area) => (
        <div
          key={area.name}
          className="bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-accent hover:shadow-sm transition-all"
        >
          <Link
            to={`/propiedades?neighborhood=${encodeURIComponent(area.name)}`}
            className="flex items-center justify-between gap-2"
          >
            <span className="text-sm font-medium text-primary truncate">{area.name}</span>
            <span className={`text-xs font-semibold rounded-full px-2 py-0.5 flex-shrink-0 ${
              area.count > 0 ? 'bg-accent/20 text-primary' : 'bg-gray-100 text-gray-400'
            }`}>
              {area.count}
            </span>
          </Link>
          {area.blog_slug && (
            <Link
              to={`/blog/${area.blog_slug}`}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-accent mt-1.5"
            >
              <Newspaper className="w-3 h-3" /> Leer artículo
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AreasPage() {
  useDocumentTitle('Barrios y localidades');

  const { data, isLoading } = useQuery({
    queryKey: ['areas'],
    queryFn: () => propertyService.areas().then((res) => res.data.data),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-primary mb-1 flex items-center gap-2">
        <MapPin className="w-6 h-6" /> Explorá por barrio
      </h1>
      <p className="text-gray-500 mb-8">
        Elegí un barrio de la Ciudad o una localidad del conurbano para ver las propiedades disponibles.
      </p>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="font-semibold text-primary mb-3">Ciudad Autónoma de Buenos Aires</h2>
            <AreaGrid areas={data.caba} />
          </section>

          <section>
            <h2 className="font-semibold text-primary mb-3">Alrededores (Gran Buenos Aires)</h2>
            <AreaGrid areas={data.gba} />
          </section>
        </div>
      )}
    </div>
  );
}
