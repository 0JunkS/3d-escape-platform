import { useGetLevels, useGetFeaturedLevels, useGetMyLevels } from '@workspace/api-client-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Star, MapPin, User, BarChart } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';

export default function Levels() {
  const { data: allLevels } = useGetLevels();
  const { data: featuredLevels } = useGetFeaturedLevels();
  const { data: myLevels } = useGetMyLevels();
  const [, setLocation] = useLocation();

  const renderLevelCard = (level: any) => (
    <div key={level.id} className="bg-card border border-border/50 rounded-xl overflow-hidden hover:border-primary/50 transition-colors group">
      <div className="h-32 bg-background/50 relative overflow-hidden flex flex-col items-center justify-center border-b border-border/50">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <MapPin className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors group-hover:glow-primary z-10" />
        <div className="absolute top-2 right-2 flex gap-1">
          {level.difficulty === 'extreme' && <span className="bg-red-500/20 text-red-500 border border-red-500/30 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">EXTREME</span>}
          {level.difficulty === 'hard' && <span className="bg-orange-500/20 text-orange-500 border border-orange-500/30 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">HARD</span>}
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold font-mono text-lg truncate mb-1">{level.title}</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono mb-4">
          <User className="w-3 h-3" /> {level.authorNickname}
        </div>
        
        <div className="flex items-center justify-between text-xs font-mono mb-4 bg-background/50 rounded p-2 border border-border/30">
          <div className="flex items-center gap-1">
            <Play className="w-3 h-3 text-primary" /> {level.playCount}
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-yellow-400" /> {level.rating.toFixed(1)} ({level.ratingCount})
          </div>
          <div className="flex items-center gap-1 uppercase">
            <BarChart className="w-3 h-3 text-secondary" /> {level.difficulty}
          </div>
        </div>

        <Button 
          className="w-full font-mono tracking-widest font-bold"
          onClick={() => setLocation('/play')}
        >
          <Play className="w-4 h-4 mr-2" /> PLAY LEVEL
        </Button>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      
      <div className="flex justify-between items-center bg-card border border-border/50 rounded-2xl p-6">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-widest uppercase mb-1">Level Database</h1>
          <p className="text-sm text-muted-foreground">Browse community creations or build your own</p>
        </div>
        <Link href="/levels/editor">
          <Button className="font-mono tracking-widest bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold h-12 px-6">
            CREATE LEVEL
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="featured" className="w-full">
        <TabsList className="bg-card border border-border/50 w-full justify-start h-auto p-1 mb-6 rounded-xl">
          <TabsTrigger value="featured" className="font-mono tracking-widest py-3 px-6 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">FEATURED</TabsTrigger>
          <TabsTrigger value="all" className="font-mono tracking-widest py-3 px-6 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">ALL LEVELS</TabsTrigger>
          <TabsTrigger value="my" className="font-mono tracking-widest py-3 px-6 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">MY DESIGNS</TabsTrigger>
        </TabsList>

        <TabsContent value="featured" className="mt-0 outline-none">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredLevels?.map(renderLevelCard)}
          </div>
        </TabsContent>

        <TabsContent value="all" className="mt-0 outline-none">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allLevels?.map(renderLevelCard)}
          </div>
        </TabsContent>

        <TabsContent value="my" className="mt-0 outline-none">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {myLevels?.map(renderLevelCard)}
            {myLevels?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground font-mono">
                You haven't created any levels yet.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

    </div>
  );
}
