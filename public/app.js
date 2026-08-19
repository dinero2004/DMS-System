const app = document.querySelector("#app");
const DEALER_STOCK_CLIENT_ID = "00000000-0000-0000-0000-000000000001";
const SALE_VEHICLE_ROLES = new Set(["FOR_SALE_INVENTORY", "CONSIGNMENT"]);
const KW_TO_PS = 1.35962;

const viewIds = [
  "dashboard",
  "find",
  "frontdesk",
  "vehiclecheck",
  "customers",
  "inventory",
  "agenda",
  "sales",
  "workshop",
  "handover",
  "finance"
];

const copy = {
  en: {
    view: {
      find: "Find",
      dashboard: "Tasks",
      frontdesk: "Intake",
      vehiclecheck: "Record checks",
      customers: "Customers",
      inventory: "Inventory",
      agenda: "Agenda",
      sales: "Sales lane",
      workshop: "Workshop lane",
      handover: "Handover",
      finance: "Finance"
    },
    route: {
      find: "Customers and vehicles",
      dashboard: "Work requiring action",
      frontdesk: "Create customer and vehicle",
      vehiclecheck: "Vehicle and customer matching",
      customers: "People and vehicles",
      inventory: "Stock for sale",
      agenda: "Calendar per user",
      sales: "Leads and offers",
      workshop: "Repair orders",
      handover: "Contracts and PDFs",
      finance: "Invoices"
    },
    app: {
      brand: "Veloce Cockpit",
      showroom: "Zurich Showroom",
      workspace: "Workspace",
      source: "DealerOps live",
      synced: "Synced {date} · PostgreSQL system of record",
      userFallback: "DealerOps user",
      authenticated: "Authenticated via DealerOps",
      signOut: "Sign out",
      openNav: "Open navigation",
      refresh: "Refresh data",
      refreshNotice: "Live DealerOps data refreshed.",
      connecting: "Connecting Veloce Cockpit to DealerOps..."
    },
    search: {
      placeholder: "Search customer, VIN, make or model...",
      exactTitle: "Verified vehicle identifier",
      title: "Search command center",
      emptyTitle: "No result selected",
      emptyHint: "Try a different customer, address or vehicle identifier.",
      exactHint: "A VIN, Stammnummer or type-approval match is ranked first.",
      bestHint: "Best visible match · score {score}",
      subtitle: "{visible} shown from {total} ranked result{plural} for \"{query}\"",
      startHint: "Type a customer name, VIN, make, model, phone number or Stammnummer",
      noResults: "No matching customer, vehicle or workflow. Try a customer name, VIN, make, model or Stammnummer.",
      findTitle: "Find without guessing",
      findCopy: "Search first, then open the correct customer, vehicle or next workflow.",
      ruleTitle: "Search rule",
      ruleCopy: "Customer names and vehicle descriptions are the primary way to find records. VIN, Stammnummer and type approval provide an exact technical match; registration plates remain a secondary reference.",
      all: "All",
      customers: "Customers",
      vehicles: "Vehicles",
      stock: "Stock",
      service: "Service",
      actions: "Actions",
      action: "Action",
      shortcut: "Shortcut",
      start: "Start",
      customer: "Customer",
      customerRecord: "Customer record",
      vehicle: "Vehicle",
      vehicleRecord: "Vehicle record",
      owner: "Owner",
      address: "Address",
      contact: "Contact",
      identifiers: "Identifiers",
      linkedVehicles: "Linked vehicles",
      technical: "Technical",
      noAddress: "No address stored",
      noContact: "No contact details",
      noVehicles: "No vehicles linked yet",
      noOwnerAddress: "No owner address",
      noTypeApproval: "No type approval",
      noSellingPrice: "No selling price",
      noIdentifier: "no identifier",
      plate: "Plate",
      vin: "VIN",
      stamm: "Stamm",
      openVehicle: "Open vehicle",
      addVehicle: "Add vehicle",
      appointment: "Appointment",
      openCustomer: "Open customer",
      salesLead: "Sales lead",
      workshopJob: "Workshop job",
      newVehicle: "New vehicle",
      newCustomer: "New customer",
      newAppointment: "New appointment",
      workshopAction: "Workshop job",
      salesAction: "Sales lead",
      financeAction: "Finance control",
      newVehicleDesc: "Create dealer stock, consignment or customer-owned vehicle.",
      newCustomerDesc: "Create a customer file before assigning vehicles.",
      newAppointmentDesc: "Add an agenda item for the signed-in user.",
      workshopDesc: "Create or find repair orders for customer vehicles.",
      salesDesc: "Create or continue a sales opportunity for a sale vehicle.",
      financeDesc: "Review invoices, PDFs and payment status.",
      duplicateFullName: "{count} other customer record has the same full name.",
      duplicateLastName: "{count} other customer record shares this last name.",
      similarVehicle: "{count} similar vehicle exists for the same owner name.",
      missingPlate: "License plate is missing.",
      missingVin: "VIN is missing."
    },
    agenda: {
      title: "Agenda calendar",
      subtitle: "{count} upcoming {word}",
      day: "Day",
      weekView: "Week",
      month: "Month",
      year: "Year",
      dayCopy: "{count} {word} on {date}",
      weekCopy: "{count} {word} from {start} to {end}",
      yearCopy: "{count} {word} in {year}",
      noEntries: "No agenda entries for this selection.",
      noDayEntries: "No entries on this day.",
      new: "New appointment",
      today: "Today",
      previous: "Previous month",
      next: "Next month",
      previousPeriod: "Previous period",
      nextPeriod: "Next period",
      openDay: "Open day",
      openMonth: "Open month",
      allDay: "All day",
      done: "Done",
      more: "+{count} more",
      week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    },
    tasks: {
      title: "Priority queue",
      subtitle: "{shown} of {total} open tasks, ordered by urgency",
      empty: "Nothing needs action right now.",
      remaining: "{count} more tasks are available in their work areas.",
      agenda: "Agenda",
      workshop: "Workshop",
      sales: "Sales",
      finance: "Finance",
      allDay: "All day",
      done: "Done",
      startWork: "Start work",
      completeWork: "Complete",
      contactLead: "Contact",
      negotiate: "Negotiate",
      markWon: "Mark won",
      postInvoice: "Post invoice",
      markPaid: "Mark paid"
    },
    frontdesk: {
      beforeTitle: "Before you create anything",
      beforeCopy: "Search first to avoid duplicate customers and vehicle mismatches",
      find: "Find customer or vehicle",
      newCustomer: "New customer",
      newVehicle: "New vehicle",
      newAppointment: "New appointment",
      todayAgenda: "Today's agenda",
      todayAgendaCopy: "{count} {word} for {user}"
    },
    records: {
      title: "Vehicle/customer match check",
      subtitle: "Review ownership and required vehicle data without crowding Intake.",
      search: "Search customer, make, model or VIN...",
      customerVehicles: "Customer vehicles",
      inventoryVehicles: "Inventory vehicles",
      customerTable: "Customer-owned vehicles",
      inventoryTable: "Vehicles for sale",
      found: "{count} records found",
      vehicle: "Vehicle",
      customer: "Customer",
      identifiers: "Identifiers",
      mileage: "Mileage",
      role: "Role",
      prices: "Prices",
      missing: "Missing data",
      work: "Work",
      complete: "Complete",
      open: "Open",
      noRecords: "No vehicles match these filters."
    },
    workshop: {
      title: "Workshop queue",
      subtitle: "{shown} shown from {total} matching repair orders",
      all: "All",
      active: "Active",
      open: "Open",
      inProgress: "In progress",
      completed: "Completed",
      sort: "Sort",
      workflowOrder: "Workflow priority",
      customerOrder: "Customer name",
      valueOrder: "Highest total",
      repairOrder: "Repair order",
      customerVehicle: "Customer / vehicle",
      items: "Items",
      total: "Total",
      status: "Status",
      nextAction: "Next action",
      newJob: "New workshop job",
      start: "Start work",
      complete: "Complete job",
      invoice: "Create invoice",
      invoiced: "Invoice created",
      billingNeeded: "Add a billable item in DealerOps",
      empty: "No workshop jobs match this filter."
    },
    dialog: {
      cancel: "Cancel",
      vehicleTitle: "Vehicle mask",
      newVehicleTitle: "New vehicle",
      vehicleCopy: "Assign the vehicle once, then use the same record in front desk, inventory, sales and workshop.",
      saveVehicle: "Save vehicle",
      createVehicle: "Create vehicle",
      agendaTitle: "New agenda item",
      agendaCopy: "Plan front-desk work for the signed-in user and optionally link it to a customer or vehicle.",
      addAgenda: "Add to agenda",
      chooseCustomer: "Choose a customer",
      chooseVehicle: "Choose a vehicle",
      noCustomer: "No customer",
      noVehicle: "No vehicle",
      role: "Role",
      ownerCustomer: "Owner / customer",
      make: "Make",
      model: "Model",
      modelYear: "Model year",
      color: "Color",
      plate: "License plate",
      vin: "VIN / Fahrgestellnummer",
      stammnummer: "Stammnummer",
      typeApproval: "Typengenehmigung",
      firstRegistration: "First registration",
      mfkDate: "MFK date",
      mileage: "Mileage (km)",
      purchasePrice: "Purchase price (CHF)",
      sellingPrice: "Selling price (CHF)",
      fuelType: "Fuel type",
      power: "Power (kW)",
      hubraum: "Hubraum (ccm)",
      leergewicht: "Leergewicht (kg)",
      notes: "Notes",
      notesVehiclePlaceholder: "Condition, handover notes, missing documents",
      type: "Type",
      date: "Date",
      time: "Time",
      title: "Title",
      agendaTitlePlaceholder: "e.g. Marco Rossi vehicle intake",
      agendaNotesPlaceholder: "Agenda details, promised documents or handover preparation",
      agendaAdded: "Agenda item added.",
      enterKw: "Enter kW to calculate PS",
      dealerStock: "Dealer stock",
      consignment: "Consignment sale",
      customerOwned: "Customer-owned service vehicle",
      customerTitle: "New customer",
      customerCopy: "Create one customer record for sales and workshop use.",
      firstName: "First name",
      lastName: "Last name",
      phone: "Phone",
      email: "Email",
      postcode: "Postcode",
      city: "City",
      createCustomer: "Create customer"
    },
    login: {
      title: "The focused front door to your dealership.",
      copy: "Sales, workshop, inventory, and finance workflows connected to the DealerOps system of record.",
      core: "DealerOps PostgreSQL core",
      signIn: "Sign in",
      help: "Use your DealerOps account. Demo credentials are prefilled for this workspace.",
      username: "Username",
      password: "Password",
      button: "Sign in to cockpit",
      signing: "Signing in..."
    }
  },
  de: {
    view: {
      find: "Suchen",
      dashboard: "Aufgaben",
      frontdesk: "Erfassen",
      vehiclecheck: "Datenprüfung",
      customers: "Kunden",
      inventory: "Fahrzeuge",
      agenda: "Kalender",
      sales: "Verkauf",
      workshop: "Werkstatt",
      handover: "Übergabe",
      finance: "Finanzen"
    },
    route: {
      find: "Kunden und Fahrzeuge",
      dashboard: "Arbeit mit Handlungsbedarf",
      frontdesk: "Kunden/Fahrzeuge erfassen",
      vehiclecheck: "Fahrzeug- und Kundenzuordnung",
      customers: "Personen und Fahrzeuge",
      inventory: "Verkaufsbestand",
      agenda: "Kalender pro Benutzer",
      sales: "Leads und Angebote",
      workshop: "Reparaturaufträge",
      handover: "Verträge und PDFs",
      finance: "Rechnungen"
    },
    app: {
      brand: "Veloce Cockpit",
      showroom: "Showroom Zürich",
      workspace: "Arbeitsbereich",
      source: "DealerOps live",
      synced: "Synchronisiert {date} · PostgreSQL-Datenbasis",
      userFallback: "DealerOps Benutzer",
      authenticated: "Angemeldet über DealerOps",
      signOut: "Abmelden",
      openNav: "Navigation öffnen",
      refresh: "Daten aktualisieren",
      refreshNotice: "Live-Daten aus DealerOps wurden aktualisiert.",
      connecting: "Veloce Cockpit verbindet sich mit DealerOps..."
    },
    search: {
      placeholder: "Kunde, VIN, Marke oder Modell suchen...",
      exactTitle: "Bestätigte Fahrzeugkennung",
      title: "Suchzentrale",
      emptyTitle: "Noch kein Treffer gewählt",
      emptyHint: "Versuche eine andere Adresse, Kundendaten oder Fahrzeugnummer.",
      exactHint: "Ein Treffer über VIN, Stammnummer oder Typengenehmigung steht zuerst.",
      bestHint: "Bester sichtbarer Treffer · Wertung {score}",
      subtitle: "{visible} von {total} Treffer{plural} für \"{query}\"",
      startHint: "Gib Kundenname, VIN, Marke, Modell, Telefonnummer oder Stammnummer ein",
      noResults: "Kein passender Kunde, kein Fahrzeug und kein Ablauf gefunden. Versuche Kundenname, VIN, Marke, Modell oder Stammnummer.",
      findTitle: "Suchen ohne Raten",
      findCopy: "Zuerst suchen, danach den richtigen Kunden, das Fahrzeug oder den nächsten Ablauf öffnen.",
      ruleTitle: "Suchregel",
      ruleCopy: "Kundenname und Fahrzeugbezeichnung stehen bei der Suche im Vordergrund. VIN, Stammnummer und Typengenehmigung liefern einen exakten technischen Treffer; das Kontrollschild bleibt eine ergänzende Referenz.",
      all: "Alle",
      customers: "Kunden",
      vehicles: "Fahrzeuge",
      stock: "Bestand",
      service: "Service",
      actions: "Aktionen",
      action: "Aktion",
      shortcut: "Kurzweg",
      start: "Starten",
      customer: "Kunde",
      customerRecord: "Kundendaten",
      vehicle: "Fahrzeug",
      vehicleRecord: "Fahrzeugdaten",
      owner: "Halter",
      address: "Adresse",
      contact: "Kontakt",
      identifiers: "Kennungen",
      linkedVehicles: "Verknüpfte Fahrzeuge",
      technical: "Technik",
      noAddress: "Keine Adresse erfasst",
      noContact: "Keine Kontaktdaten",
      noVehicles: "Noch keine Fahrzeuge verknüpft",
      noOwnerAddress: "Keine Halteradresse",
      noTypeApproval: "Keine Typengenehmigung",
      noSellingPrice: "Kein Verkaufspreis",
      noIdentifier: "keine Kennung",
      plate: "Kontrollschild",
      vin: "VIN",
      stamm: "Stamm",
      openVehicle: "Fahrzeug öffnen",
      addVehicle: "Fahrzeug hinzufügen",
      appointment: "Termin",
      openCustomer: "Kunde öffnen",
      salesLead: "Verkaufslead",
      workshopJob: "Werkstattauftrag",
      newVehicle: "Neues Fahrzeug",
      newCustomer: "Neuer Kunde",
      newAppointment: "Neuer Termin",
      workshopAction: "Werkstattauftrag",
      salesAction: "Verkaufslead",
      financeAction: "Finanzkontrolle",
      newVehicleDesc: "Fahrzeug für Bestand, Kundenauftrag oder Service erfassen.",
      newCustomerDesc: "Kundendossier erstellen, bevor Fahrzeuge zugeordnet werden.",
      newAppointmentDesc: "Kalendereintrag für den angemeldeten Benutzer erstellen.",
      workshopDesc: "Reparaturaufträge für Kundenfahrzeuge öffnen oder erstellen.",
      salesDesc: "Verkaufschancen für ein Verkaufsfahrzeug weiterführen.",
      financeDesc: "Rechnungen, PDFs und Zahlungsstatus prüfen.",
      duplicateFullName: "{count} weiterer Kundendatensatz hat denselben vollständigen Namen.",
      duplicateLastName: "{count} weiterer Kundendatensatz hat denselben Nachnamen.",
      similarVehicle: "{count} ähnliches Fahrzeug existiert für denselben Halternamen.",
      missingPlate: "Kontrollschild fehlt.",
      missingVin: "VIN fehlt."
    },
    agenda: {
      title: "Agenda-Kalender",
      subtitle: "{count} {word} geplant",
      day: "Tag",
      weekView: "Woche",
      month: "Monat",
      year: "Jahr",
      dayCopy: "{count} {word} am {date}",
      weekCopy: "{count} {word} vom {start} bis {end}",
      yearCopy: "{count} {word} im Jahr {year}",
      noEntries: "Keine Einträge für diese Auswahl.",
      noDayEntries: "Keine Einträge an diesem Tag.",
      new: "Neuer Termin",
      today: "Heute",
      previous: "Vorheriger Monat",
      next: "Nächster Monat",
      previousPeriod: "Vorheriger Zeitraum",
      nextPeriod: "Nächster Zeitraum",
      openDay: "Tag öffnen",
      openMonth: "Monat öffnen",
      allDay: "Ganzer Tag",
      done: "Erledigt",
      more: "+{count} weitere",
      week: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
    },
    tasks: {
      title: "Priorisierte Aufgaben",
      subtitle: "{shown} von {total} offenen Aufgaben, nach Dringlichkeit sortiert",
      empty: "Aktuell ist keine Aufgabe offen.",
      remaining: "{count} weitere Aufgaben sind in den jeweiligen Arbeitsbereichen verfügbar.",
      agenda: "Agenda",
      workshop: "Werkstatt",
      sales: "Verkauf",
      finance: "Finanzen",
      allDay: "Ganzer Tag",
      done: "Erledigt",
      startWork: "Arbeit starten",
      completeWork: "Abschliessen",
      contactLead: "Kontaktieren",
      negotiate: "Verhandeln",
      markWon: "Als gewonnen markieren",
      postInvoice: "Rechnung buchen",
      markPaid: "Als bezahlt markieren"
    },
    frontdesk: {
      beforeTitle: "Bevor du etwas erfasst",
      beforeCopy: "Zuerst suchen, damit keine doppelten Kunden oder falschen Fahrzeugzuordnungen entstehen",
      find: "Kunde oder Fahrzeug suchen",
      newCustomer: "Neuer Kunde",
      newVehicle: "Neues Fahrzeug",
      newAppointment: "Neuer Termin",
      todayAgenda: "Agenda heute",
      todayAgendaCopy: "{count} {word} für {user}"
    },
    records: {
      title: "Fahrzeug-/Kundenzuordnung prüfen",
      subtitle: "Halter- und Pflichtdaten prüfen, ohne die Erfassung zu überladen.",
      search: "Kunde, Marke, Modell oder VIN suchen...",
      customerVehicles: "Kundenfahrzeuge",
      inventoryVehicles: "Bestandsfahrzeuge",
      customerTable: "Fahrzeuge von Kunden",
      inventoryTable: "Fahrzeuge im Verkauf",
      found: "{count} Datensätze gefunden",
      vehicle: "Fahrzeug",
      customer: "Kunde",
      identifiers: "Kennungen",
      mileage: "Kilometer",
      role: "Rolle",
      prices: "Preise",
      missing: "Fehlende Daten",
      work: "Aktion",
      complete: "Vollständig",
      open: "Öffnen",
      noRecords: "Keine Fahrzeuge entsprechen diesen Filtern."
    },
    workshop: {
      title: "Werkstatt-Warteschlange",
      subtitle: "{shown} von {total} passenden Reparaturaufträgen angezeigt",
      all: "Alle",
      active: "Aktiv",
      open: "Offen",
      inProgress: "In Arbeit",
      completed: "Abgeschlossen",
      sort: "Sortieren",
      workflowOrder: "Ablaufpriorität",
      customerOrder: "Kundenname",
      valueOrder: "Höchster Betrag",
      repairOrder: "Reparaturauftrag",
      customerVehicle: "Kunde / Fahrzeug",
      items: "Positionen",
      total: "Total",
      status: "Status",
      nextAction: "Nächste Aktion",
      newJob: "Neuer Werkstattauftrag",
      start: "Arbeit starten",
      complete: "Auftrag abschliessen",
      invoice: "Rechnung erstellen",
      invoiced: "Rechnung erstellt",
      billingNeeded: "Verrechenbare Position in DealerOps ergänzen",
      empty: "Keine Werkstattaufträge entsprechen diesem Filter."
    },
    dialog: {
      cancel: "Abbrechen",
      vehicleTitle: "Fahrzeugmaske",
      newVehicleTitle: "Neues Fahrzeug",
      vehicleCopy: "Das Fahrzeug einmal zuordnen und denselben Datensatz in Empfang, Bestand, Verkauf und Werkstatt verwenden.",
      saveVehicle: "Fahrzeug speichern",
      createVehicle: "Fahrzeug erstellen",
      agendaTitle: "Neuer Agendaeintrag",
      agendaCopy: "Plane die Arbeit am Empfang und verknüpfe den Eintrag bei Bedarf mit Kunde oder Fahrzeug.",
      addAgenda: "In Agenda eintragen",
      chooseCustomer: "Kunde wählen",
      chooseVehicle: "Fahrzeug wählen",
      noCustomer: "Kein Kunde",
      noVehicle: "Kein Fahrzeug",
      role: "Rolle",
      ownerCustomer: "Halter / Kunde",
      make: "Marke",
      model: "Modell",
      modelYear: "Jahrgang",
      color: "Farbe",
      plate: "Kontrollschild",
      vin: "VIN / Fahrgestellnummer",
      stammnummer: "Stammnummer",
      typeApproval: "Typengenehmigung",
      firstRegistration: "Erstzulassung",
      mfkDate: "MFK-Datum",
      mileage: "Kilometerstand",
      purchasePrice: "Einkaufspreis (CHF)",
      sellingPrice: "Verkaufspreis (CHF)",
      fuelType: "Treibstoff",
      power: "Leistung (kW)",
      hubraum: "Hubraum (ccm)",
      leergewicht: "Leergewicht (kg)",
      notes: "Notizen",
      notesVehiclePlaceholder: "Zustand, Übergabehinweise, fehlende Dokumente",
      type: "Typ",
      date: "Datum",
      time: "Zeit",
      title: "Titel",
      agendaTitlePlaceholder: "z. B. Fahrzeugannahme Marco Rossi",
      agendaNotesPlaceholder: "Details, versprochene Dokumente oder Vorbereitung",
      agendaAdded: "Agendaeintrag wurde erstellt.",
      enterKw: "kW eingeben, um PS zu berechnen",
      dealerStock: "Eigenbestand",
      consignment: "Kundenauftrag",
      customerOwned: "Kundenfahrzeug für Service",
      customerTitle: "Neuer Kunde",
      customerCopy: "Einen Kundendatensatz für Verkauf und Werkstatt erstellen.",
      firstName: "Vorname",
      lastName: "Nachname",
      phone: "Telefon",
      email: "E-Mail",
      postcode: "PLZ",
      city: "Ort",
      createCustomer: "Kunde erstellen"
    },
    login: {
      title: "Der klare Einstieg in den Autohaus-Alltag.",
      copy: "Verkauf, Werkstatt, Fahrzeugbestand und Finanzen arbeiten mit der DealerOps-Datenbasis.",
      core: "DealerOps PostgreSQL-Datenbasis",
      signIn: "Anmelden",
      help: "Demo-Zugangsdaten sind für diesen Arbeitsbereich bereits vorbereitet.",
      username: "Benutzername",
      password: "Passwort",
      button: "Im Cockpit anmelden",
      signing: "Anmeldung läuft..."
    }
  }
};

