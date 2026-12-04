"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface HomepageContent {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction: string;
  highlights: Array<{ title: string; description: string }>;
  note: string;
}

export default function HomePage() {
  const [content, setContent] = useState<HomepageContent | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/homepage", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Homepage content is unavailable.");
        return (await response.json()) as HomepageContent;
      })
      .then((data) => {
        if (active) setContent(data);
      })
      .catch(() => {
        if (active) setError("Homepage content is unavailable. Check the Redis connection.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) return <section className="page"><div className="errorState" role="alert">{error}</div></section>;
  if (!content) return <section aria-busy="true" className="page"><div className="loadingState" /></section>;

  return (
    <section className="page">
      <div className="hero">
        <div className="heroCopy">
          <p className="eyebrow">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p className="heroDescription">{content.description}</p>
          <div className="heroActions">
            <Link className="button" href="/products">{content.primaryAction}<span aria-hidden="true">↗</span></Link>
            <Link className="button buttonSecondary" href="/products/new">{content.secondaryAction}</Link>
          </div>
        </div>
        <div aria-hidden="true" className="heroArt">
          <div className="laptopIllustration">
            <div className="laptopScreen"><span>L</span></div>
            <div className="laptopBase" />
          </div>
        </div>
      </div>
      <div className="featureGrid">
        {content.highlights.map((highlight) => (
          <article className="featureCard" key={highlight.title}>
            <h2>{highlight.title}</h2>
            <p>{highlight.description}</p>
          </article>
        ))}
      </div>
      <p className="mutedText" style={{ marginTop: 18 }}>{content.note}</p>
    </section>
  );
}
