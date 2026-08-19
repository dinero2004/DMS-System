package com.dms.backend.modules.finance.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.dms.backend.modules.customervehicle.domain.VehicleRole;
import com.dms.backend.modules.customervehicle.persistence.CarEntity;
import com.dms.backend.modules.customervehicle.persistence.CarRepository;
import com.dms.backend.modules.finance.persistence.InvoiceEntity;
import com.dms.backend.modules.finance.persistence.InvoiceRepository;
import com.dms.backend.modules.sales.persistence.SalesContractEntity;
import com.dms.backend.modules.sales.persistence.SalesContractRepository;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class InvoiceServiceTest {
    @Mock InvoiceRepository invoiceRepo;
    @Mock SalesContractRepository contractRepo;
    @Mock CarRepository carRepo;

    private InvoiceService service;

    @BeforeEach
    void setUp() {
        service = new InvoiceService(invoiceRepo, contractRepo, carRepo);
    }

    @Test
    void paidSalesContractInvoiceAssignsVehicleToCustomerAndRemovesItFromInventory() {
        InvoiceEntity invoice = invoice("SALES_CONTRACT", "contract-1");
        SalesContractEntity contract = new SalesContractEntity();
        contract.setId("contract-1");
        contract.setClientId("customer-1");
        contract.setCarId("car-1");
        CarEntity car = new CarEntity();
        car.setId("car-1");
        car.setClientId("dealer-stock");
        car.setVehicleRole(VehicleRole.FOR_SALE_INVENTORY);

        when(contractRepo.findById("contract-1")).thenReturn(Optional.of(contract));
        when(carRepo.findById("car-1")).thenReturn(Optional.of(car));
        when(invoiceRepo.save(invoice)).thenReturn(invoice);

        service.updateStatus(invoice, "PAID");

        assertEquals("PAID", invoice.getStatus());
        assertNotNull(invoice.getIssuedAt());
        assertEquals("customer-1", car.getClientId());
        assertEquals(VehicleRole.CUSTOMER_OWNED, car.getVehicleRole());
        verify(carRepo).save(car);
        verify(invoiceRepo).save(invoice);
    }

    @Test
    void paidWorkshopInvoiceDoesNotChangeVehicleOwnership() {
        InvoiceEntity invoice = invoice("WORKSHOP_JOB", "job-1");
        when(invoiceRepo.save(invoice)).thenReturn(invoice);

        service.updateStatus(invoice, "PAID");

        assertEquals("PAID", invoice.getStatus());
        verify(contractRepo, never()).findById("job-1");
        verify(carRepo, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void historicalPaidSalesInvoiceIsReconciledIdempotently() {
        InvoiceEntity invoice = invoice("SALES_CONTRACT", "contract-1");
        invoice.setStatus("PAID");
        SalesContractEntity contract = new SalesContractEntity();
        contract.setId("contract-1");
        contract.setClientId("customer-1");
        contract.setCarId("car-1");
        CarEntity car = new CarEntity();
        car.setId("car-1");
        car.setClientId("dealer-stock");
        car.setVehicleRole(VehicleRole.FOR_SALE_INVENTORY);

        when(invoiceRepo.findByStatusAndReferenceType("PAID", "SALES_CONTRACT")).thenReturn(List.of(invoice));
        when(contractRepo.findById("contract-1")).thenReturn(Optional.of(contract));
        when(carRepo.findById("car-1")).thenReturn(Optional.of(car));

        assertEquals(1, service.reconcilePaidSales());
        assertEquals("customer-1", car.getClientId());
        assertEquals(VehicleRole.CUSTOMER_OWNED, car.getVehicleRole());

        assertEquals(0, service.reconcilePaidSales());
        verify(carRepo).save(car);
    }

    private static InvoiceEntity invoice(String referenceType, String referenceId) {
        InvoiceEntity invoice = new InvoiceEntity();
        invoice.setId("invoice-1");
        invoice.setReferenceType(referenceType);
        invoice.setReferenceId(referenceId);
        invoice.setStatus("POSTED");
        invoice.setCreatedAt(OffsetDateTime.now().minusDays(1));
        invoice.setUpdatedAt(OffsetDateTime.now().minusDays(1));
        return invoice;
    }
}
