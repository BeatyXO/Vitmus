import Link from "next/link";
import {
  ShieldCheck,
  FileSearch,
  Scale,
  Network,
  Fingerprint,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: FileSearch,
    title: "Claim Registry",
    text: "Public announcements become on-chain verification cases owned by the submitter's wallet.",
  },
  {
    icon: Fingerprint,
    title: "Public Evidence Registry",
    text: "Only public URLs — explorers, audits, GitHub, dashboards — with hashes stored on-chain. No uploads.",
  },
  {
    icon: Network,
    title: "AI Consensus Verification",
    text: "GenLayer validators independently evaluate evidence; disagreement is resolved by comparative equivalence.",
  },
  {
    icon: Scale,
    title: "Credibility Scoring",
    text: "Each claim receives a credibility score, evidence strength, source reliability, and contradiction level.",
  },
  {
    icon: ShieldCheck,
    title: "Contradiction Detection",
    text: "Validators flag inconsistencies between the announcement and the publicly available record.",
  },
  {
    icon: History,
    title: "Consensus History",
    text: "Every verification round is permanently recorded, so credibility can be re-assessed as evidence evolves.",
  },
];

export default function LandingPage() {
  return (
    <div className="space-y-16">
      <section className="pt-10 text-center">
        <p className="mb-4 inline-block rounded-full border border-noir-400 px-4 py-1 text-xs uppercase tracking-widest text-noir-400">
          Verification Noir · GenLayer StudioNet
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight text-noir-100 md:text-6xl">
          Decentralized Truth Verification and Claim Consensus
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-noir-200">
          &ldquo;Our mainnet is live.&rdquo; &ldquo;We passed an audit.&rdquo; &ldquo;We raised
          $5M.&rdquo; Vitmus turns public announcements into transparent, evidence-backed
          credibility assessments — not absolute truth, but the most defensible consensus.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/submit">
            <Button size="lg">Submit a Claim</Button>
          </Link>
          <Link href="/explorer">
            <Button size="lg" variant="outline">
              Explore Verifications
            </Button>
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-center text-2xl font-bold text-noir-100">
          How the Protocol Works
        </h2>
        <div className="grid gap-4 md:grid-cols-5">
          {[
            "Create a verification case",
            "Register public evidence URLs",
            "Request AI verification",
            "Validators evaluate independently",
            "Consensus becomes the on-chain record",
          ].map((step, i) => (
            <div
              key={step}
              className="rounded-lg border border-noir-700 bg-noir-700/40 p-4 text-center"
            >
              <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-noir-400 font-bold text-noir-900">
                {i + 1}
              </div>
              <p className="text-sm text-noir-200">{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((f) => (
          <Card key={f.title}>
            <CardHeader>
              <f.icon className="mb-2 h-7 w-7 text-noir-700" />
              <CardTitle className="text-noir-900">{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-noir-900/80">{f.text}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="rounded-lg border border-noir-700 bg-noir-700/30 p-8 text-center">
        <h2 className="text-2xl font-bold text-noir-100">
          Truth is non-deterministic. Consensus is canonical.
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-noir-200">
          Different validators may interpret the same evidence differently. Vitmus preserves
          that uncertainty while producing a permanent, defensible credibility record on
          GenLayer.
        </p>
        <Link href="/dashboard" className="mt-6 inline-block">
          <Button variant="secondary">Open the Verification Dashboard</Button>
        </Link>
      </section>
    </div>
  );
}
