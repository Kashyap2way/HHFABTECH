import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/sections/Container";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { HH_ENGITECH } from "@/lib/site";

const facts = [
  { value: "1967", label: "Fabrication roots as HH Brothers" },
  { value: "6", label: "Tanker and tank product lines" },
  { value: "304 / 316", label: "Stainless steel grades fabricated" },
  { value: "Pan India", label: "Supply and customer support" },
] as const;

export function StorySection() {
  return (
    <section aria-labelledby="story-title" className="bg-white py-16 md:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <SectionHeading
            id="story-title"
            align="left"
            eyebrow="About the company"
            title="Six decades of fabrication, focused on one craft"
            className="mb-6 md:mb-8"
          />
          <div className="space-y-5 leading-relaxed text-muted-foreground md:text-lg">
            <p>
              HH FABTECH is the dedicated tanker division of a fabrication
              family whose story began in 1967 with HH Brothers. That workshop
              experience, in heavy plate work, welding and fabrication
              discipline, is what we bring to every petroleum, chemical,
              stainless steel and water tanker we build in Sanathal, Ahmedabad.
            </p>
            <p>
              Our group company{" "}
              <a
                href={HH_ENGITECH.url}
                target="_blank"
                rel="noopener"
                className="font-semibold text-brand underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
              >
                {HH_ENGITECH.name}
                <span className="sr-only">
                  {" "}
                  (opens {HH_ENGITECH.host} in a new tab)
                </span>
              </a>{" "}
              builds tippers, trailers and heavy engineering products. HH
              FABTECH narrows that experience to liquid transport and storage,
              where weld quality, material choice and testing decide how long a
              tank serves.
            </p>
          </div>

          <blockquote className="mt-8 border-l-4 border-gold bg-[#f8f7fb] py-4 pr-5 pl-6">
            <p className="text-lg leading-snug font-semibold text-brand md:text-xl">
              Every unit is fabricated to order, tested before dispatch and
              backed by the engineering team that built it.
            </p>
          </blockquote>

          <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
            Explore what we build in{" "}
            <Link
              href="/products"
              className="font-semibold text-brand underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
            >
              our product range
            </Link>{" "}
            or see how we work as a{" "}
            <Link
              href="/tanker-manufacturer-gujarat"
              className="font-semibold text-brand underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
            >
              tanker manufacturer in Gujarat
            </Link>
            .
          </p>
        </div>

        {/* Photo collage */}
        <div className="reveal grid grid-cols-5 grid-rows-[auto_auto] gap-4">
          <div className="col-span-5 overflow-hidden rounded-3xl shadow-[0_40px_80px_-40px_rgb(21_15_38/0.5)] sm:col-span-3 sm:row-span-2">
            <Image
              src="/images/hero/hero4.webp"
              alt="Vertical storage tanks fabricated by HH FABTECH"
              width={1376}
              height={768}
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 55vw, 90vw"
              className="aspect-[4/5] size-full object-cover max-sm:aspect-[16/10]"
            />
          </div>
          <div className="col-span-5 overflow-hidden rounded-3xl bg-white shadow-[0_30px_60px_-36px_rgb(21_15_38/0.45)] sm:col-span-2">
            <Image
              src="/images/products/SS.webp"
              alt="Stainless steel tanker"
              width={1264}
              height={843}
              sizes="(min-width: 1024px) 250px, 40vw"
              className="aspect-square size-full object-cover"
            />
          </div>
          <div className="col-span-5 flex flex-col justify-end rounded-3xl bg-brand p-6 text-white sm:col-span-2">
            <p className="text-sm font-semibold tracking-[0.14em] text-gold uppercase">
              Based in
            </p>
            <p className="mt-1 text-xl leading-snug font-semibold">
              Sanathal, Ahmedabad, Gujarat
            </p>
          </div>
        </div>
      </Container>

      {/* Premium stat band */}
      <Container className="mt-14 md:mt-20">
        <dl className="relative isolate grid gap-px overflow-hidden rounded-[2rem] bg-white/10 text-white shadow-[0_40px_80px_-40px_rgb(21_15_38/0.6)] sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(60%_120%_at_0%_0%,rgb(111_66_193/0.55),transparent_70%),radial-gradient(50%_100%_at_100%_100%,rgb(244_180_0/0.2),transparent_70%),#150f26]"
          />
          {facts.map((f) => (
            <div
              key={f.label}
              className="flex flex-col-reverse gap-2 bg-[#150f26]/60 p-7 md:p-9"
            >
              <dt className="text-sm leading-snug text-white/80">{f.label}</dt>
              <dd className="text-3xl font-bold text-gold md:text-4xl">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
