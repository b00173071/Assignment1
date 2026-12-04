"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface HomepageContent {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction: string;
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
        if (active) {
          setError("Homepage content is unavailable. Check the Redis connection.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <section className="page">
        <div className="errorState" role="alert">{error}</div>
      </section>
    );
  }

  if (!content) {
    return <section className="page"><p>Loading...</p></section>;
  }

  return (
    <section className="page">
      <div className="hero">
        <div className="heroCopy">
          <p className="eyebrow">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p className="heroDescription">{content.description}</p>
          <div className="heroActions">
            <Link className="button" href="/products">
              {content.primaryAction}
            </Link>
            <Link className="button buttonSecondary" href="/products/new">
              {content.secondaryAction}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
