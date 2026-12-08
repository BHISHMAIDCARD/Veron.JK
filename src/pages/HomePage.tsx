import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { IMAGES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { TestimonialsSection } from '../components/TestimonialsSection';

interface HomePageProps {
  navigate: (path: string) => void;
}

type ShowcaseTab = 'featured' | 'new' | 'trending' | 'women' | 'men';

const CAMPAIGN_VIDEO_SRC = '/videos/veron-aw26-film.mp4';

export const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  const { products } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (prefersReduced) {
      videoEl.pause();
      setIsPlaying(false);
      return;
    }

    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  const togglePlayback = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      void videoEl.play();
      setIsPlaying(true);
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const videoEl = videoRef.current;
    if (!videoEl || !videoEl.duration) return;
    setVideoProgress(videoEl.currentTime / videoEl.duration);
  };

  const showcasedProducts = useMemo(() => {
    switch (activeTab) {
      case 'new':
        return products.filter((p) => p.isNewArrival).slice(0, 4);
      case 'trending':
        return products.filter((p) => p.isTrending).slice(0, 4);
      case 'women':
        return products.filter((p) => p.category === 'women').slice(0, 4);
      case 'men':
        return products.filter((p) => p.category === 'men').slice(0, 4);
      case 'featured':
      default:
        return products.filter((p) => p.isFeatured).slice(0, 4);
    }
  }, [activeTab, products]);

  const tabOptions: { key: ShowcaseTab; label: string }[] = [
    { key: 'featured', label: 'Featured' },
    { key: 'new', label: 'New Arrivals' },
    { key: 'trending', label: 'Trending' },
    { key: 'women', label: 'Women' },
    { key: 'men', label: 'Men' },
  ];

  return (
    <div className="bg-[#F7F7F5] text-[#111111]">
      {/* 1. Full-Width Fashion Campaign Video Hero */}
      <section
        aria-label="Autumn Winter 2026 Campaign Film"
        className="relative h-[92vh] min-h-[640px] max-h-[980px] w-full overflow-hidden bg-[#141413]"
      >
        {!videoFailed ? (
          <video
            ref={videoRef}
            src={CAMPAIGN_VIDEO_SRC}
            poster={IMAGES.heroAtelier}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
          />
        ) : (
          <ResilientImage
            src={IMAGES.heroAtelier}
            alt="VÉRON Autumn Winter 2026 Campaign"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        {/* Measured Editorial Scrim for Crisp WCAG AA Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/35"
        />

        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 pb-14 sm:pb-20 pt-28 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl text-white"
          >
            <p className="text-xs sm:text-[13px] tracking-[0.2em] text-white/80">
              AUTUMN / WINTER 2026 CAMPAIGN FILM
            </p>
            <h1 className="mt-4 font-editorial text-5xl sm:text-6xl lg:text-[76px] font-normal leading-[1.02] tracking-[-0.015em]">
              Architectural Form in Motion
            </h1>
            <p className="mt-5 text-sm sm:text-base text-white/85 max-w-lg leading-relaxed">
              Double-faced virgin wool outerwear, sculptural monochrome tailoring, and five-gauge cashmere crafted for quiet longevity.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="py-4 px-8 bg-white text-[#111111] text-xs font-medium tracking-[0.16em] hover:bg-[#ECEAE4] transition-colors duration-200 inline-flex items-center gap-3 cursor-pointer"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => navigate('/women')}
                className="text-xs tracking-[0.14em] text-white/90 hover:text-white underline underline-offset-8 transition-colors cursor-pointer"
              >
                SHOP WOMEN
              </button>

              <button
                type="button"
                onClick={() => navigate('/men')}
                className="text-xs tracking-[0.14em] text-white/90 hover:text-white underline underline-offset-8 transition-colors cursor-pointer"
              >
                SHOP MEN
              </button>
            </div>
          </motion.div>

          {/* Bottom Editorial Film Control Bar */}
          <div className="mt-12 pt-6 border-t border-white/20 flex items-center justify-between gap-6 text-white">
            <div className="flex items-center gap-4 min-w-0">
              {!videoFailed && (
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={isPlaying ? 'Pause campaign film' : 'Play campaign film'}
                  className="h-9 px-3.5 border border-white/35 bg-black/25 backdrop-blur-sm hover:bg-white hover:text-[#111111] transition-colors duration-200 inline-flex items-center gap-2 text-xs tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>PAUSE FILM</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>PLAY FILM</span>
                    </>
                  )}
                </button>
              )}

              <div className="hidden sm:flex items-center gap-3 w-44">
                <div className="h-[1.5px] flex-1 bg-white/25 overflow-hidden">
                  <div
                    className="h-full bg-white origin-left transition-transform duration-150"
                    style={{ transform: `scaleX(${Math.max(videoProgress, 0.04)})` }}
                  />
                </div>
                <span className="text-[11px] text-white/75 tracking-[0.12em] whitespace-nowrap">
                  PARIS · BIELLA
                </span>
              </div>
            </div>

            <span className="text-xs text-white/75 tracking-[0.06em] text-right">
              Complimentary express courier on orders above $250
            </span>
          </div>
        </div>
      </section>

      {/* 2. Category Highlights — Women & Men Editorial Split */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-24 lg:py-32">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs tracking-[0.18em] text-[#5C5C56]">CATEGORY HIGHLIGHTS</p>
            <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium">
              Two Disciplines, One Silhouette
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="text-xs tracking-[0.14em] text-[#111111] hover:text-[#8C6B4F] inline-flex items-center gap-2 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <span>VIEW FULL ARCHIVE</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => navigate('/women')}
            className="group relative aspect-[4/5] w-full overflow-hidden bg-[#ECEAE4] text-left cursor-pointer"
          >
            <ResilientImage
              src={IMAGES.womenCamelCoat}
              alt="Women's Autumn Winter Collection"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-8 sm:p-11 text-white flex items-end justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.18em] text-white/75">WOMEN</p>
                <h3 className="mt-2 font-editorial text-3xl sm:text-4xl font-normal">
                  Outerwear & Fluid Tailoring
                </h3>
              </div>
              <span className="h-11 w-11 border border-white/40 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-[#111111] transition-colors duration-200">
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </span>
            </div>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => navigate('/men')}
            className="group relative aspect-[4/5] w-full overflow-hidden bg-[#ECEAE4] text-left cursor-pointer"
          >
            <ResilientImage
              src={IMAGES.menCharcoalOvercoat}
              alt="Men's Autumn Winter Collection"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-8 sm:p-11 text-white flex items-end justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.18em] text-white/75">MEN</p>
                <h3 className="mt-2 font-editorial text-3xl sm:text-4xl font-normal">
                  Structured Wool & Merino
                </h3>
              </div>
              <span className="h-11 w-11 border border-white/40 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-[#111111] transition-colors duration-200">
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </span>
            </div>
          </motion.button>
        </div>
      </section>

      {/* 3. Featured Products, New Arrivals & Trending Showcase */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-16 lg:py-24 border-t border-[#E5E5E0]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs tracking-[0.18em] text-[#5C5C56]">SEASONAL CURATION</p>
            <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium">
              Selected Pieces
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter showcased garments"
            className="flex items-center gap-1 p-1 bg-[#ECEBE6] self-start lg:self-auto overflow-x-auto max-w-full"
          >
            {tabOptions.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-xs tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-white text-[#111111] font-medium'
                    : 'text-[#5C5C56] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-14"
        >
          {showcasedProducts.map((product) => (
            <ProductCard key={product.id} product={product} navigate={navigate} />
          ))}
        </motion.div>

        <div className="mt-16 text-center">
          <button
            type="button"
            onClick={() =>
              navigate(
                activeTab === 'women' ? '/women' : activeTab === 'men' ? '/men' : '/collections'
              )
            }
            className="py-4 px-9 border border-[#111111] text-[#111111] text-xs font-medium tracking-[0.14em] hover:bg-[#111111] hover:text-white transition-colors duration-200 cursor-pointer"
          >
            SHOP ALL {activeTab === 'women' ? 'WOMEN' : activeTab === 'men' ? 'MEN' : 'PIECES'}
          </button>
        </div>
      </section>

      {/* 4. Trending Collection Banner & Craftsmanship */}
      <section id="atelier-story" className="mt-12 bg-[#111111] text-[#F7F7F5]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 px-6 sm:px-10 lg:px-14 py-20 lg:py-28 flex flex-col justify-between gap-12">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#B7B7B0]">TRENDING CAPSULE</p>
              <h2 className="mt-4 font-editorial text-4xl sm:text-5xl font-normal leading-[1.06]">
                The Monochrome Tailoring Capsule
              </h2>
              <p className="mt-6 text-sm sm:text-base text-[#C7C7C0] leading-relaxed max-w-md">
                Designed around clean obsidian and warm oatmeal palettes, each garment is constructed in partner workshops in Porto, Biella, and Hawick using traceable virgin wool and Grade-A cashmere.
              </p>
              <p className="mt-6 text-xs tracking-[0.08em] text-[#D8CBB8]">
                Private Preview Privilege: Apply code VERON15 at checkout for 15% off your first order.
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="py-4 px-8 bg-[#F7F7F5] text-[#111111] text-xs font-medium tracking-[0.14em] hover:bg-[#E5E5E0] transition-colors duration-200 inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span>DISCOVER THE CAPSULE</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2">
            <div className="relative min-h-[380px] lg:min-h-[600px] overflow-hidden group">
              <ResilientImage
                src={IMAGES.womenNoirTailoring}
                alt="Monochrome Tailoring Capsule womenswear blazer"
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
            </div>
            <div className="relative min-h-[380px] lg:min-h-[600px] overflow-hidden border-l border-white/10 group">
              <ResilientImage
                src={IMAGES.menOatmealKnit}
                alt="Atelier Knitwear merino sweater and espresso trousers"
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-sm">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#8E8E86]">01. EUROPEAN ATELIERS</p>
              <p className="mt-2.5 text-[#D6D6D0] leading-relaxed">
                Small-batch production in Porto, Biella, Como, and Hawick with full mill traceability.
              </p>
            </div>
            <div>
              <p className="text-xs tracking-[0.14em] text-[#8E8E86]">02. EXPRESS COURIER</p>
              <p className="mt-2.5 text-[#D6D6D0] leading-relaxed">
                Complimentary tracked express delivery on all orders above $250 in recyclable garment boxes.
              </p>
            </div>
            <div>
              <p className="text-xs tracking-[0.14em] text-[#8E8E86]">03. 30-DAY RETURNS</p>
              <p className="mt-2.5 text-[#D6D6D0] leading-relaxed">
                Effortless size exchanges and prepaid returns within 30 days of delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials Section */}
      <TestimonialsSection navigate={navigate} />
    </div>
  );
};
