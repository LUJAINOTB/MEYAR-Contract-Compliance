import { useRef, useState } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import { Upload, LoaderCircle, FileCheck, AlertCircle } from "lucide-react";

export default function UploadSection({
  status,
  progress,
  fileName,
  clausesReviewed,
  onAnalyze,
  onReset,
  error,
}) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [fileError, setFileError] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setFileError("Please upload a PDF file.");
      return;
    }
    setFileError(null);
    onAnalyze?.(file);
  };

  const pick = (e) => handleFile(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const visibleError = error || fileError;

  return (
    <section className="card glass uploader" id="upload">
      {status === "idle" && (
        <div
          className={`dropzone ${drag ? "drag" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
        >
          <div className="drop-ico">
            <Upload size={28} />
          </div>

          <h3>Drop your contract here</h3>

          <p className="muted">
            PDF only · Processed securely
          </p>

          {visibleError && (
            <div
              className="upload-error"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--bad)",
                fontSize: "0.875rem",
                marginTop: "4px",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <AlertCircle size={15} />
              {visibleError}
            </div>
          )}

          <Button
            variant="primary"
            className="choose"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Choose PDF file
          </Button>

          <input
            ref={inputRef}
            id="file"
            type="file"
            accept="application/pdf"
            hidden
            onChange={pick}
          />
        </div>
      )}

      {status === "analyzing" && (
        <div className="analyzing">
          <div className="spin-ico">
            <LoaderCircle size={28} />
          </div>

          <h3>Analyzing {fileName}</h3>

          <p className="phase">
            Extracting clauses · Matching against Saudi regulatory knowledge
            base · Scoring risk
          </p>

          <div className="progress">
            <div className="progress-head">
              <span>Reviewing clauses…</span>
              <span>{progress}%</span>
            </div>

            <div className="bar">
              <div
                className="fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {status === "done" && (
        <div className="file-head">
          <div className="file-left">
            <div className="file-ico">
              <FileCheck size={24} />
            </div>

            <div>
              <div className="file-name">{fileName}</div>

              <div className="file-meta">
                Analysis complete · {clausesReviewed} clauses reviewed
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            className="small"
            onClick={onReset}
          >
            Analyze another
          </Button>
        </div>
      )}
    </section>
  );
}
