import { useState } from 'react';
import { usePrivy, useFundWallet, useWallets } from '@privy-io/react-auth';
import { supabase } from '../lib/supabaseClient';
import { useNetwork } from '../context/NetworkContext';
import { useSendTransaction } from 'wagmi';
import { parseEther } from 'viem';
import { getJupiterQuote, getJupiterSwapTx } from '../lib/jupiter';
import { VersionedTransaction } from '@solana/web3.js';

export default function TradeModal({ token, onClose }: { token: any, onClose: () => void }) {
  const { authenticated, user } = usePrivy();
  const { fundWallet } = useFundWallet(); // The Fiat On-Ramp Hook
  const { activeNetwork } = useNetwork();
  const { wallets } = useWallets();
  const [amount, setAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const { sendTransactionAsync } = useSendTransaction();

  const dummyPriceInr = activeNetwork?.is_evm ? 300000 : 15000;
  const amountNum = parseFloat(amount) || 0;
  const tradeValueInr = amountNum * dummyPriceInr;
  const platformFee = tradeValueInr * 0.005;
  const tdsAmount = tradeValueInr * 0.01;

  const executeTrade = async () => {
    if (!authenticated || !user) {
      alert("Please log in to trade!");
      return;
    }

    setIsProcessing(true);

    const targetAddress = token.contract_address || token.address || token.id;

    if (!targetAddress) {
        alert("Token address not found. Cannot execute trade.");
        setIsProcessing(false);
        return;
    }

    if (activeNetwork?.is_evm) {
      try {
        const sellAmount = parseEther(amount).toString();
        const feeRecipient = '0x04FAb883337155099b6D5a0Ceb3B1F821D5D87fB';
        const buyToken = targetAddress;
        const sellToken = 'ETH'; // Assuming we are selling ETH

        const apiUrl = `https://${activeNetwork.id === 'base' ? 'base.' : ''}api.0x.org/swap/v1/quote?buyToken=${buyToken}&sellToken=${sellToken}&sellAmount=${sellAmount}&feeRecipient=${feeRecipient}&buyTokenPercentageFee=0.005`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Failed to fetch 0x quote: ${errorData.validationErrors[0].reason} - ${errorData.validationErrors[0].description}`);
        }
        const quote = await response.json();

        const txHash = await sendTransactionAsync({
          to: quote.to,
          data: quote.data,
          value: quote.value,
          gas: quote.gas,
        });

        const { error } = await supabase.from('trades').insert({
          token_id: token.id,
          network_id: activeNetwork?.id,
          user_address: user?.wallet?.address || 'unknown_user',
          trade_type: 'buy',
          amount_crypto: amountNum,
          amount_inr: tradeValueInr,
          platform_fee_inr: platformFee,
          tds_amount_inr: tdsAmount,
          price_at_trade_inr: dummyPriceInr,
          tx_hash: txHash,
        });

        if (error) throw error;

        alert(`Trade Executed! \nTX: ${txHash.slice(0, 12)}... \nLogged to Supabase.`);
        onClose();
      } catch (err: any) {
        console.error("Trade Error:", err);
        if (err.message && (err.message.includes('insufficient funds') || err.message.includes('gas'))) {
          if (user?.wallet?.address) {
            fundWallet(user.wallet.address);
          } else {
            alert("No wallet found to fund. Please reconnect.");
          }
        } else {
          alert(err.message || "Trade was rejected by the wallet.");
        }
      } finally {
        setIsProcessing(false);
      }
    } else { // Solana Logic
      try {
        const FOUNDER_TREASURY_SOL = '47MtMqT3wbtAoSgdZJScMagu5UmgYVfKttq3aw5KRJCc';
        const INPUT_MINT = 'So11111111111111111111111111111111111111112'; // Wrapped SOL
        const outputMint = targetAddress;
        const amountInSmallestUnit = amountNum * Math.pow(10, 9); // SOL has 9 decimals

        // Get Jupiter quote
        const quote = await getJupiterQuote(INPUT_MINT, outputMint, amountInSmallestUnit);

        const userPublicKey = user.wallet?.address;
        if (!userPublicKey) {
            alert("Please connect your Solana wallet.");
            setIsProcessing(false);
            return;
        }

        // Get swap transaction
        const swapTx = await getJupiterSwapTx(quote, userPublicKey, FOUNDER_TREASURY_SOL);
        const swapTransactionBuf = Buffer.from(swapTx.swapTransaction, 'base64');
        const transaction = VersionedTransaction.deserialize(swapTransactionBuf);
        
        // Sign and send transaction
        const embeddedWallet = wallets.find((wallet) => wallet.walletClientType === 'privy');
        if (!embeddedWallet) {
            alert("Solana wallet not found.");
            setIsProcessing(false);
            return;
        }
        const { transactionHash } = await embeddedWallet.signAndSendTransaction(transaction as any);


        const { error } = await supabase.from('trades').insert({
          token_id: token.id,
          network_id: activeNetwork?.id,
          user_address: userPublicKey,
          trade_type: 'buy',
          amount_crypto: amountNum,
          amount_inr: tradeValueInr,
          platform_fee_inr: platformFee,
          tds_amount_inr: tdsAmount,
          price_at_trade_inr: dummyPriceInr,
          tx_hash: transactionHash,
        });

        if (error) throw error;

        alert(`Solana Trade Executed! \nTX: ${transactionHash.slice(0, 12)}... \nLogged to Supabase.`);
        onClose();

      } catch (err: any) {
        console.error("Solana Trade Error:", err);
        alert(err.message || "Solana trade failed.");
      } finally {
        setIsProcessing(false);
      }
    }
  };
    return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#0a0a0a] border border-zinc-800 rounded-3xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Buy {token.name}</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">✕</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Amount ({activeNetwork?.currency_symbol})</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 mt-2 text-2xl font-mono focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="bg-zinc-900/50 rounded-xl p-4 space-y-2 text-sm font-mono text-zinc-400">
            <div className="flex justify-between"><span>Value:</span> <span>₹{tradeValueInr.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Platform Fee (0.5%):</span> <span>₹{platformFee.toFixed(2)}</span></div>
            <div className="flex justify-between text-red-400"><span>TDS Withheld (1%):</span> <span>₹{tdsAmount.toFixed(2)}</span></div>
          </div>

          <button
            onClick={executeTrade}
            disabled={isProcessing || amountNum <= 0}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-zinc-800 text-black disabled:text-zinc-500 py-4 rounded-xl font-black text-lg transition-colors"
          >
            {isProcessing ? 'CONFIRMING IN WALLET...' : authenticated ? 'SWAP ON-CHAIN' : 'LOGIN TO TRADE'}
          </button>
        </div>
      </div>
    </div>
  );
}
