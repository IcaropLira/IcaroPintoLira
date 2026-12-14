import { Link, useParams } from 'react-router-dom';
import { cover, getEvent } from '../data/achievements';
import { usePageTitle } from '../lib/usePageTitle';
import EventPage from './EventPage';
import OpiPage from './OpiPage';

export default function ConquistaPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const event = getEvent(slug);
  const found = event && event.pagina !== 'nenhuma';
  const photo = event ? cover(event) : undefined;
  usePageTitle(found ? event.titulo : 'Conquista não encontrada', found ? {
    path: `/conquistas/${slug}`,
    description: event.descricaoSeo,
    image: photo?.src,
    imageAlt: photo?.alt,
  } : { path: `/conquistas/${slug}`, noindex: true });

  if (!found) return <div className="w proj"><h1>Conquista não encontrada</h1><Link to="/conquistas">Ver todas as conquistas</Link></div>;
  if (event.pagina === 'propria' && event.slug === 'opi-2026') return <OpiPage event={event} />;
  return <EventPage event={event} />;
}
