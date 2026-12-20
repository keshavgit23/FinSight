
BEGIN;

-- Stage 1: Create two organizations
INSERT INTO tenants (name, slug)
VALUES
    ('TechStore Group', 'techstore-group'),
    ('FashionHub Group', 'fashionhub-group')
ON CONFLICT (slug) DO NOTHING;

-- Create two merchants for each organization
INSERT INTO merchants (tenant_id, merchant_code, name)
SELECT t.id, v.merchant_code, v.name
FROM (
    VALUES
        ('techstore-group', 'STORE-001', 'TechStore Mumbai'),
        ('techstore-group', 'STORE-002', 'TechStore Pune'),
        ('fashionhub-group', 'STORE-001', 'FashionHub Mumbai'),
        ('fashionhub-group', 'STORE-002', 'FashionHub Online')
) AS v(slug, merchant_code, name)
JOIN tenants t ON t.slug = v.slug
ON CONFLICT (tenant_id, merchant_code) DO NOTHING;

COMMIT;
