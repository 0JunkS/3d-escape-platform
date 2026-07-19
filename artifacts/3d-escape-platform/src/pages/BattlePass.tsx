import { useGetBattlePassCurrent, useGetBattlePassTiers, useUpgradeBattlePass, useClaimBattlePassReward } from '@workspace/api-client-react';
import { Shield, Lock, Unlock, Star, Zap, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function BattlePass() {
  const { data: status } = useGetBattlePassCurrent();
  const { data: tiers } = useGetBattlePassTiers();
  const upgradePass = useUpgradeBattlePass();
  const claimReward = useClaimBattlePassReward();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleUpgrade = () => {
    upgradePass.mutate(undefined, {
      onSuccess: () => {
        toast({ title: 'Battle Pass Upgraded!', description: 'Premium rewards unlocked.' });
        queryClient.invalidateQueries({ queryKey: ['/api/battlepass/current'] });
        queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      },
      onError: (err) => {
        toast({ title: 'Upgrade Failed', description: err.data?.error || err.message, variant: 'destructive' });
      }
    });
  };

  const handleClaim = (tier: number) => {
    claimReward.mutate({ tier }, {
      onSuccess: (res) => {
        toast({ 
          title: 'Reward Claimed!', 
          description: `Received ${res.reward.amount} ${res.reward.type}` 
        });
        queryClient.invalidateQueries({ queryKey: ['/api/battlepass/current'] });
        queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      },
      onError: (err) => {
        toast({ title: 'Claim Failed', description: err.data?.error || err.message, variant: 'destructive' });
      }
    });
  };

  if (!status || !tiers) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="cyber-panel bg-card border border-border/50 rounded-2xl p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-accent" />
            <h1 className="text-3xl font-bold font-mono tracking-tight uppercase">
              {status.seasonName}
            </h1>
          </div>
          <div className="text-muted-foreground font-mono flex items-center gap-4">
            <span>SEASON {status.season}</span>
            <span>•</span>
            <span>ENDS IN 14 DAYS</span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-end">
          <div className="flex items-center gap-6 mb-4">
            <div className="text-center">
              <div className="text-xs font-mono text-muted-foreground mb-1">CURRENT TIER</div>
              <div className="text-4xl font-bold font-mono text-primary">{status.currentTier}</div>
            </div>
            <div className="w-px h-12 bg-border/50" />
            <div className="text-center">
              <div className="text-xs font-mono text-muted-foreground mb-1">XP TO NEXT</div>
              <div className="text-2xl font-bold font-mono flex items-center gap-1">
                {status.xpToNext} <Zap className="w-4 h-4 text-yellow-400" />
              </div>
            </div>
          </div>
          
          {!status.isPremium && (
            <Button 
              onClick={handleUpgrade}
              disabled={upgradePass.isPending}
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold tracking-widest font-mono group relative overflow-hidden"
            >
              <Crown className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" />
              UNLOCK PREMIUM ({status.premiumCost} COINS)
            </Button>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="bg-card border border-border/50 rounded-2xl p-6 overflow-x-auto">
        <div className="min-w-[1200px] flex gap-4">
          {tiers.map((tierInfo) => {
            const isUnlocked = status.currentTier >= tierInfo.tier;
            const isClaimed = status.claimedTiers?.includes(tierInfo.tier);
            const canClaim = isUnlocked && !isClaimed;

            return (
              <div key={tierInfo.tier} className="flex-1 min-w-[140px] flex flex-col items-center">
                
                {/* Free Track */}
                <div className={cn(
                  "w-full bg-background border rounded-lg p-3 flex flex-col items-center justify-center relative mb-4 transition-all h-[120px]",
                  isUnlocked ? "border-primary/50 bg-primary/5" : "border-border/50 opacity-60"
                )}>
                  <div className="text-2xl mb-2">
                    {tierInfo.freeReward.type === 'coins' ? '🪙' : '📦'}
                  </div>
                  <div className="font-mono font-bold text-sm">
                    {tierInfo.freeReward.amount} {tierInfo.freeReward.type}
                  </div>
                </div>

                {/* Tier Marker */}
                <div className="w-full flex items-center mb-4 relative">
                  <div className={cn("h-1 flex-1", isUnlocked ? "bg-primary" : "bg-muted")} />
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-bold font-mono z-10 border-4 border-card",
                    isUnlocked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    {tierInfo.tier}
                  </div>
                  <div className={cn("h-1 flex-1", isUnlocked ? "bg-primary" : "bg-muted")} />
                </div>

                {/* Premium Track */}
                <div className={cn(
                  "w-full border rounded-lg p-3 flex flex-col items-center justify-center relative h-[120px]",
                  status.isPremium && isUnlocked 
                    ? "border-accent bg-accent/10 glow-accent" 
                    : "border-border/50 bg-background/50",
                  !status.isPremium && "opacity-60"
                )}>
                  {!status.isPremium && (
                    <Lock className="absolute top-2 right-2 w-3 h-3 text-muted-foreground" />
                  )}
                  {tierInfo.premiumReward.itemId ? (
                    <div className="text-2xl mb-2">💎</div>
                  ) : (
                    <div className="text-2xl mb-2 text-yellow-400">🪙</div>
                  )}
                  <div className="font-mono font-bold text-sm text-center line-clamp-2">
                    {tierInfo.premiumReward.itemName || `${tierInfo.premiumReward.amount} Coins`}
                  </div>
                </div>

                {/* Claim Button Area */}
                <div className="h-12 mt-4 w-full flex items-center justify-center">
                  {canClaim ? (
                    <Button 
                      size="sm"
                      onClick={() => handleClaim(tierInfo.tier)}
                      className="w-full font-mono text-xs tracking-widest animate-pulse glow-primary"
                    >
                      CLAIM
                    </Button>
                  ) : isClaimed ? (
                    <div className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                      <Star className="w-3 h-3 text-primary" /> CLAIMED
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
