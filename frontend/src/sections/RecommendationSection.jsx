import { Sparkles, CheckCircle } from "lucide-react";

export default function RecommendationSection({ recommendation }) {
  if (!recommendation) {
    return (
      <div className="why-card">
        <div className="ico-box">
          <CheckCircle size={22} />
        </div>

        <div>
          <h4>No recommendation needed</h4>
          <p>This clause appears compliant and does not require a rewrite.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="diff">
        <div className="diff-box bad">
          <span className="diff-label bad">
            Original
            <span className="src">From contract</span>
          </span>

          <p>{recommendation.original}</p>
        </div>

        <div className="diff-box good">
          <span className="diff-label good">
            <Sparkles size={13} />
            Recommended
            <span className="src">By MEYAR AI</span>
          </span>

          <p>{recommendation.recommended}</p>
        </div>
      </div>

      <div className="why-card">
        <div className="ico-box">
          <Sparkles size={22} />
        </div>

        <div>
          <h4>Why this is better</h4>
          <p>{recommendation.why}</p>
        </div>
      </div>
    </>
  );
}