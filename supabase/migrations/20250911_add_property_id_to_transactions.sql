ALTER TABLE transactions
ADD COLUMN property_id UUID REFERENCES properties(id) ON DELETE SET NULL; 