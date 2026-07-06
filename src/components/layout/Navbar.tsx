import { Link } from "react-router-dom";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet } from "../../context/walletContext";

function Navbar() {

  const { connect, walletAddress, isConnected } = useWallet();

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        
        {/* Logo */}
        <Link
          to="/"
          className="text-3xl font-black tracking-tight text-white"
        >
          Fund
          <span className="text-purple-500">Flow</span>
        </Link>

        {/* Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className="text-slate-300 transition hover:text-purple-400"
          >
            Home
          </Link>

          <Link
            to="/explore"
            className="text-slate-300 transition hover:text-purple-400"
          >
            Explore
          </Link>

          <Link
            to="/create"
            className="text-slate-300 transition hover:text-purple-400"
          >
            Create
          </Link>

          <Link
            to="/dashboard"
            className="text-slate-300 transition hover:text-purple-400"
          >
            Dashboard
          </Link>
        </div>

        {/* Wallet Button */}
        <Button
  onClick={connect}
  className="gap-2 bg-purple-600 hover:bg-purple-700"
>
  <Wallet size={18} />

  {isConnected
    ? `${walletAddress?.slice(0, 4)}...${walletAddress?.slice(-4)}`
    : "Connect Wallet"}
</Button>
      </div>
    </nav>
  );
}

export default Navbar;