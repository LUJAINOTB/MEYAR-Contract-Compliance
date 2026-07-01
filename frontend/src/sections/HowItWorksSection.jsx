import Card from "../components/Card";
import { FileText, ShieldCheck, Sparkles } from "lucide-react";

const steps = [
  [
    FileText,
    "Step 1",
    "Extract",
    "Parse and structure every clause in your contract.",
  ],
  [
    ShieldCheck,
    "Step 2",
    "Assess",
    "Match each clause against curated Saudi regulations using RAG.",
  ],
  [
    Sparkles,
    "Step 3",
    "Recommend",
    "Receive risk levels, impact analysis and rewritten clauses.",
  ],
];

export default function HowItWorksSection() {
  return (
    <section className="section" id="how">
      <Card className="glass how-card">
        <div className="section-head left">
          <h2>How MEYAR Works</h2>
          <p>
            Upload a contract, analyze compliance risks, and receive
            negotiation-ready recommendations.
          </p>
        </div>

        <div className="how-steps">
          {steps.map(([Icon, n, title, desc]) => (
            <div className="how-step" key={title}>
              <div className="step-top">
                <div className="ico-box">
                  <Icon size={22} />
                </div>

                <div className="step-n">{n}</div>
              </div>

              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}