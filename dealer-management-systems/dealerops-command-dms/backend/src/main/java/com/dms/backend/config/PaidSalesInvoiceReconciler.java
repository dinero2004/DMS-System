package com.dms.backend.config;

import com.dms.backend.modules.finance.service.InvoiceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/** Keeps vehicle ownership consistent with historical paid sales invoices. */
@Component
@Order(2)
public class PaidSalesInvoiceReconciler implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(PaidSalesInvoiceReconciler.class);
    private final InvoiceService invoiceService;

    public PaidSalesInvoiceReconciler(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @Override
    public void run(ApplicationArguments args) {
        int reconciled = invoiceService.reconcilePaidSales();
        if (reconciled > 0) {
            log.info("Reconciled {} vehicle ownership record(s) from paid sales invoices.", reconciled);
        }
    }
}
