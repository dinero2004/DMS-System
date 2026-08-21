import {
  AlertTriangle,
  CheckCircle2,
  Gauge,
  RefreshCw,
  TrendingDown,
  TrendingUp
} from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { Status } from "../components/Status";
import type { ManufacturerProtocol, MarketReference, ServiceRecord, ValuationSuggestion, Vehicle } from "../types/domain";
import { formatCurrency, formatNumber } from "../utils";

type ValuationPageProps = {
  vehicles: Vehicle[];
  serviceRecords: ServiceRecord[];
  protocols: ManufacturerProtocol[];
  marketReferences: MarketReference[];
  selectedVehicleId: number | null;
  loading: boolean;
  error: string | null;
  onSelectVehicle: (id: number) => void;
  onSuggest: (vehicleId: number) => Promise<ValuationSuggestion>;
};

export function ValuationPage({
  vehicles,
  serviceRecords,
  protocols,
  marketReferences,
  selectedVehicleId,
  loading,
  error,
  onSelectVehicle,
  onSuggest
}: ValuationPageProps) {
  const [suggestion, setSuggestion] = useState<ValuationSuggestion | null>(null);
  const [running, setRunning] = useState(false);
  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0] ?? null;
  const vehicleRecords = selectedVehicle ? serviceRecords.filter((record) => record.vehicleId === selectedVehicle.id) : [];
  const vehicleProtocol = selectedVehicle
    ? protocols.find((protocol) => sameText(protocol.manufacturer, selectedVehicle.manufacturer) && sameText(protocol.model, selectedVehicle.model)) ?? null
    : null;
  const vehicleReferences = selectedVehicle
    ? marketReferences.filter(
        (reference) => sameText(reference.manufacturer, selectedVehicle.manufacturer) && sameText(reference.model, selectedVehicle.model)
      )
    : [];
  const readinessScore = selectedVehicle
    ? calculateReadinessScore(selectedVehicle, vehicleRecords, vehicleProtocol, vehicleReferences)
    : 0;
  const decision = getDecision(suggestion);

  useEffect(() => {
    if (vehicles.length > 0 && !vehicles.some((vehicle) => vehicle.id === selectedVehicleId)) {
      onSelectVehicle(vehicles[0].id);
    }
  }, [onSelectVehicle, selectedVehicleId, vehicles]);

  useEffect(() => {
    setSuggestion(null);
  }, [selectedVehicleId]);

  async function runValuation() {
    if (!selectedVehicle) {
      return;
    }
    setRunning(true);
    try {
      setSuggestion(await onSuggest(selectedVehicle.id));
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="page-stack">
      <Status loading={loading} error={error} empty={!loading && vehicles.length === 0} />

      <section className="panel valuation-panel">
        <div className="panel-header valuation-header">
          <div>
            <h2>Vehicle valuation</h2>
            <p>Select a vehicle and review one clear valuation result.</p>
          </div>
          <div className="valuation-header-actions">
            <div className={`readiness-inline ${readinessScore === 100 ? "complete" : "review"}`} aria-label={`Evidence readiness ${readinessScore}%`}>
              {readinessScore === 100 ? <CheckCircle2 size={17} /> : <AlertTriangle size={17} />}
              <span>Evidence</span>
              <strong>{readinessScore}% ready</strong>
            </div>
            <button className="button primary" disabled={!selectedVehicle || running} onClick={() => void runValuation()} type="button">
              {running ? <RefreshCw className="spin" size={16} /> : <Gauge size={16} />}
              {running ? "Calculating" : "Run valuation"}
            </button>
          </div>
        </div>

        <div className="valuation-input-row">
          <label className="field">
            <span>Vehicle</span>
            <select value={selectedVehicle?.id ?? ""} onChange={(event) => onSelectVehicle(Number(event.target.value))}>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.manufacturer} {vehicle.model} · {vehicle.vin}
                </option>
              ))}
            </select>
          </label>
          {selectedVehicle && (
            <div className="valuation-context">
              <Info label="Mileage" value={`${formatNumber(selectedVehicle.mileageKm)} km`} />
              <Info label="Asking price" value={formatCurrency(selectedVehicle.askingPrice)} />
              <Info label="Year" value={String(selectedVehicle.modelYear)} />
            </div>
          )}
        </div>

        {suggestion && decision ? (
          <ValuationSummary suggestion={suggestion} decision={decision} />
        ) : (
          <section className="valuation-summary pending" aria-live="polite">
            <div>
              <span>Valuation result</span>
              <strong>Not calculated</strong>
              <small>The suggested price will appear here immediately.</small>
            </div>
          </section>
        )}
      </section>

      {suggestion && (
        <section className="valuation-result">
          <div className="factor-grid">
            <FactorList title="Supporting factors" icon={TrendingUp} items={suggestion.positiveFactors} tone="positive" />
            <FactorList title="Risk factors" icon={TrendingDown} items={suggestion.negativeFactors} tone="negative" />
            <FactorList
              title="Missing data"
              icon={suggestion.missingDataWarnings.length === 0 ? CheckCircle2 : AlertTriangle}
              items={suggestion.missingDataWarnings}
              tone={suggestion.missingDataWarnings.length === 0 ? "complete" : "warning"}
              emptyLabel="Complete — no missing data"
            />
          </div>

          <details className="panel explanation-panel">
            <summary>How was this price calculated?</summary>
            <p>{suggestion.explanation}</p>
          </details>
        </section>
      )}
    </section>
  );
}

