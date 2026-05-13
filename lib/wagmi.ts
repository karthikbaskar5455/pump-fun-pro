import { createConfig, http } from 'wagmi';
import { base, mainnet, polygon } from 'wagmi/chains';

export const wagmiConfig = createConfig({
  chains: [base, mainnet, polygon],
  transports: {
    [base.id]: http(),
    [mainnet.id]: http(),
    [polygon.id]: http(),
  },
});