const inventoryColumnDefinitions = [
  ["role", "Role"],
  ["owner", "Owner"],
  ["plate", "Plate"],
  ["vin", "VIN"],
  ["stammnummer", "Stammnummer"],
  ["typeApproval", "Type approval"],
  ["make", "Make"],
  ["model", "Model"],
  ["modelYear", "Year"],
  ["color", "Color"],
  ["firstRegistrationDate", "First reg."],
  ["mfkDate", "MFK"],
  ["mileageKm", "Mileage"],
  ["purchasePriceCents", "Purchase"],
  ["sellingPriceCents", "Selling"],
  ["powerKw", "Power"],
  ["engineCapacityCcm", "Hubraum"],
  ["kerbWeightKg", "Leergewicht"]
];

const defaultInventoryColumns = [
  "role",
  "make",
  "model",
  "color",
  "plate",
  "vin",
  "purchasePriceCents",
  "sellingPriceCents",
  "stammnummer",
  "typeApproval",
  "firstRegistrationDate",
  "mfkDate",
  "powerKw"
];

const state = {
  user: null,
  data: null,
  view: "find",
  query: "",
  dialog: null,
  dialogData: null,
  busy: false,
  notice: "",
  error: "",
  navOpen: false,
  agenda: [],
  inventoryColumns: loadInventoryColumns(),
  columnPanelOpen: false,
  searchScope: "all",
  language: loadLanguage(),
  selectedAgendaDate: todayIso(),
  calendarMonth: todayIso().slice(0, 7),
  agendaView: "month",
  customerExpandedId: null,
  vehicleCheckScope: "customer",
  vehicleCheckQuery: "",
  vehicleCheckPage: 0,
  customerPage: 0,
  inventoryRoleFilter: "all",
  inventorySort: "make",
  inventoryPage: 0,
  workshopStatusFilter: "active",
  workshopSort: "status",
  workshopPage: 0
};

const money = new Intl.NumberFormat("de-CH", {
  style: "currency",
  currency: "CHF",
  maximumFractionDigits: 0
});

function text(value) {
  return String(value ?? "");
}

