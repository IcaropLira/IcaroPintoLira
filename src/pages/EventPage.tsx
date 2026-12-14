import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import Lightbox from '../components/Lightbox';
import Reveal from '../components/Reveal';
import Sparkle from '../components/Sparkle';
import { cover, eventHref, participations, type CompetitionEvent } from '../data/achievements';
import '../styles-conquistas.css';

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

/** Página gerada para uma competição: abertura com a foto de capa, ficha e galeria. */
export default function EventPage({ event: e }: { event: CompetitionEvent }) {
  const [open, setOpen] = useState<number | null>(null);
  const main = cover(e);
  const others = participations.filter((o) => o.slug !== e.slug && eventHref(o));
  const facts = [
    { k: 'Resultado', v: e.resultado },
    e.nivel && { k: 'Modalidade', v: e.nivel },
    e.equipe && { k: 'Equipe', v: e.equipe.membros ? `${e.equipe.nome}: ${e.equipe.membros.join(', ')}` : e.equipe.nome },
    e.local && { k: 'Local', v: e.local },
    { k: 'Quando', v: e.dataLabel },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <article className="opi ev">
      <svg width="0" height="0" aria-hidden="true"><defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ee0f7f" /><stop offset=".5" stopColor="#ff8db8" /><stop offset="1" stopColor="#6b3fa0" />
        </linearGradient>
      </defs></svg>

      <div className="opi-hero">
        <div className="glow" />
        <Sparkle className="float" size={20} style={{ top: '12%', left: '5%' }} />
        <Sparkle className="float" size={14} style={{ top: '16%', left: '92%', animationDelay: '.8s' }} />
        <div className="w opi-hero-in">
          <div className="opi-copy">
            <Link className="back" to="/conquistas#competicoes">← Todas as competições</Link>
            <div className="sub up" style={{ '--d': 0 } as CSSProperties}>{e.sigla} · {e.dataLabel}</div>
            <h1 className="up" style={{ '--d': 1 } as CSSProperties}>{e.titulo}</h1>
            <p className="opi-lead up" style={{ '--d': 2 } as CSSProperties}>{e.resumo}</p>
            <dl className="ev-facts up" style={{ '--d': 3 } as CSSProperties}>
              {facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}
            </dl>
            {e.links.length > 0 && (
              <div className="btns up" style={{ '--d': 4 } as CSSProperties}>
                {e.links.map((l, i) => <a key={l.href} className={`btn${i === 0 ? ' p' : ''}`} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}
              </div>
            )}
          </div>
          {main && (
            <div className="opi-main up" style={{ '--d': 2 } as CSSProperties}>
              <button type="button" className="opi-main-btn ev-main" onClick={() => setOpen(0)} aria-label={`Ampliar: ${main.legenda}`}>
                <img src={main.src} width={main.w} height={main.h} fetchPriority="high" alt={main.alt} style={{ aspectRatio: `${main.w} / ${main.h}` }} />
              </button>
              <span className="opi-chip">{e.resultado}</span>
            </div>
          )}
        </div>
      </div>

      {e.fotos.length > 0 && (
        <section className="opi-sec">
          <div className="w">
            <Reveal>
              <div className="k">Galeria</div>
              <h2>O dia, <em>em fotos.</em></h2>
              <p className="lead">Clique em uma foto para ampliar. Dá para trocar de foto com as setas do teclado.</p>
              <div className="opi-gallery">
                {e.fotos.map((p, i) => (
                  <figure key={p.src} className="st" style={{ ...delay(i), '--ar': (p.w / p.h).toFixed(3) } as CSSProperties}>
                    <button type="button" onClick={() => setOpen(i)} aria-label={`Ampliar: ${p.legenda}`}>
                      <img src={p.src} width={p.w} height={p.h} loading="lazy" alt={p.alt} />
                    </button>
                    <figcaption>{p.legenda}</figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="opi-sec ev-more">
          <div className="w">
            <div className="k">Outras competições</div>
            <div className="btns">
              {others.map((o) => <Link key={o.slug} className="btn" to={eventHref(o)!}>{o.titulo} →</Link>)}
              <Link className="btn p" to="/conquistas">Todas as conquistas</Link>
            </div>
          </div>
        </section>
      )}

      <Lightbox photos={e.fotos} index={open} onChange={setOpen} />
    </article>
  );
}
