
"use client";

import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

import {
  LockKeyhole,
  Phone,
  ShieldCheck,
  X,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";

import { FcGoogle } from "react-icons/fc";
import { sendOtp, verifyOtp } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";

type User = {
  name: string;
  email: string;
  phone?: string;
};

const COUNTRY_CODE = "91";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  onGoogleLogin: () => Promise<void>;
}

const LoginModal = ({
  isOpen,
  onClose,
  onLogin,
  onGoogleLogin,
}: LoginModalProps) => {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<"contact" | "otp">("contact");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(0);
  const { fetchUserProfile } = useAuth();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const isValidPhone = /^[6-9]\d{9}$/.test(phone);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Open modal and prevent background scrolling
  useEffect(() => {
    if (!mounted || !isOpen) return;

    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    dialog?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, mounted]);

  // Resend OTP countdown
  useEffect(() => {
    if (timer <= 0) return;

    const timeout = setTimeout(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [timer]);

  const handleClose = () => {
    if (loading) return;

    setStep("contact");
    setPhone("");
    setOtp("");
    setError("");
    setTimer(0);
    onClose();
  };

  // Send and verify OTP
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (loading) return;

    if (step === "contact" && !isValidPhone) {
      setError("Please enter a valid mobile number.");
      return;
    }

    if (step === "otp" && otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      if (step === "contact") {
        await sendOtp(phone, COUNTRY_CODE);

        setStep("otp");
        setTimer(30);
      } else {
        const response = await verifyOtp(`${phone}`, otp);

        const user: User = {
          name: response.data?.name || `User ${phone.slice(-4)}`,
          email: response.data?.email || `${phone}@paymm.com`,
          phone: `+${COUNTRY_CODE}${phone}`,
        };

        fetchUserProfile()

        onLogin(user);

        setStep("contact");
        setPhone("");
        setOtp("");
        setTimer(0);

        onClose();
      }
    } catch {
      setError(
        step === "contact"
          ? "Unable to send OTP. Please try again."
          : "Unable to verify OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0 || loading) return;

    setLoading(true);
    setError("");

    try {
      await sendOtp(phone, COUNTRY_CODE);
      setOtp("");
      setTimer(30);
    } catch {
      setError("Unable to resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      await onGoogleLogin();
    } catch {
      setError("Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="login-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="login-modal m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[420px] overflow-y-auto rounded-[24px] border-0 bg-white p-0 text-[#191526] shadow-2xl backdrop:bg-[#211832]/55 backdrop:backdrop-blur-[5px]"
    >
      <div className="relative p-6 sm:p-8">

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={loading}
          aria-label="Close login modal"
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-[#92909F] transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <X size={18} strokeWidth={1.8} />
        </button>

        {/* Lock Icon */}
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
          <LockKeyhole size={22} strokeWidth={1.8} />
        </div>

        {/* Heading */}
        <div className="mb-6">
          <h2
            id="login-title"
            className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-[#191526]"
          >
            {step === "contact"
              ? "Sign in to continue"
              : "Verify your number"}
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-[#696573]">
            {step === "contact"
              ? "Your ticket, wallet and refunds stay linked to your Paymm account. Same login as the app."
              : `Enter the 6-digit verification code sent to +91 ${phone}.`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Mobile Number */}
          {step === "contact" && (
            <div>
              <label
                htmlFor="mobile-number"
                className="mb-1.5 block text-xs font-bold tracking-wide text-[#92909F]"
              >
                MOBILE NUMBER
              </label>

              <div className="flex h-[54px] items-center gap-2 rounded-xl border border-[#E5E1EB] bg-[#F7F5FA] px-3.5 transition-all focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/10">

                <Phone
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0 text-[#92909F]"
                />

                <span className="shrink-0 text-sm font-semibold text-[#696573]">
                  +{COUNTRY_CODE}
                </span>

                <input
                  id="mobile-number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) => {
                    setPhone(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10)
                    );
                    setError("");
                  }}
                  placeholder="98765 43210"
                  maxLength={10}
                  required
                  className="min-w-0 flex-1 bg-transparent text-base font-semibold tracking-wide text-[#191526] outline-none placeholder:text-[#92909F]"
                />
              </div>
            </div>
          )}

          {/* OTP Input */}
          {step === "otp" && (
            <div>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setStep("contact");
                  setOtp("");
                  setError("");
                }}
                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
              >
                <ArrowLeft size={15} />
                Change mobile number
              </button>

              <label
                htmlFor="otp"
                className="mb-2 block text-xs font-bold tracking-wide text-[#92909F]"
              >
                VERIFICATION CODE
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => {
                  setOtp(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6)
                  );
                  setError("");
                }}
                maxLength={6}
                placeholder="000000"
                required
                autoFocus
                className="h-14 w-full rounded-xl border border-[#E5E1EB] bg-[#F7F5FA] px-4 text-center text-2xl font-bold tracking-[0.5em] outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/10"
              />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600"
            >
              {error}
            </p>
          )}

          {/* Primary Button */}
          <button
            type="submit"
            disabled={
              loading ||
              (step === "contact"
                ? !isValidPhone
                : otp.length !== 6)
            }
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand text-base font-bold text-white transition-all hover:bg-brand/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Please wait...
              </>
            ) : step === "contact" ? (
              "Get OTP"
            ) : (
              "Verify & Continue"
            )}
          </button>

          {/* Resend OTP */}
          {step === "otp" && (
            <p className="text-center text-sm text-[#92909F]">
              Didn&apos;t receive the code?{" "}

              <button
                type="button"
                onClick={handleResend}
                disabled={timer > 0 || loading}
                className="font-semibold text-brand disabled:text-[#92909F]"
              >
                {timer > 0
                  ? `Resend in ${timer}s`
                  : "Resend OTP"}
              </button>
            </p>
          )}
        </form>

        {step === "contact" && (
          <>
            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#EAE7EF]" />

              <span className="text-xs text-[#92909F]">
                or
              </span>

              <div className="h-px flex-1 bg-[#EAE7EF]" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="flex h-[50px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#E5E1EB] bg-white text-base font-bold text-[#191526] transition-colors hover:bg-gray-50 disabled:opacity-60"
            >
              <FcGoogle size={21} />
              Continue with Google
            </button>
          </>
        )}

        {/* Terms and Privacy */}
        <div className="mt-5 flex items-start gap-2">
          <ShieldCheck
            size={15}
            strokeWidth={1.8}
            className="mt-0.5 shrink-0 text-[#92909F]"
          />

          <p className="text-[11px] leading-relaxed text-[#92909F]">
            By continuing you agree to Paymm&apos;s{" "}

            <Link
              href="/terms"
              className="hover:text-brand hover:underline"
            >
              Terms
            </Link>

            {" "}and{" "}

            <Link
              href="/privacy"
              className="hover:text-brand hover:underline"
            >
              Privacy Policy.
            </Link>

            {" "}We never share your number with operators
            beyond what the ticket needs.
          </p>
        </div>
      </div>
    </dialog>,
    document.body
  );
};

export default LoginModal;
