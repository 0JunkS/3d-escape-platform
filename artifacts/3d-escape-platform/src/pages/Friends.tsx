import { useState } from 'react';
import { useGetFriends, useGetFriendRequests, useGetMetPlayers, useSendFriendRequest, useAcceptFriendRequest, useRejectFriendRequest, useRemoveFriend } from '@workspace/api-client-react';
import { Users, UserPlus, Check, X, UserMinus, Search, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function Friends() {
  const { data: friends } = useGetFriends();
  const { data: requests } = useGetFriendRequests();
  const { data: metPlayers } = useGetMetPlayers();
  
  const sendRequest = useSendFriendRequest();
  const acceptRequest = useAcceptFriendRequest();
  const rejectRequest = useRejectFriendRequest();
  const removeFriend = useRemoveFriend();
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/friends'] });
    queryClient.invalidateQueries({ queryKey: ['/api/friends/requests'] });
  };

  const handleSendRequest = (nickname: string) => {
    sendRequest.mutate({ data: { nickname } }, {
      onSuccess: () => {
        toast({ title: 'Request Sent' });
        setSearchQuery('');
      },
      onError: (err) => toast({ title: 'Failed to send request', description: err.data?.error || err.message, variant: 'destructive' })
    });
  };

  const handleAccept = (requestId: number) => {
    acceptRequest.mutate({ data: { requestId } }, { onSuccess: invalidateQueries });
  };

  const handleReject = (requestId: number) => {
    rejectRequest.mutate({ data: { requestId } }, { onSuccess: invalidateQueries });
  };

  const handleRemove = (friendId: number) => {
    if (confirm('Remove this friend?')) {
      removeFriend.mutate({ friendId }, { onSuccess: invalidateQueries });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Search / Add Friend */}
      <div className="bg-card border border-border/50 rounded-2xl p-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ENTER EXACT NICKNAME TO ADD FRIEND..."
            className="pl-10 font-mono h-12 bg-background/50 border-primary/20 focus-visible:ring-primary uppercase"
            onKeyDown={(e) => e.key === 'Enter' && searchQuery && handleSendRequest(searchQuery)}
          />
        </div>
        <Button 
          onClick={() => handleSendRequest(searchQuery)}
          disabled={!searchQuery || sendRequest.isPending}
          className="w-full md:w-auto h-12 font-mono tracking-widest bg-primary text-primary-foreground font-bold px-8 hover:bg-primary/90"
        >
          <UserPlus className="w-5 h-5 mr-2" /> ADD
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Friends List */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          
          {/* Pending Requests */}
          {requests && requests.length > 0 && (
            <div className="bg-secondary/10 border border-secondary/30 rounded-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-secondary" />
              <div className="p-4 border-b border-secondary/20 flex items-center justify-between">
                <h3 className="font-mono tracking-widest text-sm font-bold text-secondary flex items-center gap-2">
                  <UserPlus className="w-4 h-4" /> INCOMING REQUESTS
                </h3>
                <span className="bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded font-mono font-bold">
                  {requests.length}
                </span>
              </div>
              <div className="divide-y divide-secondary/10">
                {requests.map(req => (
                  <div key={req.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-background border border-secondary/30 flex items-center justify-center font-bold text-secondary">
                        {req.nickname[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-mono font-bold">{req.nickname}</div>
                        <div className={cn("text-xs font-mono uppercase", `tier-${req.rankTier.toLowerCase()}`)}>
                          {req.rankTier} • {req.rankPoints} RP
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="icon" variant="outline" className="text-green-500 border-green-500/30 hover:bg-green-500/10" onClick={() => handleAccept(req.id)}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="outline" className="text-red-500 border-red-500/30 hover:bg-red-500/10" onClick={() => handleReject(req.id)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Online Friends */}
          <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-border/50 bg-background/50 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="font-mono tracking-widest font-bold">ACTIVE NETWORK</h3>
            </div>
            
            {friends && friends.length > 0 ? (
              <div className="divide-y divide-border/50">
                {friends.map(friend => (
                  <div key={friend.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center font-bold text-lg">
                          {friend.nickname[0].toUpperCase()}
                        </div>
                        <div className={cn(
                          "absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-card",
                          friend.status === 'online' ? "bg-green-500 glow-primary" : "bg-muted"
                        )} />
                      </div>
                      <div>
                        <div className="font-mono font-bold text-lg">{friend.nickname}</div>
                        <div className={cn("text-xs font-mono uppercase tracking-wider", `tier-${friend.rankTier.toLowerCase()}`)}>
                          {friend.rankTier} • {friend.rankPoints} RP
                        </div>
                      </div>
                    </div>
                    
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <Button size="sm" variant="ghost" className="h-8 font-mono text-xs text-destructive hover:bg-destructive/20 hover:text-destructive" onClick={() => handleRemove(friend.id)}>
                        <UserMinus className="w-4 h-4 mr-2" /> REMOVE
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground font-mono">
                No active connections. Add players to build your network.
              </div>
            )}
          </div>
        </div>

        {/* Recently Met */}
        <div className="col-span-1">
          <div className="bg-card border border-border/50 rounded-2xl overflow-hidden sticky top-6">
            <div className="p-5 border-b border-border/50 bg-background/50 flex items-center gap-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-mono tracking-widest font-bold text-sm">RECENTLY MET</h3>
            </div>
            <div className="divide-y divide-border/50">
              {metPlayers && metPlayers.length > 0 ? (
                metPlayers.map(player => (
                  <div key={player.userId} className="p-4 flex flex-col gap-3 hover:bg-white/5 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-mono font-bold text-sm">{player.nickname}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{new Date(player.metAt).toLocaleDateString()}</div>
                      </div>
                      {!player.isFriend && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-7 text-xs font-mono"
                          onClick={() => handleSendRequest(player.nickname)}
                        >
                          ADD
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-muted-foreground font-mono">
                  Play matches to discover other players.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
