import { CalendarClock, Edit3, Plus, RefreshCw, Save, Search, Wand2, Wrench, X } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { Status } from "../components/Status";
import { useI18n } from "../i18n";
import type { ServiceRecord, ServiceRecordPayload, Vehicle, VehiclePayload } from "../types/domain";
import { formatCurrency, formatDate, formatNumber, todayIsoDate } from "../utils";

type VehiclesPageProps = {
  vehicles: Vehicle[];
  serviceRecords: ServiceRecord[];
  selectedVehicleId: number | null;
  loading: boolean;
  error: string | null;
  onSelectVehicle: (id: number) => void;
  onRefresh: () => Promise<void>;
  onSaveVehicle: (vehicle: VehiclePayload, id?: number) => Promise<void>;
  onCreateServiceRecord: (record: ServiceRecordPayload) => Promise<void>;
};

type SheetMode = "create-vehicle" | "edit-vehicle" | "log-service" | null;

const emptyVehicle: VehiclePayload = {
  vin: "",
  manufacturer: "",
  model: "",
  modelYear: new Date().getFullYear(),
  mileageKm: 0,
  fuelType: "Petrol",
  transmission: "Automatic",
  firstRegistrationDate: todayIsoDate(),
  askingPrice: null,
  ownerId: null
};

function vehicleName(vehicle: Vehicle): string {
  return `${vehicle.manufacturer.trim()} ${vehicle.model.trim()}`;
}

function ownerName(vehicle: Vehicle, dealerStockLabel = "Dealer stock"): string {
  return vehicle.owner ? `${vehicle.owner.firstName} ${vehicle.owner.lastName}` : dealerStockLabel;
}

function vehicleStatus(vehicle: Vehicle, records: ServiceRecord[] = []): { labelKey: string; tone: "good" | "warn" | "neutral" } {
  if (vehicle.owner) return { labelKey: "intake.sold", tone: "neutral" };
  if (!vehicle.askingPrice || vehicle.vin.length < 17) return { labelKey: "intake.inIntake", tone: "warn" };
  if (vehicle.mileageKm > 80000 && records.length === 0) return { labelKey: "intake.inWorkshop", tone: "warn" };
  return { labelKey: "intake.readyForSale", tone: "good" };
}

function decodeVehicleSeed(vin: string): Partial<VehiclePayload> | null {
  const normalized = vin.trim().toUpperCase();
  if (normalized.startsWith("WBA") || normalized.startsWith("WBS")) {
    return { manufacturer: "BMW", model: normalized.startsWith("WBS") ? "M4" : "3 Series", fuelType: "Petrol", transmission: "Automatic" };
  }
  if (normalized.startsWith("5YJ")) {
    return { manufacturer: "Tesla", model: "Model 3", fuelType: "Electric", transmission: "Automatic" };
  }
  if (normalized.startsWith("JT")) {
    return { manufacturer: "Toyota", model: "Corolla", fuelType: "Hybrid", transmission: "Automatic" };
  }
  if (normalized.startsWith("MBA") || normalized.startsWith("WDB")) {
    return { manufacturer: "Mercedes", model: "Vklass", fuelType: "Diesel", transmission: "Automatic" };
  }
  return null;
}

