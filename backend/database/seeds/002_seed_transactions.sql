
BEGIN;

WITH merchant_list AS (
    SELECT
        tenant_id,
        id AS merchant_id,
        ROW_NUMBER() OVER (ORDER BY tenant_id, id) AS merchant_number,
        COUNT(*) OVER () AS merchant_count
    FROM merchants
    WHERE status = 'ACTIVE'
),
generated AS (
    SELECT n
    FROM generate_series(1, :transaction_count) AS series(n)
),
mapped AS (
    SELECT
        g.n,
        m.tenant_id,
        m.merchant_id,

        -- Deterministic transaction amounts: ₹100 to ₹49,999
        (100 + ((g.n * 7919) % 49900))::NUMERIC(18,2) AS amount,

        CASE
            WHEN g.n % 20 BETWEEN 0 AND 9 THEN 'UPI'
            WHEN g.n % 20 BETWEEN 10 AND 14 THEN 'CARD'
            WHEN g.n % 20 BETWEEN 15 AND 17 THEN 'NET_BANKING'
            WHEN g.n % 20 = 18 THEN 'WALLET'
            ELSE 'BANK_TRANSFER'
        END AS payment_method,

        CASE
            WHEN g.n % 20 BETWEEN 0 AND 14 THEN 'SUCCESS'
            WHEN g.n % 20 BETWEEN 15 AND 17 THEN 'FAILED'
            WHEN g.n % 20 = 18 THEN 'PENDING'
            ELSE 'CANCELLED'
        END AS status,

        TIMESTAMPTZ '2026-12-13 00:00:00+00'
            - (((g.n * 37) % 90) * INTERVAL '1 day')
            - (((g.n * 7919) % 86400) * INTERVAL '1 second')
            AS created_at

    FROM generated g
    JOIN merchant_list m
        ON m.merchant_number =
            ((g.n - 1) % m.merchant_count) + 1
)
INSERT INTO transactions (
    tenant_id,
    merchant_id,
    provider_name,
    provider_transaction_id,
    amount,
    currency,
    payment_method,
    status,
    failure_code,
    failure_reason,
    created_at,
    updated_at,
    succeeded_at
)
SELECT
    tenant_id,
    merchant_id,
    'DEMO_PROVIDER',
    'FS-TXN-' || LPAD(n::TEXT, 8, '0'),
    amount,
    'INR',
    payment_method,
    status,

    CASE WHEN status = 'FAILED'
        THEN CASE n % 3
            WHEN 0 THEN 'INSUFFICIENT_FUNDS'
            WHEN 1 THEN 'BANK_DECLINED'
            ELSE 'PAYMENT_TIMEOUT'
        END
        ELSE NULL
    END,

    CASE WHEN status = 'FAILED'
        THEN CASE n % 3
            WHEN 0 THEN 'Insufficient balance in customer account'
            WHEN 1 THEN 'Transaction declined by issuing bank'
            ELSE 'Payment provider response timed out'
        END
        ELSE NULL
    END,

    created_at,
    created_at + ((n % 30) * INTERVAL '1 minute'),

    CASE WHEN status = 'SUCCESS'
        THEN created_at + ((n % 30 + 1) * INTERVAL '1 minute')
        ELSE NULL
    END

FROM mapped
ON CONFLICT (
    merchant_id,
    provider_name,
    provider_transaction_id
) DO NOTHING;

COMMIT;
