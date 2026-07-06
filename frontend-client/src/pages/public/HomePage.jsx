import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { homepageService } from '../../services/api';
import { useDocumentTitle } from '../../utils/useDocumentTitle';
import HeroBanner from '../../components/homepage/HeroBanner';
import InlineBanner from '../../components/homepage/InlineBanner';
import HomeSection from '../../components/homepage/HomeSection';

function DefaultHero() {
  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50 px-4 py-24">
      <div className="text-center max-w-xl">
        <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Building2 className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-primary mb-3">
          Alquilá directo con el propietario
        </h1>
        <p className="text-gray-500 mb-8">
          Sin inmobiliaria intermediaria. Publicá tu propiedad o encontrá tu próximo alquiler en Buenos Aires y alrededores.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary">Registrarme</Link>
          <Link to="/dashboard/properties/new" className="btn-outline">Publicar mi propiedad</Link>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  useDocumentTitle(null);

  const { data } = useQuery({
    queryKey: ['homepage-active'],
    queryFn: () => homepageService.active().then((res) => res.data.data),
  });

  const banners = data?.banners || [];
  const sections = data?.sections || [];
  const heroBanner = banners.find((b) => b.position === 'hero');
  const betweenBanners = banners.filter((b) => b.position === 'between_sections');

  return (
    <div className="flex-1 flex flex-col">
      {heroBanner ? <HeroBanner banner={heroBanner} /> : <DefaultHero />}

      <div className="py-12 space-y-12">
        {sections.map((section, i) => (
          <div key={section.id} className="space-y-12">
            <HomeSection section={section} />
            {betweenBanners[i] && <InlineBanner banner={betweenBanners[i]} />}
          </div>
        ))}
      </div>
    </div>
  );
}
