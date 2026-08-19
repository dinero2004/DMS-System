package com.dms.backend.modules.finance.service;

import com.dms.backend.modules.customervehicle.domain.VehicleRole;
import com.dms.backend.modules.customervehicle.persistence.CarEntity;
import com.dms.backend.modules.customervehicle.persistence.CarRepository;
import com.dms.backend.modules.finance.persistence.InvoiceEntity;
import com.dms.backend.modules.finance.persistence.InvoiceRepository;
import com.dms.backend.modules.sales.persistence.SalesContractEntity;
import com.dms.backend.modules.sales.persistence.SalesContractRepository;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InvoiceService {
    private final InvoiceRepository repo;
    private final SalesContractRepository contractRepo;
    private final CarRepository carRepo;

    public InvoiceService(InvoiceRepository repo, SalesContractRepository contractRepo, CarRepository carRepo) {
        this.repo = repo;
        this.contractRepo = contractRepo;
        this.carRepo = carRepo;
    }

    @Transactional
    public InvoiceEntity create(String clientId, String refType, String refId, long amountCents, String currency) {
        long seq = repo.computeNextInvoiceSequenceValue();
        OffsetDateTime now = OffsetDateTime.now();
        InvoiceEntity inv = new InvoiceEntity();
        inv.setId(UUID.randomUUID().toString());
        inv.setInvoiceNumber("INV-" + String.format("%06d", seq));
        inv.setClientId(clientId); inv.setReferenceType(refType); inv.setReferenceId(refId);
        inv.setAmountCents(amountCents); inv.setCurrency(currency); inv.setStatus("DRAFT");
        inv.setCreatedAt(now); inv.setUpdatedAt(now);
        return repo.save(inv);
    }

    public InvoiceEntity save(InvoiceEntity e) { return repo.save(e); }

    /**
     * Apply an invoice status and complete the physical vehicle handover only
     * when a sales-contract invoice is paid. The operation is transactional so
     * the invoice and ownership change cannot be persisted independently.
     */
    @Transactional
    public InvoiceEntity updateStatus(InvoiceEntity invoice, String status) {
        OffsetDateTime now = OffsetDateTime.now();
        invoice.setStatus(status);
        invoice.setUpdatedAt(now);
        if (("POSTED".equals(status) || "PAID".equals(status)) && invoice.getIssuedAt() == null) {
            invoice.setIssuedAt(now);
        }
        if ("PAID".equals(status) && "SALES_CONTRACT".equals(invoice.getReferenceType())) {
            completeVehicleSale(invoice);
        }
        return repo.save(invoice);
    }

    /**
     * Repairs ownership for invoices that were already paid before the payment
     * handover rule was introduced. Safe to run repeatedly at application start.
     */
    @Transactional
    public int reconcilePaidSales() {
        List<InvoiceEntity> paidSales = repo.findByStatusAndReferenceType("PAID", "SALES_CONTRACT");
        int reconciled = 0;
        for (InvoiceEntity invoice : paidSales) {
            if (completeVehicleSale(invoice)) reconciled++;
        }
        return reconciled;
    }

    private boolean completeVehicleSale(InvoiceEntity invoice) {
        SalesContractEntity contract = contractRepo.findById(invoice.getReferenceId()).orElse(null);
        if (contract == null || contract.getCarId() == null || contract.getCarId().isBlank()) return false;

        CarEntity car = carRepo.findById(contract.getCarId()).orElse(null);
        if (car == null) return false;
        if (contract.getClientId().equals(car.getClientId()) && car.getVehicleRole() == VehicleRole.CUSTOMER_OWNED) {
            return false;
        }
        car.setClientId(contract.getClientId());
        car.setVehicleRole(VehicleRole.CUSTOMER_OWNED);
        carRepo.save(car);
        return true;
    }
}
