import { useAuth } from '@/contexts/AuthContext';
import { useGetMyStats, useGetMatchHistory, useGetFriends } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Trophy, Swords, Zap, Activity, Clock, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function Home() {
  const { user } = useAuth();
  const { data: stats } = useGetMyStats();
  const { data: history } = useGetMatchHistory();
  const { data: friends } = useGetFriends();

  const recentMatches = history?.slice(0, 5) || [];
  const onlineFriends = friends?.filter(f => f.status === 'online') || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Hero Section */}
      <div className="relative cyber-panel bg-card border border-border/50 rounded-2xl overflow-hidden p-8 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" />
        
        <div className="relative z-10 flex-1">
          <h1 className="text-4xl font-bold font-mono tracking-tight mb-2">
            WELCOME BACK, <span className="text-primary">{user?.nickname}</span>
          </h1>
          <p className="text-muted-foreground max-w-md">
            Your system is synced. Ranked arena is online. Ready to drop in?
          </p>
          <div className="mt-6 flex items-center gap-4">
            <Link href="/play" className="h-12 px-8 bg-primary text-primary-foreground font-bold font-mono tracking-wider rounded flex items-center justify-center hover:bg-primary/90 transition-all glow-primary hover:scale-105 active:scale-95">
              ENTER SYSTEM
            </Link>
            <Link href="/levels/editor" className="h-12 px-8 bg-secondary/20 text-secondary border border-secondary/50 font-bold font-mono tracking-wider rounded flex items-center justify-center hover:bg-secondary/30 transition-all">
              <Plus className="w-5 h-5 mr-2" /> BUILD
            </Link>
          </div>
        </div>

        {/* Rank Widget */}
        <div className="relative z-10 w-full md:w-auto min-w-[300px]">
          <div className="bg-background/80 backdrop-blur border border-border rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm font-mono text-muted-foreground uppercase">Current Rank</div>
              <Trophy className={cn("w-5 h-5", `tier-${user?.rankTier?.toLowerCase()}`)} />
            </div>
            <div className={cn("text-3xl font-bold font-mono tracking-tight", `tier-${user?.rankTier?.toLowerCase()}`)}>
              {user?.rankTier?.toUpperCase() || 'UNRANKED'}
            </div>
            <div className="flex justify-between items-end mt-4">
              <div className="text-2xl font-mono text-foreground">
                {user?.rankPoints} <span className="text-sm text-muted-foreground">RP</span>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                WR: {stats?.winRate?.toFixed(1) || 0}%
              </div>
            </div>
            {/* Progress bar placeholder to next tier */}
            <div className="w-full h-2 bg-muted rounded-full mt-4 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary w-[65%]" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Stats Summary */}
        <div className="col-span-1 space-y-4">
          <h3 className="font-mono text-lg tracking-widest uppercase text-muted-foreground flex items-center gap-2">
            <Activity className="w-5 h-5" /> Analytics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card border border-border/50 rounded-xl p-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">MATCHES</div>
              <div className="text-2xl font-bold font-mono">{stats?.totalGames || 0}</div>
            </div>
            <div className="bg-card border border-border/50 rounded-xl p-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">WINS</div>
              <div className="text-2xl font-bold font-mono text-green-500">{stats?.wins || 0}</div>
            </div>
            <div className="bg-card border border-border/50 rounded-xl p-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">BEST RP</div>
              <div className="text-2xl font-bold font-mono text-yellow-500">{stats?.bestRankPoints || 0}</div>
            </div>
            <div className="bg-card border border-border/50 rounded-xl p-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">LEVELS</div>
              <div className="text-2xl font-bold font-mono text-primary">{stats?.levelsCreated || 0}</div>
            </div>
          </div>

          <div className="bg-card border border-border/50 rounded-xl p-4 mt-4">
            <div className="text-sm font-mono text-muted-foreground mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-accent" /> Battle Pass
            </div>
            <div className="flex justify-between items-center mb-2">
              <div className="font-bold font-mono">TIER {user?.battlePassTier || 1}</div>
              {user?.isPremium && <div className="text-xs text-yellow-400 font-mono border border-yellow-400/30 px-2 py-0.5 rounded bg-yellow-400/10">PREMIUM</div>}
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-accent w-[40%]" />
            </div>
          </div>
        </div>

        {/* Recent Matches */}
        <div className="col-span-1 md:col-span-2 space-y-4">
          <h3 className="font-mono text-lg tracking-widest uppercase text-muted-foreground flex items-center gap-2">
            <Clock className="w-5 h-5" /> Recent Logs
          </h3>
          
          <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
            {recentMatches.length > 0 ? (
              <div className="divide-y divide-border/50">
                {recentMatches.map((match) => (
                  <div key={match.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded flex items-center justify-center font-bold", match.won ? "bg-green-500/20 text-green-500 border border-green-500/30" : "bg-red-500/20 text-red-500 border border-red-500/30")}>
                        {match.won ? 'W' : 'L'}
                      </div>
                      <div>
                        <div className="font-mono font-bold">vs {match.opponentNickname || match.opponentType}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(match.playedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className={cn("font-mono font-bold", match.pointsChange > 0 ? "text-green-500" : "text-red-500")}>
                      {match.pointsChange > 0 ? '+' : ''}{match.pointsChange} RP
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground font-mono flex flex-col items-center">
                <Swords className="w-12 h-12 mb-4 opacity-20" />
                No matches recorded yet. Drop into the arena!
              </div>
            )}
            <div className="p-3 bg-muted/30 border-t border-border/50 text-center">
              <Link href="/rank" className="text-xs font-mono text-primary hover:text-primary/80 uppercase tracking-widest">
                View Full History
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
