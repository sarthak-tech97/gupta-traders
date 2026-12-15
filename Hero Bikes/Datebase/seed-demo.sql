-- =============================================================================
-- GUPTA TRADERS — CLEARLY LABELLED [DEMO] SEED RECORDS FOR DATABASE TESTING
-- Before launching with real dealership stock, run:
--   delete from public.bikes where is_demo = true;
-- =============================================================================

insert into public.bikes (
  slug, category, sub_category, brand, name, price, manufacturing_year, km_driven,
  owner_status, condition_note, engine_cc, mileage, colours, specs, features,
  description, availability, is_featured, is_demo
) values
(
  'demo-hero-splendor-plus-xtec',
  'new', 'Commuter', 'Hero', 'Hero Splendor+ XTEC [DEMO]', 80000, 2026, null,
  null, null, '97.2 cc', 'Confirm at showroom',
  '[{"name":"Black Silver","hex":"#1E2025"},{"name":"Sports Red","hex":"#D91B24"},{"name":"Matte Grey","hex":"#5C6270"}]'::jsonb,
  '[{"label":"Engine CC","value":"97.2 cc [DEMO]"},{"label":"Transmission","value":"4-Speed"},{"label":"Brakes","value":"Integrated Braking System (IBS)"}]'::jsonb,
  '["Digital Instrument Console [DEMO]","i3S Start-Stop Technology","USB Charging Port"]'::jsonb,
  '[DEMO RECORD] Sample listing for live Supabase testing. Replace or delete via /admin before handover.',
  'Available', true, true
),
(
  'demo-hero-hf-deluxe-i3s',
  'new', 'Commuter', 'Hero', 'Hero HF Deluxe i3S [DEMO]', 68000, 2026, null,
  null, null, '97.2 cc', 'Confirm at showroom',
  '[{"name":"Canvas Black","hex":"#181A1F"},{"name":"Black Red","hex":"#B91C1C"}]'::jsonb,
  '[{"label":"Engine CC","value":"97.2 cc [DEMO]"},{"label":"Transmission","value":"4-Speed"}]'::jsonb,
  '["All-Black Styling [DEMO]","i3S Start-Stop System"]'::jsonb,
  '[DEMO RECORD] Sample commuter model for database testing.',
  'Available', true, true
),
(
  'demo-hero-xtreme-125r',
  'new', 'Sports', 'Hero', 'Hero Xtreme 125R [DEMO]', 95000, 2026, null,
  null, null, '124.7 cc', 'Confirm at showroom',
  '[{"name":"Firestorm Red","hex":"#D91B24"},{"name":"Stallion Black","hex":"#181A1F"}]'::jsonb,
  '[{"label":"Engine CC","value":"124.7 cc [DEMO]"},{"label":"Transmission","value":"5-Speed"},{"label":"Front Brake","value":"Disc with Single-Channel ABS"}]'::jsonb,
  '["Projector LED Headlamp [DEMO]","LCD Digital Meter"]'::jsonb,
  '[DEMO RECORD] Sample 125cc sports motorcycle for database testing.',
  'Available', true, true
),
(
  'demo-used-hero-splendor-2023',
  'second-hand', 'Commuter', 'Hero', 'Hero Splendor Plus (2023) [DEMO]', 56000, 2023, 14200,
  '1st Owner', 'Good Condition', '97.2 cc', null,
  '[]'::jsonb,
  '[{"label":"Brand","value":"Hero"},{"label":"Manufacturing Year","value":"2023"},{"label":"Kilometres Driven","value":"14,200 km"}]'::jsonb,
  '["Showroom Inspected Unit [DEMO]","RC Transfer Assistance"]'::jsonb,
  '[DEMO RECORD] Sample pre-owned unit for testing Second-Hand page.',
  'Available', true, true
),
(
  'demo-used-bajaj-pulsar-2022',
  'second-hand', 'Sports', 'Bajaj', 'Bajaj Pulsar 125 (2022) [DEMO]', 54000, 2022, 18500,
  '1st Owner', 'Well Maintained', '124.4 cc', null,
  '[]'::jsonb,
  '[{"label":"Brand","value":"Bajaj"},{"label":"Manufacturing Year","value":"2022"},{"label":"Kilometres Driven","value":"18,500 km"}]'::jsonb,
  '["Multi-Brand Pre-Owned Stock [DEMO]","Exchange Accepted"]'::jsonb,
  '[DEMO RECORD] Sample multi-brand pre-owned motorcycle.',
  'Available', false, true
)
on conflict (slug) do nothing;
