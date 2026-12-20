
BEGIN;

CREATE TABLE transactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    tenant_id BIGINT NOT NULL,
    merchant_id BIGINT NOT NULL,

    provider_name VARCHAR(50) NOT NULL,
    provider_transaction_id VARCHAR(100) NOT NULL,

    amount NUMERIC(18,2) NOT NULL
        CHECK (amount > 0),

    currency CHAR(3) NOT NULL DEFAULT 'INR',

    payment_method VARCHAR(30) NOT NULL
        CHECK (
            payment_method IN (
                'UPI',
                'CARD',
                'NET_BANKING',
                'WALLET',
                'BANK_TRANSFER'
            )
        ),

    status VARCHAR(20) NOT NULL
        CHECK (
            status IN (
                'INITIATED',
                'PENDING',
                'SUCCESS',
                'FAILED',
                'CANCELLED'
            )
        ),

    failure_code VARCHAR(100),
    failure_reason TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    succeeded_at TIMESTAMPTZ,

    CONSTRAINT fk_transaction_merchant_tenant
        FOREIGN KEY (tenant_id, merchant_id)
        REFERENCES merchants (tenant_id, id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_provider_transaction
        UNIQUE (
            merchant_id,
            provider_name,
            provider_transaction_id
        )
);

-- Index for merchant transaction history
CREATE INDEX idx_transactions_merchant_created
ON transactions (tenant_id, merchant_id, created_at DESC);

-- Index for filtering transactions by status
CREATE INDEX idx_transactions_tenant_status_created
ON transactions (tenant_id, status, created_at DESC);

COMMIT;
