import { Link } from 'react-router-dom';
import { cover, eventHref, MEDAL_NAMES, type CompetitionEvent } from '../data/achievements';
import '../styles-conquistas.css';

/** Cartão de uma conquista ou competição na grade do hub. Sem página própria, vira um cartão simples. */
export default function AchievementCard({ item }: { item: CompetitionEvent }) {
  const photo = cover(item);
  const href = eventHref(item);
  const inner = (
    <>
      <div className={`hub-card-img${photo ? '' : ' empty'}`}>
        {photo
          ? <img src={photo.src} width={photo.w} height={photo.h} loading="lazy" alt={photo.alt} />
          : <span className="hub-card-sigla" aria-hidden="true">{item.sigla}</span>}
        {item.medalha
          ? <span className={`hub-medal ${item.medalha}`}>{MEDAL_NAMES[item.medalha]}</span>
          : <span className="hub-medal part">{item.resultado}</span>}
        {item.fotos.length > 1 && <span className="hub-count">{item.fotos.length} fotos</span>}
      </div>
      <div className="hub-card-body">
        <div className="hub-meta"><span>{item.equipe ? item.equipe.nome : item.organizacao}</span><span>{item.dataLabel}</span></div>
        <h3>{item.titulo}</h3>
        <p>{item.resumo}</p>
        <div className="tags">{item.tags.slice(0, 3).map((t) => <span key={t}>{t}</span>)}</div>
        {href && <span className="hub-more">Ver as fotos →</span>}
      </div>
    </>
  );
  return href
    ? <Link className="hub-card" to={href}>{inner}</Link>
    : <article className="hub-card static">{inner}</article>;
}
