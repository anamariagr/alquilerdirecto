import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Home, ArrowLeft } from 'lucide-react';
import { blogService } from '../../services/api';
import { useDocumentTitle } from '../../utils/useDocumentTitle';

export default function BlogPostPage() {
  const { slug } = useParams();

  const { data: post, isLoading, error } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: () => blogService.show(slug).then((res) => res.data.data),
  });

  useDocumentTitle(post?.title || 'Blog');

  if (isLoading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">Cargando artículo...</div>;
  }

  if (error || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">No encontramos este artículo.</p>
        <Link to="/blog" className="text-accent font-medium">Volver al blog</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/blog" className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" /> Volver al blog
      </Link>

      <div className="aspect-[16/9] bg-gray-100 rounded-2xl overflow-hidden mb-6">
        {post.cover_image ? (
          <img src={post.cover_image} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <Home className="w-12 h-12" />
          </div>
        )}
      </div>

      {post.neighborhood && (
        <p className="flex items-center gap-1 text-sm font-medium text-accent mb-2">
          <MapPin className="w-4 h-4" /> {post.neighborhood}{post.city ? `, ${post.city}` : ''}
        </p>
      )}

      <h1 className="text-2xl font-bold text-primary mb-4">{post.title}</h1>

      <div className="prose text-gray-700 whitespace-pre-line leading-relaxed">
        {post.content}
      </div>

      {post.neighborhood && (
        <Link
          to={`/propiedades?neighborhood=${encodeURIComponent(post.neighborhood)}`}
          className="btn-primary inline-block mt-8"
        >
          Ver propiedades en {post.neighborhood}
        </Link>
      )}
    </div>
  );
}
