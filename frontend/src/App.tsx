import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client";
import { AppShell } from "./components/AppShell";
import { I18nProvider, useI18n } from "./i18n";
import { DashboardPage } from "./pages/DashboardPage";
import { OperationsPage } from "./pages/OperationsPage";
import type { PageKey } from "./pages/pageTypes";
import { ProtocolsPage } from "./pages/ProtocolsPage";
import { ValuationPage } from "./pages/ValuationPage";
import { VehiclesPage } from "./pages/VehiclesPage";
import type {
  Customer,
  CustomerPayload,
  ManufacturerProtocol,
  ManufacturerProtocolPayload,
  MarketReference,
  ServiceRecord,
  ServiceRecordPayload,
  ValuationSuggestion,
  Vehicle,
  VehiclePayload
} from "./types/domain";

export function App() {
  return (
    <I18nProvider>
      <ValuPilotApp />
    </I18nProvider>
  );
}

function ValuPilotApp() {
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [serviceRecords, setServiceRecords] = useState<ServiceRecord[]>([]);
  const [protocols, setProtocols] = useState<ManufacturerProtocol[]>([]);
  const [marketReferences, setMarketReferences] = useState<MarketReference[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [customerData, vehicleData, serviceData, protocolData, marketData] = await Promise.all([
        api.listCustomers(),
        api.listVehicles(),
        api.listServiceRecords(),
        api.listManufacturerProtocols(),
        api.listMarketReferences()
      ]);
      setCustomers(customerData);
      setVehicles(vehicleData);
      setServiceRecords(serviceData);
      setProtocols(protocolData);
      setMarketReferences(marketData);
      setSelectedVehicleId((current) => current ?? vehicleData[0]?.id ?? null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Backend request failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  async function saveVehicle(payload: VehiclePayload, id?: number) {
    setError(null);
    const saved = id ? await api.updateVehicle(id, payload) : await api.createVehicle(payload);
    await refreshData();
    setSelectedVehicleId(saved.id);
  }

  async function createCustomer(payload: CustomerPayload): Promise<Customer> {
    setError(null);
    const saved = await api.createCustomer(payload);
    await refreshData();
    return saved;
  }

  async function assignVehicleOwner(vehicleId: number, customerId: number) {
    const vehicle = vehicles.find((item) => item.id === vehicleId);
    if (!vehicle) {
      throw new Error("Vehicle was not found");
    }
    await saveVehicle(
      {
        vin: vehicle.vin,
        manufacturer: vehicle.manufacturer,
        model: vehicle.model,
        modelYear: vehicle.modelYear,
        mileageKm: vehicle.mileageKm,
        fuelType: vehicle.fuelType,
        transmission: vehicle.transmission,
        firstRegistrationDate: vehicle.firstRegistrationDate,
        askingPrice: vehicle.askingPrice,
        ownerId: customerId
      },
      vehicle.id
    );
  }

  async function createServiceRecord(payload: ServiceRecordPayload) {
    setError(null);
    await api.createServiceRecord(payload);
    await refreshData();
  }

  async function createProtocol(payload: ManufacturerProtocolPayload) {
    setError(null);
    await api.createManufacturerProtocol(payload);
    await refreshData();
  }

  async function suggestValuation(vehicleId: number): Promise<ValuationSuggestion> {
    setError(null);
    return api.suggestValuation(vehicleId);
  }

  const { t } = useI18n();

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage}>
      {activePage === "dashboard" && (
        <DashboardPage
          vehicles={vehicles}
          serviceRecords={serviceRecords}
          protocols={protocols}
          onOpenVehicles={() => setActivePage("vehicles")}
          onOpenValuation={() => setActivePage("valuation")}
          onOpenOperations={() => setActivePage("operations")}
        />
      )}

      {activePage === "vehicles" && (
        <VehiclesPage
          vehicles={vehicles}
          serviceRecords={serviceRecords}
          selectedVehicleId={selectedVehicleId}
          loading={loading}
          error={error}
          onSelectVehicle={setSelectedVehicleId}
          onRefresh={refreshData}
          onSaveVehicle={saveVehicle}
          onCreateServiceRecord={createServiceRecord}
        />
      )}

      {activePage === "valuation" && (
        <ValuationPage
          vehicles={vehicles}
          serviceRecords={serviceRecords}
          protocols={protocols}
          marketReferences={marketReferences}
          selectedVehicleId={selectedVehicleId}
          loading={loading}
          error={error}
          onSelectVehicle={setSelectedVehicleId}
          onSuggest={suggestValuation}
        />
      )}

      {activePage === "operations" && (
        <OperationsPage
          customers={customers}
          vehicles={vehicles}
          serviceRecords={serviceRecords}
          protocols={protocols}
          selectedVehicleId={selectedVehicleId}
          onSelectVehicle={setSelectedVehicleId}
          onOpenVehicles={() => setActivePage("vehicles")}
          onOpenValuation={() => setActivePage("valuation")}
          onCreateCustomer={createCustomer}
          onAssignVehicleOwner={assignVehicleOwner}
        />
      )}

      {activePage === "protocols" && (
        <ProtocolsPage
          protocols={protocols}
          loading={loading}
          error={error}
          onRefresh={refreshData}
          onCreateProtocol={createProtocol}
        />
      )}

      {marketReferences.length > 0 && <div className="footer-note">{t("app.marketReferences", { count: marketReferences.length })}</div>}
    </AppShell>
  );
}
