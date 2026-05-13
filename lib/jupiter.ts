import { Connection, PublicKey, VersionedTransaction } from '@solana/web3.js';

// The getJupiterQuote function with the platform fee included
export const getJupiterQuote = async (inputMint: string, outputMint: string, amount: number) => {
  if (inputMint === outputMint) {
    throw new Error('Cannot swap a token for itself.');
  }
  const response = await fetch(`https://quote-api.jup.ag/v6/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=50&platformFeeBps=50`);
  if (!response.ok) {
    throw new Error(`Failed to fetch Jupiter quote: ${await response.text()}`);
  }
  return await response.json();
};

// The getJupiterSwapTx function to get the transaction to sign
export const getJupiterSwapTx = async (quote: any, userPublicKey: string, feeAccount: string) => {
  const response = await fetch('https://quote-api.jup.ag/v6/swap', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      quoteResponse: quote,
      userPublicKey: userPublicKey,
      wrapAndUnwrapSol: true,
      feeAccount: feeAccount,
      prioritizationFeeLamports: 'auto'
    })
  });
  return await response.json();
};