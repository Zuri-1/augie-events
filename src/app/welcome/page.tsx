// WELCOME (/welcome)
// Why it exists: the first thing a student sees. It says what the app is in
// one line, shows it's Augustana's (campus photo, seal, Viking), and has one
// button: sign in with an Augustana email.
// Sign-in isn't built yet, so the button just opens the feed.
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/shell/Logo";

export default function WelcomePage() {
  return (
    <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-ink text-paper lg:flex-row">
      {/* Phone: photo behind everything. Laptop: photo fills the left side. */}
      <div className="absolute inset-0 lg:relative lg:inset-auto lg:flex-1">
        <Image src="/brand/campus.jpg" alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-[48%_center]" />
        {/* Scrim so the white text stays readable over the photo (phones only). */}
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink/35 via-ink/55 via-38% to-ink to-66% lg:hidden" />
        <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-transparent from-70% to-ink lg:block" />
      </div>

      <main className="relative mx-auto flex w-full max-w-md grow flex-col px-6 pt-14 pb-[34px] lg:mx-0 lg:w-[520px] lg:max-w-none lg:grow-0 lg:px-14 lg:pt-16 lg:pb-14">
        <Image src="/brand/seal-gold.png" alt="Augustana College seal" width={64} height={64} priority />

        <div className="mt-auto flex items-end gap-1">
          <h1 className="grow font-display text-[56px] leading-[54px] font-bold uppercase lg:text-[80px] lg:leading-[76px]">
            Augie
            <br />
            <span className="text-augie-gold">Events</span>
          </h1>
          <div className="-mb-1">
            <Logo width={112} priority />
          </div>
        </div>

        <p className="mt-[18px] text-[17px] leading-[25px] text-mute">
          Every IM and club event on campus, in one feed. No more digging through Gmail.
        </p>

        <Link
          href="/"
          className="mt-[26px] flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink"
        >
          Sign in with your Augustana email
        </Link>
        <p className="mt-3.5 text-center text-meta text-soft">Students read and follow. Execs and IM Staff post.</p>
      </main>
    </div>
  );
}
