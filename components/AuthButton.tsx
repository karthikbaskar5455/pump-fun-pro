import { usePrivy } from '@privy-io/react-auth';
import { useRouter } from 'next/router';

export default function AuthButton() {
  const { login, logout, authenticated, user } = usePrivy();
  const router = useRouter();

  const handleLogin = async () => {
    await login();
    router.push('/portfolio');
  }

  if (!authenticated) {
    return (
      <button 
        onClick={handleLogin}
        className="bg-orange-500 text-black px-6 py-2 rounded-full font-black text-sm hover:scale-105 transition-transform"
      >
        START TRADING
      </button>
    );
  }

  return (
    <div className="flex items-center space-x-4">
      <div className="text-right">
        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Active Trader</p>
        <p className="text-xs font-mono text-zinc-300">
          {user?.google?.email || (user?.wallet?.address ? user.wallet.address.slice(0, 6) + '...' : 'User')}
        </p>
      </div>
      <button 
        onClick={logout}
        className="bg-zinc-900 border border-zinc-800 p-2 rounded-full hover:bg-zinc-800 transition-colors"
      >
        🚪
      </button>
    </div>
  );
}