
BEGIN;

CREATE TABLE report_jobs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    tenant_id BIGINT NOT NULL,
    merchant_id BIGINT,

    report_type VARCHAR(50) NOT NULL
        CHECK (
            report_type IN (
                'TRANSACTIONS',
                'SETTLEMENT_SUMMARY',
                'REFUND_SUMMARY'
            )
        ),

    format VARCHAR(10) NOT NULL DEFAULT 'CSV'
        CHECK (format IN ('CSV')),

    status VARCHAR(20) NOT NULL DEFAULT 'QUEUED'
        CHECK (
            status IN (
                'QUEUED',
                'PROCESSING',
                'COMPLETED',
                'FAILED',
                'CANCELLED'
            )
        ),

    filters JSONB NOT NULL DEFAULT '{}'::jsonb,

    file_key TEXT,
    file_size_bytes BIGINT,
    total_records BIGINT,

    error_message TEXT,

    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,

    CONSTRAINT fk_report_job_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_report_job_merchant_tenant
        FOREIGN KEY (tenant_id, merchant_id)
        REFERENCES merchants(tenant_id, id)
        ON DELETE RESTRICT
);

CREATE INDEX idx_report_jobs_tenant_requested
ON report_jobs (tenant_id, requested_at DESC);

CREATE INDEX idx_report_jobs_tenant_status
ON report_jobs (tenant_id, status);

COMMIT;
