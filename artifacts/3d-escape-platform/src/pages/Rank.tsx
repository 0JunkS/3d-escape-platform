import { useState } from 'react';
import { useGetMyRank, useGetLeaderboard, useSubmitRankMatch, useGetMatchHistory } from '@workspace/api-client-react';
import { Trophy, Swords, ShieldAlert, ArrowUpCircle, ArrowDownCircle, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function Rank() {
  const { user } = useAuth();
  const { data: myRank, isLoading: rankLoading } = useGetMyRank();
  const { data: leaderboard } = useGetLeaderboard();
  const { data: history } = useGetMatchHistory();
  const submitMatch = useSubmitRankMatch();
  const [isSimulating, setIsSimulating] = useState(false);

  const handlePlayRanked = () => {
    setIsSimulating(true);
    // Simulate a match result
    const won = Math.random() > 0.5;
    
    setTimeout(() => {
      submitMatch.mutate({
        data: {
          won,
          opponentType: 'ai',
          opponentNickname: 'Training Bot',
          levelIndex: 1
        }
      }, {
        onSettled: () => {
          setIsSimulating(false);
          // Queries invalidate automatically if setup properly, or we rely on the custom fetch cache invalidation
        }
      });
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* My Rank Card */}
        <div className="col-span-1 cyber-panel bg-card border border-border/50 rounded-2xl p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
          
          <div className="relative z-10 w-full">
            <h2 className="font-mono text-sm tracking-widest text-muted-foreground uppercase mb-6">Current Standing</h2>
            
            <div className="w-32 h-32 mx-auto mb-6 relative flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
              <Trophy className={cn("w-20 h-20 relative z-10", `tier-${myRank?.rankTier?.toLowerCase() || 'bronze'}`)} />
            </div>

            <div className={cn("text-4xl font-bold font-mono tracking-tight mb-2", `tier-${myRank?.rankTier?.toLowerCase() || 'bronze'}`)}>
              {myRank?.rankTier?.toUpperCase() || 'UNRANKED'}
            </div>
            
            <div className="text-3xl font-mono mb-6">
              {myRank?.rankPoints || 0} <span className="text-sm text-muted-foreground">RP</span>
            </div>

            <div className="w-full bg-background/50 border border-border/50 rounded-lg p-4 mb-6 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-mono text-muted-foreground">GLOBAL RANK</div>
                <div className="text-xl font-mono font-bold">#{myRank?.globalRank || '-'}</div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground">WIN RATE</div>
                <div className="text-xl font-mono font-bold">
                  {myRank && (myRank.wins + myRank.losses) > 0 
                    ? ((myRank.wins / (myRank.wins + myRank.losses)) * 100).toFixed(1) 
                    : 0}%
                </div>
              </div>
            </div>

            <Button 
              onClick={handlePlayRanked}
              disabled={isSimulating || submitMatch.isPending}
              className="w-full h-14 text-lg font-bold tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground relative overflow-hidden group"
            >
              <Swords className="mr-2 w-5 h-5" />
              {isSimulating ? 'SIMULATING MATCH...' : 'FIND MATCH'}
            </Button>
          </div>
        </div>

        {/* History */}
        <div className="col-span-1 lg:col-span-2 bg-card border border-border/50 rounded-2xl flex flex-col">
          <div className="p-6 border-b border-border/50 flex justify-between items-center bg-background/50 rounded-t-2xl">
            <h2 className="font-mono text-lg tracking-widest uppercase flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-accent" /> Combat Log
            </h2>
          </div>
          <div className="flex-1 overflow-auto p-0 min-h-[300px]">
            {history && history.length > 0 ? (
              <table className="w-full text-sm font-mono">
                <thead className="bg-background/80 text-muted-foreground sticky top-0 backdrop-blur z-10 border-b border-border/50">
                  <tr>
                    <th className="py-3 px-6 text-left font-medium">RESULT</th>
                    <th className="py-3 px-6 text-left font-medium">OPPONENT</th>
                    <th className="py-3 px-6 text-right font-medium">RP CHANGE</th>
                    <th className="py-3 px-6 text-right font-medium">DATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {history.map((match) => (
                    <tr key={match.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          {match.won ? (
                            <ArrowUpCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <ArrowDownCircle className="w-5 h-5 text-red-500" />
                          )}
                          <span className={cn("font-bold", match.won ? "text-green-500" : "text-red-500")}>
                            {match.won ? 'VICTORY' : 'DEFEAT'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-muted-foreground" />
                          {match.opponentNickname || match.opponentType}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right font-bold">
                        <span className={match.pointsChange > 0 ? "text-green-500" : "text-red-500"}>
                          {match.pointsChange > 0 ? '+' : ''}{match.pointsChange}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right text-muted-foreground">
                        {new Date(match.playedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground font-mono">
                No match history available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-background/50">
          <h2 className="font-mono text-lg tracking-widest uppercase flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" /> Top 100 Players
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead className="bg-background/80 text-muted-foreground border-b border-border/50">
              <tr>
                <th className="py-4 px-6 text-center w-20 font-medium">RANK</th>
                <th className="py-4 px-6 text-left font-medium">PLAYER</th>
                <th className="py-4 px-6 text-center font-medium">TIER</th>
                <th className="py-4 px-6 text-right font-medium">RP</th>
                <th className="py-4 px-6 text-right font-medium">W/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {leaderboard?.map((entry) => (
                <tr 
                  key={entry.userId} 
                  className={cn(
                    "hover:bg-white/5 transition-colors",
                    entry.userId === user?.id ? "bg-primary/10 hover:bg-primary/20 border-l-2 border-l-primary" : ""
                  )}
                >
                  <td className="py-4 px-6 text-center">
                    <span className={cn(
                      "font-bold",
                      entry.rank === 1 ? "text-yellow-400" :
                      entry.rank === 2 ? "text-gray-300" :
                      entry.rank === 3 ? "text-amber-600" : "text-muted-foreground"
                    )}>
                      #{entry.rank}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-bold">{entry.nickname}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={cn("uppercase text-xs tracking-wider", `tier-${entry.rankTier.toLowerCase()}`)}>
                      {entry.rankTier}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right text-primary font-bold">{entry.rankPoints.toLocaleString()}</td>
                  <td className="py-4 px-6 text-right text-muted-foreground">
                    <span className="text-green-500">{entry.wins}</span> / <span className="text-red-500">{entry.losses}</span>
                  </td>
                </tr>
              ))}
              {!leaderboard && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground">Loading leaderboard...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
