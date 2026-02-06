"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { Bot, Send, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getSmartReply } from "@/lib/chatbot-engine";

/* ---------------- TYPES ---------------- */

type EnquiryStep = null | "name" | "email" | "location" | "message";

type Message = {
  id: number;
  role: "bot" | "user";
  content: React.ReactNode;
  kind?: "greeting";
};

/* ---------------- COMPONENT ---------------- */

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [enquiryStep, setEnquiryStep] = useState<EnquiryStep>(null);
  const [freeTyping, setFreeTyping] = useState(false);
  const [value, setValue] = useState("");
  const inactivityTimer = useRef<NodeJS.Timeout | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  const viewportRef = useRef<HTMLElement | null>(null);

  const greetedRef = useRef(false);
  const isInEnquiryFlow = enquiryStep !== null;

  /* ---------------- OPEN ---------------- */

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener("open-chatbot", open);
    return () => window.removeEventListener("open-chatbot", open);
  }, []);

  /* ---------------- INITIAL ---------------- */
  useEffect(() => {
    return () => {
      if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen || greetedRef.current || messages.length > 0) return;
    pushGreeting();
  }, [isOpen]);

  /* ---------------- SCROLL ---------------- */

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  /* ---------------- ENGINE ---------------- */

  function runEngine(text: string) {
    if (enquiryStep && !freeTyping) return;
    resetInactivityTimer();
    setIsLoading(true);

    setTimeout(() => {
      const reply = getSmartReply(text);
      setIsLoading(false);

      // 🔥 HARD STOP CONFIRM TEXT
      if (reply.includes('Type "send"')) {
        finishEnquiry();
        return;
      }

      switch (reply) {
        case "__ENQUIRY_NAME__":
          pushEnquiry("name");
          break;
        case "__ENQUIRY_EMAIL__":
          pushEnquiry("email");
          break;
        case "__ENQUIRY_LOCATION__":
          pushEnquiry("location");
          break;
        case "__ENQUIRY_MESSAGE__":
          pushEnquiry("message");
          break;
        case "__SEND_ENQUIRY__":
          finishEnquiry();
          break;
        default:
          pushText(reply);
      }
    }, 400);
  }

  function resetInactivityTimer() {
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
    }

    inactivityTimer.current = setTimeout(() => {
      expireChat();
    }, 60_000); // 10s for testing
  }

  function expireChat() {
    if (isExpired) return;

    // stop timers
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
      inactivityTimer.current = null;
    }

    // lock everything
    setIsExpired(true);
    setFreeTyping(false);
    setEnquiryStep(null);
    setIsLoading(false);

    // inform user
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role: "bot",
        content: (
          <div className="space-y-2">
            <p className="font-medium">Session expired due to inactivity.</p>
            <p className="text-sm text-muted-foreground">
              Please restart the chat to continue.
            </p>
          </div>
        ),
      },
    ]);
  }

  function pushGreeting() {
    greetedRef.current = true;

    setMessages([
      {
        id: Date.now(),
        role: "bot",
        content: (
          <>
            <p>Hello. I am the Suprabha Electricals assistant.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Please choose one of the options below to continue.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={isInEnquiryFlow || isExpired}
                onClick={() => runEngine("services")}
              >
                Services
              </Button>
              <Button
                size="sm"
                disabled={isInEnquiryFlow || isExpired}
                onClick={() => runEngine("experience")}
              >
                Experience
              </Button>
              <Button
                size="sm"
                disabled={isInEnquiryFlow || isExpired}
                onClick={() => runEngine("identity")}
              >
                About
              </Button>
              <Button
                size="sm"
                disabled={isInEnquiryFlow || isExpired}
                onClick={() => runEngine("project enquiry")}
              >
                Project Enquiry
              </Button>
            </div>
          </>
        ),
        kind: "greeting",
      },
    ]);
  }

  function restartChat() {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("__chatbot_state__");
    }

    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
      inactivityTimer.current = null;
    }

    setIsExpired(false);
    setEnquiryStep(null);
    setFreeTyping(false);
    setValue("");
    setIsLoading(false);

    // 🔥 force fresh greeting
    pushGreeting();
  }

  /* ---------------- HELPERS ---------------- */

  function pushText(text: string) {
    resetInactivityTimer();
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        content: <p>{text}</p>,
        role: "bot",
      },
    ]);
  }

  function pushEnquiry(step: EnquiryStep) {
    resetInactivityTimer();
    setEnquiryStep(step);
    setFreeTyping(false);

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role: "bot",
        content: (
          <EnquiryInput step={step} onSubmit={runEngine} disabled={isExpired} />
        ),
      },
    ]);
  }

  function finishEnquiry() {
    resetInactivityTimer();
    setEnquiryStep(null);
    setFreeTyping(true);

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        content: (
          <p>
            Thank you. Your enquiry has been submitted. Our team will contact
            you shortly.
          </p>
        ),
        role: "bot",
      },
    ]);
  }

  if (!isOpen) return null;

  /* ---------------- UI ---------------- */

  return (
    <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm">
      <Card className="h-[70vh] flex flex-col shadow-2xl relative">
        <CardHeader className="border-b flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                <Bot />
              </AvatarFallback>
            </Avatar>
            <h3 className="font-semibold">Suprabha Assistant</h3>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={restartChat}
              title="Restart chat"
            >
              ↻
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (typeof window !== "undefined") {
                  sessionStorage.removeItem("__chatbot_state__");
                }

                greetedRef.current = false;
                setIsOpen(false);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea
            className="h-full"
            ref={(el) => {
              if (!el) return;
              viewportRef.current = el.querySelector(
                "[data-radix-scroll-area-viewport]"
              );
            }}
          >
            <div className="p-4 space-y-4">
              {messages.map((m) => {
                if (m.kind === "greeting") {
                  return (
                    <div key={m.id} className="flex gap-2 justify-start">
                      <Bot className="h-4 w-4 mt-1" />
                      <div className="rounded-lg px-4 py-2 text-sm bg-muted max-w-[85%]">
                        <p>Hello. I am the Suprabha Electricals assistant.</p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Please choose one of the options below to continue.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            disabled={isInEnquiryFlow || isExpired}
                            onClick={() => runEngine("services")}
                          >
                            Services
                          </Button>
                          <Button
                            size="sm"
                            disabled={isInEnquiryFlow || isExpired}
                            onClick={() => runEngine("experience")}
                          >
                            Experience
                          </Button>
                          <Button
                            size="sm"
                            disabled={isInEnquiryFlow || isExpired}
                            onClick={() => runEngine("identity")}
                          >
                            About
                          </Button>
                          <Button
                            size="sm"
                            disabled={isInEnquiryFlow || isExpired}
                            onClick={() => runEngine("project enquiry")}
                          >
                            Project Enquiry
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                }

                // normal messages
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2 ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {m.role === "bot" && <Bot className="h-4 w-4 mt-1" />}
                    <div
                      className={`rounded-lg px-4 py-2 text-sm max-w-[85%] ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs">Typing…</span>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="border-t p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!value.trim()) return;
              const text = value;

              setMessages((prev) => [
                ...prev,
                {
                  id: Date.now(),
                  role: "user",
                  content: <p>{text}</p>,
                },
              ]);

              runEngine(text);
              setValue("");
            }}
            className="flex gap-2 w-full"
          >
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={!freeTyping || isExpired}
              placeholder={
                freeTyping
                  ? "Type your message..."
                  : enquiryStep
                  ? "Please complete the form above"
                  : "Select an option above to continue"
              }
            />
            <Button
              type="submit"
              size="icon"
              disabled={!freeTyping || isExpired}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}

/* ---------------- ENQUIRY INPUT ---------------- */

function EnquiryInput({
  step,
  onSubmit,
  disabled,
}: {
  step: EnquiryStep;
  onSubmit: (value: string) => void;
  disabled: boolean;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (locked) return;

    if (!value.trim()) {
      setError("This field is required.");
      return;
    }

    if (step === "email" && !/^\S+@\S+\.\S+$/.test(value)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLocked(true); // 🔒 LOCK AFTER SUBMIT
    onSubmit(value);
  }

  return (
    <div className="space-y-2">
      <p>
        {step === "name" && "Please enter your name or organization."}
        {step === "email" && "Please enter your email address."}
        {step === "location" && "Project location (city or site)."}
        {step === "message" && "Please describe your project requirements."}
      </p>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={value}
          disabled={locked || disabled}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          placeholder={
            step === "email"
              ? "your@email.com"
              : step === "location"
              ? "City or site"
              : "Type here"
          }
        />
        <Button type="submit" size="icon" disabled={locked || disabled}>
          <Send className="h-4 w-4" />
        </Button>
      </form>

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
