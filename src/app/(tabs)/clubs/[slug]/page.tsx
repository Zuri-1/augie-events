// CLUB (/clubs/[slug])
// Why it exists: a club's home in the app. What it is, its next events, and
// who runs it, so a curious student can follow it or email an officer
// without hunting for an old flyer.
import { notFound } from "next/navigation";
import { EnvelopeSimple } from "@phosphor-icons/react/ssr";
import { BackLink } from "@/components/ui/ScreenHeader";
import { WIDE, Body, EventRow, SectionLabel } from "@/components/ui/blocks";
import { FollowButton } from "@/components/ui/interactive";
import { ME, ORGS, eventsByDate, getOrg } from "@/lib/data";

export function generateStaticParams() {
  const clubs = ORGS.filter((o) => o.type === "club").map((o) => ({ slug: o.slug }));
  // The build needs at least one page; with no clubs yet this one is a 404.
  return clubs.length ? clubs : [{ slug: "none" }];
}

export default async function ClubPage({ params }: PageProps<"/clubs/[slug]">) {
  const { slug } = await params;
  const club = getOrg(slug);
  if (!club || club.type !== "club") notFound();
  const events = eventsByDate().filter((e) => e.orgSlug === club.slug);
  // Sample officers have no addresses, so the email buttons only show for real ones.
  const officerEmails = club.officers.flatMap((p) => (p.email ? [p.email] : []));

  return (
    <>
      <header className="shrink-0 bg-ink px-5 pt-[18px] pb-5 text-paper lg:px-10 lg:pt-10 lg:pb-10">
        <div className={`${WIDE} flex flex-col gap-2.5 lg:gap-3`}>
        <BackLink href="/explore" />
        <div className="font-display text-meta font-semibold text-augie-gold uppercase">{club.category} club</div>
        <h1 className="font-display text-[36px] leading-[38px] lg:text-[64px] lg:leading-[64px] font-bold uppercase">{club.name}</h1>
        <p className="text-meta text-soft">
          {club.members} members, {club.meets}
        </p>
        <div className="mt-1.5 flex gap-2.5 lg:max-w-md">
          <FollowButton initial={ME.following.includes(club.slug)} />
          {officerEmails.length > 0 && (
            <a
              href={`mailto:${officerEmails.join(",")}`}
              className="flex w-[140px] shrink-0 items-center justify-center border-2 border-paper py-2.5 text-[15px] font-semibold text-paper"
            >
              Email officers
            </a>
          )}
        </div>
        </div>
      </header>

      <Body className="gap-1 pt-3.5 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-16">
        <div className="flex flex-col gap-1">
        <p className="text-[15px] leading-[22px] lg:text-xl lg:leading-8">{club.blurb}</p>

        <SectionLabel className="mt-2.5">Next up</SectionLabel>
        {events.length ? (
          events.map((e) => <EventRow key={e.id} event={e} kicker="Club event" />)
        ) : (
          <p className="py-3 text-meta text-slate">Nothing posted yet</p>
        )}

        </div>
        <div className="flex flex-col gap-1 lg:bg-mist lg:p-6">
        <SectionLabel className="mt-1.5 lg:mt-0">Officers</SectionLabel>
        {club.officers.map((p) => (
          <div key={p.name} className="flex items-center gap-3 py-2">
            <div className="flex size-[38px] items-center justify-center bg-mist font-display lg:bg-paper font-bold">{p.initials}</div>
            <div className="grow">
              <div className="text-[15px] font-semibold">{p.name}</div>
              <div className="text-meta text-slate">{p.title}</div>
            </div>
            {p.email && (
              <a href={`mailto:${p.email}`} aria-label={`Email ${p.name}`} className="flex size-11 items-center justify-center text-augie-navy">
                <EnvelopeSimple size={22} aria-hidden />
              </a>
            )}
          </div>
        ))}
        {club.instagram && <p className="mt-1 text-meta text-slate">{club.instagram} on Instagram</p>}
        </div>
      </Body>
    </>
  );
}
