import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

type Network = {
  id: number;
  name: string;
  currency_symbol: string;
  is_evm: boolean;
  is_cheap_option: boolean;
};

const NetworkContext = createContext<{
  activeNetwork: Network | null;
  networks: Network[];
  setActiveNetwork: (network: Network) => void;
}>({
  activeNetwork: null,
  networks: [],
  setActiveNetwork: () => {},
});

export const NetworkProvider = ({ children }: { children: React.ReactNode }) => {
  const [networks, setNetworks] = useState<Network[]>([]);
  const [activeNetwork, setActiveNetwork] = useState<Network | null>(null);

  useEffect(() => {
    const fetchNetworks = async () => {
      const { data } = await supabase.from('networks').select('*');
      if (data) {
        setNetworks(data);
        // Default to the "Cheap" option (Base) as we discussed
        const defaultNet = data.find(n => n.is_cheap_option && n.is_evm) || data[0];
        setActiveNetwork(defaultNet);
      }
    };
    fetchNetworks();
  }, []);

  return (
    <NetworkContext.Provider value={{ activeNetwork, networks, setActiveNetwork }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => useContext(NetworkContext);