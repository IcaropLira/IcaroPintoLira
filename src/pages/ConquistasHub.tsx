import { useEffect, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AchievementCard from '../components/AchievementCard';
import AchievementFeature from '../components/AchievementFeature';
import Reveal from '../components/Reveal';
import Sparkle from '../components/Sparkle';
import { achievements, cover, featuredAchievement, participations } from '../data/achievements';
import { usePageTitle } from '../lib/usePageTitle';
import '../styles-conquistas.css';

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

export default function ConquistasHub() {
  const featured = featuredAchievement();
  const featuredPhoto = featured ? cover(featured) : undefined;
  usePageTitle('Conquistas e competições', {
    path: '/conquistas',
    description: 'Conquistas e competições de Ícaro Pinto Lira: medalha de prata na OPI 2026, finalista da OBI 2026, Maratona Nordestina, Maratona da SACC na UFCG e outras competições de programação, com fotos.',
    image: featuredPhoto?.src,
    imageAlt: featuredPhoto?.alt,
  });
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const otherAchievements = achievements.filter((a) => a.slug !== featured?.slug);
  const medals = achievements.filter((a) => a.medalha).length;
  const photoCount = [...achievements, ...participations].reduce((n, e) => n + e.fotos.length, 0);

  return (
    <div className="hub">
      <svg width="0" height="0" aria-hidden="true"><defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ee0f7f" /><stop offset=".5" stopColor="#ff8db8" /><stop offset="1" stopColor="#6b3fa0" />
        </linearGradient>
      </defs></svg>

      <div className="hub-hero">
        <div className="glow" />
        <Sparkle className="float" size={22} style={{ top: '16%', left: '6%' }} />
        <Sparkle className="float" size={16} style={{ top: '30%', left: '90%', animationDelay: '1.2s' }} />
        <div className="w hub-hero-in">
          <Link className="back" to="/">← Início</Link>
          <div className="sub up" style={{ '--d': 0 } as CSSProperties}>Conquistas</div>
          <h1 className="up" style={{ '--d': 1 } as CSSProperties}>Prêmios, medalhas <em>e competições.</em></h1>
          <p className="hub-lead up" style={{ '--d': 2 } as CSSProperties}>
            Tudo o que eu conquistei até aqui, as competições em que entrei para aprender e as pessoas que estavam do meu lado em cada uma.
          </p>
          <div className="hub-stats up" style={{ '--d': 3 } as CSSProperties}>
            <div><b>{medals}</b><span>{medals === 1 ? 'medalha' : 'medalhas'}</span></div>
            <div><b>{achievements.length + participations.length}</b><span>competições</span></div>
            <div><b>{photoCount}</b><span>fotos</span></div>
          </div>
        </div>
      </div>

      <section className="hub-sec">
        <div className="w">
          {featured && (
            <Reveal>
              <div className="k hub-k">Em destaque</div>
              <AchievementFeature item={featured} cta="Abrir a página da conquista →" />
            </Reveal>
          )}

          {otherAchievements.length > 0 && (
            <Reveal>
              <div className="hub-year"><h2>Prêmios</h2><span aria-hidden="true" /></div>
              <div className="hub-grid">
                {otherAchievements.map((a, i) => <div key={a.slug} className="st" style={delay(i)}><AchievementCard item={a} /></div>)}
              </div>
            </Reveal>
          )}

          {participations.length > 0 && (
            <Reveal>
              <div className="hub-year" id="competicoes"><h2>Competições</h2><span aria-hidden="true" /></div>
              <p className="hub-note">Nem toda competição termina em medalha. Estas foram as provas em que eu entrei para competir, treinar e aprender com quem estava do lado.</p>
              <div className="hub-grid">
                {participations.map((a, i) => <div key={a.slug} className="st" style={delay(i)}><AchievementCard item={a} /></div>)}
              </div>
            </Reveal>
          )}

          <Reveal>
            <div className="hub-next">
              <Sparkle size={26} />
              <div>
                <b>Voltaremos ainda mais fortes.</b>
                <p>“I was born not knowing and have had only a little time to change that here and there.” -Richard Feynman</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
