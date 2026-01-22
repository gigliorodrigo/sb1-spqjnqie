/*
  # Enable Realtime on tables

  1. Changes
    - Enable realtime on pedidos table
    - Enable realtime on chamadas table
  
  2. Notes
    - This ensures that the admin dashboard receives real-time updates when pedidos or chamadas are created/updated
*/

-- Enable realtime for pedidos table
ALTER PUBLICATION supabase_realtime ADD TABLE pedidos;

-- Enable realtime for chamadas table
ALTER PUBLICATION supabase_realtime ADD TABLE chamadas;