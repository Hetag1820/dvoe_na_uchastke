import React, { useEffect, useRef, useState } from 'react';
import { brand, services, steps, beforeAfter, photos } from './data.js';
import { Backdrop, Rings } from './art.jsx';

/* ---------- hooks ---------- */

// Feeds scroll position to CSS so the fixed background can drift slower than the page
function useParallax() {
  useEffect(() => {
    const root = document.documentElement;
    const touch = window.matchMedia('(hover: none)').matches; // phones: parallax off
    let raf = 0;
    let wasScrolled = null;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (!touch) root.style.setProperty('--sy', String(y));
      const now = y > 24;
      if (now !== wasScrolled) {
        wasScrolled = now;
        root.classList.toggle('scrolled', now);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('in');
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={'reveal ' + className} style={{ transitionDelay: delay + 'ms' }} {...rest}>
      {children}
    </Tag>
  );
}

/* ---------- small pieces ---------- */

function Photo({ src, alt, label }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="ph-empty">
        <span>{label || 'Здесь будет фото'}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

function BeforeAfter({ item }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="ba" style={{ '--pos': pos + '%' }}>
      <div className="ba-layer">
        <Photo src={item.after} alt={item.title + ' — после'} label="Фото «после»" />
      </div>
      <div className="ba-layer ba-top">
        <Photo src={item.before} alt={item.title + ' — до'} label="Фото «до»" />
      </div>
      <span className="ba-tag left">До</span>
      <span className="ba-tag right">После</span>
      <span className="ba-line" aria-hidden="true">
        <i />
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Сравнить до и после"
      />
    </div>
  );
}

function Header() {
  return (
    <header className="top">
      <a className="logo" href="#top" aria-label={brand.name}>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="5" />
          <circle cx="16" cy="16" r="10" />
          <circle cx="16" cy="16" r="14.5" />
        </svg>
        {brand.name}
      </a>
      <nav aria-label="Разделы">
        <a href="#services">Услуги</a>
        <a href="#how">Как работаем</a>
        <a href="#works">Работы</a>
        <a href="#contacts">Контакты</a>
      </nav>
      <a className="btn small" href={'tel:' + brand.phoneTel}>
        {brand.phoneDisplay}
      </a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-inner">
        <Rings />
        <div className="hero-text">
          <h1>
            Двое на<br />участке
          </h1>
          <p className="hero-lead">
            Спилим дерево, распилим на дрова, скосим траву, вывезем мусор. {brand.area}.
          </p>
          <div className="actions">
            <a className="btn" href={'tel:' + brand.phoneTel}>
              Позвонить
            </a>
            <a className="btn ghost" href={brand.whatsapp} target="_blank" rel="noreferrer">
              Написать в WhatsApp
            </a>
          </div>
          <ul className="facts">
            <li>Выезд бесплатно</li>
            <li>Цену называем до работы</li>
            <li>Оплата после</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="sheet" id="services">
      <Reveal as="h2">Чем занимаемся</Reveal>
      <div className="cards">
        {services.map((s, i) => (
          <Reveal as="article" className="card" key={s.id} delay={i * 120}>
            <h3>{s.title}</h3>
            <p className="card-lead">{s.lead}</p>
            <ul className="checks">
              {s.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
            <div className="price">
              <strong>{s.price}</strong> <span>{s.priceUnit}</span>
              <p>{s.priceNote}</p>
            </div>
            <p className="hint">{s.hint}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function How() {
  return (
    <section className="sheet" id="how">
      <Reveal as="h2">Как работаем</Reveal>
      <ol className="steps">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 100}>
            <span className="step-n">{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

function Works() {
  return (
    <section className="sheet" id="works">
      <Reveal as="h2">Наши работы</Reveal>
      {beforeAfter.map((b) => (
        <Reveal key={b.title} className="ba-wrap">
          <BeforeAfter item={b} />
          <p className="caption">{b.title}. Потяните ползунок, чтобы сравнить.</p>
        </Reveal>
      ))}
      <div className="grid">
        {photos.map((p, i) => (
          <Reveal as="figure" key={p.src} delay={(i % 3) * 90}>
            <Photo src={p.src} alt={p.caption} />
            <figcaption>{p.caption}</figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Contacts() {
  return (
    <section className="sheet contacts" id="contacts">
      <Reveal as="h2">Позвоните или напишите</Reveal>
      <Reveal as="p" className="contacts-lead">
        Пришлите фото дерева или участка — назовём цену сразу. Работаем: {brand.area}.
      </Reveal>
      <Reveal>
        <a className="phone" href={'tel:' + brand.phoneTel}>
          {brand.phoneDisplay}
        </a>
      </Reveal>
      <Reveal className="actions center">
        <a className="btn" href={'tel:' + brand.phoneTel}>
          Позвонить
        </a>
        <a className="btn ghost" href={brand.whatsapp} target="_blank" rel="noreferrer">
          Написать в WhatsApp
        </a>
      </Reveal>
    </section>
  );
}

export default function App() {
  useParallax();
  return (
    <>
      <Backdrop />
      <Header />
      <main>
        <Hero />
        <Services />
        <How />
        <Works />
        <Contacts />
      </main>
      <footer className="foot">
        © {new Date().getFullYear()} {brand.name}. {brand.area}.
      </footer>
    </>
  );
}
