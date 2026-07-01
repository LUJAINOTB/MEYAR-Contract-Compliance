import { useEffect, useState } from "react";
import Card from "../components/Card";
import { CheckCircle, TriangleAlert, CircleAlert } from "lucide-react";


const R = 52;
const CIRC = 2 * Math.PI * R;

const iconMap = {
  check: CheckCircle,
  warning: TriangleAlert,
  alert: CircleAlert,
};

export default function ScoreSection({ analysis }) {
  const [offset, setOffset] = useState(CIRC);

  useEffect(() => {
    const t = setTimeout(
      () => setOffset(CIRC * (1 - analysis.score / 100)),
      80
    );
    return () => clearTimeout(t);
  }, [analysis.score]);

  const stats = [
    ["check", "good", analysis.counts.compliant, "Compliant"],
    ["warning", "warn", analysis.counts.medium, "Medium Risk"],
    ["alert", "bad", analysis.counts.high, "High Risk"],
  ];

  return (
    <section className="section reveal">
      <div className="results-top">
        <Card className="glass score-card">
          <div className="lbl">Compliance Score</div>

          <div className="score-ring">
            <svg viewBox="0 0 120 120">
              <circle className="ring-bg" cx="60" cy="60" r={R} />

              <circle
                className="ring-fg"
                cx="60"
                cy="60"
                r={R}
                strokeDasharray={CIRC}
                strokeDashoffset={offset}
                transform="rotate(-90 60 60)"
              />
            </svg>

            <div className="score-num">
              <b>{analysis.score}%</b>
              <small>Score</small>
            </div>
          </div>

          <p className="score-note">
            Moderate compliance. {analysis.counts.high} high-risk clauses
            require attention before signing.
          </p>
        </Card>

        <div className="results-right">
          <div className="stat-cards">
            {stats.map(([icon, level, num, cap]) => {
              const StatIcon = iconMap[icon];

              return (
                <Card className="glass stat-card" key={cap}>
                  <div className={`ico-box ${level}`}>
                    <StatIcon size={22} />
                  </div>

                  <div className="num">{num}</div>
                  <div className="cap">{cap}</div>
                </Card>
              );
            })}
          </div>

          <Card className="glass dist">
            <div className="card-head">
              <div>
                <h2>Risk Distribution</h2>
                <div className="sub">
                  Across {analysis.clausesReviewed} reviewed clauses
                </div>
              </div>

              <div className="dist-legend-top">
                <span>
                  <i className="dot good" /> Compliant
                </span>

                <span>
                  <i className="dot warn" /> Medium
                </span>

                <span>
                  <i className="dot bad" /> High
                </span>
              </div>
            </div>

            <div className="dist-bar">
              {analysis.distribution.map((d) => (
                <div
                  key={d.key}
                  className={`seg ${d.level}`}
                  style={{ width: `${d.pct}%` }}
                />
              ))}
            </div>

            <div className="dist-cols">
              {analysis.distribution.map((d) => (
                <div className="dist-col" key={d.key}>
                  <div className="dc-head">
                    <span className="k">{d.key}</span>
                    <span className="v">
                      {d.count} · {d.pct}%
                    </span>
                  </div>

                  <div className="mini">
                    <i
                      className={d.level}
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
