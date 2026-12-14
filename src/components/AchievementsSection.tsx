import { Link } from 'react-router-dom';
import { cover, eventHref, featuredAchievement, participations } from '../data/achievements';
import AchievementFeature from './AchievementFeature';
import Reveal from './Reveal';
import '../styles-conquistas.css';

/** Seção "Conquistas" da Home: a conquista em destaque aparece grande e as outras competições logo abaixo. */
export default function AchievementsSection() {
  const main = featuredAchievement();
  if (!main) return null;
  return (
    <section id="conquistas">
      <div className="w">
        <Reveal>
          <div className="k">01 — conquistas</div>
          <h2>Prêmios e <em>medalhas.</em></h2>
          <p className="lead">Competições, premiações e marcos que eu quero lembrar, e as pessoas que estavam comigo em cada um.</p>
          <AchievementFeature item={main} />

          {participations.length > 0 && (
            <div className="ach-comps">
              <div className="ach-comps-h">
                <h3>Outras competições</h3>
                <Link to="/conquistas#competicoes">Ver todas →</Link>
              </div>
              <ul>
                {participations.map((e) => {
                  const photo = cover(e);
                  const href = eventHref(e);
                  const body = (
                    <>
                      <span className="ach-comp-img">
                        {photo ? <img src={photo.src} width={photo.w} height={photo.h} loading="lazy" alt={photo.alt} /> : <i aria-hidden="true">{e.sigla}</i>}
                      </span>
                      <span className="ach-comp-txt"><b>{e.titulo}</b><small>{e.resultado} · {e.dataLabel}</small></span>
                    </>
                  );
                  return <li key={e.slug}>{href ? <Link to={href}>{body}</Link> : <div>{body}</div>}</li>;
                })}
              </ul>
            </div>
          )}

          <div className="ach-all">
            <Link className="btn" to="/conquistas">Ver todas as conquistas →</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
