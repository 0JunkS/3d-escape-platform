import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/contexts/AuthContext';
import { Shell } from '@/components/layout/Shell';

// Pages
import Home from '@/pages/Home';
import Play from '@/pages/Play';
import Rank from '@/pages/Rank';
import BattlePass from '@/pages/BattlePass';
import Shop from '@/pages/Shop';
import Friends from '@/pages/Friends';
import Levels from '@/pages/Levels';
import LevelEditor from '@/pages/LevelEditor';
import Profile from '@/pages/Profile';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/play" component={Play} />
        <Route path="/rank" component={Rank} />
        <Route path="/battlepass" component={BattlePass} />
        <Route path="/shop" component={Shop} />
        <Route path="/friends" component={Friends} />
        <Route path="/levels" component={Levels} />
        <Route path="/levels/editor" component={LevelEditor} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