export function VehiclesPage({
  vehicles,
  serviceRecords,
  selectedVehicleId,
  loading,
  error,
  onSelectVehicle,
  onRefresh,
  onSaveVehicle,
  onCreateServiceRecord
}: VehiclesPageProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [sheetMode, setSheetMode] = useState<SheetMode>(null);
  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0] ?? null;

  const filteredVehicles = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    if (!lowerQuery) return vehicles;

    return vehicles.filter((vehicle) =>
      [
        vehicle.vin,
        vehicle.manufacturer,
        vehicle.model,
        String(vehicle.modelYear),
        ownerName(vehicle, t("intake.dealerStock")),
        formatCurrency(vehicle.askingPrice),
        formatNumber(vehicle.mileageKm)
      ]
        .join(" ")
        .toLowerCase()
        .includes(lowerQuery)
    );
  }, [query, t, vehicles]);

  const selectedRecords = selectedVehicle ? serviceRecords.filter((record) => record.vehicleId === selectedVehicle.id) : [];

  return (
    <section className="page-stack intake-page">
      <header className="intake-header">
        <div>
          <div className="eyebrow">{t("intake.title")}</div>
          <h2>{t("intake.title")}</h2>
        </div>
        <label className="search-field intake-search">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("intake.search")} />
        </label>
        <div className="intake-actions">
          <button className="button secondary" onClick={() => void onRefresh()} type="button">
            <RefreshCw size={16} />
            {t("common.refresh")}
          </button>
          <button className="button primary" onClick={() => setSheetMode("create-vehicle")} type="button">
            <Plus size={16} />
            {t("intake.add")}
          </button>
        </div>
      </header>

      <Status loading={loading} error={error} empty={!loading && filteredVehicles.length === 0} />

      <section className="panel inventory-panel">
        <div className="panel-header">
          <div>
            <h2>{t("intake.tableTitle")}</h2>
            <p>{t("intake.tableHint")}</p>
          </div>
          <strong>{filteredVehicles.length}</strong>
        </div>
        <div className="table-wrap inventory-table">
          <table>
            <thead>
              <tr>
                <th>{t("common.status")}</th>
                <th>{t("intake.vehicle")}</th>
                <th>{t("intake.vin")}</th>
                <th>{t("intake.owner")}</th>
                <th>{t("intake.year")}</th>
                <th>{t("intake.mileage")}</th>
                <th>{t("intake.askingPrice")}</th>
                <th>{t("common.edit")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((vehicle) => {
                const vehicleRecords = serviceRecords.filter((record) => record.vehicleId === vehicle.id);
                const status = vehicleStatus(vehicle, vehicleRecords);
                return (
                  <tr
                    className={selectedVehicle?.id === vehicle.id ? "active" : ""}
                    key={vehicle.id}
                    onClick={() => onSelectVehicle(vehicle.id)}
                  >
                    <td data-label={t("common.status")}>
                      <span className={`status-badge ${status.tone}`}>{t(status.labelKey)}</span>
                    </td>
                    <td data-label={t("intake.vehicle")}>
                      <strong>{vehicleName(vehicle)}</strong>
                      <span>{vehicle.fuelType} · {vehicle.transmission}</span>
                    </td>
                    <td data-label={t("intake.vin")}>{vehicle.vin}</td>
                    <td data-label={t("intake.owner")}>{ownerName(vehicle, t("intake.dealerStock"))}</td>
                    <td data-label={t("intake.year")}>{vehicle.modelYear}</td>
                    <td data-label={t("intake.mileage")}>{formatNumber(vehicle.mileageKm)} km</td>
                    <td data-label={t("intake.askingPrice")}>{formatCurrency(vehicle.askingPrice)}</td>
                    <td data-label={t("common.edit")}>
                      <button
                        className="button secondary compact-button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectVehicle(vehicle.id);
                          setSheetMode("edit-vehicle");
                        }}
                        type="button"
                      >
                        <Edit3 size={15} />
                        {t("common.edit")}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedVehicle ? (
        <VehicleDetail
          vehicle={selectedVehicle}
          serviceRecords={selectedRecords}
          onEdit={() => setSheetMode("edit-vehicle")}
          onLogService={() => setSheetMode("log-service")}
        />
      ) : (
        <section className="panel empty-detail">
          <strong>{t("intake.noVehicleTitle")}</strong>
          <span>{t("intake.noVehicleText")}</span>
        </section>
      )}

      <Sheet
        open={sheetMode === "create-vehicle" || sheetMode === "edit-vehicle"}
        title={sheetMode === "edit-vehicle" ? t("intake.editTitle") : t("intake.addTitle")}
        subtitle={sheetMode === "edit-vehicle" ? selectedVehicle?.vin ?? "Selected vehicle" : t("intake.sheetSubtitle")}
        onClose={() => setSheetMode(null)}
      >
        <VehicleForm
          key={`${sheetMode}-${selectedVehicle?.id ?? "new"}`}
          mode={sheetMode === "edit-vehicle" ? "edit" : "create"}
          vehicle={sheetMode === "edit-vehicle" ? selectedVehicle : null}
          onSubmit={async (payload, id) => {
            await onSaveVehicle(payload, id);
            setSheetMode(null);
          }}
        />
      </Sheet>

      {selectedVehicle && (
        <Sheet
          open={sheetMode === "log-service"}
          title={t("intake.logService")}
          subtitle={vehicleName(selectedVehicle)}
          onClose={() => setSheetMode(null)}
        >
          <ServiceForm
            key={selectedVehicle.id}
            vehicle={selectedVehicle}
            onCreate={async (payload) => {
              await onCreateServiceRecord(payload);
              setSheetMode(null);
            }}
          />
        </Sheet>
      )}
    </section>
  );
}

