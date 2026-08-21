import { ClipboardList, Plus, RefreshCw, Save } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Status } from "../components/Status";
import { useI18n } from "../i18n";
import type { ManufacturerProtocol, ManufacturerProtocolPayload } from "../types/domain";

type ProtocolsPageProps = {
  protocols: ManufacturerProtocol[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onCreateProtocol: (protocol: ManufacturerProtocolPayload) => Promise<void>;
};

const emptyProtocol: ManufacturerProtocolPayload = {
  manufacturer: "",
  model: "",
  generation: "",
  inspectionChecklist: "",
  knownIssues: "",
  valuationGuidance: ""
};

export function ProtocolsPage({ protocols, loading, error, onRefresh, onCreateProtocol }: ProtocolsPageProps) {
  const { t } = useI18n();
  const [form, setForm] = useState<ManufacturerProtocolPayload>(emptyProtocol);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await onCreateProtocol(form);
      setForm(emptyProtocol);
    } finally {
      setSaving(false);
    }
  }

  function useExample() {
    setForm({
      manufacturer: "BMW",
      model: "3 Series",
      generation: "G20 / F30",
      inspectionChecklist: t("protocols.exampleChecklist"),
      knownIssues: t("protocols.exampleIssues"),
      valuationGuidance: t("protocols.exampleGuidance")
    });
  }

  return (
    <section className="page-stack">
      <div className="toolbar">
        <button className="button secondary" onClick={() => void onRefresh()} type="button">
          <RefreshCw size={16} />
          {t("common.refresh")}
        </button>
      </div>
      <Status loading={loading} error={error} empty={!loading && protocols.length === 0} />

      <div className="split-layout protocols-layout">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>{t("protocols.title")}</h2>
              <p>{t("protocols.records", { count: protocols.length })}</p>
            </div>
            <ClipboardList size={20} />
          </div>
          <div className="protocol-list">
            {protocols.map((protocol) => (
              <article className="protocol-item" key={protocol.id}>
                <div>
                  <strong>{protocol.manufacturer} {protocol.model}</strong>
                  <span>{protocol.generation || "General"}</span>
                </div>
                <p>{protocol.valuationGuidance || protocol.inspectionChecklist}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>{t("protocols.add")}</h2>
              <p>{t("protocols.formHint")}</p>
            </div>
            <Plus size={20} />
          </div>
          <div className="example-box">
            <div>
              <strong>{t("protocols.exampleTitle")}</strong>
              <p>{t("protocols.exampleChecklist")}</p>
            </div>
            <button className="button secondary" onClick={useExample} type="button">
              {t("protocols.useExample")}
            </button>
          </div>
          <form className="form-grid single-column" onSubmit={(event) => void submit(event)}>
            <TextField label={t("protocols.manufacturer")} value={form.manufacturer} onChange={(manufacturer) => setForm({ ...form, manufacturer })} placeholder="BMW" />
            <TextField label={t("protocols.model")} value={form.model} onChange={(model) => setForm({ ...form, model })} placeholder="3 Series" />
            <TextField label={t("protocols.generation")} value={form.generation ?? ""} onChange={(generation) => setForm({ ...form, generation })} placeholder="G20 / F30" />
            <TextArea label={t("protocols.checklist")} value={form.inspectionChecklist} onChange={(inspectionChecklist) => setForm({ ...form, inspectionChecklist })} placeholder={t("protocols.exampleChecklist")} required />
            <TextArea label={t("protocols.knownIssues")} value={form.knownIssues ?? ""} onChange={(knownIssues) => setForm({ ...form, knownIssues })} placeholder={t("protocols.exampleIssues")} />
            <TextArea label={t("protocols.guidance")} value={form.valuationGuidance ?? ""} onChange={(valuationGuidance) => setForm({ ...form, valuationGuidance })} placeholder={t("protocols.exampleGuidance")} />
            <div className="form-actions">
              <button className="button primary" disabled={saving} type="submit">
                <Save size={16} />
                {saving ? t("common.saving") : t("common.save")}
              </button>
            </div>
          </form>
        </section>
      </div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input placeholder={placeholder} required value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  required = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea placeholder={placeholder} required={required} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
