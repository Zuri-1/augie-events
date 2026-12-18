// CLUB (/clubs/[slug])
// Why it exists: a club's home in the app. What it is, its next events, and
// who runs it, so a curious student can follow it or email an officer
// without hunting for an old flyer.
import { notFound } from "next/navigation";
import { EnvelopeSimple } from "@phosphor-icons/react/ssr";
import { BackLink } from "@/components/ui/ScreenHeader";
import { Body, EventRow, SectionLabel } from "@/components/ui/blocks";
import { FollowButton } from "@/components/ui/interactive";
import { ME, ORGS, eventsByDate, getOrg } from "@/lib/sample-data";

export function generateStaticParams() {
  return ORGS.filter((o) => o.type === "club").map((o) => ({ slug: o.slug }));
}

export default async function ClubPage({ params }: PageProps<"/clubs/[slug]">) {
  const { slug } = await params;
  const club = getOrg(slug);
  if (!club || club.type !== "club") notFound();
  const events = eventsByDate().filter((e) => e.orgSlug === club.slug);

  return (
    <>
      <header className="flex shrink-0 flex-col gap-2.5 bg-ink px-5 pt-[18px] pb-5 text-paper lg:px-8 lg:pt-8">
        <BackLink href="/explore" />
        <div className="font-display text-meta font-semibold text-augie-gold uppercase">Club · {club.category}</div>
        <h1 className="font-display text-[36px] leading-[38px] font-bold uppercase">{club.name}</h1>
        <p className="text-meta text-soft">
          {club.members} members · {club.meets}
        </p>
        <div className="mt-1.5 flex gap-2.5">
          <FollowButton initial={ME.following.includes(club.slug)} />
          <a
            href="#"
            className="flex w-[140px] shrink-0 items-center justify-center border-2 border-paper py-2.5 text-[15px] font-semibold text-paper"
          >
            Email officers
          </a>
        </div>
      </header>

      <Body className="gap-1 pt-3.5">
        <p className="text-[15px] leading-[22px]">{club.blurb}</p>

        <SectionLabel className="mt-2.5">Next up</SectionLabel>
        {events.length ? (
          events.map((e) => <EventRow key={e.id} event={e} kicker="Club event" />)
        ) : (
          <p className="py-3 text-meta text-slate">Nothing posted yet</p>
        )}

        <SectionLabel className="mt-1.5">Officers</SectionLabel>
        {club.officers.map((p) => (
          <div key={p.name} className="flex items-center gap-3 py-2">
            <div className="flex size-[38px] items-center justify-center bg-mist font-display font-bold">{p.initials}</div>
            <div className="grow">
              <div className="text-[15px] font-semibold">{p.name}</div>
              <div className="text-meta text-slate">{p.title}</div>
            </div>
            <a href="#" aria-label={`Email ${p.name}`} className="flex size-11 items-center justify-center text-augie-navy">
              <EnvelopeSimple size={22} aria-hidden />
            </a>
          </div>
        ))}
        {club.instagram && <p className="mt-1 text-meta text-slate">{club.instagram} on Instagram</p>}
      </Body>
    </>
  );
}
