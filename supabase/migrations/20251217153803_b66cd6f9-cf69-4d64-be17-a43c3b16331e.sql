-- Create table for registered people with drink balances
CREATE TABLE public.recipients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  drinks_remaining INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS but allow public access for this gift card app
ALTER TABLE public.recipients ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read recipients (for the redemption page)
CREATE POLICY "Anyone can view recipients" 
ON public.recipients 
FOR SELECT 
USING (true);

-- Allow anyone to insert recipients (admin functionality)
CREATE POLICY "Anyone can add recipients" 
ON public.recipients 
FOR INSERT 
WITH CHECK (true);

-- Allow anyone to update recipients (for redemption)
CREATE POLICY "Anyone can update recipients" 
ON public.recipients 
FOR UPDATE 
USING (true);

-- Allow anyone to delete recipients
CREATE POLICY "Anyone can delete recipients" 
ON public.recipients 
FOR DELETE 
USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_recipients_updated_at
BEFORE UPDATE ON public.recipients
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();