import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import '../forms/leafletIcons';

const BUENOS_AIRES_CENTER = [-34.6037, -58.3816];

function formatPrice(price, currency) {
  const symbol = currency === 'USD' ? 'US$' : '$';
  return `${symbol} ${Number(price).toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
}

export default function PropertiesMap({ properties }) {
  const navigate = useNavigate();
  const withLocation = properties.filter((p) => p.latitude && p.longitude);
  const center = withLocation[0]
    ? [Number(withLocation[0].latitude), Number(withLocation[0].longitude)]
    : BUENOS_AIRES_CENTER;

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200 h-full">
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%', minHeight: 400 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withLocation.map((p) => (
          <Marker key={p.id} position={[Number(p.latitude), Number(p.longitude)]}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold">{formatPrice(p.price, p.currency)}</p>
                <p className="text-gray-500">{p.neighborhood ? `${p.neighborhood}, ` : ''}{p.city}</p>
                <button
                  onClick={() => navigate(`/propiedades/${p.id}`)}
                  className="text-accent font-medium mt-1"
                >
                  Ver propiedad
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
