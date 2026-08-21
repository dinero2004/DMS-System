import {
  AlertTriangle,
  Banknote,
  Car,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  FileText,
  HandCoins,
  Plus,
  Route,
  Search,
  ShieldCheck,
  UserPlus,
  Wand2
} from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import type { Customer, CustomerPayload, ManufacturerProtocol, ServiceRecord, Vehicle } from "../types/domain";
import { formatCurrency, formatDate, formatNumber } from "../utils";

type OperationsPageProps = {
  customers: Customer[];
  vehicles: Vehicle[];
  serviceRecords: ServiceRecord[];
  protocols: ManufacturerProtocol[];
  selectedVehicleId: number | null;
  onSelectVehicle: (id: number) => void;
  onOpenVehicles: () => void;
  onOpenValuation: () => void;
  onCreateCustomer: (customer: CustomerPayload) => Promise<Customer>;
  onAssignVehicleOwner: (vehicleId: number, customerId: number) => Promise<void>;
};

type SalesStage = "lead" | "customer" | "finance" | "contract" | "payment" | "handover";
type LeadTemperature = "Hot" | "Warm" | "Cold";
type FinanceMode = "cash" | "leasing";
type DocumentStatus = "Open" | "Ready" | "Signed" | "Paid" | "Completed";
type ValidationTone = "ready" | "pending" | "missing";
type HandoverCheckKey = "workshop" | "mfk" | "registration" | "insurance" | "cleaning" | "documents";

type Lead = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  source: string;
  interest: string;
  desiredBudget: number;
  createdAt: string;
  temperature: LeadTemperature;
  note: string;
  stage: SalesStage;
  customerId: number | null;
  vehicleId: number | null;
  documents: Array<{ id: string; labelKey: string; status: DocumentStatus }>;
};

type CustomerProfile = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  since: string;
  vehicles: Vehicle[];
  documents: Lead["documents"];
};

const initialHandoverChecks: Record<HandoverCheckKey, boolean> = {
  workshop: false,
  mfk: false,
  registration: false,
  insurance: false,
  cleaning: false,
  documents: false
};

const handoverItems: Array<{ key: HandoverCheckKey; labelKey: string }> = [
  { key: "workshop", labelKey: "sales.handoverWorkshop" },
  { key: "mfk", labelKey: "sales.handoverMfk" },
  { key: "registration", labelKey: "sales.handoverRegistration" },
  { key: "insurance", labelKey: "sales.handoverInsurance" },
  { key: "cleaning", labelKey: "sales.handoverCleaning" },
  { key: "documents", labelKey: "sales.handoverDocuments" }
];

const workflowSteps: Array<{ key: SalesStage; labelKey: string }> = [
  { key: "lead", labelKey: "sales.lead" },
  { key: "customer", labelKey: "common.customer" },
  { key: "finance", labelKey: "sales.deal" },
  { key: "contract", labelKey: "sales.contract" },
  { key: "payment", labelKey: "sales.payment" },
  { key: "handover", labelKey: "sales.handover" }
];

const plateByVehicleId: Record<number, string> = {
  1: "ZH 421 908",
  2: "GE 884 210",
  3: "ZH 552 019",
  4: "AG 118 042",
  5: "ZH 994 331"
};

const initialLeads: Lead[] = [
  {
    id: 101,
    firstName: "Laura",
    lastName: "Meier",
    email: "laura.meier@example.ch",
    phone: "+41 79 410 22 18",
    address: "Seestrasse 14, 8002 Zurich",
    source: "Website form",
    interest: "BMW M4",
    desiredBudget: 34000,
    createdAt: "2026-08-14",
    temperature: "Hot",
    note: "Customer wants a quick answer and needs a leasing option before visiting the showroom.",
    stage: "lead",
    customerId: null,
    vehicleId: 5,
    documents: createDocuments()
  },
  {
    id: 102,
    firstName: "Nicolas",
    lastName: "Berger",
    email: "nicolas.berger@example.ch",
    phone: "+41 78 220 45 90",
    address: "Route de Lausanne 8, 1201 Geneve",
    source: "Phone call",
    interest: "Mercedes Vklass",
    desiredBudget: 22000,
    createdAt: "2026-08-16",
    temperature: "Warm",
    note: "Needs a van and asked for monthly leasing first.",
    stage: "customer",
    customerId: null,
    vehicleId: 4,
    documents: createDocuments(["customer"])
  },
  {
    id: 103,
    firstName: "Mira",
    lastName: "Kostic",
    email: "mira.kostic@example.ch",
    phone: "+41 76 881 13 70",
    address: "Badenerstrasse 201, 8004 Zurich",
    source: "Walk-in",
    interest: "Toyota Corolla",
    desiredBudget: 21000,
    createdAt: "2026-08-17",
    temperature: "Cold",
    note: "Family car request. Vehicle is not selected yet.",
    stage: "lead",
    customerId: null,
    vehicleId: null,
    documents: createDocuments()
  }
];