function VehicleDetail({
  vehicle,
  serviceRecords,
  onEdit,
  onLogService
}: {
  vehicle: Vehicle;
  serviceRecords: ServiceRecord[];
  onEdit: () => void;
  onLogService: () => void;
}) {
  const { t } = useI18n();
  const status = vehicleStatus(vehicle, serviceRecords);

  return (
    <section className="panel vehicle-detail-card">
      <div className="vehicle-detail-header">
        <div>
          <span className={`status-badge ${status.tone}`}>{t(status.labelKey)}</span>
          <h2>{vehicleName(vehicle)}</h2>
          <p>{vehicle.vin}</p>
        </div>
        <button className="button secondary" onClick={onEdit} type="button">
          <Edit3 size={16} />
          {t("common.edit")}
        </button>
      </div>

      <div className="intake-stat-grid">
        <Info label={t("intake.year")} value={String(vehicle.modelYear)} />
        <Info label={t("intake.mileage")} value={`${formatNumber(vehicle.mileageKm)} km`} />
        <Info label={t("intake.fuel")} value={vehicle.fuelType} />
        <Info label={t("intake.transmission")} value={vehicle.transmission} />
        <Info label={t("intake.registered")} value={formatDate(vehicle.firstRegistrationDate)} />
        <Info label={t("intake.askingPrice")} value={formatCurrency(vehicle.askingPrice)} />
      </div>

      <section className="service-table-section">
        <div className="section-title with-action">
          <span>
            <Wrench size={16} />
            <h3>{t("intake.serviceHistory")}</h3>
          </span>
          <button className="button secondary" onClick={onLogService} type="button">
            <Plus size={16} />
            {t("intake.logService")}
          </button>
        </div>
        <div className="table-wrap service-history-table">
          <table>
            <thead>
              <tr>
                <th>{t("common.date")}</th>
                <th>{t("intake.mileage")}</th>
                <th>{t("common.description")}</th>
                <th>{t("common.workshop")}</th>
                <th>{t("common.cost")}</th>
              </tr>
            </thead>
            <tbody>
              {serviceRecords.map((record) => (
                <tr key={record.id}>
                  <td data-label={t("common.date")}>{formatDate(record.serviceDate)}</td>
                  <td data-label={t("intake.mileage")}>{formatNumber(record.mileageKm)} km</td>
                  <td data-label={t("common.description")}>{record.description}</td>
                  <td data-label={t("common.workshop")}>{record.performedBy ?? "n/a"}</td>
                  <td data-label={t("common.cost")}>{formatCurrency(record.cost)}</td>
                </tr>
              ))}
              {serviceRecords.length === 0 && (
                <tr>
                  <td colSpan={5}>{t("intake.noService")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="info-cell">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Sheet({
  open,
  title,
  subtitle,
  onClose,
  children
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="sheet-layer" role="presentation">
      <button className="sheet-backdrop" aria-label={t("common.close")} onClick={onClose} type="button" />
      <aside aria-modal="true" className="sheet-panel" role="dialog">
        <header className="sheet-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-button" onClick={onClose} title={t("common.close")} type="button">
            <X size={16} />
          </button>
        </header>
        {children}
      </aside>
    </div>
  );
}

function VehicleForm({
  mode,
  vehicle,
  onSubmit
}: {
  mode: "create" | "edit";
  vehicle: Vehicle | null;
  onSubmit: (vehicle: VehiclePayload, id?: number) => Promise<void>;
}) {
  const { t } = useI18n();
  const [form, setForm] = useState<VehiclePayload>(
    vehicle
      ? {
          vin: vehicle.vin,
          manufacturer: vehicle.manufacturer,
          model: vehicle.model,
          modelYear: vehicle.modelYear,
          mileageKm: vehicle.mileageKm,
          fuelType: vehicle.fuelType,
          transmission: vehicle.transmission,
          firstRegistrationDate: vehicle.firstRegistrationDate,
          askingPrice: vehicle.askingPrice,
          ownerId: vehicle.owner?.id ?? null
        }
      : emptyVehicle
  );
  const [saving, setSaving] = useState(false);
  const decodedVehicle = decodeVehicleSeed(form.vin);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit(form, mode === "edit" ? vehicle?.id : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="sheet-form form-grid" onSubmit={(event) => void submit(event)}>
      <TextField label={t("intake.vin")} value={form.vin} onChange={(vin) => setForm({ ...form, vin })} maxLength={17} />
      <div className="vin-helper">
        <div className="state-line">
          {decodedVehicle
            ? t("intake.decodeVinHint", {
                manufacturer: decodedVehicle.manufacturer ?? "",
                model: decodedVehicle.model ?? ""
              })
            : t("intake.decodeVinUnavailable")}
        </div>
        <button
          className="button secondary"
          disabled={!decodedVehicle}
          onClick={() => decodedVehicle && setForm({ ...form, vin: form.vin.toUpperCase(), ...decodedVehicle })}
          type="button"
        >
          <Wand2 size={16} />
          {t("intake.decodeVin")}
        </button>
      </div>
      <TextField label={t("intake.manufacturer")} value={form.manufacturer} onChange={(manufacturer) => setForm({ ...form, manufacturer })} />
      <TextField label={t("intake.model")} value={form.model} onChange={(model) => setForm({ ...form, model })} />
      <NumberField label={t("intake.year")} value={form.modelYear} onChange={(modelYear) => setForm({ ...form, modelYear })} />
      <NumberField label={t("intake.mileage")} value={form.mileageKm} onChange={(mileageKm) => setForm({ ...form, mileageKm })} />
      <TextField label={t("intake.fuel")} value={form.fuelType} onChange={(fuelType) => setForm({ ...form, fuelType })} />
      <TextField label={t("intake.transmission")} value={form.transmission} onChange={(transmission) => setForm({ ...form, transmission })} />
      <DateField label={t("intake.registered")} value={form.firstRegistrationDate ?? ""} onChange={(firstRegistrationDate) => setForm({ ...form, firstRegistrationDate })} />
      <NumberField label={t("intake.askingPrice")} value={form.askingPrice ?? 0} onChange={(askingPrice) => setForm({ ...form, askingPrice })} />
      <div className="form-actions">
        <button className="button primary" disabled={saving} type="submit">
          <Save size={16} />
          {saving ? t("common.saving") : t("common.save")}
        </button>
      </div>
    </form>
  );
}

function ServiceForm({
  vehicle,
  onCreate
}: {
  vehicle: Vehicle;
  onCreate: (record: ServiceRecordPayload) => Promise<void>;
}) {
  const { t } = useI18n();
  const [form, setForm] = useState<ServiceRecordPayload>({
    vehicleId: vehicle.id,
    serviceDate: todayIsoDate(),
    mileageKm: vehicle.mileageKm,
    description: "",
    performedBy: "",
    cost: null
  });
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await onCreate({ ...form, vehicleId: vehicle.id });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="sheet-form form-grid" onSubmit={(event) => void submit(event)}>
      <DateField label={t("common.date")} value={form.serviceDate} onChange={(serviceDate) => setForm({ ...form, serviceDate })} />
      <NumberField label={t("intake.mileage")} value={form.mileageKm} onChange={(mileageKm) => setForm({ ...form, mileageKm })} />
      <TextField label={t("common.description")} value={form.description} onChange={(description) => setForm({ ...form, description })} />
      <TextField label={t("common.workshop")} value={form.performedBy ?? ""} onChange={(performedBy) => setForm({ ...form, performedBy })} />
      <NumberField label={t("common.cost")} value={form.cost ?? 0} onChange={(cost) => setForm({ ...form, cost })} />
      <div className="form-actions">
        <button className="button primary" disabled={saving} type="submit">
          <CalendarClock size={16} />
          {saving ? t("common.logging") : t("intake.logService")}
        </button>
      </div>
    </form>
  );
}

function TextField({
  label,
  value,
  onChange,
  maxLength
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input maxLength={maxLength} required value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input required type="number" value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="date" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
