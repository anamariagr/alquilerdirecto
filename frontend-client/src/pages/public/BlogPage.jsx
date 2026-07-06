import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Newspaper, MapPin } from 'lucide-react';
import { blogService } from '../../services/api';
import { useDocumentTitle } from '../../utils/useDocumentTitle';

export default function BlogPage() {
  useDocumentTitle('Blog de barrios');
  const [searchParams] = useSearchParams();
  const neighborhood = searchParams.get('neighborhood') || undefined;

  const { data, isLoading } = useQuery({
    queryKey: ['blog', neighborhood],
    queryFn: () => blogService.index({ neighborhood }).then((res) => res.data),
  });

  const posts = data?.data || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-primary mb-1 flex items-center gap-2">
        <Newspaper className="w-6 h-6" /> Blog de barrios
      </h1>
      <p className="text-gray-500 mb-8">
        Conocé cómo es vivir en cada zona antes de alquilar. Se genera automáticamente cuando se publica la primera propiedad de un barrio.
      </p>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : posts.length === 0 ? (
        <div className="card text-center py-12">
          <Newspaper className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Todavía no hay artículos publicados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              <div className="aspect-[16/9] bg-gray-100">
                {post.cover_image ? (
                  <img src={post.cover_image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Newspaper className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="p-5">
                {post.neighborhood && (
                  <p className="flex items-center gap-1 text-xs font-medium text-accent mb-2">
                    <MapPin className="w-3.5 h-3.5" /> {post.neighborhood}
                  </p>
                )}
                <h2 className="font-semibold text-primary mb-1">{post.title}</h2>
                <p className="text-sm text-gray-500">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
