import { useState } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import { FileText, Copy } from "lucide-react";

export default function NegotiationSection({ analysis }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(analysis.negotiation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <section className="section reveal">
      <Card className="glass negotiation-wrapper">
        <div className="section-head left">
          <h2>Negotiation Response</h2>
          <p>Ready-to-send message to the counterparty</p>
        </div>

        <Card className="glass nego-content">
          <div className="nego-head">
            <span className="left">
              <FileText size={15} />
              Draft · auto-generated
            </span>

            <Button
              variant="ghost"
              className="small"
              onClick={copy}
            >
              <Copy size={15} />
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          <pre className="negotiation">
            {analysis.negotiation}
          </pre>
        </Card>
      </Card>
    </section>
  );
}
