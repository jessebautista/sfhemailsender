-- Create adjudicators table
CREATE TABLE IF NOT EXISTS adjudicators (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'invitation_sent', 'accepted', 'declined')),
  date_first_email_sent TIMESTAMP WITH TIME ZONE,
  date_last_email_sent TIMESTAMP WITH TIME ZONE,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_adjudicators_email ON adjudicators(email);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_adjudicators_status ON adjudicators(status);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_adjudicators_updated_at
  BEFORE UPDATE ON adjudicators
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE adjudicators ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role to do everything
-- Note: In production, you should use more restrictive policies
CREATE POLICY "Service role can do everything"
  ON adjudicators
  FOR ALL
  USING (true)
  WITH CHECK (true);

