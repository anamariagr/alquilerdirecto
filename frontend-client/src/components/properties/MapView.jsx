import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import '../forms/leafletIcons';

export default function MapView({ latitude, longitude, height = 280 }) {
  if (!latitude || !longitude) return null;

  const position = [Number(latitude), Number(longitude)];

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height }}>
      <MapContainer center={position} zoom={15} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} />
      </MapContainer>
    </div>
  );
}
