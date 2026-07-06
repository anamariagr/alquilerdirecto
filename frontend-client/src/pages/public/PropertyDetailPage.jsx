import { useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Bed, Bath, Maximize, MapPin, Home, Calendar, CheckCircle, ChevronDown, ChevronUp, UtensilsCrossed } from 'lucide-react';
import { propertyService, propertyInquiryService } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import MapView from '../../components/properties/MapView';
import PropertyCard from '../../components/properties/PropertyCard';
import { useDocumentTitle } from '../../utils/useDocumentTitle';

const PROPERTY_TYPE_LABELS = {
  casa: 'Casa',
  departamento: 'Departamento',
  ph: 'PH',
  oficina: 'Oficina',
  local: 'Local',
  terreno: 'Terreno',
  cochera: 'Cochera',
};

const DESCRIPTION_PREVIEW_LENGTH = 320;

function formatPrice(price, currency) {
  const symbol = currency === 'USD' ? 'US$' : '$';
  return `${symbol} ${Number(price).toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
}

function Feature({ label, value }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div>
      <p className="text-gray-400 text-xs">{label}</p>
      <p className="text-primary font-medium">{value}</p>
    </div>
  );
}

export default function PropertyDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [message, setMessage] = useState('Hola, vi esta propiedad en AlquilerDirecto y quiero que me contacten. Gracias.');
  const [contactPhone, setContactPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const contactCardRef = useRef(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['property', id],
    queryFn: () => propertyService.show(id).then((res) => res.data.data),
  });

  const property = data;

  const { data: similarRaw } = useQuery({
    queryKey: ['property-similar', property?.neighborhood, id],
    queryFn: () => propertyService.index({ neighborhood: property.neighborhood, per_page: 5 }).then((res) => res.data.data),
    enabled: !!property?.neighborhood,
  });

  useDocumentTitle(property ? `${PROPERTY_TYPE_LABELS[property.property_type] || property.property_type} en ${property.neighborhood || property.city}` : 'Propiedad');

  const handleInquiry = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await propertyInquiryService.store({
        property_id: Number(id),
        message,
        contact_phone: contactPhone || undefined,
      });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo enviar la consulta.');
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-gray-400">Cargando propiedad...</div>;
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">No pudimos encontrar esta propiedad, o ya no está disponible.</p>
        <Link to="/propiedades" className="text-accent font-medium">Volver al listado</Link>
      </div>
    );
  }

  const images = property.images || [];
  const visibleImages = images.slice(0, 4);
  const extraCount = Math.max(images.length - 4, 0);

  const descriptionText = property.description || '';
  const isLongDescription = descriptionText.length > DESCRIPTION_PREVIEW_LENGTH;
  const shownDescription = !descExpanded && isLongDescription
    ? `${descriptionText.slice(0, DESCRIPTION_PREVIEW_LENGTH).trim()}…`
    : descriptionText;

  const similarProperties = (similarRaw || []).filter((p) => p.id !== property.id).slice(0, 4);

  const scrollToContact = () => contactCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 rounded-2xl overflow-hidden">
        {(visibleImages.length ? visibleImages : [null]).map((img, i) => (
          <div key={i} className={`relative bg-gray-100 aspect-square ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
            {img ? (
              <img src={img} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <Home className="w-10 h-10" />
              </div>
            )}
            {i === 3 && extraCount > 0 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">Ver {extraCount} foto{extraCount === 1 ? '' : 's'} más</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <span className="inline-block bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-1 rounded-lg mb-2">
            {PROPERTY_TYPE_LABELS[property.property_type] || property.property_type}
          </span>
          <h1 className="text-2xl font-bold text-primary mb-1">
            {formatPrice(property.price, property.currency)}
            {property.expenses ? <span className="text-base font-normal text-gray-400"> + {formatPrice(property.expenses, 'ARS')} expensas</span> : null}
          </h1>
          <p className="flex items-center gap-1 text-gray-500 mb-6">
            <MapPin className="w-4 h-4" /> {property.address}, {property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city}
          </p>

          <div className="flex flex-wrap gap-6 border-y border-gray-100 py-4 mb-6">
            <span className="flex items-center gap-2 text-gray-700"><Home className="w-5 h-5 text-gray-400" /> {property.rooms} ambientes</span>
            {property.bedrooms != null && (
              <span className="flex items-center gap-2 text-gray-700"><Bed className="w-5 h-5 text-gray-400" /> {property.bedrooms} dormitorios</span>
            )}
            <span className="flex items-center gap-2 text-gray-700"><Bath className="w-5 h-5 text-gray-400" /> {property.bathrooms} baños</span>
            {(property.covered_area_m2 || property.total_area_m2) && (
              <span className="flex items-center gap-2 text-gray-700"><Maximize className="w-5 h-5 text-gray-400" /> {property.covered_area_m2 || property.total_area_m2} m²</span>
            )}
            {property.age != null && (
              <span className="flex items-center gap-2 text-gray-700"><Calendar className="w-5 h-5 text-gray-400" /> {property.age} años</span>
            )}
            {property.has_kitchen && (
              <span className="flex items-center gap-2 text-gray-700"><UtensilsCrossed className="w-5 h-5 text-gray-400" /> Cocina</span>
            )}
          </div>

          {property.amenities?.length > 0 && (
            <div className="mb-6">
              <h2 className="font-semibold text-primary mb-2">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span key={a} className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">{a}</span>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <h2 className="font-semibold text-primary mb-2">Descripción</h2>
            {descriptionText ? (
              <>
                <p className="text-gray-600 whitespace-pre-line">{shownDescription}</p>
                {isLongDescription && (
                  <button
                    type="button"
                    onClick={() => setDescExpanded((v) => !v)}
                    className="mt-2 text-accent font-medium text-sm flex items-center gap-1"
                  >
                    {descExpanded ? 'Leer menos' : 'Leer descripción completa'}
                    {descExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                )}
                <p className="text-xs text-gray-400 mt-4">
                  Las superficies, medidas y expensas son aproximadas e informadas por quien publica el aviso.
                </p>
              </>
            ) : (
              <p className="text-gray-400 text-sm">El propietario todavía no cargó una descripción para esta propiedad.</p>
            )}
            <button type="button" onClick={scrollToContact} className="btn-outline mt-4 text-sm">
              Pedir más datos al propietario
            </button>
          </div>

          {property.latitude && property.longitude && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-primary">Ubicación</h2>
                <button type="button" onClick={() => setMapExpanded((v) => !v)} className="text-accent text-sm font-medium">
                  {mapExpanded ? 'Achicar mapa' : 'Ampliar mapa'}
                </button>
              </div>
              <MapView latitude={property.latitude} longitude={property.longitude} height={mapExpanded ? 440 : 240} />
            </div>
          )}

          <div className="mb-6">
            <h2 className="font-semibold text-primary mb-3">Características</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-4 text-sm">
              <Feature label="Ambientes" value={property.rooms} />
              <Feature label="Dormitorios" value={property.bedrooms} />
              <Feature label="Baños" value={property.bathrooms} />
              <Feature label="Sup. cubierta" value={property.covered_area_m2 ? `${property.covered_area_m2} m²` : null} />
              <Feature label="Sup. total" value={property.total_area_m2 ? `${property.total_area_m2} m²` : null} />
              <Feature label="Antigüedad" value={property.age != null ? `${property.age} años` : null} />
              <Feature label="Cocina" value={property.has_kitchen ? 'Sí' : 'No'} />
              <Feature label="Expensas" value={property.expenses ? formatPrice(property.expenses, 'ARS') : null} />
            </div>
          </div>
        </div>

        <div>
          <div ref={contactCardRef} className="card sticky top-24">
            <h2 className="font-semibold text-primary mb-1">Contactá al propietario</h2>
            <p className="text-sm text-gray-400 mb-4">Publicado por <span className="font-medium text-gray-600">{property.owner?.name}</span></p>

            {property.owner_id === user?.id ? (
              <p className="text-sm text-gray-500">Esta es tu propiedad.</p>
            ) : sent ? (
              <div className="text-center py-2">
                <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="font-medium text-primary">¡Consulta enviada!</p>
                <p className="text-sm text-gray-500 mt-1">
                  El propietario te va a responder por{' '}
                  <Link to="/dashboard/messages" className="text-accent font-medium">mensajes</Link>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInquiry} className="space-y-3">
                <textarea
                  required
                  rows={4}
                  placeholder="Hola, estoy interesado/a en esta propiedad..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="input-field text-sm"
                />
                <input
                  placeholder="Tu teléfono (opcional)"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="input-field text-sm"
                />
                <button type="submit" disabled={sending} className="btn-primary w-full disabled:opacity-50">
                  {sending ? 'Enviando...' : 'Quiero alquilar esta propiedad'}
                </button>
                <p className="text-xs text-gray-400 text-center">
                  Tu consulta se envía por mensajería interna de AlquilerDirecto.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      {similarProperties.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between mb-4 gap-4">
            <h2 className="text-lg font-bold text-primary">
              {PROPERTY_TYPE_LABELS[property.property_type] || 'Propiedades'}s similares en {property.neighborhood || property.city}
            </h2>
            <Link
              to={`/propiedades?neighborhood=${encodeURIComponent(property.neighborhood || '')}`}
              className="text-accent text-sm font-medium whitespace-nowrap"
            >
              Ver más propiedades similares
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
