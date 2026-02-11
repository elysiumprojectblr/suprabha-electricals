"use client";

import Link from "next/link";
import { Menu, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "../theme-toggle";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const brandBarRef = useRef<HTMLAnchorElement | null>(null);

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isNavExpanded, setIsNavExpanded] = useState(false);

  const hasAutoExpanded = useRef(false);
  const isMobile = useIsMobile();

  useGSAP(() => {
    if (!brandBarRef.current) return;

    gsap.fromTo(
      brandBarRef.current,
      {
        opacity: 0,
        scaleX: 0.85,
        transformOrigin: "center center",
      },
      {
        opacity: 1,
        scaleX: 1,
        duration: 0.6,
        ease: "power3.out",
        delay: 0.15,
      }
    );
  }, []);

  /* -------------------- SCROLL (ONLY FOR FLOATING NAV) -------------------- */
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50 && !hasAutoExpanded.current && !isMobile) {
        setIsNavExpanded(true);
        hasAutoExpanded.current = true;
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  /* -------------------- ACTIVE SECTION -------------------- */
  useEffect(() => {
    const sections = navLinks
      .map((link) => document.querySelector(link.href))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => observer.observe(section as Element));
    return () => observer.disconnect();
  }, []);

  const closeSheet = () => setIsSheetOpen(false);

  return (
    <>
      {/* ==================== TOP OPTICAL ALIGNMENT RAIL ==================== */}
      <header className="hidden md:block fixed top-4 inset-x-0 z-50 px-6">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          {/* LEFT SPACER (balances ThemeToggle width) */}
          <div />

          {/* CENTER: BRAND BAR */}
          <Link
            ref={brandBarRef}
            href="#home"
            className="flex items-center gap-3 rounded-full
            border bg-background/80 backdrop-blur-md
            px-6 py-2 shadow-md
            justify-self-start md:justify-self-center"
          >
            <Image
              src="/logo.png"
              alt="Suprabha Electricals"
              width={36}
              height={36}
              priority
            />
            <span className="text-sm sm:text-base font-semibold tracking-wide whitespace-nowrap">
              Suprabha Electricals
            </span>
          </Link>

          {/* RIGHT: THEME TOGGLE */}
          <div className="hidden md:flex justify-self-end">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* -------------------- MOBILE FLOATING BRAND BAR -------------------- */}
      <div className="md:hidden fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md">
        <div
          className="grid grid-cols-[auto_1fr_auto] items-center
                rounded-full border bg-background/80 backdrop-blur-md
                px-4 py-2 shadow-md"
        >
          {/* LEFT: LOGO + TEXT */}
          {/* LEFT: LOGO */}
          <div className="flex items-center">
            <Image
              src="/logo.png"
              alt="Suprabha Electricals"
              width={30}
              height={30}
              priority
            />
          </div>

          {/* CENTER: TEXT */}
          <Link
            href="#home"
            className="text-sm font-semibold text-center whitespace-nowrap"
          >
            Suprabha Electricals
          </Link>

          {/* RIGHT: MENU */}
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full justify-self-end"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>

            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>

              <div className="mt-6 space-y-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeSheet}
                    className={cn(
                      "block text-lg font-medium transition-colors",
                      activeSection === link.href.replace("#", "")
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t flex justify-center">
                <ThemeToggle />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* -------------------- FLOATING NAV (UNCHANGED) -------------------- */}
      <div className="hidden md:flex fixed bottom-8 left-1/2 -translate-x-1/2 z-50 items-center gap-3">
        <nav
          className={cn(
            "flex items-center rounded-full border bg-background/80 backdrop-blur-lg shadow-lg transition-all duration-300 py-2 px-3",
            isNavExpanded ? "px-2 gap-2" : "px-2 gap-0"
          )}
        >
          <div
            className={cn(
              "flex items-center overflow-hidden transition-all duration-300",
              isNavExpanded
                ? "max-w-[1000px] opacity-100 gap-2"
                : "max-w-0 opacity-0"
            )}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-5 py-3 rounded-full text-sm font-medium whitespace-nowrap",
                  activeSection === link.href.replace("#", "")
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}

            <Button asChild size="sm" className="rounded-full font-semibold">
              <Link href="#contact">Get a Quote</Link>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="rounded-full gap-1 px-3 text-xs font-medium"
            onClick={() => setIsNavExpanded((v) => !v)}
          >
            {isNavExpanded ? (
              <>
                Collapse <ChevronRight className="h-4 w-4" />
              </>
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" /> Expand
              </>
            )}
          </Button>
        </nav>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full backdrop-blur bg-background/80 shadow-lg
             flex items-center gap-2 px-4"
          onClick={() => window.dispatchEvent(new CustomEvent("open-chatbot"))}
        >
          <MessageCircle className="h-4 w-4" />
          Help
        </Button>
      </div>
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <Button
          variant="outline"
          size="sm"
          className="rounded-full backdrop-blur bg-background/80 shadow-lg
               flex items-center gap-2 px-5"
          onClick={() => window.dispatchEvent(new CustomEvent("open-chatbot"))}
        >
          <MessageCircle className="h-4 w-4" />
          Help
        </Button>
      </div>
    </>
  );
}
