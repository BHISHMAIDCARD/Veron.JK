import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Star } from 'lucide-react';

interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  location: string;
  role: string;
  rating: number;
  productName: string;
  productSlug: string;
  date: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-1',
    quote:
      'The double-faced camel wool falls with a quiet weight I usually only find at twice the price. After two winters of daily commuting between London and Paris, the lapels still hold their exact architectural line.',
    author: 'Claire Moreau',
    location: 'Paris, France',
    role: 'Art Director',
    rating: 5,
    productName: 'Double-Breasted Camel Wool Coat',
    productSlug: 'double-breasted-camel-wool-coat',
    date: 'November 2026',
  },
  {
    id: 'rev-2',
    quote:
      'Finding a menswear overcoat that layers cleanly over chunky knitwear without pulling across the shoulders is rare. The Biella wool-cashmere blend feels structured yet effortless from morning meetings to dinner.',
    author: 'Henrik Lindqvist',
    location: 'Stockholm, Sweden',
    role: 'Principal Architect',
    rating: 5,
    productName: 'Tailored Charcoal Merino Overcoat',
    productSlug: 'tailored-charcoal-merino-overcoat',
    date: 'October 2026',
  },
  {
    id: 'rev-3',
    quote:
      'I ordered the noir blazer for a gallery opening and ended up wearing it three times that week. The Super 120s wool breathes indoors, never creases in a suitcase, and the corozo buttons elevate every detail.',
    author: 'Elena Rostova',
    location: 'New York, USA',
    role: 'Curator',
    rating: 5,
    productName: 'Sculpted Noir Wool Blazer',
    productSlug: 'sculpted-noir-wool-blazer',
    date: 'October 2026',
  },
  {
    id: 'rev-4',
    quote:
      'The five-gauge ribbed merino has genuine loft without feeling heavy or scratchy. Paired with the espresso pleated trousers, it has become my default studio uniform.',
    author: 'Daniel Okafor',
    location: 'London, UK',
    role: 'Industrial Designer',
    rating: 5,
    productName: 'Heavy Ribbed Merino Crewneck',
    productSlug: 'heavy-ribbed-merino-crewneck',
    date: 'September 2026',
  },
  {
    id: 'rev-5',
    quote:
      'Four-ply cashmere that genuinely softens with wear instead of pilling. Packaging arrived plastic-free in a pressed garment box within two days, and sizing matched the guide to the centimeter.',
    author: 'Sora Takahashi',
    location: 'Zurich, Switzerland',
    role: 'Editorial Stylist',
    rating: 5,
    productName: 'Ribbed Ivory Cashmere Mock-Neck',
    productSlug: 'ribbed-ivory-cashmere-mock-neck',
    date: 'November 2026',
  },
];

interface TestimonialsSectionProps {
  navigate: (path: string) => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ navigate }) => {
  return (
    <section
      aria-labelledby="client-impressions-heading"
      className="bg-white border-t border-[#E5E5E0] py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-14 border-b border-[#E5E5E0]">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.18em] text-[#5C5C56]">CLIENT IMPRESSIONS</p>
            <h2
              id="client-impressions-heading"
              className="mt-3 font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#111111]"
            >
              Worn Around the World
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#5C5C56] leading-relaxed">
              Verified feedback from clients on fabric hand-feel, proportion, and longevity across seasons.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div className="flex items-center gap-1" aria-label="Average rating 4.9 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-[#111111] text-[#111111]"
                  strokeWidth={1.25}
                />
              ))}
            </div>
            <p className="text-sm font-medium text-[#111111] tabular-nums">
              4.9 / 5.0 <span className="text-[#5C5C56] font-normal">· 1,240 verified reviews</span>
            </p>
          </div>
        </div>

        {/* 5-Review Asymmetric Editorial Grid: 2 generous lead reviews + 3 balanced companion reviews */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 lg:gap-8">
          {TESTIMONIALS.map((review, index) => {
            const isLead = index < 2;
            return (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.06, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`bg-[#F7F7F5] border border-[#E5E5E0] p-8 sm:p-9 flex flex-col justify-between gap-8 transition-colors duration-200 hover:border-[#CFCFC8] ${
                  isLead ? 'lg:col-span-3' : 'lg:col-span-2'
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Rated ${review.rating} out of 5`}
                    >
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#111111] text-[#111111]"
                          strokeWidth={1.25}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#5C5C56]">{review.date}</span>
                  </div>

                  <blockquote
                    className={`font-editorial text-[#111111] leading-[1.35] ${
                      isLead ? 'text-2xl sm:text-[26px]' : 'text-xl sm:text-[22px]'
                    }`}
                  >
                    “{review.quote}”
                  </blockquote>
                </div>

                <div className="pt-6 border-t border-[#E5E5E0] space-y-3">
                  <div>
                    <p className="text-sm font-medium text-[#111111]">{review.author}</p>
                    <p className="mt-0.5 text-xs text-[#5C5C56]">
                      {review.role} · {review.location}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/product/${review.productSlug}`)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#5C5C56] hover:text-[#111111] transition-colors cursor-pointer group"
                  >
                    <span className="underline underline-offset-4">
                      Verified purchase: {review.productName}
                    </span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
