import { Link } from 'react-router-dom';
import { useSiteStore } from '../../stores/siteStore';

export default function Footer() {
  const { logoUrl, siteName } = useSiteStore();
  return (
    <footer className="bg-primary text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              {logoUrl ? (
                <img src={logoUrl} alt={siteName} className="h-10 max-w-[160px] object-contain brightness-0 invert" />
              ) : (
                <>
                  <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-bold text-lg">A</span>
                  </div>
                  <span className="font-bold text-xl text-white">{siteName}</span>
                </>
              )}
            </div>
            <p className="text-gray-400 text-sm">
              Alquilá directo con el propietario, sin inmobiliaria intermediaria.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Explorar</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/propiedades" className="hover:text-accent transition-colors">Propiedades en alquiler</Link></li>
              <li><Link to="/dashboard/properties/new" className="hover:text-accent transition-colors">Publicar mi propiedad</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/terminos" className="hover:text-accent transition-colors">Términos</Link></li>
              <li><Link to="/privacidad" className="hover:text-accent transition-colors">Privacidad</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} {siteName}. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
