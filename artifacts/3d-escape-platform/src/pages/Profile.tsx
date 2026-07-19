import { useAuth } from '@/contexts/AuthContext';
import { useGetMyStats } from '@workspace/api-client-react';
import { Trophy, Activity, CalendarDays, Key, Map as MapIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function Profile() {
  const { user, logout } = useAuth();
  const { data: stats } = useGetMyStats();

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      
      <div className="cyber-panel bg-card border border-border/50 rounded-2xl overflow-hidden relative">
        <div className="h-40 bg-gradient-to-r from-primary/20 via-secondary/10 to-accent/20 relative">
          <div className="absolute inset-0 bg-grid-pattern opacity-30 mix-blend-overlay" />
        </div>
        
        <div className="px-8 pb-8 relative">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16">
            <div className="w-32 h-32 rounded-2xl bg-background border-4 border-card flex items-center justify-center font-bold text-5xl shadow-2xl relative">
              <div className="absolute inset-0 bg-primary/10 rounded-xl" />
              <span className="relative z-10 text-primary glow-text-primary uppercase">
                {user?.nickname?.[0]}
              </span>
            </div>
            
            <div className="flex-1 pb-2">
              <h1 className="text-3xl font-bold font-mono tracking-tight">{user?.nickname}</h1>
              <div className="flex items-center gap-3 mt-2 font-mono text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CalendarDays className="w-4 h-4" /> 
                  Joined {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                </span>
                <span>•</span>
                <span className={cn("uppercase tracking-wider font-bold", `tier-${user?.rankTier?.toLowerCase()}`)}>
                  {user?.rankTier}
                </span>
              </div>
            </div>
            
            <div className="pb-2">
              <Button variant="outline" className="font-mono text-destructive border-destructive/30 hover:bg-destructive/10" onClick={logout}>
                SIGN OUT
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-card border border-border/50 rounded-2xl p-6">
          <h2 className="font-mono text-lg tracking-widest uppercase flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-primary" /> Lifetime Stats
          </h2>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm font-mono text-muted-foreground mb-2">
                <span>WIN RATE</span>
                <span className="text-foreground">{stats?.winRate?.toFixed(1) || 0}%</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: `${stats?.winRate || 0}%` }} />
              </div>
              <div className="flex justify-between text-xs font-mono text-muted-foreground mt-2">
                <span>{stats?.wins || 0} WON</span>
                <span>{stats?.losses || 0} LOST</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background/50 border border-border/50 rounded-lg p-4">
                <div className="text-xs font-mono text-muted-foreground mb-1">MATCHES</div>
                <div className="text-2xl font-mono font-bold">{stats?.totalGames || 0}</div>
              </div>
              <div className="bg-background/50 border border-border/50 rounded-lg p-4">
                <div className="text-xs font-mono text-muted-foreground mb-1">PEAK RP</div>
                <div className="text-2xl font-mono font-bold text-yellow-500">{stats?.bestRankPoints || 0}</div>
              </div>
              <div className="bg-background/50 border border-border/50 rounded-lg p-4">
                <div className="text-xs font-mono text-muted-foreground mb-1">LIFETIME COINS</div>
                <div className="text-2xl font-mono font-bold text-yellow-400">{stats?.totalCoinsEarned?.toLocaleString() || 0}</div>
              </div>
              <div className="bg-background/50 border border-border/50 rounded-lg p-4">
                <div className="text-xs font-mono text-muted-foreground mb-1">LEVELS BUILT</div>
                <div className="text-2xl font-mono font-bold text-primary">{stats?.levelsCreated || 0}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-6">
          <h2 className="font-mono text-lg tracking-widest uppercase flex items-center gap-2 mb-6">
            <Key className="w-5 h-5 text-secondary" /> Loadout
          </h2>

          <div className="space-y-4">
            <div className="bg-background/50 border border-border/50 rounded-xl p-4 flex items-center gap-4">
              <div className="w-16 h-16 bg-card border border-border rounded-lg flex items-center justify-center text-3xl">
                👤
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground uppercase mb-1">Active Skin</div>
                <div className="font-mono font-bold text-lg">{user?.equippedSkin || 'Default Recon'}</div>
              </div>
            </div>

            <div className="bg-background/50 border border-border/50 rounded-xl p-4 flex items-center gap-4">
              <div className="w-16 h-16 bg-card border border-border rounded-lg flex items-center justify-center">
                <MapIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground uppercase mb-1">Active Map Override</div>
                <div className="font-mono font-bold text-lg">{user?.equippedMap || 'Standard Grid'}</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
