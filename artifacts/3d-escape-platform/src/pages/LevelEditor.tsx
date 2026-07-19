import { useState } from 'react';
import { useCreateLevel } from '@workspace/api-client-react';
import { Save, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trash2, ArrowLeft as BackIcon } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { LevelInputDifficulty } from '@workspace/api-client-react';

type Arrow = { x: number; z: number; dir: string; color: string };

export default function LevelEditor() {
  const [grid] = useState(7);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [activeDir, setActiveDir] = useState<string>('up');
  const [activeColor, setActiveColor] = useState<string>('blue');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<LevelInputDifficulty>('medium');
  
  const [, setLocation] = useLocation();
  const createLevel = useCreateLevel();
  const { toast } = useToast();

  const handleCellClick = (x: number, z: number) => {
    // Check if arrow exists
    const existingIndex = arrows.findIndex(a => a.x === x && a.z === z);
    
    if (existingIndex >= 0) {
      // If clicking same dir/color, remove it
      if (arrows[existingIndex].dir === activeDir && arrows[existingIndex].color === activeColor) {
        setArrows(arrows.filter((_, i) => i !== existingIndex));
      } else {
        // Update it
        const newArrows = [...arrows];
        newArrows[existingIndex] = { x, z, dir: activeDir, color: activeColor };
        setArrows(newArrows);
      }
    } else {
      // Add new
      setArrows([...arrows, { x, z, dir: activeDir, color: activeColor }]);
    }
  };

  const handleSave = () => {
    if (!title || title.length < 2) {
      toast({ title: 'Invalid Title', description: 'Title must be at least 2 characters.', variant: 'destructive' });
      return;
    }
    
    createLevel.mutate({
      data: {
        title,
        difficulty,
        data: {
          gridSize: grid,
          arrows
        }
      }
    }, {
      onSuccess: () => {
        toast({ title: 'Level Saved Successfully!' });
        setLocation('/levels');
      },
      onError: (err) => toast({ title: 'Error saving level', description: (err.data as any)?.error || err.message, variant: 'destructive' })
    });
  };

  const getArrowIcon = (dir: string) => {
    switch (dir) {
      case 'up': return <ArrowUp className="w-full h-full" />;
      case 'down': return <ArrowDown className="w-full h-full" />;
      case 'left': return <ArrowLeft className="w-full h-full" />;
      case 'right': return <ArrowRight className="w-full h-full" />;
      default: return null;
    }
  };

  const getColorClass = (color: string) => {
    switch (color) {
      case 'blue': return 'text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]';
      case 'red': return 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]';
      case 'green': return 'text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]';
      case 'purple': return 'text-purple-500 drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]';
      default: return 'text-white';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/levels')}>
            <BackIcon className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-widest">Level Architect</h1>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={createLevel.isPending}
          className="bg-primary text-primary-foreground font-mono font-bold tracking-widest px-8"
        >
          <Save className="w-4 h-4 mr-2" /> UPLOAD TO MAINFRAME
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Sidebar Tools */}
        <div className="col-span-1 space-y-6">
          <div className="bg-card border border-border/50 rounded-xl p-5">
            <h3 className="font-mono text-sm tracking-widest text-muted-foreground uppercase mb-4">Metadata</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase mb-1 block">Level Designation</label>
                <Input 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="e.g. Neon Sector 4"
                  className="font-mono bg-background/50 border-primary/20"
                />
              </div>
              <div>
                <label className="text-xs font-mono uppercase mb-1 block">Threat Level</label>
                <Select value={difficulty} onValueChange={(val: any) => setDifficulty(val)}>
                  <SelectTrigger className="font-mono uppercase bg-background/50 border-primary/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy" className="font-mono uppercase">Easy</SelectItem>
                    <SelectItem value="medium" className="font-mono uppercase">Medium</SelectItem>
                    <SelectItem value="hard" className="font-mono uppercase">Hard</SelectItem>
                    <SelectItem value="extreme" className="font-mono uppercase text-red-500">Extreme</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/50 rounded-xl p-5">
            <h3 className="font-mono text-sm tracking-widest text-muted-foreground uppercase mb-4">Palette Tool</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase mb-2 block">Vector Direction</label>
                <div className="grid grid-cols-4 gap-2">
                  {['up', 'down', 'left', 'right'].map(dir => (
                    <button
                      key={dir}
                      onClick={() => setActiveDir(dir)}
                      className={cn(
                        "h-12 rounded border flex items-center justify-center transition-all",
                        activeDir === dir ? "bg-primary/20 border-primary text-primary" : "bg-background/50 border-border hover:bg-white/5"
                      )}
                    >
                      <div className="w-6 h-6">{getArrowIcon(dir)}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase mb-2 block">Energy Signature</label>
                <div className="grid grid-cols-4 gap-2">
                  {['blue', 'red', 'green', 'purple'].map(col => (
                    <button
                      key={col}
                      onClick={() => setActiveColor(col)}
                      className={cn(
                        "h-12 rounded border transition-all flex items-center justify-center",
                        activeColor === col ? "border-foreground ring-2 ring-foreground/20 scale-110 z-10" : "border-border hover:scale-105",
                        col === 'blue' && "bg-blue-500",
                        col === 'red' && "bg-red-500",
                        col === 'green' && "bg-green-500",
                        col === 'purple' && "bg-purple-500"
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border/50">
                <Button variant="outline" className="w-full text-destructive border-destructive/30 hover:bg-destructive/10 font-mono text-xs" onClick={() => setArrows([])}>
                  <Trash2 className="w-3 h-3 mr-2" /> CLEAR GRID
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Grid Area */}
        <div className="col-span-1 md:col-span-2 bg-card border border-border/50 rounded-xl p-8 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10" />
          
          <div className="relative z-10 p-4 bg-background/80 backdrop-blur rounded-2xl border border-primary/20 shadow-2xl">
            <div 
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${grid}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: grid * grid }).map((_, i) => {
                const x = i % grid;
                const z = Math.floor(i / grid);
                const arrow = arrows.find(a => a.x === x && a.z === z);
                
                return (
                  <button
                    key={i}
                    onClick={() => handleCellClick(x, z)}
                    className="w-12 h-12 sm:w-14 sm:h-14 bg-background border border-border/50 rounded hover:bg-white/10 flex items-center justify-center transition-colors relative overflow-hidden"
                  >
                    {arrow && (
                      <div className={cn("w-8 h-8", getColorClass(arrow.color))}>
                        {getArrowIcon(arrow.dir)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="mt-6 text-center text-xs font-mono text-muted-foreground">
            SELECT VECTOR AND ENERGY ABOVE. CLICK GRID TO PLACE. CLICK AGAIN TO REMOVE.
          </div>
        </div>

      </div>
    </div>
  );
}
