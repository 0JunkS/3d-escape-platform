import { Link, useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Gamepad2, Home, Trophy, Swords, ShoppingCart, 
  Users, Map, LogOut, ChevronRight, UserCircle 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGetMyStats, useGetFriends, getGetMyStatsQueryKey, getGetFriendsQueryKey } from '@workspace/api-client-react';

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: stats } = useGetMyStats({ query: { enabled: !!user, queryKey: getGetMyStatsQueryKey() } });
  const { data: friends } = useGetFriends({ query: { enabled: !!user, queryKey: getGetFriendsQueryKey() } });

  const navItems = [
    { href: '/', label: 'HQ', icon: Home },
    { href: '/rank', label: 'Arena', icon: Trophy },
    { href: '/battlepass', label: 'Season Pass', icon: Swords },
    { href: '/shop', label: 'Armory', icon: ShoppingCart },
    { href: '/friends', label: 'Network', icon: Users },
    { href: '/levels', label: 'Database', icon: Map },
  ];

  const isPlayRoute = location === '/play';
  const onlineFriends = friends?.filter(f => f.status === 'online') || [];

  if (isPlayRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r border-border/40 bg-card/50 flex flex-col backdrop-blur-xl relative z-20">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary/10 border border-primary/30 rounded-lg flex items-center justify-center group-hover:glow-primary transition-all">
              <Gamepad2 className="w-5 h-5 text-primary" />
            </div>
            <div className="font-mono font-bold text-lg tracking-tight">
              3D ESCAPE
            </div>
          </Link>
        </div>

        <div className="px-4 pb-2">
          <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2 pl-2">
            Navigation
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all group relative overflow-hidden",
                    isActive 
                      ? "text-primary bg-primary/10 font-medium" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                  )}
                  <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  <span className="font-mono text-sm uppercase tracking-wide">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card */}
        <div className="mt-auto p-4 border-t border-border/40">
          <Link href="/profile" className="flex items-center gap-3 p-2 rounded-md hover:bg-white/5 transition-colors mb-2">
            <div className="w-10 h-10 rounded-full bg-secondary/20 border border-secondary/30 flex items-center justify-center text-secondary font-bold">
              {user?.nickname?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-mono text-sm font-bold truncate">{user?.nickname}</div>
              <div className={cn("text-xs font-mono uppercase", `tier-${user?.rankTier?.toLowerCase()}`)}>
                {user?.rankTier}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
          
          <div className="flex items-center justify-between px-2 text-xs font-mono text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              {onlineFriends.length} ONLINE
            </div>
            <button 
              onClick={logout}
              className="flex items-center gap-1 hover:text-destructive transition-colors"
            >
              <LogOut className="w-3 h-3" /> EXIT
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-border/40 flex items-center justify-between px-8 bg-background/80 backdrop-blur-md z-10">
          <div className="font-mono text-sm tracking-widest text-muted-foreground uppercase">
            {location === '/' ? 'HEADQUARTERS' : location.split('/')[1].replace('-', ' ')}
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="text-yellow-400">●</span>
              <span className="font-bold">{user?.coins?.toLocaleString()}</span>
              <span className="text-muted-foreground">COINS</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="text-blue-400">■</span>
              <span className="font-bold">{user?.boxes?.toLocaleString()}</span>
              <span className="text-muted-foreground">BOXES</span>
            </div>
            <Link href="/play" className="h-9 px-6 bg-primary text-primary-foreground font-bold font-mono text-sm rounded flex items-center hover:bg-primary/90 transition-colors glow-primary">
              PLAY NOW
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-grid-pattern relative">
          <div className="absolute inset-0 bg-background/90" />
          <div className="relative z-10 h-full p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
