import { Link } from 'react-router-dom';
import { cover, NEWTON_QUOTE, type CompetitionEvent } from '../data/achievements';
import Medal from './Medal';
import '../styles-conquistas.css';

/** Cartão grande de destaque, usado na Home e no topo do hub de conquistas. */
export default function AchievementFeature({ item, cta = 'Ver a conquista →' }: { item: CompetitionEvent; cta?: string }) {
  const photo = cover(item);
  return (
    <Link className="ach-feature" to={`/conquistas/${item.slug}`}>
      <div className="ach-photo">
        {photo && <img src={photo.src} width={photo.w} height={photo.h} loading="lazy" alt={photo.alt} />}
      </div>
      <div className="ach-body">
        {item.medalha === 'prata' && <Medal className="ach-medal" size={84} />}
        {item.badge && <span className="badge ach-badge">{item.badge}</span>}
        <h3>{item.titulo}</h3>
        <p>{item.resumo}</p>
        <div className="tags">{item.tags.map((t) => <span key={t}>{t}</span>)}</div>
        {item.slug === 'opi-2026' && <blockquote className="ach-mini-quote">“{NEWTON_QUOTE}”<cite>Isaac Newton</cite></blockquote>}
        <span className="btn p ach-go">{cta}</span>
      </div>
    </Link>
  );
}
