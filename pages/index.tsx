
import Head from 'next/head'
import Link from 'next/link';
import NetworkSelector from '../components/NetworkSelector'
import TokenFeed from '../components/TokenFeed'
import AuthButton from '../components/AuthButton'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Head>
        <title>Fun.Pump Pro</title>
      </Head>
      <header className="p-4 border-b border-zinc-800 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black">FUN.PUMP PRO</h1>
          <p className="text-zinc-400 text-sm">Aggregating the world&apos;s memes.</p>
        </div>
        <div className="flex items-center space-x-6">
          <Link href="/portfolio" className="text-sm font-bold hover:text-orange-500">My Portfolio</Link>
          <NetworkSelector />
          <AuthButton />
        </div>
      </header>
      <main className="p-4 max-w-7xl mx-auto">
         <div className="flex items-center justify-between mb-6">
           <h2 className="text-2xl font-bold">Trending Tokens</h2>
         </div>
         <TokenFeed />
      </main>
    </div>
  )
}
