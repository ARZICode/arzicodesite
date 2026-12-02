import React from 'react';
import Circuit from './Circuit';
import './WhyUs.css';

const PILLARS = [
  {
    number: '01',
    title: 'Tailored Engineering',
    description:
      'Every website, mobile app, and management system is architected from the ground up around your real workflows—never bloated templates.',
  },
  {
    number: '02',
    title: 'Modern, Reliable Stack',
    description:
      'We build with proven front-end, back-end, and database technologies designed for fast load times, clean code, and long-term maintainability.',
  },
  {
    number: '03',
    title: 'Scalable Architecture',
    description:
      'Systems are structured cleanly so your platform can handle growing traffic, new features, and expanding operations without costly rewrites.',
  },
  {
    number: '04',
    title: 'Clear Communication & Delivery',
    description:
      'From initial scoping and UI polish to deployment, we keep milestones transparent and focused on measurable business outcomes.',
  },
];

export default function WhyUs() {
  return (
    <section id="why-us" className="why-us-section">
      <Circuit theme="light" />
      <div className="section-container">
        <div className="section-header" data-reveal>
          <h2>Why Choose ARZICode.lb</h2>
          <p>Precision software craftsmanship built to scale with your business.</p>
        </div>

        <div className="why-us-grid">
          {PILLARS.map((pillar, idx) => (
            <div
              className="why-us-card"
              key={pillar.number}
              data-reveal
              style={{ '--reveal-delay': `${idx * 0.08}s` }}
            >
              <span className="why-us-number">{pillar.number}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}