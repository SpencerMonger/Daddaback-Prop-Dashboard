CREATE POLICY "Allow authenticated users to update transactions" ON transactions
FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated'); 