type Decision = {
  tone: "strong" | "review" | "caution";
  title: string;
  text: string;
};

function ValuationSummary({ suggestion, decision }: { suggestion: ValuationSuggestion; decision: Decision }) {
  return (
    <section className={`valuation-summary ${decision.tone}`} aria-live="polite">
      <div className="valuation-price">
        <span>Suggested price</span>
        <strong>{formatCurrency(suggestion.suggestedPrice)}</strong>
        <small>Editable recommendation</small>
      </div>
      <div className="valuation-confidence">
        <div>
          <span>Confidence</span>
          <strong>{suggestion.confidenceScore}/100</strong>
        </div>
        <div
          className="confidence-bar"
          role="progressbar"
          aria-label="Valuation confidence"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={suggestion.confidenceScore}
        >
          <span style={{ width: `${suggestion.confidenceScore}%` }} />
        </div>
      </div>
      <div className="valuation-decision">
        <span>Next step</span>
        <strong>{decision.title}</strong>
        <small>{decision.text}</small>
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="mini-info">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function FactorList({
  title,
  icon: Icon,
  items,
  tone,
  emptyLabel = "None"
}: {
  title: string;
  icon: React.ComponentType<{ size?: number }>;
  items: string[];
  tone: "positive" | "negative" | "warning" | "complete";
  emptyLabel?: string;
}) {
  return (
    <section className={`panel factor-list ${tone}`}>
      <div className="section-title">
        <Icon size={16} />
        <h3>{title}</h3>
      </div>
      {items.length === 0 ? (
        <div className="factor-empty">{emptyLabel}</div>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

function sameText(left: string, right: string) {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

function calculateReadinessScore(
  vehicle: Vehicle,
  records: ServiceRecord[],
  protocol: ManufacturerProtocol | null,
  references: MarketReference[]
) {
  const checks = [
    Boolean(vehicle.vin && vehicle.manufacturer && vehicle.model),
    Boolean(vehicle.modelYear && vehicle.mileageKm >= 0),
    references.length > 0,
    records.length > 0,
    Boolean(protocol)
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function getDecision(suggestion: ValuationSuggestion | null): Decision | null {
  if (!suggestion) {
    return null;
  }

  if (suggestion.confidenceScore >= 85 && suggestion.missingDataWarnings.length === 0) {
    return {
      tone: "strong",
      title: "Ready for sales discussion",
      text: "The price can be used as a supported recommendation. A user should still review the evidence before releasing an offer."
    };
  }

  if (suggestion.confidenceScore >= 70) {
    return {
      tone: "review",
      title: "Review evidence before release",
      text: "The result is usable for orientation, but the missing or negative factors should be checked before a final decision."
    };
  }

  return {
    tone: "caution",
    title: "Needs more data",
    text: "The valuation should stay internal until the vehicle record, reference data, or service history is improved."
  };
}
