CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT NOT NULL,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  purchase_price NUMERIC(10, 2),
  rent_amount NUMERIC(10, 2),
  description TEXT
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON properties
FOR SELECT USING (TRUE);

CREATE POLICY "Enable insert for authenticated users only" ON properties
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users only" ON properties
FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users only" ON properties
FOR DELETE USING (auth.role() = 'authenticated'); 