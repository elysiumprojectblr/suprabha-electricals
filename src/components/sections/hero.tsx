"use client";

import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import LogoLoop from "@/components/LogoLoop";
import { TypeAnimation } from "react-type-animation";
import { useRef } from "react";

/* ---------------- VENDORS ---------------- */
const VENDORS = [
  { id: "CPWD", name: "CPWD", src: "/vendors/cpwd.png" },
  { id: "KMF", name: "KMF", src: "/vendors/kmf.jpg" },
  { id: "IISc", name: "IISc", src: "/vendors/iisc.jpg" },
  { id: "RBI", name: "RBI", src: "/vendors/rbi.jpg" },
  { id: "HOS", name: "Hospitals", src: "/vendors/stmarthas.jpg" },
  { id: "ARV", name: "BEL", src: "/vendors/arvind.png" },

  { id: "AMD", name: "Atomic Energy (AMD)", src: "/vendors/amd.jpg" },
  { id: "BSF", name: "BSF", src: "/vendors/bsf.jpg" },
  { id: "CPRI", name: "CPRI", src: "/vendors/cpri.jpg" },
  { id: "GSI", name: "GSI", src: "/vendors/gsi.jpg" },
  { id: "NAL", name: "NAL", src: "/vendors/nal.png" },
  { id: "NIRM", name: "NIRM", src: "/vendors/nirm.jpg" },
  { id: "RIT", name: "Rittal India", src: "/vendors/rittal.jpg" },
  { id: "YMCA", name: "YMCA", src: "/vendors/ymca.png" },

  { id: "CII", name: "CII", src: "/vendors/cii.png" },
  { id: "CSB", name: "Central Silk Board", src: "/vendors/csb.png" },
  { id: "HCG", name: "HCG", src: "/vendors/hcg.png" },
  { id: "HIL", name: "Hilti India", src: "/vendors/hilti.png" },
  { id: "HOSM", name: "Hosmat Hospital", src: "/vendors/hosmat.png" },
  { id: "JNV", name: "JNV", src: "/vendors/jnv.png" },
  { id: "NDDB", name: "NDDB", src: "/vendors/nddb.jpg" },
  { id: "NDRF", name: "NDRF", src: "/vendors/ndrf.png" },
  { id: "NDRI", name: "NDRI", src: "/vendors/ndri.png" },
  { id: "NISS", name: "Indo Nissin", src: "/vendors/nissin.png" },
  { id: "NITK", name: "NITK", src: "/vendors/nitk.png" },
  { id: "NIUM", name: "NIUM", src: "/vendors/nium.jpg" },
  { id: "UNION", name: "Union Bank", src: "/vendors/union.jpg" },

  { id: "CMTI", name: "CMTI Bangalore", src: "/vendors/cmti.png" },
  {
    id: "CUG",
    name: "Central University of Gulbarga",
    src: "/vendors/cug.png",
  },
  { id: "ESIC", name: "ESIC", src: "/vendors/esic.jpg" },
  {
    id: "IIA",
    name: "Indian Institute of Astrophysics",
    src: "/vendors/iia.png",
  },
  { id: "IIHR", name: "IIHR", src: "/vendors/iihr.jpg" },
  { id: "ITBP", name: "ITBP", src: "/vendors/itbp.jpg" },
  { id: "KVS", name: "Kendriya Vidyalaya", src: "/vendors/kv.jpg" },
  { id: "NIANP", name: "NIANP", src: "/vendors/nianp.jpg" },
  { id: "PIB", name: "PIB", src: "/vendors/pib.jpg" },
  { id: "SHAN", name: "Shanthi Hospital", src: "/vendors/shanthi.jpg" },
  { id: "VSP", name: "Vizag Steel Plant", src: "/vendors/vizag-steel.png" },
  { id: "XRX", name: "Xerox India", src: "/vendors/xerox.png" },
];

/* ---------------- COUNTERS ---------------- */
const COUNTERS = [
  { label: "Years of Experience", value: 25, suffix: "+" },
  { label: "Government Projects", value: 100, suffix: "+" },
  { label: "Compliance Record", value: 100, suffix: "%" },
];

export function Hero() {
  const heroImage = PlaceHolderImages.find(
    (img) => img.id === "hero-background"
  );

  const container = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      /* ---------------- ENTRY ANIMATION ---------------- */
      gsap.fromTo(
        ".hero-animate",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
        }
      );

      /* ---------------- COUNTER UP ---------------- */
      gsap.utils.toArray<HTMLElement>(".hero-counter").forEach((counter) => {
        const value = Number(counter.dataset.value);
        const suffix = counter.dataset.suffix ?? "";

        gsap.fromTo(
          counter,
          { innerText: 0 },
          {
            innerText: value,
            duration: 2,
            ease: "power1.out",
            snap: { innerText: 1 },
            scrollTrigger: {
              trigger: counter,
              start: "top 85%",
              once: true,
            },
            onUpdate: function () {
              counter.innerText =
                Math.floor(Number(counter.innerText)) + suffix;
            },
          }
        );
      });
    },
    { scope: container }
  );

  return (
    <section
      ref={container}
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden bg-background"
    >
      {/* Background */}
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          priority
          className="object-cover scale-110 brightness-[0.55] saturate-75"
        />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/75 to-black/85" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6">
        <div className="space-y-10 sm:space-y-14 text-center">
          {/* Heading */}
          <h1 className="hero-animate text-2xl sm:text-4xl md:text-5xl font-headline font-bold text-white leading-tight">
            Delivering Electrical Infrastructure for
            <br className="hidden sm:block" />
            <TypeAnimation
              sequence={[
                "Central Government",
                2200,
                "",
                900,
                "Hospitals",
                2200,
                "",
                900,
                "Industrial Sector",
                2200,
                "",
                900,
                "Private & Public Sector",
                2200,
                "",
                900,
              ]}
              speed={25}
              deletionSpeed={10}
              repeat={Infinity}
              wrapper="span"
              className="typed-text text-primary"
              cursor
            />
          </h1>

          {/* Description */}
          <p className="hero-animate max-w-3xl mx-auto text-sm sm:text-lg text-white/75 leading-relaxed">
            A Government{" "}
            <strong className="text-xl text-primary"> Super Grade </strong>{" "}
            licensed contractor delivering statutory-compliant HT & LT
            electrical works for departments, PSUs, hospitals, and critical
            public infrastructure across Karnataka.
          </p>

          {/* Counters */}
          <div className="hero-animate grid grid-cols-3 gap-6 sm:gap-10 max-w-3xl mx-auto">
            {COUNTERS.map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center space-y-1"
              >
                <div
                  className="hero-counter text-2xl sm:text-4xl font-bold text-white tabular-nums"
                  data-value={item.value}
                  data-suffix={item.suffix}
                >
                  0
                </div>
                <p className="text-[10px] sm:text-sm uppercase tracking-wide text-white/60 text-center">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          {/* Vendors */}
          <div className="hero-animate pt-8 sm:pt-12">
            <p className="mb-4 text-[10px] sm:text-xs uppercase tracking-wide text-white/50">
              Trusted vendors
            </p>

            <LogoLoop
              logos={VENDORS.map((v) => ({
                src: v.src,
                alt: v.name,
              }))}
              speed={80}
              direction="left"
              logoHeight={80}
              gap={56}
              pauseOnHover
              scaleOnHover
              fadeOut
              fadeOutColor="transparent"
              ariaLabel="Trusted vendors"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
