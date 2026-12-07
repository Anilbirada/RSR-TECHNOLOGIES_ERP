import React from 'react';

export const FEATURE_CARDS_DATA = [
  {
    id: 'card-automation',
    title: 'Full-Stack & Cloud',
    tagline: 'Scalable enterprise software & APIs.',
    badge: 'CLOUD / MICROSERVICES',
    image: '/images/tech/cloud-infrastructure.svg',
    accent: '#38BDF8',
    delay: '0.1s',
    floatClass: 'float-slow-1'
  },
  {
    id: 'card-engineering',
    title: 'Generative AI & ML',
    tagline: 'Neural networks & LLM workflows.',
    badge: 'AI / DEEP LEARNING',
    image: '/images/tech/ai-neural-network.svg',
    accent: '#A855F7',
    delay: '0.25s',
    floatClass: 'float-slow-2'
  },
  {
    id: 'card-ai',
    title: 'Data & Cybersecurity',
    tagline: 'Zero-trust security & real-time BI.',
    badge: 'ANALYTICS & SECURITY',
    image: '/images/tech/data-analytics.svg',
    accent: '#34D399',
    delay: '0.4s',
    floatClass: 'float-slow-3'
  }
];

export default function IndustrialFeatureCard({
  title,
  tagline,
  badge,
  image,
  accent = '#38BDF8',
  delay = '0s',
  floatClass = 'float-slow-1'
}) {
  return (
    <div
      className={`industrial-feature-card ${floatClass}`}
      style={{
        animationDelay: delay
      }}
    >
      <div className="feature-card-thumb-wrap">
        <img src={image} alt={title} className="feature-card-thumb" loading="lazy" />
        <div
          className="feature-card-thumb-glow"
          style={{ background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)` }}
        />
      </div>
      <div className="feature-card-body">
        <div className="feature-card-badge" style={{ color: accent, borderColor: `${accent}40` }}>
          <span className="badge-pulse-dot" style={{ backgroundColor: accent }} />
          {badge}
        </div>
        <h4 className="feature-card-title">{title}</h4>
        <p className="feature-card-desc">{tagline}</p>
      </div>
    </div>
  );
}

export function IndustrialFeatureCardGroup({ cards = FEATURE_CARDS_DATA }) {
  return (
    <div className="industrial-feature-cards-grid">
      {cards.map((c) => (
        <IndustrialFeatureCard key={c.id} {...c} />
      ))}
    </div>
  );
}
