import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WhyUs from './components/WhyUs';
import Services from './components/Services';
import CaseStudies from './components/CaseStudies';
import Reviews from './components/Reviews';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(window.location.hash === '#admin');
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('arzicode_token'));
  const mainRef = useRef(null);

  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminRoute(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mainEl = mainRef.current;

    let rafId = 0;
    const updateScrollVars = () => {
      rafId = 0;
      if (!mainEl || prefersReduced) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      mainEl.style.setProperty('--scroll-progress', progress.toFixed(4));
      mainEl.style.setProperty('--scroll-y', `${Math.round(window.scrollY)}px`);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollVars);
      }
    };

    updateScrollVars();
    window.addEventListener('scroll', onScroll, { passive: true });

    const targets = mainEl ? Array.from(mainEl.querySelectorAll('[data-reveal]')) : [];
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );

      targets.forEach((el) => observer.observe(el));

      const mutObserver = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
          m.addedNodes.forEach((node) => {
            if (node.nodeType === 1) {
              if (node.matches?.('[data-reveal]')) {
                observer.observe(node);
              }
              node.querySelectorAll?.('[data-reveal]').forEach((child) => observer.observe(child));
            }
          });
        });
      });

      if (mainEl) {
        mutObserver.observe(mainEl, { childList: true, subtree: true });
      }

      return () => {
        window.removeEventListener('scroll', onScroll);
        if (rafId) cancelAnimationFrame(rafId);
        observer.disconnect();
        mutObserver.disconnect();
      };
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isAdminRoute]);

  if (isAdminRoute) {
    if (!isAuthenticated) {
      return (
        <>
          <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />
          <Analytics />
        </>
      );
    }
    return (
      <>
        <AdminDashboard
          onLogout={() => {
            localStorage.removeItem('arzicode_token');
            setIsAuthenticated(false);
            window.location.hash = '';
          }}
        />
        <Analytics />
      </>
    );
  }

  return (
    <div className="app">
      <Navbar />
      <main ref={mainRef}>
        <Hero />
        <WhyUs />
        <Services />
        <CaseStudies />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <Analytics />
    </div>
  );
}