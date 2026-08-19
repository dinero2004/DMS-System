WITH numbered AS (
    SELECT id, row_number() OVER (ORDER BY created_at, id) AS rn
    FROM car
)
UPDATE car c
SET
    stammnummer = COALESCE(c.stammnummer, 'CH-' || lpad((700000 + n.rn)::text, 6, '0')),
    type_approval = COALESCE(c.type_approval, '1DM' || lpad(n.rn::text, 4, '0')),
    first_registration_date = COALESCE(c.first_registration_date, (CURRENT_DATE - ((365 + n.rn * 17)::int || ' days')::interval)::date),
    mfk_date = COALESCE(c.mfk_date, (COALESCE(c.first_registration_date, CURRENT_DATE) + interval '4 years')::date),
    power_kw = COALESCE(c.power_kw,
        CASE
            WHEN lower(COALESCE(c.fuel_type, '')) LIKE '%electric%' THEN 150 + (n.rn % 6) * 25
            ELSE 90 + (n.rn % 8) * 18
        END
    ),
    engine_capacity_ccm = COALESCE(c.engine_capacity_ccm,
        CASE
            WHEN lower(COALESCE(c.fuel_type, '')) LIKE '%electric%' THEN 0
            ELSE 1400 + (n.rn % 5) * 400
        END
    ),
    kerb_weight_kg = COALESCE(c.kerb_weight_kg,
        CASE
            WHEN lower(COALESCE(c.fuel_type, '')) LIKE '%electric%' THEN 1850 + (n.rn % 7) * 85
            ELSE 1380 + (n.rn % 7) * 85
        END
    )
FROM numbered n
WHERE c.id = n.id;
