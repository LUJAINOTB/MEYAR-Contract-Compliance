import { useState } from "react";
import { Plus, X } from "lucide-react";
import Card from "../components/Card";
import RecommendationSection from "./RecommendationSection";

const filters = ["all", "high", "medium", "compliant"];

export default function ComplianceAnalysis({ analysis}) {
  const [filter, setFilter] = useState("all");
  const [openIndex, setOpenIndex] = useState(null);

  const clauses =
    filter === "all"
      ? analysis.clauses
      : analysis.clauses.filter(
          (clause) => clause.level.toLowerCase() === filter
        );

  return (
    <section className="section" id="analysis">
      <Card className="clause-card glass">
        <div className="clause-head">
          <div>
            <h2>Clause-by-clause analysis</h2>
            <p>Each clause checked against Saudi regulations</p>
          </div>

          <div className="clause-filters">
            {filters.map((item) => (
              <button
                type="button"
                key={item}
                className={filter === item ? "active" : ""}
                onClick={() => {
                  setFilter(item);
                  setOpenIndex(null);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="clause-list">
          {clauses.map((clause, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                className={`clause-row ${isOpen ? "active" : ""}`}
                key={`${clause.title}-${index}`}
              >
                <button
                  type="button"
                  className="clause-trigger"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                >
                  <div className="clause-num">{index + 1}</div>

                  <div className="clause-info">
                    <h3>{clause.title}</h3>
                    <p>{clause.ref}</p>
                  </div>

                  <div className="clause-actions">
                    <span
                      className={`clause-status ${clause.level.toLowerCase()}`}
                    >
                      {clause.level}
                    </span>

                    <span className="clause-toggle">
                      {isOpen ? <X size={17} /> : <Plus size={17} />}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="clause-recommendation">
                    <RecommendationSection
                      recommendation={clause.recommendation}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
