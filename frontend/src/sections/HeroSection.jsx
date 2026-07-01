import Button from "../components/Button";
import MeyarHorizon from "../components/MeyarHorizon"; 
import { Sparkles } from "lucide-react";

export default function HeroSection() {
  const scrollToUpload = () => {
    document.getElementById("upload")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="hero">
      <span className="pill">
        <Sparkles size={14} strokeWidth={2.5} />
        Powered by Saudi Legal Foundation model.
      </span>

      <h1>
        Contract Intelligence,
        <br />
        <span className="grad sub-head">
          for Saudi Compliance.
        </span>
      </h1>

      <p className="lead">
        Review contract clauses against Saudi requirements, identify potential risks,
        and receive actionable recommendations.
      </p>

      <div className="hero-cta">
        <Button variant="primary" onClick={scrollToUpload}>
          Start Review
        </Button>
      </div>

      <MeyarHorizon />

    </section>
  );
}