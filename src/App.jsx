import { useState } from "react";
import { useJama } from "./state/useJama";
import { useTheme } from "./state/useTheme";
import Step1People from "./components/Step1People";
import Step2Items from "./components/Step2Items";
import Summary from "./components/Summary";

export default function App() {
  const jama = useJama();
  const { theme, setTheme } = useTheme();
  const [step, setStep] = useState("people");
  const [result, setResult] = useState(null);

  function handleCalculate() {
    setResult(jama.calculate());
    setTimeout(
      () =>
        document
          .getElementById("summary")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  }

  function handleTipPct(pct) {
    jama.applyTipPct(pct);
    if (result)
      setResult(jama.calculate({ overrideTipPct: pct, overrideTipFixed: 0 }));
  }

  function handleTipFixed(amount) {
    jama.applyTipFixed(amount);
    if (result)
      setResult(
        jama.calculate({ overrideTipPct: 0, overrideTipFixed: amount }),
      );
  }

  function withRecalc(fn) {
    return (...args) => {
      const val = fn(...args);
      setResult(null);
      return val;
    };
  }

  return (
    <div className="max-w">
      <header>
        <h1>
          <span>Jama</span>
        </h1>
        <p>Divide la cuenta sin drama</p>
        <div className="theme-toggle">
          <button
            onClick={() => setTheme("system")}
            className={theme === "system" ? "active" : ""}
            title="Modo sistema"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
          </button>
          <button
            onClick={() => setTheme("dark")}
            className={theme === "dark" ? "active" : ""}
            title="Modo oscuro"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
          <button
            onClick={() => setTheme("light")}
            className={theme === "light" ? "active" : ""}
            title="Modo claro"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          </button>
        </div>
      </header>

      <div className="step-indicator">
        <div className={`step-dot${step === "people" ? " active" : ""}`} />
        <div className="step-line" />
        <div className={`step-dot${step === "items" ? " active" : ""}`} />
      </div>

      {step === "people" ? (
        <Step1People
          people={jama.people}
          honoredId={jama.honoredId}
          onAdd={jama.addPerson}
          onRemove={jama.removePerson}
          onToggleHonored={jama.toggleHonored}
        />
      ) : (
        <>
          <div className="step-back">
            <button
              className="btn-back"
              onClick={() => {
                setStep("people");
                setResult(null);
              }}
            >
              ← Cambiar personas
            </button>
            <div className="people-mini">
              <span className="people-count">
                {jama.people.length}{" "}
                {jama.people.length === 1 ? "persona" : "personas"}
              </span>
            </div>
          </div>
          <Step2Items
            items={jama.items}
            people={jama.people}
            honoredId={jama.honoredId}
            onAdd={withRecalc(jama.addItem)}
            onRemove={withRecalc(jama.removeItem)}
          />
        </>
      )}

      {result && (
        <div id="summary">
          <Summary
            result={result}
            tipPct={jama.tipPct}
            tipFixed={jama.tipFixed}
            tipPctEquiv={jama.tipPctEquiv}
            onTipPct={handleTipPct}
            onTipFixed={handleTipFixed}
          />
        </div>
      )}

      {step === "people" && jama.people.length > 0 && (
        <div className="fab">
          <div className="fab-inner">
            <button onClick={() => setStep("items")}>Agregar pedidos →</button>
          </div>
        </div>
      )}

      {step === "items" && jama.hasContent && !result && (
        <div className="fab">
          <div className="fab-inner">
            <button onClick={handleCalculate}>Ver cómo nos toca pagar</button>
          </div>
        </div>
      )}
    </div>
  );
}
