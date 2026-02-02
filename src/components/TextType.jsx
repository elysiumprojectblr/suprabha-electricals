"use client";

import { useEffect, useRef, useState, createElement, useMemo } from "react";
import { gsap } from "gsap";
import "./TextType.css";

const TextType = ({
  text,
  texts, // required by shadcn typing, but we normalize it
  as: Component = "span",
  className = "",
  typingSpeed = 50,
  pauseDuration = 2000,
  deletingSpeed = 30,
  loop = true,
  showCursor = true,
  cursorCharacter = "|",
}) => {
  const cursorRef = useRef(null);
  const containerRef = useRef(null);

  const textArray = useMemo(() => {
    if (Array.isArray(texts)) return texts;
    if (Array.isArray(text)) return text;
    return [text];
  }, [text, texts]);

  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let timeout;
    const current = textArray[index];

    if (!deleting && charIndex < current.length) {
      timeout = setTimeout(() => {
        setDisplayedText((p) => p + current[charIndex]);
        setCharIndex((p) => p + 1);
      }, typingSpeed);
    } else if (!deleting && charIndex === current.length) {
      timeout = setTimeout(() => setDeleting(true), pauseDuration);
    } else if (deleting && charIndex > 0) {
      timeout = setTimeout(() => {
        setDisplayedText((p) => p.slice(0, -1));
        setCharIndex((p) => p - 1);
      }, deletingSpeed);
    } else if (deleting && charIndex === 0) {
      setDeleting(false);
      if (loop) setIndex((p) => (p + 1) % textArray.length);
    }

    return () => clearTimeout(timeout);
  }, [
    charIndex,
    deleting,
    index,
    textArray,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
    loop,
  ]);

  useEffect(() => {
    if (showCursor && cursorRef.current) {
      gsap.to(cursorRef.current, {
        opacity: 0,
        repeat: -1,
        yoyo: true,
        duration: 0.5,
        ease: "power1.inOut",
      });
    }
  }, [showCursor]);

  return createElement(
    Component,
    {
      ref: containerRef,
      className: `text-type ${className}`,
    },
    <>
      {displayedText}
      {showCursor && (
        <span ref={cursorRef} className="text-type__cursor">
          {cursorCharacter}
        </span>
      )}
    </>
  );
};

export default TextType;