function escapeHtml(value) {
  return text(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function loadLanguage() {
  const stored = localStorage.getItem("veloce.language");
  return stored === "de" ? "de" : "en";
}

function saveLanguage(language) {
  localStorage.setItem("veloce.language", language);
}

function t(path, values = {}) {
  const read = (language) => path.split(".").reduce((part, key) => part?.[key], copy[language]);
  let value = read(state?.language || "en");
  if (value === undefined) value = read("en");
  if (Array.isArray(value)) return value;
  return text(value).replace(/\{(\w+)\}/g, (_, key) => text(values[key] ?? ""));
}

function currentLocale() {
  return state?.language === "de" ? "de-CH" : "en-CH";
}

function countPlural(count, germanPlural = "e") {
  if (state?.language === "de") return Number(count) === 1 ? "" : germanPlural;
  return Number(count) === 1 ? "" : "s";
}

function agendaItemWord(count) {
  if (state?.language === "de") return Number(count) === 1 ? "Eintrag" : "Einträge";
  return Number(count) === 1 ? "item" : "items";
}

function agendaTermWord(count) {
  if (state?.language === "de") return Number(count) === 1 ? "Termin" : "Termine";
  return Number(count) === 1 ? "item" : "items";
}

function formatMoney(cents) {
  return money.format(Number(cents || 0) / 100);
}

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  const formatter = new Intl.DateTimeFormat(currentLocale(), {
    dateStyle: "medium",
    timeStyle: "short"
  });
  return Number.isNaN(parsed.getTime()) ? escapeHtml(value) : formatter.format(parsed);
}

function formatDateOnly(value) {
  return value ? escapeHtml(value) : "—";
}

function localDate(iso) {
  const [year, month, day] = text(iso).split("-").map(Number);
  return new Date(year || 1970, (month || 1) - 1, day || 1);
}

function isoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function addMonths(monthValue, delta) {
  const [year, month] = text(monthValue || todayIso().slice(0, 7)).split("-").map(Number);
  const next = new Date(year || new Date().getFullYear(), (month || 1) - 1 + delta, 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
}

function startOfWeek(iso) {
  const date = localDate(iso);
  const mondayOffset = (date.getDay() + 6) % 7;
  return addDays(date, -mondayOffset);
}

function formatMonth(monthValue) {
  const [year, month] = text(monthValue).split("-").map(Number);
  return new Intl.DateTimeFormat(currentLocale(), { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
}

function formatAgendaDate(iso) {
  return new Intl.DateTimeFormat(currentLocale(), {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(localDate(iso));
}

function formatNumber(value, suffix = "") {
  if (value === null || value === undefined || value === "") return "—";
  return `${escapeHtml(Number(value).toLocaleString("de-CH"))}${suffix}`;
}

function powerPs(powerKw) {
  const parsed = Number(powerKw || 0);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * KW_TO_PS) : null;
}

function formatPower(car) {
  const ps = powerPs(car?.powerKw);
  if (!car?.powerKw) return "—";
  return `${escapeHtml(car.powerKw)} kW${ps ? ` / ${escapeHtml(ps)} PS` : ""}`;
}

function roleLabel(role) {
  return {
    FOR_SALE_INVENTORY: t("dialog.dealerStock"),
    CONSIGNMENT: t("dialog.consignment"),
    CUSTOMER_OWNED: t("dialog.customerOwned")
  }[role] || role || "Unclassified";
}

function roleTone(role) {
  return role === "CONSIGNMENT" ? "amber" : role === "FOR_SALE_INVENTORY" ? "blue" : "";
}

function isSaleVehicle(car) {
  return SALE_VEHICLE_ROLES.has(car?.vehicleRole);
}

function isDealerStock(car) {
  return car?.vehicleRole === "FOR_SALE_INVENTORY" || car?.clientId === DEALER_STOCK_CLIENT_ID;
}

function carsByClient() {
  const grouped = new Map();
  for (const car of state.data?.cars || []) {
    if (!grouped.has(car.clientId)) grouped.set(car.clientId, []);
    grouped.get(car.clientId).push(car);
  }
  return grouped;
}

function customerSearchValues(client) {
  return [
    customerName(client),
    client?.firstName,
    client?.lastName,
    client?.phone,
    client?.email,
    client?.addressLine,
    client?.zipCode,
    client?.city
  ];
}

function carSearchValues(car, owner) {
  return [
    carName(car),
    car?.make,
    car?.model,
    car?.plate,
    car?.vin,
    car?.stammnummer,
    car?.typeApproval,
    car?.color,
    car?.modelYear,
    car?.mileageKm,
    car?.fuelType,
    roleLabel(car?.vehicleRole),
    customerSearchValues(owner)
  ];
}

function todayIso() {
  return isoDate(new Date());
}

function loadInventoryColumns() {
  try {
    const stored = JSON.parse(localStorage.getItem("veloce.inventoryColumns") || "[]");
    const allowed = new Set(inventoryColumnDefinitions.map(([key]) => key));
    const filtered = stored.filter((key) => allowed.has(key));
    return filtered.length ? filtered : [...defaultInventoryColumns];
  } catch {
    return [...defaultInventoryColumns];
  }
}

function saveInventoryColumns() {
  localStorage.setItem("veloce.inventoryColumns", JSON.stringify(state.inventoryColumns));
}

function chip(value) {
  const status = text(value).toUpperCase();
  const tone = ["WON", "PAID", "DONE", "READY", "COMPLETE"].includes(status)
    ? ""
    : ["LOST", "OVERDUE"].includes(status)
      ? "red"
      : ["NEW", "OPEN", "DRAFT", "CONTACTED", "NEGOTIATION", "POSTED", "IN_PROGRESS"].includes(status)
        ? "amber"
        : "blue";
  return `<span class="chip ${tone}">${escapeHtml(status.replaceAll("_", " "))}</span>`;
}

function roleChip(role) {
  return `<span class="chip ${roleTone(role)}">${escapeHtml(roleLabel(role))}</span>`;
}

function dataQualityChips(missing) {
  if (!missing.length) return `<span class="chip">${escapeHtml(t("records.complete"))}</span>`;
  return missing.map((item) => `<span class="chip amber">${escapeHtml(item)}</span>`).join(" ");
}

function customerName(client) {
  return client?.displayName || [client?.firstName, client?.lastName].filter(Boolean).join(" ") || "Unassigned customer";
}

function carName(car) {
  return [car?.modelYear, car?.make, car?.model].filter(Boolean).join(" ") || "Unassigned vehicle";
}

function normalizeSearch(value) {
  return text(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function compactSearch(value) {
  return normalizeSearch(value).replaceAll(" ", "");
}

function searchInfo(query = state.query) {
  const normalized = normalizeSearch(query);
  const compact = compactSearch(query);
  const tokens = normalized
    .split(/\s+/)
    .filter((token) => token.length >= 3 || /\d/.test(token));
  return {
    raw: text(query).trim(),
    normalized,
    compact,
    tokens,
    usable: compact.length >= 2
  };
}

function matchesQuery(...values) {
  const query = searchInfo();
  if (!query.usable) return true;
  const haystack = values.flat(Infinity).map(text).join(" ");
  const normalized = normalizeSearch(haystack);
  const compact = compactSearch(haystack);
  return normalized.includes(query.normalized) ||
    compact.includes(query.compact) ||
    query.tokens.every((token) => normalized.includes(token) || compact.includes(token));
}

function escapeRegExp(value) {
  return text(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(value, info = searchInfo()) {
  let output = escapeHtml(value);
  const tokens = [...new Set([info.raw, ...info.tokens])]
    .map((token) => token.trim())
    .filter((token) => token.length > 1)
    .sort((a, b) => b.length - a.length);
  for (const token of tokens) {
    output = output.replace(new RegExp(`(${escapeRegExp(escapeHtml(token))})`, "ig"), "<mark>$1</mark>");
  }
  return output;
}

function scoreField(info, value, label, weight) {
  if (!info.usable || value === null || value === undefined || value === "") return null;
  const raw = text(value);
  const normalized = normalizeSearch(raw);
  const compact = compactSearch(raw);
  if (!normalized && !compact) return null;

  let score = 0;
  let strength = "";
  if (normalized === info.normalized || compact === info.compact) {
    score += weight * 4;
    strength = "exact";
  } else if (normalized.startsWith(info.normalized) || compact.startsWith(info.compact)) {
    score += weight * 2.6;
    strength = "starts";
  } else if (normalized.includes(info.normalized) || compact.includes(info.compact)) {
    score += weight * 1.8;
    strength = "contains";
  }

  const tokenHits = info.tokens.filter((token) => normalized.includes(token) || compact.includes(token)).length;
  if (tokenHits) {
    score += (tokenHits / Math.max(info.tokens.length, 1)) * weight;
    if (!strength) strength = "token";
  }

  return score > 0 ? { label, value: raw, score: Math.round(score), strength } : null;
}

function topHits(hits, limit = 4) {
  const seen = new Set();
  return hits
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .filter((hit) => {
      const key = `${hit.label}:${normalizeSearch(hit.value)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}

function sameIdentityName(a, b) {
  return normalizeSearch(customerName(a)) === normalizeSearch(customerName(b));
}

function similarVehicleKey(car) {
  return normalizeSearch([car?.make, car?.model].filter(Boolean).join(" "));
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  });
  const contentType = response.headers.get("content-type") || "";
  const responseText = await response.text();
  let payload = responseText;
  if (contentType.includes("application/json") && responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = responseText;
    }
  }
  if (!response.ok) {
    const error = new Error(payload?.error || payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function loadCockpit() {
  const [cockpit, agenda] = await Promise.all([
    api("/api/cockpit"),
    api("/api/agenda").catch(() => [])
  ]);
  state.data = cockpit;
  state.agenda = Array.isArray(agenda) ? agenda : [];
}

async function refresh(message = "") {
  state.busy = true;
  state.error = "";
  render();
  try {
    await loadCockpit();
    state.notice = message;
  } catch (error) {
    state.error = error.message;
    if (error.status === 401) state.user = null;
  } finally {
    state.busy = false;
    render();
  }
}

function metric(label, value, hint) {
  return `
    <article class="metric">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      ${hint ? `<small>${escapeHtml(hint)}</small>` : ""}
    </article>
  `;
}

function empty(message) {
  return `<div class="empty">${escapeHtml(message)}</div>`;
}

function actionButton(label, action, data = {}, secondary = false) {
  const attributes = Object.entries(data)
    .map(([key, value]) => `data-${key}="${escapeHtml(value)}"`)
    .join(" ");
  return `<button class="button ${secondary ? "secondary" : ""}" type="button" data-action="${action}" ${attributes}>${escapeHtml(label)}</button>`;
}

function renderLanguageSwitch() {
  return `
    <div class="language-switch" role="group" aria-label="Language">
      <button type="button" data-action="language" data-language="en" class="${state.language === "en" ? "active" : ""}">EN</button>
      <button type="button" data-action="language" data-language="de" class="${state.language === "de" ? "active" : ""}">DE</button>
    </div>
  `;
}

function panelHeader(title, subtitle, action = "") {
  return `
    <div class="panel-header">
      <div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(subtitle)}</p></div>
      ${action}
    </div>
  `;
}

function buildDashboardTasks() {
  const today = todayIso();
  const clients = new Map(state.data.clients.map((client) => [client.id, client]));
  const cars = new Map(state.data.cars.map((car) => [car.id, car]));
  const tasks = [];

  for (const entry of state.agenda.filter((item) => item.date <= today)) {
    const client = clients.get(entry.clientId);
    const car = cars.get(entry.carId);
    tasks.push({
      priority: entry.date < today ? 0 : 1,
      kind: t("tasks.agenda"),
      title: entry.title,
      detail: [formatAgendaDate(entry.date), entry.time || t("tasks.allDay"), client ? customerName(client) : "", car ? carName(car) : ""].filter(Boolean).join(" · "),
      status: entry.date < today ? "OVERDUE" : entry.type || "AGENDA",
      action: actionButton(t("tasks.done"), "delete-agenda", { id: entry.id }, true)
    });
  }

  for (const job of state.data.jobs.filter((item) => item.status !== "DONE")) {
    const next = { OPEN: "IN_PROGRESS", IN_PROGRESS: "DONE" }[job.status];
    tasks.push({
      priority: job.status === "IN_PROGRESS" ? 1 : 3,
      kind: t("tasks.workshop"),
      title: job.title,
      detail: [customerName(job.client), carName(job.car)].join(" · "),
      status: job.status,
      action: next ? actionButton(next === "IN_PROGRESS" ? t("tasks.startWork") : t("tasks.completeWork"), "job-status", { id: job.id, status: next }) : ""
    });
  }

  for (const lead of state.data.leads.filter((item) => !["WON", "LOST"].includes(item.status))) {
    const next = { NEW: "CONTACTED", CONTACTED: "NEGOTIATION", NEGOTIATION: "WON" }[lead.status];
    const nextLabel = { CONTACTED: t("tasks.contactLead"), NEGOTIATION: t("tasks.negotiate"), WON: t("tasks.markWon") }[next];
    tasks.push({
      priority: lead.status === "NEGOTIATION" ? 2 : lead.status === "CONTACTED" ? 4 : 5,
      kind: t("tasks.sales"),
      title: customerName(lead.client),
      detail: lead.interestModel || carName(lead.car),
      status: lead.status,
      action: next ? actionButton(nextLabel, "lead-status", { id: lead.id, status: next }) : ""
    });
  }

  for (const invoice of state.data.invoices.filter((item) => item.status !== "PAID")) {
    const next = { DRAFT: "POSTED", POSTED: "PAID" }[invoice.status];
    tasks.push({
      priority: invoice.status === "POSTED" ? 2 : 5,
      kind: t("tasks.finance"),
      title: `${invoice.invoiceNumber} · ${formatMoney(invoice.amountCents)}`,
      detail: [customerName(invoice.client), invoice.referenceType].filter(Boolean).join(" · "),
      status: invoice.status,
      action: next ? actionButton(next === "POSTED" ? t("tasks.postInvoice") : t("tasks.markPaid"), "invoice-status", { id: invoice.id, status: next }) : ""
    });
  }

  return tasks.sort((a, b) => a.priority - b.priority || a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title));
}

function renderDashboardTask(task) {
  return `
    <article class="task-row">
      <div class="task-copy">
        <span class="task-kind">${escapeHtml(task.kind)}</span>
        <strong>${escapeHtml(task.title)}</strong>
        <small>${escapeHtml(task.detail)}</small>
      </div>
      <div class="task-controls">${chip(task.status)}${task.action}</div>
    </article>
  `;
}

function renderDashboard() {
  const tasks = buildDashboardTasks();
  const visible = tasks.slice(0, 10);
  const counts = tasks.reduce((result, task) => {
    result[task.kind] = (result[task.kind] || 0) + 1;
    return result;
  }, {});

  return `
    <section class="panel task-board">
      ${panelHeader(t("tasks.title"), t("tasks.subtitle", { shown: visible.length, total: tasks.length }))}
      ${tasks.length ? `
        <div class="task-summary">
          ${[t("tasks.agenda"), t("tasks.workshop"), t("tasks.sales"), t("tasks.finance")]
            .filter((kind) => counts[kind])
            .map((kind) => `<span><b>${escapeHtml(counts[kind])}</b>${escapeHtml(kind)}</span>`)
            .join("")}
        </div>
        <div class="task-list">${visible.map(renderDashboardTask).join("")}</div>
        ${tasks.length > visible.length ? `<p class="task-more">${escapeHtml(t("tasks.remaining", { count: tasks.length - visible.length }))}</p>` : ""}
      ` : empty(t("tasks.empty"))}
    </section>
  `;
}

function scoreCustomerResult(client, info, grouped) {
  const vehicles = grouped.get(client.id) || [];
  const hits = topHits([
    scoreField(info, customerName(client), "Customer name", 110),
    scoreField(info, client.firstName, "First name", 50),
    scoreField(info, client.lastName, "Last name", 55),
    scoreField(info, client.phone, "Phone", 70),
    scoreField(info, client.email, "Email", 65),
    scoreField(info, client.addressLine, "Address", 75),
    scoreField(info, client.zipCode, "Postcode", 60),
    scoreField(info, client.city, "City", 55),
    ...vehicles.flatMap((car) => [
      scoreField(info, carName(car), "Linked vehicle", 60),
      scoreField(info, car.plate, "Linked plate", 24),
      scoreField(info, car.vin, "Linked VIN", 52),
      scoreField(info, car.stammnummer, "Linked Stammnummer", 48)
    ])
  ]);
  if (!hits.length) return null;
  return {
    type: "customer",
    id: client.id,
    client,
    vehicles,
    hits,
    score: hits.reduce((sum, hit) => sum + hit.score, 0) + Math.min(vehicles.length, 4) * 8,
    exactIdentifier: false
  };
}

function scoreVehicleResult(car, info, clients) {
  const owner = clients.get(car.clientId);
  const hits = topHits([
    scoreField(info, car.plate, "Plate", 38),
    scoreField(info, car.vin, "VIN", 120),
    scoreField(info, car.stammnummer, "Stammnummer", 105),
    scoreField(info, car.typeApproval, "Type approval", 95),
    scoreField(info, carName(car), "Vehicle", 105),
    scoreField(info, car.make, "Make", 78),
    scoreField(info, car.model, "Model", 88),
    scoreField(info, car.color, "Color", 38),
    scoreField(info, car.fuelType, "Fuel", 32),
    scoreField(info, roleLabel(car.vehicleRole), "Role", 30),
    scoreField(info, customerName(owner), "Owner", 98),
    scoreField(info, owner?.addressLine, "Owner address", 58),
    scoreField(info, owner?.zipCode, "Owner postcode", 48),
    scoreField(info, owner?.city, "Owner city", 45)
  ]);
  if (!hits.length) return null;
  const exactIdentifier = hits.some((hit) =>
    ["VIN", "Stammnummer", "Type approval"].includes(hit.label) && hit.strength === "exact"
  );
  return {
    type: "vehicle",
    id: car.id,
    car,
    owner,
    hits,
    exactIdentifier,
    score: hits.reduce((sum, hit) => sum + hit.score, 0) + (exactIdentifier ? 450 : 0)
  };
}

function scoreCommandResult(command, info) {
  const hits = topHits([
    scoreField(info, command.title, "Action", 80),
    scoreField(info, command.description, "Workflow", 52),
    scoreField(info, command.keywords.join(" "), "Shortcut", 64)
  ]);
  if (!hits.length) return null;
  return {
    type: "command",
    id: command.id,
    command,
    hits,
    exactIdentifier: false,
    score: hits.reduce((sum, hit) => sum + hit.score, 0)
  };
}

function searchCommands() {
  return [
    { id: "new-vehicle", title: t("search.newVehicle"), description: t("search.newVehicleDesc"), keywords: ["new car", "add vehicle", "inventory", "fahrzeug", "neues fahrzeug"], action: "open-vehicle" },
    { id: "new-customer", title: t("search.newCustomer"), description: t("search.newCustomerDesc"), keywords: ["new client", "kunde", "person", "neuer kunde"], action: "open-dialog", data: { dialog: "customer" } },
    { id: "workshop", title: t("search.workshopAction"), description: t("search.workshopDesc"), keywords: ["service", "repair", "job", "werkstatt", "reparatur"], action: "view", data: { view: "workshop" } },
    { id: "sales", title: t("search.salesAction"), description: t("search.salesDesc"), keywords: ["offer", "lead", "sell", "verkauf", "angebot"], action: "view", data: { view: "sales" } },
    { id: "finance", title: t("search.financeAction"), description: t("search.financeDesc"), keywords: ["invoice", "bill", "rechnung", "payment", "zahlung"], action: "view", data: { view: "finance" } }
  ];
}

function buildSearchResults() {
  const info = searchInfo();
  if (!info.usable) return { info, results: [] };
  const grouped = carsByClient();
  const clients = new Map(state.data.clients.map((client) => [client.id, client]));
  const results = [
    ...state.data.clients
      .filter((client) => client.id !== DEALER_STOCK_CLIENT_ID)
      .map((client) => scoreCustomerResult(client, info, grouped))
      .filter(Boolean),
    ...state.data.cars
      .map((car) => scoreVehicleResult(car, info, clients))
      .filter(Boolean),
    ...searchCommands()
      .map((command) => scoreCommandResult(command, info))
      .filter(Boolean)
  ].sort((a, b) => b.score - a.score);

  return { info, results };
}

function resultScope(result) {
  if (result.type === "customer") return "customers";
  if (result.type === "command") return "actions";
  if (isSaleVehicle(result.car)) return "stock";
  return "service";
}

function visibleSearchResults(results) {
  if (state.searchScope === "all") return results;
  if (state.searchScope === "vehicles") return results.filter((result) => result.type === "vehicle");
  return results.filter((result) => resultScope(result) === state.searchScope);
}

function searchCounts(results) {
  return {
    all: results.length,
    customers: results.filter((result) => result.type === "customer").length,
    vehicles: results.filter((result) => result.type === "vehicle").length,
    stock: results.filter((result) => result.type === "vehicle" && isSaleVehicle(result.car)).length,
    service: results.filter((result) => result.type === "vehicle" && !isSaleVehicle(result.car)).length,
    actions: results.filter((result) => result.type === "command").length
  };
}

function duplicateWarnings(result) {
  if (result.type === "command") return [];
  const clients = state.data.clients.filter((client) => client.id !== DEALER_STOCK_CLIENT_ID);
  const cars = state.data.cars;
  if (result.type === "customer") {
    const exactNameDuplicates = clients.filter((client) => client.id !== result.client.id && sameIdentityName(client, result.client));
    const sameLastName = result.client.lastName
      ? clients.filter((client) => client.id !== result.client.id && normalizeSearch(client.lastName) === normalizeSearch(result.client.lastName))
      : [];
    return [
      exactNameDuplicates.length ? t("search.duplicateFullName", { count: exactNameDuplicates.length }) : "",
      sameLastName.length && !exactNameDuplicates.length ? t("search.duplicateLastName", { count: sameLastName.length }) : ""
    ].filter(Boolean);
  }

  const owner = result.owner;
  const similar = cars.filter((car) => {
    if (car.id === result.car.id) return false;
    const otherOwner = state.data.clients.find((client) => client.id === car.clientId);
    return sameIdentityName(owner, otherOwner) && similarVehicleKey(car) === similarVehicleKey(result.car);
  });
  return [
    similar.length ? t("search.similarVehicle", { count: similar.length }) : "",
    !result.car.vin ? t("search.missingVin") : ""
  ].filter(Boolean);
}

function renderReasonChips(hits) {
  return `<div class="match-reasons">${hits.map((hit) => `<span>${escapeHtml(hit.label)} · ${escapeHtml(hit.strength)}</span>`).join("")}</div>`;
}

function renderWarnings(warnings) {
  return warnings.length ? `<div class="risk-line">${warnings.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>` : "";
}

function recordField(label, value) {
  return `
    <span class="record-field">
      <b>${escapeHtml(label)}</b>
      <em>${value || "—"}</em>
    </span>
  `;
}

function renderSearchScope(scope, label, count) {
  return `<button class="${state.searchScope === scope ? "active" : ""}" type="button" data-action="search-scope" data-scope="${escapeHtml(scope)}">${escapeHtml(label)} <span>${escapeHtml(count)}</span></button>`;
}

function renderCommandResult(result) {
  const { command } = result;
  const actionData = Object.entries(command.data || {})
    .map(([key, value]) => `data-${key}="${escapeHtml(value)}"`)
    .join(" ");
  return `
    <article class="result-card command-card">
      <div class="result-main">
        <span class="result-kind">${escapeHtml(t("search.action"))}</span>
        <strong>${highlight(command.title)}</strong>
        <p>${highlight(command.description)}</p>
        ${renderReasonChips(result.hits)}
      </div>
      <div class="identifier-stack">
        <span>${escapeHtml(t("search.shortcut"))}</span>
        <span>${escapeHtml(command.keywords.slice(0, 3).join(" · "))}</span>
      </div>
      <div class="actions">
        <button class="button" type="button" data-action="${escapeHtml(command.action)}" ${actionData}>${escapeHtml(t("search.start"))}</button>
      </div>
    </article>
  `;
}

function renderCustomerResult(result) {
  const { client, vehicles } = result;
  const warnings = duplicateWarnings(result);
  const address = [client.addressLine, client.zipCode, client.city].filter(Boolean).join(", ");
  const contact = [client.phone, client.email].filter(Boolean).join(" · ");
  return `
    <article class="result-card ${warnings.length ? "risk-result" : ""}">
      <div class="result-main">
        <span class="result-kind">${escapeHtml(t("search.customer"))} · ${escapeHtml(result.score)}</span>
        <strong>${highlight(customerName(client))}</strong>
        <div class="record-grid">
          ${recordField(t("search.address"), highlight(address || t("search.noAddress")))}
          ${recordField(t("search.contact"), highlight(contact || t("search.noContact")))}
        </div>
        ${renderReasonChips(result.hits)}
        ${renderWarnings(warnings)}
      </div>
      <div class="identity-panel">
        <strong>${escapeHtml(t("search.linkedVehicles"))}</strong>
        <div class="linked-strip">
          ${vehicles.length ? vehicles.slice(0, 4).map((car) => `<span>${highlight(carName(car))} · ${highlight(car.vin || car.stammnummer || car.plate || t("search.noIdentifier"))}</span>`).join("") : `<span>${escapeHtml(t("search.noVehicles"))}</span>`}
        </div>
      </div>
      <div class="actions">
        ${actionButton(t("search.addVehicle"), "open-vehicle", { client: client.id }, true)}
        ${actionButton(t("search.openCustomer"), "view-with-query", { view: "customers", query: customerName(client) })}
      </div>
    </article>
  `;
}

function renderVehicleResult(result) {
  const { car, owner } = result;
  const warnings = duplicateWarnings(result);
  const address = [owner?.addressLine, owner?.zipCode, owner?.city].filter(Boolean).join(", ");
  return `
    <article class="result-card ${result.exactIdentifier ? "exact-result" : ""} ${warnings.length ? "risk-result" : ""}">
      <div class="result-main">
        <span class="result-kind">${escapeHtml(roleLabel(car.vehicleRole))} · ${escapeHtml(result.score)}</span>
        <strong>${highlight(carName(car))}</strong>
        <div class="record-grid">
          ${recordField(t("search.owner"), highlight(customerName(owner)))}
          ${recordField(t("search.address"), highlight(address || t("search.noOwnerAddress")))}
        </div>
        ${renderReasonChips(result.hits)}
        ${renderWarnings(warnings)}
      </div>
      <div class="identity-panel">
        <strong>${escapeHtml(t("search.identifiers"))}</strong>
        <div class="record-grid compact">
          ${recordField(t("search.vin"), highlight(car.vin || "—"))}
          ${recordField(t("search.stamm"), highlight(car.stammnummer || "—"))}
          ${recordField(t("search.plate"), highlight(car.plate || "—"))}
          ${recordField(t("dialog.typeApproval"), highlight(car.typeApproval || t("search.noTypeApproval")))}
          ${recordField(t("search.technical"), `${formatPower(car)} · ${car.sellingPriceCents ? formatMoney(car.sellingPriceCents) : escapeHtml(t("search.noSellingPrice"))}`)}
        </div>
      </div>
      <div class="actions">
        ${actionButton(t("search.openVehicle"), "open-vehicle", { id: car.id })}
        ${isSaleVehicle(car)
          ? actionButton(t("search.salesLead"), "open-context-dialog", { dialog: "lead", client: owner?.id || "", car: car.id }, true)
          : actionButton(t("search.workshopJob"), "open-context-dialog", { dialog: "job", client: owner?.id || "", car: car.id }, true)}
      </div>
    </article>
  `;
}

function renderGlobalSearchResults() {
  const { info, results } = buildSearchResults();
  const counts = searchCounts(results);
  const visible = visibleSearchResults(results).slice(0, 18);
  const best = visible[0];
  const exact = results.find((result) => result.exactIdentifier);
  const title = exact ? t("search.exactTitle") : t("search.title");
  const subtitle = info.usable
    ? t("search.subtitle", {
      visible: visible.length,
      total: results.length,
      plural: state.language === "de" ? "" : results.length === 1 ? "" : "s",
      query: info.raw
    })
    : t("search.startHint");
  return `
    <section class="panel search-panel">
      ${panelHeader(title, subtitle)}
      <div class="search-toolbar">
        <div class="search-insight">
          <strong>${best ? escapeHtml(best.type === "command" ? best.command.title : best.type === "customer" ? customerName(best.client) : carName(best.car)) : escapeHtml(t("search.emptyTitle"))}</strong>
          <span>${best ? escapeHtml(best.exactIdentifier ? t("search.exactHint") : t("search.bestHint", { score: best.score })) : escapeHtml(t("search.emptyHint"))}</span>
        </div>
        <div class="search-scopes" role="tablist" aria-label="Search result filters">
          ${renderSearchScope("all", t("search.all"), counts.all)}
          ${renderSearchScope("customers", t("search.customers"), counts.customers)}
          ${renderSearchScope("vehicles", t("search.vehicles"), counts.vehicles)}
          ${renderSearchScope("stock", t("search.stock"), counts.stock)}
          ${renderSearchScope("service", t("search.service"), counts.service)}
          ${renderSearchScope("actions", t("search.actions"), counts.actions)}
        </div>
      </div>
      ${visible.length ? `
        <div class="search-results">
          ${visible.map((result) => {
            if (result.type === "command") return renderCommandResult(result);
            if (result.type === "customer") return renderCustomerResult(result);
            return renderVehicleResult(result);
          }).join("")}
        </div>
      ` : empty(t("search.noResults"))}
    </section>
  `;
}

function renderFind() {
  if (state.query.trim()) return renderGlobalSearchResults();
  const examples = state.language === "de"
    ? ["Müller Bern", "Audi A4", "10000000000000216", "CH-700036", "Werkstatt"]
    : ["Muller Bern", "Audi A4", "10000000000000216", "CH-700036", "workshop"];
  return `
    <section class="panel find-panel">
      ${panelHeader(t("search.findTitle"), t("search.findCopy"))}
      <div class="finder-prompts">
        ${examples.map((item) => `<button type="button" data-action="set-query" data-query="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("")}
      </div>
      <div class="finder-note">
        <strong>${escapeHtml(t("search.ruleTitle"))}</strong>
        <p>${escapeHtml(t("search.ruleCopy"))}</p>
      </div>
    </section>
  `;
}

function inventoryCell(key, car, owner, info = searchInfo()) {
  if (key === "role") return roleChip(car.vehicleRole);
  const highlightableColumns = new Set(["owner", "plate", "vin", "stammnummer", "typeApproval", "make", "model", "color"]);
  const values = {
    owner: isDealerStock(car) ? t("dialog.dealerStock") : customerName(owner),
    plate: car.plate || "—",
    vin: car.vin || "—",
    stammnummer: car.stammnummer || "—",
    typeApproval: car.typeApproval || "—",
    make: car.make || "—",
    model: car.model || "—",
    modelYear: car.modelYear || "—",
    color: car.color || "—",
    firstRegistrationDate: formatDateOnly(car.firstRegistrationDate),
    mfkDate: formatDateOnly(car.mfkDate),
    mileageKm: formatNumber(car.mileageKm, " km"),
    purchasePriceCents: car.purchasePriceCents ? formatMoney(car.purchasePriceCents) : "—",
    sellingPriceCents: car.sellingPriceCents ? formatMoney(car.sellingPriceCents) : "—",
    powerKw: formatPower(car),
    engineCapacityCcm: formatNumber(car.engineCapacityCcm, " ccm"),
    kerbWeightKg: formatNumber(car.kerbWeightKg, " kg")
  };
  const value = values[key] || "—";
  return highlightableColumns.has(key) ? highlight(value, info) : escapeHtml(value);
}

function inventoryColumnLabel(key) {
  const labels = {
    en: Object.fromEntries(inventoryColumnDefinitions),
    de: {
      role: "Rolle",
      owner: "Halter",
      plate: "Kontrollschild",
      vin: "VIN",
      stammnummer: "Stammnummer",
      typeApproval: "Typengenehmigung",
      make: "Marke",
      model: "Modell",
      modelYear: "Jahr",
      color: "Farbe",
      firstRegistrationDate: "Erstzulassung",
      mfkDate: "MFK",
      mileageKm: "Kilometer",
      purchasePriceCents: "Einkauf",
      sellingPriceCents: "Verkauf",
      powerKw: "Leistung",
      engineCapacityCcm: "Hubraum",
      kerbWeightKg: "Leergewicht"
    }
  };
  return labels[state.language]?.[key] || labels.en[key] || key;
}

function renderColumnPicker() {
  if (!state.columnPanelOpen) return "";
  const active = new Set(state.inventoryColumns);
  return `
    <div class="column-panel">
      ${inventoryColumnDefinitions.map(([key, label]) => `
        <label>
          <input type="checkbox" data-action="toggle-column" data-column="${escapeHtml(key)}" ${active.has(key) ? "checked" : ""}>
          <span>${escapeHtml(inventoryColumnLabel(key))}</span>
        </label>
      `).join("")}
    </div>
  `;
}

function renderPagination(page, total, pageSize, kind) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return "";
  const first = page * pageSize + 1;
  const last = Math.min(total, (page + 1) * pageSize);
  const range = state.language === "de" ? `${first}–${last} von ${total}` : `${first}–${last} of ${total}`;
  return `
    <div class="table-pagination">
      <span>${escapeHtml(range)}</span>
      <div>
        <button class="button secondary" type="button" data-action="table-page" data-kind="${escapeHtml(kind)}" data-direction="-1" ${page === 0 ? "disabled" : ""} aria-label="${escapeHtml(state.language === "de" ? "Vorherige Seite" : "Previous page")}">‹</button>
        <strong>${escapeHtml(`${page + 1} / ${pages}`)}</strong>
        <button class="button secondary" type="button" data-action="table-page" data-kind="${escapeHtml(kind)}" data-direction="1" ${page >= pages - 1 ? "disabled" : ""} aria-label="${escapeHtml(state.language === "de" ? "Nächste Seite" : "Next page")}">›</button>
      </div>
    </div>`;
}

function renderVehicles() {
  const clients = new Map(state.data.clients.map((client) => [client.id, client]));
  const info = searchInfo();
  const sorters = {
    make: (a, b) => `${a.make || ""} ${a.model || ""}`.localeCompare(`${b.make || ""} ${b.model || ""}`, currentLocale()),
    newest: (a, b) => Number(b.modelYear || 0) - Number(a.modelYear || 0),
    "price-asc": (a, b) => Number(a.sellingPriceCents || 0) - Number(b.sellingPriceCents || 0),
    "price-desc": (a, b) => Number(b.sellingPriceCents || 0) - Number(a.sellingPriceCents || 0)
  };
  const filteredCars = state.data.cars
    .filter(isSaleVehicle)
    .filter((car) => state.inventoryRoleFilter === "all" || car.vehicleRole === state.inventoryRoleFilter)
    .filter((car) => matchesQuery(carSearchValues(car, clients.get(car.clientId))))
    .sort(sorters[state.inventorySort] || sorters.make);
  const pageSize = 15;
  const page = Math.min(state.inventoryPage, Math.max(0, Math.ceil(filteredCars.length / pageSize) - 1));
  const cars = filteredCars.slice(page * pageSize, (page + 1) * pageSize);
  const actions = `
    <div class="header-actions">
      ${actionButton(t("search.newVehicle"), "open-vehicle", {}, false)}
      ${actionButton(state.language === "de" ? "Spalten" : "Columns", "toggle-columns", {}, true)}
    </div>
  `;
  return `
    <section class="panel">
      ${panelHeader(state.language === "de" ? "Verkaufsbestand" : "Inventory for sale", state.language === "de" ? `${filteredCars.length} Eigenbestands- oder Kundenauftragsfahrzeuge` : `${filteredCars.length} dealer-stock or consignment vehicles`, actions)}
      <div class="table-toolbar inventory-toolbar">
        <div class="segmented-control" role="group" aria-label="${escapeHtml(state.language === "de" ? "Bestandsart" : "Inventory type")}">
          <button type="button" data-action="inventory-role" data-role="all" class="${state.inventoryRoleFilter === "all" ? "active" : ""}">${escapeHtml(state.language === "de" ? "Alle" : "All")}</button>
          <button type="button" data-action="inventory-role" data-role="FOR_SALE_INVENTORY" class="${state.inventoryRoleFilter === "FOR_SALE_INVENTORY" ? "active" : ""}">${escapeHtml(t("dialog.dealerStock"))}</button>
          <button type="button" data-action="inventory-role" data-role="CONSIGNMENT" class="${state.inventoryRoleFilter === "CONSIGNMENT" ? "active" : ""}">${escapeHtml(t("dialog.consignment"))}</button>
        </div>
        <label class="toolbar-field">
          <span>${escapeHtml(state.language === "de" ? "Sortieren" : "Sort")}</span>
          <select data-inventory-sort>
            ${option("make", state.language === "de" ? "Marke und Modell" : "Make and model", state.inventorySort === "make")}
            ${option("newest", state.language === "de" ? "Neuster Jahrgang" : "Newest model year", state.inventorySort === "newest")}
            ${option("price-asc", state.language === "de" ? "Preis aufsteigend" : "Price low to high", state.inventorySort === "price-asc")}
            ${option("price-desc", state.language === "de" ? "Preis absteigend" : "Price high to low", state.inventorySort === "price-desc")}
          </select>
        </label>
      </div>
      ${renderColumnPicker()}
      <div class="table-wrap"><table class="inventory-table record-table">
        <thead><tr><th>${escapeHtml(state.language === "de" ? "Aktion" : "Work")}</th>${state.inventoryColumns.map((key) => `<th>${escapeHtml(inventoryColumnLabel(key))}</th>`).join("")}</tr></thead>
        <tbody>${cars.map((car) => `
          <tr class="click-row" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">
            <td data-label="${escapeHtml(state.language === "de" ? "Aktion" : "Work")}"><button class="button secondary" type="button" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">${escapeHtml(state.language === "de" ? "Öffnen" : "Open")}</button></td>
            ${state.inventoryColumns.map((key) => `<td class="${["mileageKm", "purchasePriceCents", "sellingPriceCents", "powerKw", "engineCapacityCcm", "kerbWeightKg"].includes(key) ? "numeric-cell" : ""}" data-label="${escapeHtml(inventoryColumnLabel(key))}">${inventoryCell(key, car, clients.get(car.clientId), info)}</td>`).join("")}
          </tr>
        `).join("")}</tbody>
      </table></div>
      ${renderPagination(page, filteredCars.length, pageSize, "inventory")}
      ${filteredCars.length ? "" : empty("No vehicles match this filter.")}
    </section>
  `;
}

function renderCustomers() {
  const grouped = carsByClient();
  const filteredClients = state.data.clients
    .filter((client) => client.id !== DEALER_STOCK_CLIENT_ID)
    .filter((client) => matchesQuery(customerSearchValues(client)))
    .sort((a, b) => customerName(a).localeCompare(customerName(b), currentLocale()));
  const pageSize = 12;
  const page = Math.min(state.customerPage, Math.max(0, Math.ceil(filteredClients.length / pageSize) - 1));
  const clients = filteredClients.slice(page * pageSize, (page + 1) * pageSize);
  return `
    <section class="panel">
      ${panelHeader(state.language === "de" ? "Kundenliste" : "Customer list", state.language === "de" ? `${filteredClients.length} passende Kunden · Fahrzeuge werden erst beim Öffnen angezeigt` : `${filteredClients.length} matching customers · vehicles load into the view only when opened`, actionButton(t("search.newCustomer"), "open-dialog", { dialog: "customer" }))}
      <div class="table-wrap"><table class="customer-table record-table">
        <thead><tr><th>${escapeHtml(state.language === "de" ? "Kunde" : "Customer")}</th><th>${escapeHtml(state.language === "de" ? "Telefon" : "Phone")}</th><th>${escapeHtml(state.language === "de" ? "E-Mail" : "Email")}</th><th>${escapeHtml(state.language === "de" ? "Adresse" : "Address")}</th><th>${escapeHtml(state.language === "de" ? "Fahrzeuge" : "Vehicles")}</th></tr></thead>
        <tbody>${clients.map((client) => {
          const vehicles = grouped.get(client.id) || [];
          const expanded = state.customerExpandedId === client.id;
          const address = [client.addressLine, client.zipCode, client.city].filter(Boolean).join(", ") || t("search.noAddress");
          return `
            <tr class="click-row ${expanded ? "expanded" : ""}" data-action="toggle-customer" data-id="${escapeHtml(client.id)}" aria-expanded="${expanded}">
              <td data-label="${escapeHtml(state.language === "de" ? "Kunde" : "Customer")}"><strong>${escapeHtml(customerName(client))}</strong></td>
              <td data-label="${escapeHtml(state.language === "de" ? "Telefon" : "Phone")}">${escapeHtml(client.phone || "—")}</td>
              <td data-label="${escapeHtml(state.language === "de" ? "E-Mail" : "Email")}">${escapeHtml(client.email || "—")}</td>
              <td data-label="${escapeHtml(state.language === "de" ? "Adresse" : "Address")}">${escapeHtml(address)}</td>
              <td data-label="${escapeHtml(state.language === "de" ? "Fahrzeuge" : "Vehicles")}"><button class="disclosure-button" type="button" data-action="toggle-customer" data-id="${escapeHtml(client.id)}">${escapeHtml(expanded ? (state.language === "de" ? "Schliessen" : "Close") : `${vehicles.length} ${state.language === "de" ? "anzeigen" : "show"}`)} <span aria-hidden="true">${expanded ? "⌃" : "⌄"}</span></button></td>
            </tr>
            ${expanded ? `<tr class="customer-detail-row"><td colspan="5">
              <div class="customer-vehicle-panel">
                <div class="customer-vehicle-head"><div><strong>${escapeHtml(state.language === "de" ? "Verknüpfte Fahrzeuge" : "Linked vehicles")}</strong><span>${escapeHtml(state.language === "de" ? "Nur für den geöffneten Kunden dargestellt" : "Rendered only for the open customer")}</span></div>${actionButton(t("search.addVehicle"), "open-vehicle", { client: client.id }, true)}</div>
                <div class="linked-vehicles">${vehicles.length ? vehicles.map((car) => `
                  <button type="button" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">
                    <strong>${escapeHtml(carName(car))}</strong>
                    <span>${escapeHtml(roleLabel(car.vehicleRole))} · VIN ${escapeHtml(car.vin || "—")}</span>
                    <small>${escapeHtml(t("search.plate"))} ${escapeHtml(car.plate || "—")} · ${escapeHtml(t("search.stamm"))} ${escapeHtml(car.stammnummer || "—")}</small>
                  </button>
                `).join("") : `<div class="empty slim">${escapeHtml(t("search.noVehicles"))}</div>`}</div>
              </div>
            </td></tr>` : ""}
          `;
        }).join("")}</tbody>
      </table></div>
      ${renderPagination(page, filteredClients.length, pageSize, "customers")}
      ${filteredClients.length ? "" : empty(state.language === "de" ? "Keine Kunden entsprechen dieser Suche." : "No customers match this search.")}
    </section>
  `;
}

function renderVehicleChecks() {
  const clients = new Map(state.data.clients.map((client) => [client.id, client]));
  const query = state.vehicleCheckQuery.trim().toLocaleLowerCase(currentLocale());
  const customerScope = state.vehicleCheckScope === "customer";
  const filteredCars = state.data.cars
    .filter((car) => customerScope ? !isSaleVehicle(car) && !isDealerStock(car) : isSaleVehicle(car))
    .filter((car) => {
      if (!query) return true;
      const owner = clients.get(car.clientId);
      return [carName(car), car.make, car.model, car.vin, car.stammnummer, car.typeApproval, car.modelYear, customerSearchValues(owner)]
        .flat(Infinity)
        .some((value) => text(value).toLocaleLowerCase(currentLocale()).includes(query));
    })
    .sort((a, b) => carName(a).localeCompare(carName(b), currentLocale()));
  const pageSize = 12;
  const page = Math.min(state.vehicleCheckPage, Math.max(0, Math.ceil(filteredCars.length / pageSize) - 1));
  const cars = filteredCars.slice(page * pageSize, (page + 1) * pageSize);
  return `
    <section class="panel record-check-panel">
      ${panelHeader(t("records.title"), t("records.subtitle"))}
      <div class="record-check-toolbar">
        <input class="local-search" type="search" data-record-check-search aria-label="${escapeHtml(t("records.search"))}" placeholder="${escapeHtml(t("records.search"))}" value="${escapeHtml(state.vehicleCheckQuery)}">
        <div class="segmented-control" role="group" aria-label="${escapeHtml(t("records.title"))}">
          <button type="button" data-action="vehicle-check-scope" data-scope="customer" class="${customerScope ? "active" : ""}">${escapeHtml(t("records.customerVehicles"))}</button>
          <button type="button" data-action="vehicle-check-scope" data-scope="inventory" class="${!customerScope ? "active" : ""}">${escapeHtml(t("records.inventoryVehicles"))}</button>
        </div>
      </div>
      <div class="table-caption"><strong>${escapeHtml(customerScope ? t("records.customerTable") : t("records.inventoryTable"))}</strong><span>${escapeHtml(t("records.found", { count: filteredCars.length }))}</span></div>
      <div class="table-wrap"><table class="match-table record-table">
        ${customerScope ? `
          <thead><tr><th>${escapeHtml(t("records.vehicle"))}</th><th>${escapeHtml(t("records.customer"))}</th><th>${escapeHtml(t("records.identifiers"))}</th><th>${escapeHtml(t("records.mileage"))}</th><th>${escapeHtml(t("records.missing"))}</th><th>${escapeHtml(t("records.work"))}</th></tr></thead>
          <tbody>${cars.map((car) => {
            const owner = clients.get(car.clientId);
            const missing = [car.vin ? "" : "VIN", car.mileageKm ? "" : t("records.mileage")].filter(Boolean);
            return `<tr class="click-row" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">
              <td data-label="${escapeHtml(t("records.vehicle"))}"><strong>${escapeHtml(carName(car))}</strong><small>${escapeHtml(roleLabel(car.vehicleRole))}</small></td>
              <td data-label="${escapeHtml(t("records.customer"))}">${escapeHtml(customerName(owner))}</td>
              <td data-label="${escapeHtml(t("records.identifiers"))}"><strong>VIN ${escapeHtml(car.vin || "—")}</strong><small>${escapeHtml(t("search.plate"))} ${escapeHtml(car.plate || "—")} · ${escapeHtml(t("search.stamm"))} ${escapeHtml(car.stammnummer || "—")}</small></td>
              <td data-label="${escapeHtml(t("records.mileage"))}">${formatNumber(car.mileageKm, " km")}</td>
              <td data-label="${escapeHtml(t("records.missing"))}">${dataQualityChips(missing)}</td>
              <td data-label="${escapeHtml(t("records.work"))}"><button class="button secondary" type="button" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">${escapeHtml(t("records.open"))}</button></td>
            </tr>`;
          }).join("")}</tbody>
        ` : `
          <thead><tr><th>${escapeHtml(t("records.vehicle"))}</th><th>${escapeHtml(t("records.role"))}</th><th>${escapeHtml(t("records.identifiers"))}</th><th>${escapeHtml(t("records.prices"))}</th><th>${escapeHtml(t("records.missing"))}</th><th>${escapeHtml(t("records.work"))}</th></tr></thead>
          <tbody>${cars.map((car) => {
            const missing = [car.vin ? "" : "VIN", car.purchasePriceCents ? "" : (state.language === "de" ? "Einkauf" : "Purchase"), car.sellingPriceCents ? "" : (state.language === "de" ? "Verkauf" : "Selling")].filter(Boolean);
            return `<tr class="click-row" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">
              <td data-label="${escapeHtml(t("records.vehicle"))}"><strong>${escapeHtml(carName(car))}</strong><small>${escapeHtml(car.modelYear || "—")} · ${escapeHtml(car.color || "—")}</small></td>
              <td data-label="${escapeHtml(t("records.role"))}">${roleChip(car.vehicleRole)}</td>
              <td data-label="${escapeHtml(t("records.identifiers"))}"><strong>VIN ${escapeHtml(car.vin || "—")}</strong><small>${escapeHtml(t("search.plate"))} ${escapeHtml(car.plate || "—")} · ${escapeHtml(t("search.stamm"))} ${escapeHtml(car.stammnummer || "—")}</small></td>
              <td class="numeric-cell" data-label="${escapeHtml(t("records.prices"))}"><strong>${formatMoney(car.sellingPriceCents)}</strong><small>${escapeHtml(state.language === "de" ? "Einkauf" : "Purchase")} ${formatMoney(car.purchasePriceCents)}</small></td>
              <td data-label="${escapeHtml(t("records.missing"))}">${dataQualityChips(missing)}</td>
              <td data-label="${escapeHtml(t("records.work"))}"><button class="button secondary" type="button" data-action="open-vehicle" data-id="${escapeHtml(car.id)}">${escapeHtml(t("records.open"))}</button></td>
            </tr>`;
          }).join("")}</tbody>
        `}
      </table></div>
      ${renderPagination(page, filteredCars.length, pageSize, "vehiclecheck")}
      ${filteredCars.length ? "" : empty(t("records.noRecords"))}
    </section>
  `;
}

function agendaSummary(entry, clients, cars) {
  const client = clients.get(entry.clientId);
  const car = cars.get(entry.carId);
  return [customerName(client), car ? carName(car) : ""].filter((part) => part && part !== "Unassigned customer").join(" · ");
}

function renderAgendaRows(entries, compact = false) {
  const clients = new Map(state.data.clients.map((client) => [client.id, client]));
  const cars = new Map(state.data.cars.map((car) => [car.id, car]));
  return `
    <div class="agenda-list ${compact ? "compact-agenda" : ""}">
      ${entries.length ? entries.map((entry) => `
        <article class="agenda-item">
          <div class="agenda-time">
            <strong>${escapeHtml(entry.time || t("agenda.allDay"))}</strong>
            <span>${escapeHtml(formatAgendaDate(entry.date))}</span>
          </div>
          <div>
            <strong>${escapeHtml(entry.title)}</strong>
            <span>${escapeHtml(agendaSummary(entry, clients, cars) || entry.type)}</span>
            ${entry.notes ? `<small>${escapeHtml(entry.notes)}</small>` : ""}
          </div>
          <button class="button secondary" type="button" data-action="delete-agenda" data-id="${escapeHtml(entry.id)}">${escapeHtml(t("agenda.done"))}</button>
        </article>
      `).join("") : empty(t("agenda.noEntries"))}
    </div>
  `;
}

function agendaEntriesByDate() {
  const byDate = new Map();
  for (const entry of state.agenda) {
    if (!byDate.has(entry.date)) byDate.set(entry.date, []);
    byDate.get(entry.date).push(entry);
  }
  for (const entries of byDate.values()) {
    entries.sort((a, b) => text(a.time || "24:00").localeCompare(text(b.time || "24:00")));
  }
  return byDate;
}

function calendarDays(monthValue) {
  const [year, month] = text(monthValue).split("-").map(Number);
  const first = new Date(year, month - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

function renderAgendaCalendar(monthValue, selectedDate, byDate) {
  const today = todayIso();
  const weekdays = t("agenda.week");
  const currentMonth = text(monthValue).slice(0, 7);
  return `
    <div class="calendar-toolbar">
      <div>
        <strong>${escapeHtml(formatMonth(monthValue))}</strong>
        <span>${escapeHtml(t("agenda.subtitle", {
          count: state.agenda.filter((entry) => entry.date >= today).length,
          word: agendaTermWord(state.agenda.filter((entry) => entry.date >= today).length)
        }))}</span>
      </div>
      <div class="calendar-actions">
        <button class="button secondary" type="button" data-action="calendar-month" data-direction="-1" aria-label="${escapeHtml(t("agenda.previous"))}">‹</button>
        <button class="button secondary" type="button" data-action="calendar-today">${escapeHtml(t("agenda.today"))}</button>
        <button class="button secondary" type="button" data-action="calendar-month" data-direction="1" aria-label="${escapeHtml(t("agenda.next"))}">›</button>
      </div>
    </div>
    <div class="calendar-weekdays">
      ${weekdays.map((day) => `<span>${escapeHtml(day)}</span>`).join("")}
    </div>
    <div class="calendar-grid">
      ${calendarDays(monthValue).map((date) => {
        const iso = isoDate(date);
        const entries = byDate.get(iso) || [];
        const outside = iso.slice(0, 7) !== currentMonth;
        const selected = iso === selectedDate;
        const todayClass = iso === today;
        return `
          <button class="calendar-day ${outside ? "outside" : ""} ${selected ? "selected" : ""} ${todayClass ? "today" : ""}" type="button" data-action="agenda-open-day" data-date="${escapeHtml(iso)}" aria-label="${escapeHtml(`${t("agenda.openDay")}: ${formatAgendaDate(iso)}`)}">
            <span class="day-top"><b>${escapeHtml(date.getDate())}</b>${entries.length ? `<em>${escapeHtml(entries.length)}</em>` : ""}</span>
            <span class="day-events">
              ${entries.slice(0, 2).map((entry) => `<i>${escapeHtml(entry.time || t("agenda.allDay"))} ${escapeHtml(entry.title)}</i>`).join("")}
              ${entries.length > 2 ? `<i>${escapeHtml(t("agenda.more", { count: entries.length - 2 }))}</i>` : ""}
            </span>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderFrontDesk() {
  const customers = state.data.clients.filter((client) => client.id !== DEALER_STOCK_CLIENT_ID);
  const missingVin = state.data.cars.filter((car) => !car.vin).length;
  const missingContact = customers.filter((client) => !client.phone && !client.email).length;
  const todayEntries = state.agenda.filter((entry) => entry.date === todayIso()).length;

  return `
    <section class="queue-grid frontdesk-grid">
      <article class="panel">
        ${panelHeader(state.language === "de" ? "Empfangsübersicht" : "Front desk queue", state.language === "de" ? "Nur der aktuelle Erfassungsbedarf" : "Only the current intake workload")}
        <div class="mini-stack">
          ${metric(state.language === "de" ? "Kunden" : "Customers", customers.length, state.language === "de" ? `${missingContact} ohne Kontaktdaten` : `${missingContact} need contact details`)}
          ${metric(state.language === "de" ? "Fahrzeuge" : "Vehicles", state.data.cars.length, state.language === "de" ? `${missingVin} VIN-Prüfungen offen` : `${missingVin} need VIN checks`)}
          ${metric(state.language === "de" ? "Termine heute" : "Today appointments", todayEntries, state.language === "de" ? "In der Agenda bearbeiten" : "Manage in Agenda")}
        </div>
        <div class="panel-footer-action">${actionButton(state.language === "de" ? "Datenprüfung öffnen" : "Open record checks", "view", { view: "vehiclecheck" }, true)}</div>
      </article>
      <article class="panel">
        ${panelHeader(state.language === "de" ? "Schnellaktionen" : "Fast actions", state.language === "de" ? "Einen neuen Vorgang am richtigen Ort beginnen" : "Start a new record in the correct workflow")}
        <div class="action-grid frontdesk-actions">
          ${actionButton(t("frontdesk.newCustomer"), "open-dialog", { dialog: "customer" })}
          ${actionButton(t("frontdesk.newVehicle"), "open-vehicle", {})}
          ${actionButton(state.language === "de" ? "Neuer Verkaufslead" : "New sales lead", "open-dialog", { dialog: "lead" }, true)}
          ${actionButton(state.language === "de" ? "Neuer Werkstattauftrag" : "New workshop job", "open-dialog", { dialog: "job" }, true)}
        </div>
      </article>
    </section>
  `;
}

const leadNextStatus = {
  NEW: "CONTACTED",
  CONTACTED: "NEGOTIATION",
  NEGOTIATION: "WON"
};

function renderSales() {
  const leads = state.data.leads.filter((lead) => matchesQuery(
    customerName(lead.client), carName(lead.car), lead.interestModel, lead.leadSource, lead.notes, lead.status
  ));
  const contractLeadIds = new Set(state.data.contracts.map((contract) => contract.leadId).filter(Boolean));
  return `
    <section class="panel">
      ${panelHeader("Sales pipeline", `${leads.length} matching opportunities`, actionButton("New lead", "open-dialog", { dialog: "lead" }))}
      <div class="table-wrap"><table class="sales-table record-table">
        <thead><tr><th>Customer</th><th>Vehicle / interest</th><th>Source</th><th>Status</th><th>Next action</th></tr></thead>
        <tbody>${leads.map((lead) => {
          const next = leadNextStatus[lead.status];
          const hasContract = contractLeadIds.has(lead.id);
          let actions = "";
          if (next) {
            actions += actionButton(`Move to ${next.toLowerCase()}`, "lead-status", { id: lead.id, status: next });
            actions += actionButton("Mark lost", "lead-status", { id: lead.id, status: "LOST" }, true);
          } else if (lead.status === "WON" && !hasContract) {
            actions = actionButton("Create contract", "open-contract", { id: lead.id });
          } else if (hasContract) {
            actions = `<span class="success-text">Contract created</span>`;
          }
          return `
            <tr>
              <td data-label="Customer"><strong>${escapeHtml(customerName(lead.client))}</strong></td>
              <td data-label="Vehicle / interest">${escapeHtml(lead.interestModel || carName(lead.car))}<small>${escapeHtml(carName(lead.car))}</small></td>
              <td data-label="Source">${escapeHtml(lead.leadSource || "—")}</td>
              <td data-label="Status">${chip(lead.status)}</td>
              <td data-label="Next action"><div class="sales-actions">${actions || "—"}</div></td>
            </tr>
          `;
        }).join("")}</tbody>
      </table></div>
      ${leads.length ? "" : empty("No sales opportunities match this filter.")}
    </section>
  `;
}

const jobNextStatus = {
  OPEN: "IN_PROGRESS",
  IN_PROGRESS: "DONE"
};

function renderWorkshop() {
  const matchingJobs = state.data.jobs.filter((job) => matchesQuery(
    job.title, job.description, customerName(job.client), carName(job.car), job.status,
    job.items?.map((item) => [item.name, item.artNr])
  ));
  const counts = {
    all: matchingJobs.length,
    active: matchingJobs.filter((job) => job.status !== "DONE").length,
    OPEN: matchingJobs.filter((job) => job.status === "OPEN").length,
    IN_PROGRESS: matchingJobs.filter((job) => job.status === "IN_PROGRESS").length,
    DONE: matchingJobs.filter((job) => job.status === "DONE").length
  };
  const sorters = {
    status: (a, b) => {
      const rank = { IN_PROGRESS: 0, OPEN: 1, DONE: 2 };
      return (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || customerName(a.client).localeCompare(customerName(b.client), currentLocale());
    },
    customer: (a, b) => customerName(a.client).localeCompare(customerName(b.client), currentLocale()),
    "total-desc": (a, b) => Number(b.totalCents || 0) - Number(a.totalCents || 0)
  };
  const filteredJobs = matchingJobs
    .filter((job) => {
      if (state.workshopStatusFilter === "all") return true;
      if (state.workshopStatusFilter === "active") return job.status !== "DONE";
      return job.status === state.workshopStatusFilter;
    })
    .sort(sorters[state.workshopSort] || sorters.status);
  const pageSize = 10;
  const page = Math.min(state.workshopPage, Math.max(0, Math.ceil(filteredJobs.length / pageSize) - 1));
  const jobs = filteredJobs.slice(page * pageSize, (page + 1) * pageSize);
  const invoicedReferences = new Set(state.data.invoices.map((invoice) => invoice.referenceId));
  const filters = [
    ["active", t("workshop.active"), counts.active],
    ["OPEN", t("workshop.open"), counts.OPEN],
    ["IN_PROGRESS", t("workshop.inProgress"), counts.IN_PROGRESS],
    ["DONE", t("workshop.completed"), counts.DONE],
    ["all", t("workshop.all"), counts.all]
  ];
  return `
    <section class="panel">
      ${panelHeader(t("workshop.title"), t("workshop.subtitle", { shown: filteredJobs.length, total: matchingJobs.length }), actionButton(t("workshop.newJob"), "open-dialog", { dialog: "job" }))}
      <div class="table-toolbar workshop-toolbar">
        <div class="segmented-control" role="group" aria-label="${escapeHtml(t("workshop.status"))}">
          ${filters.map(([value, label, count]) => `<button type="button" data-action="workshop-status" data-status="${escapeHtml(value)}" class="${state.workshopStatusFilter === value ? "active" : ""}">${escapeHtml(label)} <span>${escapeHtml(count)}</span></button>`).join("")}
        </div>
        <label class="toolbar-field">
          <span>${escapeHtml(t("workshop.sort"))}</span>
          <select data-workshop-sort>
            ${option("status", t("workshop.workflowOrder"), state.workshopSort === "status")}
            ${option("customer", t("workshop.customerOrder"), state.workshopSort === "customer")}
            ${option("total-desc", t("workshop.valueOrder"), state.workshopSort === "total-desc")}
          </select>
        </label>
      </div>
      <div class="table-wrap"><table class="workshop-table record-table">
        <thead><tr><th>${escapeHtml(t("workshop.repairOrder"))}</th><th>${escapeHtml(t("workshop.customerVehicle"))}</th><th>${escapeHtml(t("workshop.items"))}</th><th>${escapeHtml(t("workshop.total"))}</th><th>${escapeHtml(t("workshop.status"))}</th><th>${escapeHtml(t("workshop.nextAction"))}</th></tr></thead>
        <tbody>${jobs.map((job) => {
          const next = jobNextStatus[job.status];
          const invoiced = invoicedReferences.has(job.id);
          let action = next
            ? actionButton(next === "IN_PROGRESS" ? t("workshop.start") : t("workshop.complete"), "job-status", { id: job.id, status: next })
            : invoiced
              ? `<span class="success-text">${escapeHtml(t("workshop.invoiced"))}</span>`
              : Number(job.totalCents || 0) > 0
                ? actionButton(t("workshop.invoice"), "job-invoice", { id: job.id, amount: job.totalCents })
                : `<span class="success-text">${escapeHtml(t("workshop.billingNeeded"))}</span>`;
          return `
            <tr>
              <td data-label="${escapeHtml(t("workshop.repairOrder"))}"><strong>${escapeHtml(job.title)}</strong>${job.description ? `<small>${escapeHtml(job.description)}</small>` : ""}</td>
              <td data-label="${escapeHtml(t("workshop.customerVehicle"))}">${escapeHtml(customerName(job.client))}<small>${escapeHtml(carName(job.car))}</small></td>
              <td class="numeric-cell" data-label="${escapeHtml(t("workshop.items"))}">${escapeHtml(job.items?.length || 0)}</td>
              <td class="numeric-cell" data-label="${escapeHtml(t("workshop.total"))}">${formatMoney(job.totalCents)}</td>
              <td data-label="${escapeHtml(t("workshop.status"))}">${chip(job.status)}</td>
              <td data-label="${escapeHtml(t("workshop.nextAction"))}"><div class="workshop-actions">${action}</div></td>
            </tr>
          `;
        }).join("")}</tbody>
      </table></div>
      ${renderPagination(page, filteredJobs.length, pageSize, "workshop")}
      ${filteredJobs.length ? "" : empty(t("workshop.empty"))}
    </section>
  `;
}

const invoiceNextStatus = {
  DRAFT: "POSTED",
  POSTED: "PAID"
};

function renderInvoices() {
  const invoices = state.data.invoices.filter((invoice) => matchesQuery(
    invoice.invoiceNumber, customerName(invoice.client), invoice.referenceType,
    invoice.referenceId, invoice.status, invoice.amountCents
  ));
  return `
    <section class="panel">
      ${panelHeader("Finance control", `${invoices.length} matching invoices`)}
      <div class="table-wrap"><table>
        <thead><tr><th>Invoice</th><th>Customer</th><th>Reference</th><th>Amount</th><th>Status</th><th>Created</th><th>Action</th></tr></thead>
        <tbody>${invoices.map((invoice) => {
          const next = invoiceNextStatus[invoice.status];
          return `
            <tr>
              <td><strong>${escapeHtml(invoice.invoiceNumber)}</strong><small>${escapeHtml(invoice.id)}</small></td>
              <td>${escapeHtml(customerName(invoice.client))}</td>
              <td>${escapeHtml(invoice.referenceType)}<small>${escapeHtml(invoice.referenceId)}</small></td>
              <td>${formatMoney(invoice.amountCents)}</td>
              <td>${chip(invoice.status)}</td>
              <td>${formatDate(invoice.createdAt)}</td>
              <td><div class="actions">
                ${next ? actionButton(next === "POSTED" ? "Post" : "Mark paid", "invoice-status", { id: invoice.id, status: next }) : ""}
                <a class="button secondary" href="/api/core/v1/finance/invoices/${encodeURIComponent(invoice.id)}/pdf" target="_blank" rel="noopener">PDF</a>
              </div></td>
            </tr>
          `;
        }).join("")}</tbody>
      </table></div>
      ${invoices.length ? "" : empty("No invoices match this filter.")}
    </section>
  `;
}

function renderHandover() {
  const contracts = state.data.contracts.filter((contract) => matchesQuery(
    customerName(contract.client), carName(contract.car), contract.insuranceCompany,
    contract.registrationPlate, contract.notes, contract.sellingPriceCents
  ));
  const financing = state.data.financing.filter((offer) => matchesQuery(
    customerName(offer.client), carName(offer.car), offer.offerType,
    offer.durationMonths, offer.monthlyPaymentCents
  ));
  const invoiceByReference = new Map(state.data.invoices.map((invoice) => [invoice.referenceId, invoice]));

  return `
    <section class="handover-grid">
      <article class="panel">
        ${panelHeader("Contract packets", `${contracts.length} contracts`, "")}
        <div class="list compact-list">
          ${contracts.length ? contracts.map((contract) => {
            const invoice = invoiceByReference.get(contract.id);
            return `
              <div class="list-row">
                <div>
                  <strong>${escapeHtml(customerName(contract.client))}</strong>
                  <span>${escapeHtml(carName(contract.car))} · ${formatMoney(contract.sellingPriceCents)}</span>
                </div>
                <div class="row-end">
                  ${invoice ? chip(invoice.status) : chip("Invoice open")}
                  <a class="button secondary" href="/api/core/v1/sales/contracts/${encodeURIComponent(contract.id)}/pdf" target="_blank" rel="noopener">PDF</a>
                </div>
              </div>
            `;
          }).join("") : empty("No contracts are ready for handover.")}
        </div>
      </article>
      <article class="panel">
        ${panelHeader("Financing checks", `${financing.length} offers`, "")}
        <div class="list compact-list">
          ${financing.length ? financing.map((offer) => `
            <div class="list-row">
              <div>
                <strong>${escapeHtml(customerName(offer.client))}</strong>
                <span>${escapeHtml(offer.offerType)} · ${offer.durationMonths} months · ${formatMoney(offer.monthlyPaymentCents)}/month</span>
              </div>
              <a class="button secondary" href="/api/core/v1/sales/financing/${encodeURIComponent(offer.id)}/pdf" target="_blank" rel="noopener">PDF</a>
            </div>
          `).join("") : empty("No financing offers found.")}
        </div>
      </article>
    </section>
    <section class="panel">
      ${panelHeader("Handover readiness", "Different workflow, same DMS scope")}
      <div class="coverage-row">
        <span>Customer confirmed</span>
        <span>Vehicle prepared</span>
        <span>Contract exported</span>
        <span>Finance checked</span>
        <span>Invoice status clear</span>
      </div>
    </section>
  `;
}

function renderAgenda() {
  const today = todayIso();
  const byDate = agendaEntriesByDate();
  const selectedDate = state.selectedAgendaDate || today;
  const upcoming = state.agenda
    .filter((entry) => entry.date >= today)
    .sort((a, b) => `${a.date} ${a.time || "24:00"}`.localeCompare(`${b.date} ${b.time || "24:00"}`));
  const viewButtons = [
    ["day", t("agenda.day")],
    ["week", t("agenda.weekView")],
    ["month", t("agenda.month")],
    ["year", t("agenda.year")]
  ];
  let stage = "";

  if (state.agendaView === "day") {
    const entries = byDate.get(selectedDate) || [];
    stage = `
      <article class="panel agenda-stage">
        ${panelHeader(formatAgendaDate(selectedDate), t("agenda.dayCopy", { count: entries.length, word: agendaItemWord(entries.length), date: formatAgendaDate(selectedDate) }), actionButton(t("agenda.new"), "open-context-dialog", { dialog: "agenda", date: selectedDate }))}
        <div class="agenda-period-nav">
          <button class="button secondary" type="button" data-action="agenda-shift" data-unit="day" data-direction="-1" aria-label="${escapeHtml(t("agenda.previousPeriod"))}">‹</button>
          <button class="button secondary" type="button" data-action="agenda-today">${escapeHtml(t("agenda.today"))}</button>
          <button class="button secondary" type="button" data-action="agenda-shift" data-unit="day" data-direction="1" aria-label="${escapeHtml(t("agenda.nextPeriod"))}">›</button>
        </div>
        ${renderAgendaRows(entries)}
      </article>`;
  } else if (state.agendaView === "week") {
    const first = startOfWeek(selectedDate);
    const days = Array.from({ length: 7 }, (_, index) => addDays(first, index));
    const last = days[6];
    const count = days.reduce((sum, date) => sum + (byDate.get(isoDate(date)) || []).length, 0);
    stage = `
      <article class="panel agenda-stage">
        ${panelHeader(`${formatAgendaDate(isoDate(first))} — ${formatAgendaDate(isoDate(last))}`, t("agenda.weekCopy", { count, word: agendaItemWord(count), start: formatAgendaDate(isoDate(first)), end: formatAgendaDate(isoDate(last)) }))}
        <div class="agenda-period-nav">
          <button class="button secondary" type="button" data-action="agenda-shift" data-unit="week" data-direction="-1" aria-label="${escapeHtml(t("agenda.previousPeriod"))}">‹</button>
          <button class="button secondary" type="button" data-action="agenda-today">${escapeHtml(t("agenda.today"))}</button>
          <button class="button secondary" type="button" data-action="agenda-shift" data-unit="week" data-direction="1" aria-label="${escapeHtml(t("agenda.nextPeriod"))}">›</button>
        </div>
        <div class="agenda-week-grid">
          ${days.map((date) => {
            const iso = isoDate(date);
            const entries = byDate.get(iso) || [];
            return `<article class="week-day ${iso === today ? "today" : ""}">
              <button class="week-day-head" type="button" data-action="agenda-open-day" data-date="${escapeHtml(iso)}">
                <span>${escapeHtml(new Intl.DateTimeFormat(currentLocale(), { weekday: "short" }).format(date))}</span>
                <strong>${escapeHtml(date.getDate())}</strong>
                <em>${escapeHtml(entries.length)}</em>
              </button>
              <div class="week-day-items">${entries.length ? entries.map((entry) => `<button type="button" data-action="agenda-open-day" data-date="${escapeHtml(iso)}"><strong>${escapeHtml(entry.time || t("agenda.allDay"))}</strong><span>${escapeHtml(entry.title)}</span></button>`).join("") : `<span>${escapeHtml(t("agenda.noDayEntries"))}</span>`}</div>
            </article>`;
          }).join("")}
        </div>
      </article>`;
  } else if (state.agendaView === "year") {
    const year = Number(state.calendarMonth.slice(0, 4)) || new Date().getFullYear();
    const count = state.agenda.filter((entry) => entry.date.startsWith(`${year}-`)).length;
    stage = `
      <article class="panel agenda-stage">
        ${panelHeader(String(year), t("agenda.yearCopy", { count, word: agendaItemWord(count), year }))}
        <div class="agenda-period-nav">
          <button class="button secondary" type="button" data-action="agenda-shift" data-unit="year" data-direction="-1" aria-label="${escapeHtml(t("agenda.previousPeriod"))}">‹</button>
          <button class="button secondary" type="button" data-action="agenda-today">${escapeHtml(t("agenda.today"))}</button>
          <button class="button secondary" type="button" data-action="agenda-shift" data-unit="year" data-direction="1" aria-label="${escapeHtml(t("agenda.nextPeriod"))}">›</button>
        </div>
        <div class="agenda-year-grid">
          ${Array.from({ length: 12 }, (_, index) => {
            const month = `${year}-${String(index + 1).padStart(2, "0")}`;
            const monthCount = state.agenda.filter((entry) => entry.date.startsWith(`${month}-`)).length;
            const label = new Intl.DateTimeFormat(currentLocale(), { month: "long" }).format(new Date(year, index, 1));
            return `<button type="button" data-action="agenda-open-month" data-month="${escapeHtml(month)}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(monthCount)}</strong><small>${escapeHtml(agendaItemWord(monthCount))}</small></button>`;
          }).join("")}
        </div>
      </article>`;
  } else {
    stage = `
      <article class="panel agenda-stage">
        ${panelHeader(t("agenda.title"), t("agenda.subtitle", { count: upcoming.length, word: agendaTermWord(upcoming.length) }))}
        ${renderAgendaCalendar(state.calendarMonth, selectedDate, byDate)}
      </article>`;
  }

  return `
    <section class="agenda-view-bar panel">
      <div><strong>${escapeHtml(state.language === "de" ? "Ansicht" : "View")}</strong><span>${escapeHtml(state.language === "de" ? "Termine nach Zeitraum betrachten" : "Browse appointments by time period")}</span></div>
      <div class="segmented-control" role="group" aria-label="${escapeHtml(state.language === "de" ? "Agendaansicht" : "Agenda view")}">
        ${viewButtons.map(([value, label]) => `<button type="button" data-action="agenda-view" data-view="${value}" class="${state.agendaView === value ? "active" : ""}">${escapeHtml(label)}</button>`).join("")}
      </div>
    </section>
    ${stage}
  `;
}

function option(value, label, selected = false) {
  return `<option value="${escapeHtml(value)}" ${selected ? "selected" : ""}>${escapeHtml(label)}</option>`;
}

function dialogShell(title, copy, fields, submitLabel, formName) {
  const modalClass = formName.startsWith("vehicle") ? "modal wide-modal" : "modal";
  return `
    <div class="modal-backdrop" data-action="close-dialog">
      <section class="${modalClass}" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div class="modal-header">
          <div><h2 id="dialog-title">${escapeHtml(title)}</h2><p>${escapeHtml(copy)}</p></div>
          <button class="icon-button" type="button" data-action="close-dialog" aria-label="Close dialog">×</button>
        </div>
        <form class="form-grid" data-form="${formName}">
          ${fields}
          <div class="form-actions">
            <button class="button secondary" type="button" data-action="close-dialog">${escapeHtml(t("dialog.cancel"))}</button>
            <button class="button" type="submit" ${state.busy ? "disabled" : ""}>${escapeHtml(submitLabel)}</button>
          </div>
        </form>
      </section>
    </div>
  `;
}

function field(label, name, type = "text", options = {}) {
  const attributes = [
    options.required ? "required" : "",
    options.placeholder ? `placeholder="${escapeHtml(options.placeholder)}"` : "",
    options.value !== undefined ? `value="${escapeHtml(options.value)}"` : "",
    options.min !== undefined ? `min="${escapeHtml(options.min)}"` : "",
    options.step !== undefined ? `step="${escapeHtml(options.step)}"` : ""
  ].filter(Boolean).join(" ");
  return `<label class="field ${options.wide ? "wide" : ""}"><span>${escapeHtml(label)}</span><input name="${escapeHtml(name)}" type="${escapeHtml(type)}" ${attributes}></label>`;
}

function selectField(label, name, optionsHtml, required = false, wide = false) {
  return `<label class="field ${wide ? "wide" : ""}"><span>${escapeHtml(label)}</span><select name="${escapeHtml(name)}" ${required ? "required" : ""}>${optionsHtml}</select></label>`;
}

function textareaField(label, name, placeholder = "", value = "") {
  return `<label class="field wide"><span>${escapeHtml(label)}</span><textarea name="${escapeHtml(name)}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea></label>`;
}

function renderDialog() {
  if (!state.dialog || !state.data) return "";
  const customers = state.data.clients.filter((client) => client.id !== DEALER_STOCK_CLIENT_ID);
  const allClients = new Map(state.data.clients.map((client) => [client.id, client]));
  const presetClientId = state.dialogData?.clientId || "";
  const presetCarId = state.dialogData?.carId || "";
  const presetDate = state.dialogData?.date || state.selectedAgendaDate || todayIso();
  const customerOptions = `<option value="">${escapeHtml(t("dialog.chooseCustomer"))}</option>${customers.map((client) => option(client.id, customerName(client), client.id === presetClientId)).join("")}`;
  const carOptions = `<option value="">${escapeHtml(t("dialog.chooseVehicle"))}</option>${state.data.cars.map((car) => {
    const owner = allClients.get(car.clientId);
    return option(car.id, `${carName(car)} — ${customerName(owner)}`, car.id === presetCarId);
  }).join("")}`;

  if (state.dialog === "vehicle") {
    const car = state.dialogData?.car || null;
    const vehicleClientId = state.dialogData?.clientId || car?.clientId || "";
    const role = car?.vehicleRole || (vehicleClientId ? "CUSTOMER_OWNED" : "FOR_SALE_INVENTORY");
    const ownerOptions = `<option value="">${escapeHtml(t("dialog.dealerStock"))} / ${escapeHtml(t("dialog.noCustomer"))}</option>${customers.map((client) => option(client.id, customerName(client), client.id === vehicleClientId)).join("")}`;
    const roleOptions = [
      ["FOR_SALE_INVENTORY", t("dialog.dealerStock")],
      ["CONSIGNMENT", t("dialog.consignment")],
      ["CUSTOMER_OWNED", t("dialog.customerOwned")]
    ].map(([value, label]) => option(value, label, value === role)).join("");
    const power = car?.powerKw || "";
    const ps = powerPs(power);
    return dialogShell(
      car ? t("dialog.vehicleTitle") : t("dialog.newVehicleTitle"),
      t("dialog.vehicleCopy"),
      `${car ? `<input type="hidden" name="id" value="${escapeHtml(car.id)}">` : ""}` +
      selectField(t("dialog.role"), "vehicleRole", roleOptions, true) +
      selectField(t("dialog.ownerCustomer"), "clientId", ownerOptions, false) +
      field(t("dialog.make"), "make", "text", { value: car?.make || "" }) +
      field(t("dialog.model"), "model", "text", { required: true, value: car?.model || "" }) +
      field(t("dialog.modelYear"), "modelYear", "number", { value: car?.modelYear || "" }) +
      field(t("dialog.color"), "color", "text", { value: car?.color || "" }) +
      field(t("dialog.plate"), "plate", "text", { value: car?.plate || "" }) +
      field(t("dialog.vin"), "vin", "text", { value: car?.vin || "", placeholder: "17 characters" }) +
      field(t("dialog.stammnummer"), "stammnummer", "text", { value: car?.stammnummer || "" }) +
      field(t("dialog.typeApproval"), "typeApproval", "text", { value: car?.typeApproval || "" }) +
      field(t("dialog.firstRegistration"), "firstRegistrationDate", "date", { value: car?.firstRegistrationDate || "" }) +
      field(t("dialog.mfkDate"), "mfkDate", "date", { value: car?.mfkDate || "" }) +
      field(t("dialog.mileage"), "mileageKm", "number", { min: 0, value: car?.mileageKm || "" }) +
      field(t("dialog.purchasePrice"), "purchasePrice", "number", { min: 0, step: "0.01", value: car?.purchasePriceCents ? Number(car.purchasePriceCents) / 100 : "" }) +
      field(t("dialog.sellingPrice"), "sellingPrice", "number", { min: 0, step: "0.01", value: car?.sellingPriceCents ? Number(car.sellingPriceCents) / 100 : "" }) +
      field(t("dialog.fuelType"), "fuelType", "text", { value: car?.fuelType || "" }) +
      `<label class="field"><span>${escapeHtml(t("dialog.power"))}</span><input name="powerKw" type="number" min="0" value="${escapeHtml(power)}" data-power-input><small data-power-output>${ps ? `≈ ${escapeHtml(ps)} PS` : escapeHtml(t("dialog.enterKw"))}</small></label>` +
      field(t("dialog.hubraum"), "engineCapacityCcm", "number", { min: 0, value: car?.engineCapacityCcm || "" }) +
      field(t("dialog.leergewicht"), "kerbWeightKg", "number", { min: 0, value: car?.kerbWeightKg || "" }) +
      textareaField(t("dialog.notes"), "notes", t("dialog.notesVehiclePlaceholder"), car?.notes || ""),
      car ? t("dialog.saveVehicle") : t("dialog.createVehicle"),
      car ? "vehicle-update" : "vehicle-create"
    );
  }

  if (state.dialog === "agenda") {
    const agendaCarOptions = `<option value="">${escapeHtml(t("dialog.noVehicle"))}</option>${state.data.cars.map((car) => option(car.id, `${carName(car)} — ${car.plate || car.vin || roleLabel(car.vehicleRole)}`, car.id === presetCarId)).join("")}`;
    return dialogShell(
      t("dialog.agendaTitle"),
      t("dialog.agendaCopy"),
      selectField(t("dialog.type"), "type", [
        option("APPOINTMENT", "Appointment", true),
        option("CALL", "Call"),
        option("DELIVERY", "Delivery"),
        option("MFK", "MFK / inspection"),
        option("TASK", "Task")
      ].join(""), true) +
      field(t("dialog.date"), "date", "date", { required: true, value: presetDate }) +
      field(t("dialog.time"), "time", "time") +
      field(t("dialog.title"), "title", "text", { required: true, wide: true, placeholder: t("dialog.agendaTitlePlaceholder") }) +
      selectField(t("search.customer"), "clientId", `<option value="">${escapeHtml(t("dialog.noCustomer"))}</option>${customers.map((client) => option(client.id, customerName(client), client.id === presetClientId)).join("")}`) +
      selectField(t("search.vehicle"), "carId", agendaCarOptions) +
      textareaField(t("dialog.notes"), "notes", t("dialog.agendaNotesPlaceholder")),
      t("dialog.addAgenda"),
      "agenda"
    );
  }

  if (state.dialog === "job") {
    return dialogShell(
      "New workshop job",
      "Create the repair order in DealerOps. The selected vehicle must belong to the customer.",
      selectField("Customer", "clientId", customerOptions, true) +
      selectField("Vehicle", "carId", carOptions, true) +
      field("Job title", "title", "text", { required: true, wide: true, placeholder: "e.g. Annual service and brake inspection" }) +
      textareaField("Customer concern / instructions", "description", "Describe the requested work and promised outcome") +
      field("First billable item", "itemName", "text", { required: true, placeholder: "Labor operation or part" }) +
      field("Item price (CHF)", "itemPrice", "number", { required: true, min: 0.01, step: "0.01", value: 150 }),
      "Create repair order",
      "job"
    );
  }

  if (state.dialog === "lead") {
    const inventoryOptions = `<option value="">No vehicle selected</option>${state.data.cars
      .filter(isSaleVehicle)
      .map((car) => option(car.id, `${carName(car)} — ${car.sellingPriceCents ? formatMoney(car.sellingPriceCents) : "No price"}`, car.id === presetCarId)).join("")}`;
    return dialogShell(
      "New sales lead",
      "Capture the opportunity once. Veloce will use the same DealerOps customer and inventory records.",
      selectField("Customer", "clientId", customerOptions, true) +
      selectField("Inventory vehicle", "carId", inventoryOptions) +
      field("Interest model", "interestModel", "text", { placeholder: "Alternative model or requirement" }) +
      field("Lead source", "leadSource", "text", { value: "Showroom" }) +
      textareaField("Notes", "notes", "Next step, trade-in, financing, or customer preference"),
      "Create lead",
      "lead"
    );
  }

  if (state.dialog === "customer") {
    return dialogShell(
      t("dialog.customerTitle"),
      t("dialog.customerCopy"),
      field(t("dialog.firstName"), "firstName", "text", { required: true }) +
      field(t("dialog.lastName"), "lastName", "text", { required: true }) +
      field(t("dialog.phone"), "phone", "tel") +
      field(t("dialog.email"), "email", "email") +
      field(t("search.address"), "addressLine", "text", { wide: true }) +
      field(t("dialog.postcode"), "zipCode", "text") +
      field(t("dialog.city"), "city", "text"),
      t("dialog.createCustomer"),
      "customer"
    );
  }

  if (state.dialog === "contract") {
    const lead = state.dialogData;
    const suggestedPrice = Number(lead?.car?.sellingPriceCents || 0) / 100;
    return dialogShell(
      "Create sales contract",
      `Create a contract for ${customerName(lead?.client)} and ${carName(lead?.car)}.`,
      `<input type="hidden" name="leadId" value="${escapeHtml(lead?.id)}">` +
      `<input type="hidden" name="clientId" value="${escapeHtml(lead?.client?.id)}">` +
      `<input type="hidden" name="carId" value="${escapeHtml(lead?.car?.id)}">` +
      field("Selling price (CHF)", "sellingPrice", "number", { required: true, min: 1, step: "0.01", value: suggestedPrice }) +
      field("Preparation fee (CHF)", "prepFee", "number", { min: 0, step: "0.01", value: 0 }) +
      field("Insurance company", "insuranceCompany", "text") +
      field("Registration plate", "registrationPlate", "text") +
      textareaField("Contract notes", "notes", "Delivery, accessories, conditions, or financing notes"),
      "Create contract",
      "contract"
    );
  }
  return "";
}

function renderLogin() {
  app.innerHTML = `
    <main class="login-layout">
      <section class="login-brand">
        <div class="login-meta"><span class="eyebrow">${escapeHtml(t("app.brand"))}</span>${renderLanguageSwitch()}</div>
        <h1>${escapeHtml(t("login.title"))}</h1>
        <p>${escapeHtml(t("login.copy"))}</p>
        <div class="core-badge"><span></span> ${escapeHtml(t("login.core"))}</div>
      </section>
      <section class="login-card">
        <div><h2>${escapeHtml(t("login.signIn"))}</h2><p>${escapeHtml(t("login.help"))}</p></div>
        ${state.error ? `<div class="alert error">${escapeHtml(state.error)}</div>` : ""}
        <form class="login-form" data-form="login">
          ${field(t("login.username"), "username", "text", { required: true, value: "demo", wide: true })}
          ${field(t("login.password"), "password", "password", { required: true, value: "demo", wide: true })}
          <button class="button" type="submit" ${state.busy ? "disabled" : ""}>${state.busy ? escapeHtml(t("login.signing")) : escapeHtml(t("login.button"))}</button>
        </form>
      </section>
    </main>
  `;
}

function renderShell(innerHtml) {
  const label = t(`view.${state.view}`) || "My work";
  const searchResults = state.query.trim() && state.view !== "find" ? renderGlobalSearchResults() : "";
  app.innerHTML = `
    <div class="app-shell ${state.navOpen ? "nav-open" : ""}">
      <aside class="sidebar">
        <div class="brand"><strong>${escapeHtml(t("app.brand"))}</strong><span>${escapeHtml(t("app.showroom"))}</span></div>
        <div class="nav-label">${escapeHtml(t("app.workspace"))}</div>
        <nav class="nav">
          ${viewIds.map((id) => `
            <button class="${state.view === id ? "active" : ""}" type="button" data-action="view" data-view="${id}">
              <strong>${escapeHtml(t(`view.${id}`))}</strong>
              <span>${escapeHtml(t(`route.${id}`))}</span>
            </button>
          `).join("")}
        </nav>
        <div class="user-card">
          <strong>${escapeHtml(state.user?.username || t("app.userFallback"))}</strong>
          <span>${escapeHtml(t("app.authenticated"))}</span>
          <button type="button" data-action="logout">${escapeHtml(t("app.signOut"))}</button>
        </div>
      </aside>
      <section class="content">
        <header class="mobile-header">
          <button class="icon-button" type="button" data-action="toggle-nav" aria-label="${escapeHtml(t("app.openNav"))}">☰</button>
          <strong>${escapeHtml(t("app.brand"))}</strong>
        </header>
        <header class="topbar">
          <div>
            <div class="heading-row"><h1>${escapeHtml(label)}</h1><span class="source-badge">${escapeHtml(t("app.source"))}</span>${renderLanguageSwitch()}</div>
            <p>${escapeHtml(t("app.synced", { date: formatDate(state.data.syncedAt) }))}</p>
          </div>
          <div class="topbar-actions">
            <input class="search" type="search" aria-label="${escapeHtml(t("search.placeholder"))}" placeholder="${escapeHtml(t("search.placeholder"))}" value="${escapeHtml(state.query)}">
            <button class="icon-button" type="button" data-action="refresh" aria-label="${escapeHtml(t("app.refresh"))}">↻</button>
          </div>
        </header>
        ${state.notice ? `<div class="alert success">${escapeHtml(state.notice)}</div>` : ""}
        ${state.error ? `<div class="alert error">${escapeHtml(state.error)}</div>` : ""}
        ${state.busy ? `<div class="loading-bar" aria-label="Loading"></div>` : ""}
        ${searchResults}
        ${innerHtml}
      </section>
      ${renderDialog()}
    </div>
  `;
}

function render() {
  if (!state.user) {
    renderLogin();
    return;
  }
  if (!state.data) {
    app.innerHTML = `<main class="boot"><p>${escapeHtml(t("app.connecting"))}</p></main>`;
    return;
  }
  const renderer = {
    dashboard: renderDashboard,
    find: renderFind,
    frontdesk: renderFrontDesk,
    vehiclecheck: renderVehicleChecks,
    inventory: renderVehicles,
    customers: renderCustomers,
    agenda: renderAgenda,
    sales: renderSales,
    workshop: renderWorkshop,
    handover: renderHandover,
    finance: renderInvoices
  }[state.view] || renderDashboard;
  renderShell(renderer());
}

function formObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function cents(value) {
  return Math.round(Number(value || 0) * 100);
}

function optionalCents(value) {
  const raw = text(value).trim();
  return raw ? cents(raw) : null;
}

function optionalInteger(value) {
  const raw = text(value).trim();
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

function clean(value) {
  const raw = text(value).trim();
  return raw || null;
}

function vehiclePayload(values) {
  return {
    clientId: values.vehicleRole === "FOR_SALE_INVENTORY" ? null : clean(values.clientId),
    vehicleRole: values.vehicleRole,
    make: clean(values.make),
    model: clean(values.model),
    plate: clean(values.plate),
    vin: clean(values.vin),
    stammnummer: clean(values.stammnummer),
    typeApproval: clean(values.typeApproval),
    modelYear: optionalInteger(values.modelYear),
    color: clean(values.color),
    mileageKm: optionalInteger(values.mileageKm),
    notes: clean(values.notes),
    purchasePriceCents: optionalCents(values.purchasePrice),
    sellingPriceCents: optionalCents(values.sellingPrice),
    fuelType: clean(values.fuelType),
    firstRegistrationDate: clean(values.firstRegistrationDate),
    mfkDate: clean(values.mfkDate),
    kerbWeightKg: optionalInteger(values.kerbWeightKg),
    engineCapacityCcm: optionalInteger(values.engineCapacityCcm),
    powerKw: optionalInteger(values.powerKw)
  };
}

async function mutate(path, body, successMessage, method = "POST") {
  state.busy = true;
  state.error = "";
  render();
  let payload;
  try {
    payload = await api(path, { method, body: JSON.stringify(body) });
    state.dialog = null;
    state.dialogData = null;
    await loadCockpit();
    state.notice = successMessage;
  } catch (error) {
    state.error = error.message;
  } finally {
    state.busy = false;
    render();
  }
  return payload;
}

app.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "view") {
    state.view = target.dataset.view;
    state.query = "";
    state.notice = "";
    state.error = "";
    state.navOpen = false;
    render();
    window.scrollTo(0, 0);
  } else if (action === "view-with-query") {
    state.view = target.dataset.view;
    state.query = target.dataset.query || "";
    state.notice = "";
    state.error = "";
    state.navOpen = false;
    render();
    window.scrollTo(0, 0);
  } else if (action === "set-query") {
    state.query = target.dataset.query || "";
    state.view = "find";
    state.searchScope = "all";
    render();
  } else if (action === "search-scope") {
    state.searchScope = target.dataset.scope || "all";
    render();
  } else if (action === "vehicle-check-scope") {
    state.vehicleCheckScope = target.dataset.scope === "inventory" ? "inventory" : "customer";
    state.vehicleCheckPage = 0;
    render();
  } else if (action === "inventory-role") {
    state.inventoryRoleFilter = ["FOR_SALE_INVENTORY", "CONSIGNMENT"].includes(target.dataset.role) ? target.dataset.role : "all";
    state.inventoryPage = 0;
    render();
  } else if (action === "workshop-status") {
    state.workshopStatusFilter = ["active", "OPEN", "IN_PROGRESS", "DONE", "all"].includes(target.dataset.status) ? target.dataset.status : "active";
    state.workshopPage = 0;
    render();
  } else if (action === "table-page") {
    const direction = Number(target.dataset.direction || 0);
    if (target.dataset.kind === "inventory") state.inventoryPage = Math.max(0, state.inventoryPage + direction);
    if (target.dataset.kind === "customers") state.customerPage = Math.max(0, state.customerPage + direction);
    if (target.dataset.kind === "vehiclecheck") state.vehicleCheckPage = Math.max(0, state.vehicleCheckPage + direction);
    if (target.dataset.kind === "workshop") state.workshopPage = Math.max(0, state.workshopPage + direction);
    render();
    document.querySelector(".table-caption, .table-toolbar, .panel-header")?.scrollIntoView({ block: "start" });
  } else if (action === "toggle-customer") {
    state.customerExpandedId = state.customerExpandedId === target.dataset.id ? null : target.dataset.id;
    render();
  } else if (action === "toggle-nav") {
    state.navOpen = !state.navOpen;
    render();
  } else if (action === "language") {
    state.language = target.dataset.language === "de" ? "de" : "en";
    saveLanguage(state.language);
    render();
  } else if (action === "refresh") {
    await refresh(t("app.refreshNotice"));
  } else if (action === "select-agenda-date") {
    const selected = target.dataset.date || todayIso();
    state.selectedAgendaDate = selected;
    state.calendarMonth = selected.slice(0, 7);
    render();
  } else if (action === "agenda-open-day") {
    const selected = target.dataset.date || todayIso();
    state.selectedAgendaDate = selected;
    state.calendarMonth = selected.slice(0, 7);
    state.agendaView = "day";
    render();
  } else if (action === "agenda-open-month") {
    const month = target.dataset.month || todayIso().slice(0, 7);
    state.calendarMonth = month;
    state.selectedAgendaDate = `${month}-01`;
    state.agendaView = "month";
    render();
  } else if (action === "agenda-view") {
    state.agendaView = ["day", "week", "month", "year"].includes(target.dataset.view) ? target.dataset.view : "month";
    render();
  } else if (action === "agenda-shift") {
    const direction = Number(target.dataset.direction || 0);
    const unit = target.dataset.unit;
    if (unit === "year") {
      state.calendarMonth = addMonths(state.calendarMonth, direction * 12);
      const year = state.calendarMonth.slice(0, 4);
      state.selectedAgendaDate = `${year}-${state.selectedAgendaDate.slice(5)}`;
    } else {
      const days = unit === "week" ? direction * 7 : direction;
      state.selectedAgendaDate = isoDate(addDays(localDate(state.selectedAgendaDate), days));
      state.calendarMonth = state.selectedAgendaDate.slice(0, 7);
    }
    render();
  } else if (action === "agenda-today") {
    const today = todayIso();
    state.selectedAgendaDate = today;
    state.calendarMonth = today.slice(0, 7);
    render();
  } else if (action === "calendar-month") {
    state.calendarMonth = addMonths(state.calendarMonth, Number(target.dataset.direction || 0));
    render();
  } else if (action === "calendar-today") {
    const today = todayIso();
    state.selectedAgendaDate = today;
    state.calendarMonth = today.slice(0, 7);
    render();
  } else if (action === "toggle-columns") {
    state.columnPanelOpen = !state.columnPanelOpen;
    render();
  } else if (action === "toggle-column") {
    const key = target.dataset.column;
    const active = new Set(state.inventoryColumns);
    if (active.has(key) && active.size > 1) {
      state.inventoryColumns = state.inventoryColumns.filter((item) => item !== key);
    } else if (!active.has(key)) {
      state.inventoryColumns = [...state.inventoryColumns, key];
    }
    saveInventoryColumns();
    render();
  } else if (action === "open-vehicle") {
    const car = state.data.cars.find((item) => item.id === target.dataset.id);
    state.dialog = "vehicle";
    state.dialogData = { car, clientId: target.dataset.client || car?.clientId || "" };
    render();
  } else if (action === "open-context-dialog") {
    state.dialog = target.dataset.dialog;
    state.dialogData = {
      clientId: target.dataset.client || "",
      carId: target.dataset.car || "",
      date: target.dataset.date || ""
    };
    render();
  } else if (action === "open-dialog") {
    state.dialog = target.dataset.dialog;
    state.dialogData = null;
    render();
  } else if (action === "close-dialog") {
    if (event.target !== target && target.classList.contains("modal-backdrop")) return;
    state.dialog = null;
    state.dialogData = null;
    render();
  } else if (action === "open-contract") {
    state.dialogData = state.data.leads.find((lead) => lead.id === target.dataset.id);
    state.dialog = "contract";
    render();
  } else if (action === "lead-status") {
    await mutate(`/api/core/v1/sales/leads/${encodeURIComponent(target.dataset.id)}/status`, { status: target.dataset.status }, `Lead moved to ${target.dataset.status}.`);
  } else if (action === "job-status") {
    await mutate(`/api/core/v1/workshop/jobs/${encodeURIComponent(target.dataset.id)}/status`, { status: target.dataset.status }, `Workshop job moved to ${target.dataset.status.replaceAll("_", " ")}.`);
  } else if (action === "job-invoice") {
    const amountCents = Math.max(1, Number(target.dataset.amount || 0));
    await mutate("/api/core/v1/finance/invoices", {
      referenceType: "WORKSHOP_JOB",
      referenceId: target.dataset.id,
      amountCents,
      currency: "CHF"
    }, "Workshop invoice created as a draft.");
  } else if (action === "invoice-status") {
    await mutate(`/api/core/v1/finance/invoices/${encodeURIComponent(target.dataset.id)}/status`, { status: target.dataset.status }, `Invoice moved to ${target.dataset.status}.`);
  } else if (action === "delete-agenda") {
    state.busy = true;
    state.error = "";
    render();
    try {
      await api(`/api/agenda/${encodeURIComponent(target.dataset.id)}`, { method: "DELETE" });
      await loadCockpit();
      state.notice = "Agenda item marked done.";
    } catch (error) {
      state.error = error.message;
    } finally {
      state.busy = false;
      render();
    }
  } else if (action === "logout") {
    try { await api("/api/core/auth/logout", { method: "POST" }); } catch { /* local state still clears */ }
    state.user = null;
    state.data = null;
    state.notice = "";
    state.error = "";
    render();
  }
});

app.addEventListener("input", (event) => {
  if (event.target.matches("[data-power-input]")) {
    const output = event.target.closest(".field")?.querySelector("[data-power-output]");
    const ps = powerPs(event.target.value);
    if (output) output.textContent = ps ? `≈ ${ps} PS` : "Enter kW to calculate PS";
    return;
  }
  if (event.target.matches("[data-record-check-search]")) {
    const cursor = event.target.selectionStart;
    state.vehicleCheckQuery = event.target.value;
    state.vehicleCheckPage = 0;
    render();
    const next = document.querySelector("[data-record-check-search]");
    next?.focus();
    next?.setSelectionRange(cursor, cursor);
    return;
  }
  if (!event.target.matches(".search")) return;
  const cursor = event.target.selectionStart;
  state.query = event.target.value;
  if (state.view === "customers") state.customerPage = 0;
  if (state.view === "inventory") state.inventoryPage = 0;
  if (state.view === "workshop") state.workshopPage = 0;
  render();
  const next = document.querySelector(".search");
  next?.focus();
  next?.setSelectionRange(cursor, cursor);
});

app.addEventListener("change", (event) => {
  if (event.target.matches("[data-inventory-sort]")) {
    state.inventorySort = event.target.value;
    state.inventoryPage = 0;
    render();
  } else if (event.target.matches("[data-workshop-sort]")) {
    state.workshopSort = event.target.value;
    state.workshopPage = 0;
    render();
  }
});

app.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-form]");
  if (!form) return;
  event.preventDefault();
  const values = formObject(form);

  if (form.dataset.form === "login") {
    state.busy = true;
    state.error = "";
    render();
    try {
      state.user = await api("/api/core/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: values.username, password: values.password })
      });
      await loadCockpit();
    } catch (error) {
      state.user = null;
      state.error = error.status === 401 ? "The DealerOps username or password is incorrect." : error.message;
    } finally {
      state.busy = false;
      render();
    }
  } else if (form.dataset.form === "job") {
    const selectedCar = state.data.cars.find((car) => car.id === values.carId);
    if (selectedCar && selectedCar.clientId !== values.clientId) {
      state.error = "Selected vehicle does not belong to the selected customer. Use Find to verify the match first.";
      render();
      return;
    }
    const items = values.itemName ? [{
      itemType: "SERVICE",
      name: values.itemName,
      quantity: 1,
      unit: "Stk",
      unitPriceCents: cents(values.itemPrice),
      discountPct: 0
    }] : [];
    await mutate("/api/core/v1/workshop/jobs", {
      clientId: values.clientId,
      carId: values.carId,
      title: values.title,
      description: values.description,
      items
    }, "Workshop repair order created.");
  } else if (form.dataset.form === "lead") {
    await mutate("/api/core/v1/sales/leads", {
      clientId: values.clientId,
      carId: values.carId || null,
      interestModel: values.interestModel,
      leadSource: values.leadSource,
      notes: values.notes
    }, "Sales lead created.");
  } else if (form.dataset.form === "customer") {
    const result = await mutate("/api/core/v1/clients", values, "Customer created in DealerOps.");
    if (result?.id) {
      state.view = "customers";
      state.query = [values.firstName, values.lastName].filter(Boolean).join(" ");
      state.notice = "Customer created. Add or review linked vehicles from this customer file.";
      render();
    }
  } else if (form.dataset.form === "vehicle-create" || form.dataset.form === "vehicle-update") {
    if (values.vehicleRole !== "FOR_SALE_INVENTORY" && !values.clientId) {
      state.error = "Customer-owned and consignment vehicles need an owner to prevent mismatches.";
      render();
      return;
    }
    const body = vehiclePayload(values);
    const isUpdate = form.dataset.form === "vehicle-update";
    const result = await mutate(
      isUpdate ? `/api/core/v1/cars/${encodeURIComponent(values.id)}` : "/api/core/v1/cars",
      body,
      isUpdate ? "Vehicle updated." : "Vehicle created.",
      isUpdate ? "PUT" : "POST"
    );
    if (result?.id || isUpdate) {
      state.view = isSaleVehicle(body) ? "inventory" : "customers";
      state.query = values.vin || values.model || values.plate || "";
      render();
    }
  } else if (form.dataset.form === "agenda") {
    await mutate("/api/agenda", {
      type: values.type,
      date: values.date,
      time: values.time,
      title: values.title,
      clientId: values.clientId || null,
      carId: values.carId || null,
      notes: values.notes
    }, t("dialog.agendaAdded"));
    if (values.date) {
      state.view = "agenda";
      state.selectedAgendaDate = values.date;
      state.calendarMonth = values.date.slice(0, 7);
      render();
    }
  } else if (form.dataset.form === "contract") {
    await mutate("/api/core/v1/sales/contracts", {
      leadId: values.leadId,
      clientId: values.clientId,
      carId: values.carId || null,
      sellingPriceCents: cents(values.sellingPrice),
      prepFeeCents: cents(values.prepFee),
      insuranceCompany: values.insuranceCompany,
      registrationPlate: values.registrationPlate,
      contractDate: new Date().toISOString().slice(0, 10),
      notes: values.notes
    }, "Sales contract created.");
  }
});

async function init() {
  try {
    state.user = await api("/api/core/auth/me");
    await loadCockpit();
  } catch (error) {
    if (error.status !== 401) state.error = error.message;
    state.user = null;
  }
  render();
}

init();
