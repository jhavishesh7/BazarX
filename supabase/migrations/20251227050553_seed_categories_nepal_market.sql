/*
  # Seed Categories for Nepal B2B Market

  ## Overview
  Populates the categories table with common B2B product categories
  relevant to the Nepal market, including both English and Nepali names.

  ## Categories Included
  1. Office Supplies - कार्यालय सामग्री
  2. Electrical & Electronics - विद्युतीय तथा इलेक्ट्रोनिक्स
  3. Hotel & Restaurant Supplies - होटल तथा रेस्टुरेन्ट सामग्री
  4. Construction Materials - निर्माण सामग्री
  5. Medical & Healthcare - चिकित्सा तथा स्वास्थ्य
  6. Food & Beverage - खाद्य तथा पेय पदार्थ
  7. Furniture & Fixtures - फर्निचर तथा फिक्सचर
  8. Industrial Machinery - औद्योगिक मेसिनरी
  9. Textiles & Garments - कपडा तथा पोशाक
  10. Automotive Parts - मोटर पार्ट्स
  11. Cleaning & Sanitation - सफाई तथा सरसफाई
  12. Packaging Materials - प्याकेजिङ सामग्री
*/

-- Insert main categories
INSERT INTO categories (name_en, name_ne, slug, display_order, is_active)
VALUES
  ('Office Supplies', 'कार्यालय सामग्री', 'office-supplies', 1, true),
  ('Electrical & Electronics', 'विद्युतीय तथा इलेक्ट्रोनिक्स', 'electrical-electronics', 2, true),
  ('Hotel & Restaurant Supplies', 'होटल तथा रेस्टुरेन्ट सामग्री', 'hotel-restaurant-supplies', 3, true),
  ('Construction Materials', 'निर्माण सामग्री', 'construction-materials', 4, true),
  ('Medical & Healthcare', 'चिकित्सा तथा स्वास्थ्य', 'medical-healthcare', 5, true),
  ('Food & Beverage', 'खाद्य तथा पेय पदार्थ', 'food-beverage', 6, true),
  ('Furniture & Fixtures', 'फर्निचर तथा फिक्सचर', 'furniture-fixtures', 7, true),
  ('Industrial Machinery', 'औद्योगिक मेसिनरी', 'industrial-machinery', 8, true),
  ('Textiles & Garments', 'कपडा तथा पोशाक', 'textiles-garments', 9, true),
  ('Automotive Parts', 'मोटर पार्ट्स', 'automotive-parts', 10, true),
  ('Cleaning & Sanitation', 'सफाई तथा सरसफाई', 'cleaning-sanitation', 11, true),
  ('Packaging Materials', 'प्याकेजिङ सामग्री', 'packaging-materials', 12, true)
ON CONFLICT (slug) DO NOTHING;

-- Insert subcategories for Office Supplies
DO $$
DECLARE
  office_supplies_id uuid;
BEGIN
  SELECT id INTO office_supplies_id FROM categories WHERE slug = 'office-supplies';
  
  IF office_supplies_id IS NOT NULL THEN
    INSERT INTO categories (parent_id, name_en, name_ne, slug, display_order, is_active)
    VALUES
      (office_supplies_id, 'Stationery', 'लेखन सामग्री', 'stationery', 1, true),
      (office_supplies_id, 'Paper Products', 'कागज उत्पादन', 'paper-products', 2, true),
      (office_supplies_id, 'Office Furniture', 'कार्यालय फर्निचर', 'office-furniture-sub', 3, true),
      (office_supplies_id, 'Computer Accessories', 'कम्प्युटर एक्सेसरीज', 'computer-accessories', 4, true)
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END $$;

-- Insert subcategories for Electrical & Electronics
DO $$
DECLARE
  electrical_id uuid;
BEGIN
  SELECT id INTO electrical_id FROM categories WHERE slug = 'electrical-electronics';
  
  IF electrical_id IS NOT NULL THEN
    INSERT INTO categories (parent_id, name_en, name_ne, slug, display_order, is_active)
    VALUES
      (electrical_id, 'LED Bulbs & Lighting', 'एलईडी बल्ब तथा प्रकाश', 'led-bulbs-lighting', 1, true),
      (electrical_id, 'Wires & Cables', 'तार तथा केबल', 'wires-cables', 2, true),
      (electrical_id, 'Switches & Sockets', 'स्विच तथा सकेट', 'switches-sockets', 3, true),
      (electrical_id, 'Power Backup', 'पावर ब्याकअप', 'power-backup', 4, true)
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END $$;

-- Insert subcategories for Hotel & Restaurant Supplies
DO $$
DECLARE
  hotel_id uuid;
BEGIN
  SELECT id INTO hotel_id FROM categories WHERE slug = 'hotel-restaurant-supplies';
  
  IF hotel_id IS NOT NULL THEN
    INSERT INTO categories (parent_id, name_en, name_ne, slug, display_order, is_active)
    VALUES
      (hotel_id, 'Kitchen Equipment', 'भान्सा उपकरण', 'kitchen-equipment', 1, true),
      (hotel_id, 'Tableware & Cutlery', 'टेबलवेयर तथा कटलरी', 'tableware-cutlery', 2, true),
      (hotel_id, 'Disposables', 'डिस्पोजेबल', 'disposables', 3, true),
      (hotel_id, 'Linen & Bedding', 'लिनेन तथा बेडिङ', 'linen-bedding', 4, true)
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END $$;

-- Insert subcategories for Construction Materials
DO $$
DECLARE
  construction_id uuid;
BEGIN
  SELECT id INTO construction_id FROM categories WHERE slug = 'construction-materials';
  
  IF construction_id IS NOT NULL THEN
    INSERT INTO categories (parent_id, name_en, name_ne, slug, display_order, is_active)
    VALUES
      (construction_id, 'Cement & Concrete', 'सिमेन्ट तथा कंक्रिट', 'cement-concrete', 1, true),
      (construction_id, 'Steel & Metal', 'फलाम तथा धातु', 'steel-metal', 2, true),
      (construction_id, 'Bricks & Blocks', 'इट्टा तथा ब्लक', 'bricks-blocks', 3, true),
      (construction_id, 'Plumbing Materials', 'प्लम्बिङ सामग्री', 'plumbing-materials', 4, true)
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END $$;

-- Insert subcategories for Medical & Healthcare
DO $$
DECLARE
  medical_id uuid;
BEGIN
  SELECT id INTO medical_id FROM categories WHERE slug = 'medical-healthcare';
  
  IF medical_id IS NOT NULL THEN
    INSERT INTO categories (parent_id, name_en, name_ne, slug, display_order, is_active)
    VALUES
      (medical_id, 'Medical Equipment', 'चिकित्सा उपकरण', 'medical-equipment', 1, true),
      (medical_id, 'Disposable Medical Supplies', 'डिस्पोजेबल चिकित्सा सामग्री', 'disposable-medical', 2, true),
      (medical_id, 'Laboratory Supplies', 'प्रयोगशाला सामग्री', 'laboratory-supplies', 3, true),
      (medical_id, 'First Aid Kits', 'प्राथमिक उपचार किट', 'first-aid-kits', 4, true)
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END $$;
