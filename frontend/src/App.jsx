import { useState, useRef, useCallback } from "react";

import "./styles/global.css";
import "./styles/components.css";
import "./styles/sections.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import HeroSection from "./sections/HeroSection";
import UploadSection from "./sections/UploadSection";
import HowItWorksSection from "./sections/HowItWorksSection";
import ScoreSection from "./sections/ScoreSection";
import ComplianceAnalysis from "./sections/ComplianceAnalysis";
import ImpactSection from "./sections/ImpactSection";
import NegotiationSection from "./sections/NegotiationSection";

import { analyzeContract } from "./lib/api";

function App() {
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const [report, setReport] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const rafRef = useRef(0);

  const startFakeProgress = useCallback(() => {
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const t = 1 - Math.exp(-elapsed / 40000);
      setProgress(Math.round(t * 90));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startAnalysis = useCallback(
    async (file) => {
      const name = file?.name ?? "";

      document
        .getElementById("upload")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });

      setFileName(name);
      setUploadError(null);
      setStatus("analyzing");
      setProgress(0);

      startFakeProgress();

      try {
        const result = await analyzeContract(file);

        cancelAnimationFrame(rafRef.current);
        setReport(result);
        setProgress(100);
        setStatus("done");

        setTimeout(() => {
          document
            .getElementById("results")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 140);
      } catch (err) {
        cancelAnimationFrame(rafRef.current);
        setUploadError(
          err.message ??
            "Analysis failed. Please check your connection and try again."
        );
        setStatus("idle");
        setProgress(0);
      }
    },
    [startFakeProgress]
  );

  const reset = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    setStatus("idle");
    setProgress(0);
    setFileName("");
    setReport(null);
    setUploadError(null);

    document
      .getElementById("upload")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const goHome = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      <div className="grid-bg" />

      <Navbar onHome={goHome} />

      <main id="top">
        <HeroSection />

        <UploadSection
          status={status}
          progress={progress}
          fileName={fileName}
          clausesReviewed={report?.clausesReviewed ?? 0}
          onAnalyze={startAnalysis}
          onReset={reset}
          error={uploadError}
        />

        {status === "done" && report && (
          <div id="results">
            <ScoreSection analysis={report} />
            <ComplianceAnalysis analysis={report} />
            <NegotiationSection analysis={report} />
            <ImpactSection analysis={report} />
          </div>
        )}

        <HowItWorksSection />
      </main>

      <Footer />
    </>
  );
}

export default App;