function createDocuments(done: Array<"customer" | "finance" | "contract" | "payment" | "handover"> = []): Lead["documents"] {
  return [
    { id: "customer", labelKey: "sales.customer", status: done.includes("customer") ? "Ready" : "Open" },
    { id: "finance", labelKey: "sales.quote", status: done.includes("finance") ? "Ready" : "Open" },
    { id: "contract", labelKey: "sales.contractText", status: done.includes("contract") ? "Signed" : "Open" },
    { id: "payment", labelKey: "sales.invoiceText", status: done.includes("payment") ? "Paid" : "Open" },
    { id: "handover", labelKey: "sales.handoverText", status: done.includes("handover") ? "Completed" : "Open" }
  ];
}

function vehicleName(vehicle: Vehicle | null | undefined, fallback = "No vehicle selected"): string {
  return vehicle ? `${vehicle.manufacturer.trim()} ${vehicle.model.trim()}` : fallback;
}

function vehiclePlate(vehicle: Vehicle): string {
  return plateByVehicleId[vehicle.id] ?? `ZH ${String(vehicle.id).padStart(3, "0")} 000`;
}

function leadName(lead: Lead): string {
  return `${lead.firstName} ${lead.lastName}`;
}

function customerName(customer: Pick<CustomerProfile, "firstName" | "lastName">): string {
  return `${customer.firstName} ${customer.lastName}`;
}

function stageIndex(stage: SalesStage): number {
  return workflowSteps.findIndex((step) => step.key === stage);
}

function isStageDone(current: SalesStage, step: SalesStage): boolean {
  return stageIndex(current) >= stageIndex(step);
}

function stageLabel(stage: SalesStage, t: (key: string) => string): string {
  return t(workflowSteps.find((step) => step.key === stage)?.labelKey ?? "sales.lead");
}

function statusLabel(status: DocumentStatus, t: (key: string) => string): string {
  return t(`sales.status.${status.toLowerCase()}`);
}

function updateDocument(documents: Lead["documents"], id: string, status: DocumentStatus) {
  return documents.map((document) => (document.id === id ? { ...document, status } : document));
}

function validationTone(ready: boolean, pending = false): ValidationTone {
  if (ready) return "ready";
  return pending ? "pending" : "missing";
}

function allChecksDone(checks: Record<HandoverCheckKey, boolean>) {
  return handoverItems.every((item) => checks[item.key]);
}

function buildContractDraft({
  contractNumber,
  customer,
  financeMode,
  lead,
  monthlyRate,
  netSellingPrice,
  selectedVehicle,
  termMonths,
  tradeInValue
}: {
  contractNumber: string;
  customer: CustomerProfile | null;
  financeMode: FinanceMode;
  lead: Lead;
  monthlyRate: number;
  netSellingPrice: number;
  selectedVehicle: Vehicle | null;
  termMonths: number;
  tradeInValue: number;
}) {
  const buyer = customer ? customerName(customer) : leadName(lead);
  const vehicle = selectedVehicle ? `${vehicleName(selectedVehicle)} (${selectedVehicle.vin})` : lead.interest;
  const payment =
    financeMode === "cash"
      ? `Cash purchase price: ${formatCurrency(netSellingPrice)}`
      : `Leasing: ${formatCurrency(monthlyRate)} per month for ${termMonths} months`;

  return [
    `Kaufvertrag ${contractNumber}`,
    `Buyer: ${buyer}`,
    `Vehicle: ${vehicle}`,
    `Trade-in credit: ${formatCurrency(tradeInValue)}`,
    payment,
    "Condition: subject to document verification, MFK preparation, signed contract and paid invoice.",
    "Internal note: this draft must be reviewed before handover."
  ].join("\n");
}

function readinessScore(vehicle: Vehicle | null, records: ServiceRecord[], protocols: ManufacturerProtocol[]): number {
  if (!vehicle) return 0;
  let score = 34;
  if (vehicle.vin.length >= 17) score += 18;
  if (vehicle.askingPrice && vehicle.askingPrice > 0) score += 16;
  if (records.some((record) => record.vehicleId === vehicle.id)) score += 16;
  if (protocols.some((protocol) => protocol.manufacturer.trim() === vehicle.manufacturer.trim() && protocol.model.trim() === vehicle.model.trim())) {
    score += 16;
  }
  return Math.min(score, 100);
}

function parseNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function monthlyPayment({
  amount,
  downPayment,
  residualValue,
  annualRate,
  months,
  mode
}: {
  amount: number;
  downPayment: number;
  residualValue: number;
  annualRate: number;
  months: number;
  mode: FinanceMode;
}) {
  if (mode === "cash") return 0;
  const financed = Math.max(0, amount - downPayment - residualValue);
  if (months <= 0) return 0;
  const monthlyRate = annualRate / 100 / 12;
  if (monthlyRate === 0) return financed / months;
  return (financed * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

function buildCustomerProfiles(customers: Customer[], vehicles: Vehicle[], leads: Lead[]): CustomerProfile[] {
  return customers.map((customer) => ({
    id: customer.id,
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.email,
    phone: customer.phone,
    since: customer.createdAt,
    vehicles: vehicles.filter((vehicle) => vehicle.owner?.id === customer.id),
    documents: leads.find((lead) => lead.customerId === customer.id)?.documents ?? []
  }));
}

export function OperationsPage({
  customers,
  vehicles,
  serviceRecords,
  protocols,
  selectedVehicleId,
  onSelectVehicle,
  onOpenVehicles,
  onOpenValuation,
  onCreateCustomer,
  onAssignVehicleOwner
}: OperationsPageProps) {
  const { t } = useI18n();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [selectedLeadId, setSelectedLeadId] = useState(initialLeads[0].id);
  const [leadQuery, setLeadQuery] = useState("");
  const [financeMode, setFinanceMode] = useState<FinanceMode>("leasing");
  const [downPayment, setDownPayment] = useState(4000);
  const [termMonths, setTermMonths] = useState(48);
  const [annualRate, setAnnualRate] = useState(5.8);
  const [residualValue, setResidualValue] = useState(6500);
  const [tradeInValue, setTradeInValue] = useState(2500);
  const [tradeInVin, setTradeInVin] = useState("TRADEIN-DEMO-01");
  const [tradeInMileage, setTradeInMileage] = useState(118000);
  const [tradeInCondition, setTradeInCondition] = useState("Service records available, tyres fair, no warning lights.");
  const [tradeInDamageNotes, setTradeInDamageNotes] = useState("Small parking scratches on rear bumper. No structural damage reported.");
  const [testDriveNotes, setTestDriveNotes] = useState("15 minute test drive logged. Steering, braking and gearbox behaviour normal.");
  const [quickNote, setQuickNote] = useState("Customer mentions small scratches, wants leasing, test drive was normal.");
  const [contractNumber, setContractNumber] = useState("VP-2026-014");
  const [invoiceReference, setInvoiceReference] = useState("INV-2026-014");
  const [contractDraft, setContractDraft] = useState("");
  const [handoverChecks, setHandoverChecks] = useState<Record<HandoverCheckKey, boolean>>(initialHandoverChecks);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [message, setMessage] = useState(t("sales.help"));

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? leads[0];
  const stockVehicles = vehicles.filter((vehicle) => vehicle.owner == null);
  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === (selectedLead.vehicleId ?? selectedVehicleId)) ?? null;
  const selectedRecords = selectedVehicle ? serviceRecords.filter((record) => record.vehicleId === selectedVehicle.id) : [];
  const selectedReadiness = readinessScore(selectedVehicle, selectedRecords, protocols);
  const customerProfiles = useMemo(() => buildCustomerProfiles(customers, vehicles, leads), [customers, vehicles, leads]);
  const linkedCustomer = customerProfiles.find((customer) => customer.id === selectedLead.customerId) ?? null;
  const financeAmount = selectedVehicle?.askingPrice ?? selectedLead.desiredBudget;
  const netSellingPrice = Math.max(0, financeAmount - tradeInValue);
  const monthlyRate = monthlyPayment({
    amount: netSellingPrice,
    downPayment,
    residualValue,
    annualRate,
    months: termMonths,
    mode: financeMode
  });

  const filteredLeads = leads.filter((lead) =>
    [leadName(lead), lead.email, lead.phone, lead.address, lead.interest, lead.source, stageLabel(lead.stage, t)]
      .join(" ")
      .toLowerCase()
      .includes(leadQuery.trim().toLowerCase())
  );

  function updateLead(id: number, updater: (lead: Lead) => Lead) {
    setLeads((current) => current.map((lead) => (lead.id === id ? updater(lead) : lead)));
  }

  async function createCustomerFromLead() {
    if (selectedLead.customerId) {
      moveToStage("customer", t("sales.customerCreated"));
      return;
    }
    const existingCustomer = customers.find((customer) => customer.email.toLowerCase() === selectedLead.email.toLowerCase());
    if (existingCustomer) {
      updateLead(selectedLead.id, (lead) => ({
        ...lead,
        customerId: existingCustomer.id,
        stage: "customer",
        documents: updateDocument(lead.documents, "customer", "Ready")
      }));
      setMessage(t("sales.customerLinked"));
      return;
    }
    setBusyAction("customer");
    try {
      const customer = await onCreateCustomer({
        firstName: selectedLead.firstName,
        lastName: selectedLead.lastName,
        email: selectedLead.email,
        phone: selectedLead.phone
      });
      updateLead(selectedLead.id, (lead) => ({
        ...lead,
        customerId: customer.id,
        stage: "customer",
        documents: updateDocument(lead.documents, "customer", "Ready")
      }));
      setMessage(t("sales.customerCreated"));
    } catch {
      setMessage(t("sales.customerCreateFailed"));
    } finally {
      setBusyAction(null);
    }
  }

  function moveToStage(stage: SalesStage, nextMessage?: string) {
    updateLead(selectedLead.id, (lead) => ({ ...lead, stage }));
    setMessage(nextMessage ?? t("sales.help"));
  }

  function assignVehicleToLead(vehicleId: number) {
    updateLead(selectedLead.id, (lead) => ({ ...lead, vehicleId }));
    onSelectVehicle(vehicleId);
    setMessage(t("sales.chooseVehicle"));
  }

  function structureQuickNote() {
    const note = quickNote.trim();
    if (!note) {
      setMessage(t("sales.noteRequired"));
      return;
    }
    const lowerNote = note.toLowerCase();
    setTradeInDamageNotes(
      lowerNote.includes("scratch") || lowerNote.includes("damage") || lowerNote.includes("dent")
        ? t("sales.smartDamageDraft")
        : t("sales.smartNoDamageDraft")
    );
    setTestDriveNotes(lowerNote.includes("test") ? t("sales.smartTestDriveDraft") : t("sales.smartTestDrivePending"));
    setTradeInCondition(lowerNote.includes("leasing") ? t("sales.smartConditionLeasing") : t("sales.smartConditionDefault"));
    setMessage(t("sales.noteStructured"));
  }

  function continueToFinance() {
    if (!selectedLead.customerId || !selectedVehicle) {
      setMessage(t("sales.customerVehicleRequired"));
      return;
    }
    updateLead(selectedLead.id, (lead) => ({ ...lead, stage: "finance" }));
    setMessage(t("sales.ready"));
  }

  function saveDealAndAdvance() {
    const missingTradeIn =
      tradeInValue <= 0 ||
      tradeInMileage <= 0 ||
      tradeInVin.trim().length < 3 ||
      tradeInCondition.trim().length < 8 ||
      testDriveNotes.trim().length < 8;
    if (!selectedLead.customerId || !selectedVehicle || missingTradeIn) {
      setMessage(t("sales.blocked"));
      return;
    }
    updateLead(selectedLead.id, (lead) => ({
      ...lead,
      stage: "contract",
      documents: updateDocument(lead.documents, "finance", "Ready")
    }));
    setMessage(t("sales.ready"));
  }

  function generateContractDraft() {
    setContractDraft(
      buildContractDraft({
        contractNumber,
        customer: linkedCustomer,
        financeMode,
        lead: selectedLead,
        monthlyRate,
        netSellingPrice,
        selectedVehicle,
        termMonths,
        tradeInValue
      })
    );
    setMessage(t("sales.contractDrafted"));
  }

  function markContractSigned() {
    if (!contractDraft.trim()) {
      setMessage(t("sales.contractDraftMissing"));
      return;
    }
    updateLead(selectedLead.id, (lead) => ({
      ...lead,
      stage: "payment",
      documents: updateDocument(lead.documents, "contract", "Signed")
    }));
    setMessage(t("sales.contractSigned"));
  }

  function markInvoicePaid() {
    updateLead(selectedLead.id, (lead) => ({
      ...lead,
      stage: "handover",
      documents: updateDocument(lead.documents, "payment", "Paid")
    }));
    setMessage(t("sales.invoicePaid"));
  }

  async function handoverVehicle() {
    if (!selectedLead.customerId || !selectedLead.vehicleId || !allChecksDone(handoverChecks)) {
      setMessage(t("sales.blocked"));
      return;
    }
    setBusyAction("handover");
    try {
      await onAssignVehicleOwner(selectedLead.vehicleId, selectedLead.customerId);
      updateLead(selectedLead.id, (lead) => ({
        ...lead,
        stage: "handover",
        documents: updateDocument(lead.documents, "handover", "Completed")
      }));
      setMessage(t("sales.completed"));
    } finally {
      setBusyAction(null);
    }
  }

  function toggleHandoverCheck(key: HandoverCheckKey) {
    setHandoverChecks((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <section className="page-stack sales-focused-page">
      <section className="sales-focus-header">
        <div>
          <div className="eyebrow">{t("sales.title")}</div>
          <h2>{t("sales.subtitle")}</h2>
          <p>{message}</p>
        </div>
        <div className="sales-command-actions">
          <button className="button secondary" onClick={onOpenVehicles} type="button">
            <Plus size={16} />
            {t("sales.addInventory")}
          </button>
          <button
            className="button primary"
            onClick={() => {
              if (selectedVehicle) onSelectVehicle(selectedVehicle.id);
              onOpenValuation();
            }}
            type="button"
          >
            <Car size={16} />
            {t("sales.validatePrice")}
          </button>
        </div>
      </section>

      <div className="sales-focus-layout">
        <aside className="panel lead-queue">
          <div className="panel-header">
            <div>
              <h2>{t("sales.leadQueue")}</h2>
              <p>{t("sales.activeCount", { count: filteredLeads.length })}</p>
            </div>
          </div>
          <label className="search-field lead-search">
            <Search size={16} />
            <input value={leadQuery} onChange={(event) => setLeadQuery(event.target.value)} placeholder={t("sales.searchLeads")} />
          </label>
          <div className="lead-list compact">
            {filteredLeads.map((lead) => {
              const vehicle = vehicles.find((item) => item.id === lead.vehicleId);
              return (
                <button
                  className={`lead-card ${selectedLead.id === lead.id ? "active" : ""}`}
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  type="button"
                >
                  <span className={`temperature ${lead.temperature.toLowerCase()}`}>{lead.temperature}</span>
                  <strong>{leadName(lead)}</strong>
                  <small>{lead.source} · {formatDate(lead.createdAt)}</small>
                  <span>{vehicle ? vehicleName(vehicle) : lead.interest}</span>
                  <small>{stageLabel(lead.stage, t)}</small>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="panel active-work-panel">
          <WorkflowStepper activeStage={selectedLead.stage} />
          <ActiveLeadHeader lead={selectedLead} customer={linkedCustomer} vehicle={selectedVehicle} />
          <StepWorkArea
            annualRate={annualRate}
            busyAction={busyAction}
            contractDraft={contractDraft}
            contractNumber={contractNumber}
            customer={linkedCustomer}
            downPayment={downPayment}
            financeAmount={financeAmount}
            financeMode={financeMode}
            handoverChecks={handoverChecks}
            invoiceReference={invoiceReference}
            lead={selectedLead}
            monthlyRate={monthlyRate}
            netSellingPrice={netSellingPrice}
            onCreateCustomer={() => void createCustomerFromLead()}
            onContinueFinance={continueToFinance}
            onGenerateContractDraft={generateContractDraft}
            onHandover={() => void handoverVehicle()}
            onMarkContractSigned={markContractSigned}
            onMarkInvoicePaid={markInvoicePaid}
            onSaveDeal={saveDealAndAdvance}
            onSelectVehicle={assignVehicleToLead}
            onStructureQuickNote={structureQuickNote}
            onToggleHandoverCheck={toggleHandoverCheck}
            quickNote={quickNote}
            readiness={selectedReadiness}
            residualValue={residualValue}
            selectedVehicle={selectedVehicle}
            setAnnualRate={setAnnualRate}
            setContractDraft={setContractDraft}
            setContractNumber={setContractNumber}
            setDownPayment={setDownPayment}
            setFinanceMode={setFinanceMode}
            setInvoiceReference={setInvoiceReference}
            setQuickNote={setQuickNote}
            setResidualValue={setResidualValue}
            setTermMonths={setTermMonths}
            setTestDriveNotes={setTestDriveNotes}
            setTradeInCondition={setTradeInCondition}
            setTradeInDamageNotes={setTradeInDamageNotes}
            setTradeInMileage={setTradeInMileage}
            setTradeInValue={setTradeInValue}
            setTradeInVin={setTradeInVin}
            stockVehicles={stockVehicles.length ? stockVehicles : vehicles}
            termMonths={termMonths}
            testDriveNotes={testDriveNotes}
            tradeInCondition={tradeInCondition}
            tradeInDamageNotes={tradeInDamageNotes}
            tradeInMileage={tradeInMileage}
            tradeInValue={tradeInValue}
            tradeInVin={tradeInVin}
          />
        </main>
      </div>
    </section>
  );
}

function WorkflowStepper({ activeStage }: { activeStage: SalesStage }) {
  const { t } = useI18n();

  return (
    <section className="workflow-strip compact-workflow" aria-label="Sales workflow">
      {workflowSteps.map((step, index) => (
        <article className={isStageDone(activeStage, step.key) ? "done" : ""} key={step.key}>
          <span>{index + 1}</span>
          <strong>{t(step.labelKey)}</strong>
        </article>
      ))}
    </section>
  );
}

function ActiveLeadHeader({ lead, customer, vehicle }: { lead: Lead; customer: CustomerProfile | null; vehicle: Vehicle | null }) {
  const { t } = useI18n();

  return (
    <section className="active-lead-header">
      <div>
        <span className={`temperature ${lead.temperature.toLowerCase()}`}>{lead.temperature}</span>
        <h2>{leadName(lead)}</h2>
        <p>{lead.note}</p>
      </div>
      <div className="active-lead-facts">
        <Info label={t("sales.contact")} value={lead.phone} />
        <Info label={t("common.customer")} value={customer ? customerName(customer) : t("sales.notCreated")} />
        <Info label={t("common.vehicle")} value={vehicleName(vehicle, t("sales.noVehicle"))} />
      </div>
    </section>
  );
}

function StepWorkArea(props: {
  annualRate: number;
  busyAction: string | null;
  contractDraft: string;
  contractNumber: string;
  customer: CustomerProfile | null;
  downPayment: number;
  financeAmount: number;
  financeMode: FinanceMode;
  handoverChecks: Record<HandoverCheckKey, boolean>;
  invoiceReference: string;
  lead: Lead;
  monthlyRate: number;
  netSellingPrice: number;
  onContinueFinance: () => void;
  onCreateCustomer: () => void;
  onGenerateContractDraft: () => void;
  onHandover: () => void;
  onMarkContractSigned: () => void;
  onMarkInvoicePaid: () => void;
  onSaveDeal: () => void;
  onSelectVehicle: (id: number) => void;
  onStructureQuickNote: () => void;
  onToggleHandoverCheck: (key: HandoverCheckKey) => void;
  quickNote: string;
  readiness: number;
  residualValue: number;
  selectedVehicle: Vehicle | null;
  setAnnualRate: (value: number) => void;
  setContractDraft: (value: string) => void;
  setContractNumber: (value: string) => void;
  setDownPayment: (value: number) => void;
  setFinanceMode: (value: FinanceMode) => void;
  setInvoiceReference: (value: string) => void;
  setQuickNote: (value: string) => void;
  setResidualValue: (value: number) => void;
  setTermMonths: (value: number) => void;
  setTestDriveNotes: (value: string) => void;
  setTradeInCondition: (value: string) => void;
  setTradeInDamageNotes: (value: string) => void;
  setTradeInMileage: (value: number) => void;
  setTradeInValue: (value: number) => void;
  setTradeInVin: (value: string) => void;
  stockVehicles: Vehicle[];
  termMonths: number;
  testDriveNotes: string;
  tradeInCondition: string;
  tradeInDamageNotes: string;
  tradeInMileage: number;
  tradeInValue: number;
  tradeInVin: string;
}) {
  const { t } = useI18n();

  if (props.lead.stage === "lead") {
    return (
      <section className="work-card">
        <WorkTitle icon={UserPlus} title={t("sales.createCustomer")} />
        <div className="work-grid">
          <Info label="Email" value={props.lead.email} />
          <Info label={t("sales.phone")} value={props.lead.phone} />
          <Info label={t("sales.address")} value={props.lead.address} />
          <Info label={t("sales.interest")} value={props.lead.interest} />
        </div>
        <button className="button primary" disabled={props.busyAction === "customer"} onClick={props.onCreateCustomer} type="button">
          <UserPlus size={16} />
          {props.busyAction === "customer" ? t("sales.creating") : t("sales.createCustomer")}
        </button>
      </section>
    );
  }

  if (props.lead.stage === "customer") {
    return (
      <section className="work-card">
        <WorkTitle icon={Car} title={t("sales.chooseVehicle")} />
        {!props.customer && (
          <div className="state-line">
            {t("sales.customerVehicleRequired")}
          </div>
        )}
        <VehiclePicker vehicles={props.stockVehicles} selectedVehicleId={props.lead.vehicleId} onSelect={props.onSelectVehicle} />
        <div className="work-grid">
          <Info label={t("common.customer")} value={props.customer ? customerName(props.customer) : t("sales.notCreated")} />
          <Info label={t("common.vehicle")} value={vehicleName(props.selectedVehicle, t("sales.noVehicle"))} />
          <Info label={t("sales.readiness")} value={`${props.readiness}%`} />
          <Info label={t("sales.plate")} value={props.selectedVehicle ? vehiclePlate(props.selectedVehicle) : "n/a"} />
        </div>
        <div className="next-action-buttons">
          {!props.customer && (
            <button className="button secondary" disabled={props.busyAction === "customer"} onClick={props.onCreateCustomer} type="button">
              <UserPlus size={16} />
              {props.busyAction === "customer" ? t("sales.creating") : t("sales.createCustomer")}
            </button>
          )}
          <button className="button primary" onClick={props.onContinueFinance} type="button">
            <Banknote size={16} />
            {t("sales.continueFinance")}
          </button>
        </div>
      </section>
    );
  }

  if (props.lead.stage === "finance") {
    return <DealBuilder {...props} />;
  }

  if (props.lead.stage === "contract") {
    const contractChecks = [
      {
        label: t("sales.validationCustomer"),
        detail: props.customer ? customerName(props.customer) : t("sales.notCreated"),
        tone: validationTone(Boolean(props.customer))
      },
      {
        label: t("sales.validationVehicle"),
        detail: vehicleName(props.selectedVehicle, t("sales.noVehicle")),
        tone: validationTone(Boolean(props.selectedVehicle))
      },
      {
        label: t("sales.validationTradeIn"),
        detail: `${props.tradeInVin} · ${formatCurrency(props.tradeInValue)}`,
        tone: validationTone(props.tradeInVin.trim().length >= 3 && props.tradeInValue > 0 && props.testDriveNotes.trim().length >= 8)
      },
      {
        label: t("sales.validationContract"),
        detail: props.contractNumber,
        tone: validationTone(Boolean(props.contractNumber.trim()), true)
      }
    ];
    const contractReady = contractChecks.every((check) => check.tone === "ready") && props.contractDraft.trim().length > 20;

    return (
      <section className="work-card">
        <WorkTitle icon={FileText} title={t("sales.prepareContract")} />
        <div className="work-grid">
          <TextInput label={t("sales.contractNumber")} value={props.contractNumber} onChange={props.setContractNumber} />
          <Info label={t("common.vehicle")} value={vehicleName(props.selectedVehicle, t("sales.noVehicle"))} />
          <Info label={t("common.customer")} value={props.customer ? customerName(props.customer) : t("sales.notCreated")} />
          <Info label={t("sales.amount")} value={formatCurrency(props.netSellingPrice)} />
        </div>
        <WorkTitle icon={ShieldCheck} title={t("sales.preContractValidation")} />
        <ValidationChecklist checks={contractChecks} />
        <div className="draft-actions">
          <button className="button secondary" onClick={props.onGenerateContractDraft} type="button">
            <Wand2 size={16} />
            {t("sales.generateContract")}
          </button>
        </div>
        <TextArea label={t("sales.contractDraft")} value={props.contractDraft} onChange={props.setContractDraft} />
        <DocumentChecklist documents={props.lead.documents} />
        {!contractReady && <div className="state-line error">{t("sales.contractDraftMissing")}</div>}
        <button className="button primary" disabled={!contractReady} onClick={props.onMarkContractSigned} type="button">
          <ClipboardCheck size={16} />
          {t("sales.signContract")}
        </button>
      </section>
    );
  }

  if (props.lead.stage === "payment") {
    return (
      <section className="work-card">
        <WorkTitle icon={HandCoins} title={t("sales.invoiceText")} />
        <div className="work-grid">
          <TextInput label={t("sales.invoiceReference")} value={props.invoiceReference} onChange={props.setInvoiceReference} />
          <Info label={t("sales.openAmount")} value={formatCurrency(props.netSellingPrice)} />
          <Info label={t("sales.paymentType")} value={props.financeMode === "cash" ? t("sales.cash") : t("sales.leasing")} />
          <Info label={t("sales.monthly")} value={props.financeMode === "cash" ? "n/a" : formatCurrency(props.monthlyRate)} />
        </div>
        <button className="button primary" onClick={props.onMarkInvoicePaid} type="button">
          <HandCoins size={16} />
          {t("sales.markPaid")}
        </button>
      </section>
    );
  }

  return (
    <section className="work-card">
      <WorkTitle icon={CheckCircle2} title={t("sales.handover")} />
      <HandoverChecklist checks={props.handoverChecks} onToggle={props.onToggleHandoverCheck} />
      <DocumentChecklist documents={props.lead.documents} />
      {!allChecksDone(props.handoverChecks) && <div className="state-line">{t("sales.handoverBlocked")}</div>}
      <button className="button primary" disabled={props.busyAction === "handover" || !allChecksDone(props.handoverChecks)} onClick={props.onHandover} type="button">
        <CheckCircle2 size={16} />
        {props.busyAction === "handover" ? t("sales.assigning") : t("sales.handover")}
      </button>
    </section>
  );
}

function DealBuilder(props: {
  annualRate: number;
  customer: CustomerProfile | null;
  downPayment: number;
  financeAmount: number;
  financeMode: FinanceMode;
  lead: Lead;
  monthlyRate: number;
  netSellingPrice: number;
  onSaveDeal: () => void;
  onSelectVehicle: (id: number) => void;
  onStructureQuickNote: () => void;
  quickNote: string;
  readiness: number;
  residualValue: number;
  selectedVehicle: Vehicle | null;
  setAnnualRate: (value: number) => void;
  setDownPayment: (value: number) => void;
  setFinanceMode: (value: FinanceMode) => void;
  setQuickNote: (value: string) => void;
  setResidualValue: (value: number) => void;
  setTermMonths: (value: number) => void;
  setTestDriveNotes: (value: string) => void;
  setTradeInCondition: (value: string) => void;
  setTradeInDamageNotes: (value: string) => void;
  setTradeInMileage: (value: number) => void;
  setTradeInValue: (value: number) => void;
  setTradeInVin: (value: string) => void;
  stockVehicles: Vehicle[];
  termMonths: number;
  testDriveNotes: string;
  tradeInCondition: string;
  tradeInDamageNotes: string;
  tradeInMileage: number;
  tradeInValue: number;
  tradeInVin: string;
}) {
  const { t } = useI18n();
  const estimatedCost = props.financeAmount * 0.86;
  const profit = Math.max(0, props.netSellingPrice - estimatedCost);
  const profitMargin = props.netSellingPrice > 0 ? Math.round((profit / props.netSellingPrice) * 100) : 0;
  const disabled =
    !props.customer ||
    !props.selectedVehicle ||
    props.tradeInValue <= 0 ||
    props.tradeInMileage <= 0 ||
    props.tradeInVin.trim().length < 3 ||
    props.tradeInCondition.trim().length < 8 ||
    props.testDriveNotes.trim().length < 8;

  return (
    <section className="deal-builder focused">
      <div className="deal-builder-layout">
        <div className="deal-builder-form">
          <section className="deal-form-section">
            <WorkTitle icon={Car} title={t("sales.vehicleCustomer")} />
            <VehiclePicker vehicles={props.stockVehicles} selectedVehicleId={props.lead.vehicleId} onSelect={props.onSelectVehicle} />
            <div className="work-grid">
              <Info label={t("common.vehicle")} value={vehicleName(props.selectedVehicle, t("sales.noVehicle"))} />
              <Info label={t("common.customer")} value={props.customer ? customerName(props.customer) : t("sales.notCreated")} />
              <Info label={t("sales.readiness")} value={`${props.readiness}%`} />
            </div>
          </section>

          <section className="deal-form-section">
            <WorkTitle icon={Wand2} title={t("sales.smartAssist")} />
            <TextArea label={t("sales.quickNote")} value={props.quickNote} onChange={props.setQuickNote} />
            <button className="button secondary" onClick={props.onStructureQuickNote} type="button">
              <Wand2 size={16} />
              {t("sales.structureNote")}
            </button>
          </section>

          <section className="deal-form-section">
            <WorkTitle icon={Route} title={t("sales.tradeIn")} />
            <div className="finance-grid">
              <TextInput label={t("sales.tradeInVin")} value={props.tradeInVin} onChange={props.setTradeInVin} />
              <NumberInput label={t("sales.tradeInMileage")} value={props.tradeInMileage} onChange={props.setTradeInMileage} />
              <NumberInput label={t("sales.appraisalValue")} value={props.tradeInValue} onChange={props.setTradeInValue} />
            </div>
            <div className="form-grid single-column">
              <TextArea label={t("sales.tradeInCondition")} value={props.tradeInCondition} onChange={props.setTradeInCondition} />
              <TextArea label={t("sales.damageNotes")} value={props.tradeInDamageNotes} onChange={props.setTradeInDamageNotes} />
              <TextArea label={t("sales.testDriveNotes")} value={props.testDriveNotes} onChange={props.setTestDriveNotes} />
            </div>
          </section>

          <section className="deal-form-section">
            <WorkTitle icon={Banknote} title={t("sales.quote")} />
            <div className="mode-toggle" role="tablist" aria-label={t("sales.paymentTypeLabel")}>
              <button className={props.financeMode === "cash" ? "active" : ""} onClick={() => props.setFinanceMode("cash")} type="button">
                {t("sales.cash")}
              </button>
              <button className={props.financeMode === "leasing" ? "active" : ""} onClick={() => props.setFinanceMode("leasing")} type="button">
                {t("sales.leasing")}
              </button>
            </div>
            {props.financeMode === "leasing" && (
              <div className="finance-grid">
                <NumberInput label={t("sales.downPayment")} value={props.downPayment} onChange={props.setDownPayment} />
                <NumberInput label={t("sales.months")} value={props.termMonths} onChange={props.setTermMonths} />
                <NumberInput label={t("sales.interestRate")} value={props.annualRate} onChange={props.setAnnualRate} step="0.1" />
                <NumberInput label={t("sales.residual")} value={props.residualValue} onChange={props.setResidualValue} />
              </div>
            )}
          </section>
        </div>

        <aside className="deal-summary-card">
          <span className="internal-badge">{t("sales.internal")} · {profitMargin}%</span>
          <SummaryLine label={t("sales.netPrice")} value={formatCurrency(props.netSellingPrice)} />
          <SummaryLine label={t("sales.tradeCredit")} value={formatCurrency(props.tradeInValue)} />
          <SummaryLine label={t("sales.monthly")} value={props.financeMode === "cash" ? t("sales.cash") : formatCurrency(props.monthlyRate)} />
          <SummaryLine label={t("sales.profit")} value={formatCurrency(profit)} />
          <button className="button primary" disabled={disabled} onClick={props.onSaveDeal} type="button">
            {t("sales.advance")}
          </button>
          <p>{disabled ? t("sales.blocked") : t("sales.ready")}</p>
        </aside>
      </div>
    </section>
  );
}

function WorkTitle({ icon: Icon, title }: { icon: React.ComponentType<{ size?: number }>; title: string }) {
  return (
    <div className="work-title">
      <Icon size={17} />
      <h3>{title}</h3>
    </div>
  );
}

function VehiclePicker({
  vehicles,
  selectedVehicleId,
  onSelect
}: {
  vehicles: Vehicle[];
  selectedVehicleId: number | null;
  onSelect: (id: number) => void;
}) {
  const { t } = useI18n();

  return (
    <select className="vehicle-select" value={selectedVehicleId ?? ""} onChange={(event) => onSelect(Number(event.target.value))}>
      <option value="" disabled>{t("sales.chooseVehicle")}</option>
      {vehicles.map((vehicle) => (
        <option key={vehicle.id} value={vehicle.id}>
          {vehicleName(vehicle)} - {vehiclePlate(vehicle)} - {vehicle.vin}
        </option>
      ))}
    </select>
  );
}

function DocumentChecklist({ documents }: { documents: Lead["documents"] }) {
  const { t } = useI18n();
  return (
    <div className="document-list">
      {documents.map((document) => (
        <div className="document-row" key={document.id}>
          <span>{t(document.labelKey)}</span>
          <strong>{statusLabel(document.status, t)}</strong>
        </div>
      ))}
    </div>
  );
}

function ValidationChecklist({ checks }: { checks: Array<{ label: string; detail: string; tone: ValidationTone }> }) {
  const { t } = useI18n();

  return (
    <div className="validation-list" aria-label={t("sales.preContractValidation")}>
      {checks.map((check) => {
        const Icon = check.tone === "ready" ? CheckCircle2 : check.tone === "pending" ? AlertTriangle : ShieldCheck;
        return (
          <div className={`validation-item ${check.tone}`} key={check.label}>
            <Icon size={16} />
            <span>
              <strong>{check.label}</strong>
              <small>{check.detail}</small>
            </span>
            <em>{t(`sales.validation.${check.tone}`)}</em>
          </div>
        );
      })}
    </div>
  );
}

function HandoverChecklist({
  checks,
  onToggle
}: {
  checks: Record<HandoverCheckKey, boolean>;
  onToggle: (key: HandoverCheckKey) => void;
}) {
  const { t } = useI18n();

  return (
    <div className="handover-checklist">
      {handoverItems.map((item) => (
        <label className={checks[item.key] ? "done" : ""} key={item.key}>
          <input checked={checks[item.key]} onChange={() => onToggle(item.key)} type="checkbox" />
          <span>{t(item.labelKey)}</span>
        </label>
      ))}
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="info-cell compact-info">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function TextInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input required value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea required value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function NumberInput({
  label,
  value,
  onChange,
  step = "1"
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input min="0" step={step} type="number" value={value} onChange={(event) => onChange(parseNumber(event.target.value))} />
    </label>
  );
}
