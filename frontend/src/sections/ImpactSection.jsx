import Card from "../components/Card";
import { Scale, Banknote, Settings } from "lucide-react";

const iconMap = {
  scales: Scale,
  money: Banknote,
  gear: Settings,
};

export default function ImpactSection({ analysis }) {
  return (
    <section className="section reveal">
      <Card className="glass impact-wrapper">
        <div className="section-head left">
          <h2>Impact Analysis</h2>
          <p>Predicted consequences if clauses are signed as-is</p>
        </div>

        <div className="impact-cards">
          {analysis.impact.map((c) => {
            const ImpactIcon = iconMap[c.icon];

            return (
              <div
                className={`impact-card ${c.kind}`}
                key={c.title}
              >
                <div
                  className={`ico-box ${
                    c.kind === "financial"
                      ? "warn"
                      : c.kind === "operational"
                      ? "bad"
                      : ""
                  }`}
                >
                  <ImpactIcon size={22} />
                </div>

                <h3>{c.title}</h3>

                <ul>
                  {c.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
