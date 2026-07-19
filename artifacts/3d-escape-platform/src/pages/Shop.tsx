import { useState } from 'react';
import { useGetShopItems, useGetInventory, useBuyShopItem, useEquipItem, useOpenBox } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { ShoppingCart, PackageOpen, Check, Coins } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

export default function Shop() {
  const { user } = useAuth();
  const { data: items } = useGetShopItems();
  const { data: inventory } = useGetInventory();
  const buyItem = useBuyShopItem();
  const equipItem = useEquipItem();
  const openBox = useOpenBox();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [openingBox, setOpeningBox] = useState(false);
  const [boxResult, setBoxResult] = useState<any>(null);

  const invalidateData = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/shop'] });
    queryClient.invalidateQueries({ queryKey: ['/api/shop/inventory'] });
    queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
  };

  const handleBuy = (itemId: string, price: number) => {
    if ((user?.coins || 0) < price) {
      toast({ title: 'Insufficient Coins', variant: 'destructive' });
      return;
    }
    buyItem.mutate({ data: { itemId } }, {
      onSuccess: () => {
        toast({ title: 'Purchase Successful' });
        invalidateData();
      },
      onError: (err) => toast({ title: 'Purchase Failed', description: err.data?.error || err.message, variant: 'destructive' })
    });
  };

  const handleEquip = (itemId: string, itemType: 'skin' | 'map') => {
    equipItem.mutate({ data: { itemId, itemType } }, {
      onSuccess: () => {
        invalidateData();
      }
    });
  };

  const handleOpenBox = () => {
    if ((user?.boxes || 0) <= 0) {
      toast({ title: 'No boxes left!', variant: 'destructive' });
      return;
    }
    setOpeningBox(true);
    setBoxResult(null);

    // Simulate animation delay
    setTimeout(() => {
      openBox.mutate(undefined, {
        onSuccess: (res) => {
          setBoxResult(res.item);
          invalidateData();
        },
        onError: (err) => {
          setOpeningBox(false);
          toast({ title: 'Error opening box', description: err.data?.error || err.message, variant: 'destructive' });
        }
      });
    }, 2000);
  };

  const renderItemCard = (item: any) => {
    const isOwned = item.type === 'skin' ? inventory?.ownedSkins.includes(item.id) : inventory?.ownedMaps.includes(item.id);
    const isEquipped = item.type === 'skin' ? inventory?.equippedSkin === item.id : inventory?.equippedMap === item.id;

    return (
      <div key={item.id} className="bg-card border border-border/50 rounded-xl overflow-hidden flex flex-col group relative">
        {item.isPremiumOnly && (
          <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-1 rounded font-mono z-10">
            PREMIUM
          </div>
        )}
        <div className="h-40 bg-background/50 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card z-0" />
          <span className="relative z-10 filter drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{item.emoji}</span>
        </div>
        <div className="p-4 flex-1 flex flex-col relative z-10 bg-card">
          <h3 className="font-bold font-mono text-lg mb-1">{item.name}</h3>
          <p className="text-xs text-muted-foreground flex-1 mb-4">{item.description}</p>
          
          {isEquipped ? (
            <Button disabled className="w-full bg-primary/20 text-primary border border-primary/50 font-mono tracking-widest">
              <Check className="w-4 h-4 mr-2" /> EQUIPPED
            </Button>
          ) : isOwned ? (
            <Button 
              variant="outline" 
              className="w-full font-mono tracking-widest"
              onClick={() => handleEquip(item.id, item.type)}
            >
              EQUIP
            </Button>
          ) : (
            <Button 
              className="w-full font-mono tracking-widest bg-white text-black hover:bg-gray-200 group-hover:glow-primary"
              onClick={() => handleBuy(item.id, item.price)}
            >
              <Coins className="w-4 h-4 mr-2" /> {item.price}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="flex-1 w-full">
          <Tabs defaultValue="skins" className="w-full">
            <div className="flex items-center justify-between mb-6">
              <TabsList className="bg-card border border-border/50">
                <TabsTrigger value="skins" className="font-mono tracking-widest">SKINS</TabsTrigger>
                <TabsTrigger value="maps" className="font-mono tracking-widest">MAPS</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="skins" className="mt-0 outline-none">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {items?.filter(i => i.type === 'skin').map(renderItemCard)}
              </div>
            </TabsContent>

            <TabsContent value="maps" className="mt-0 outline-none">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {items?.filter(i => i.type === 'map').map(renderItemCard)}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Loot Box Section */}
        <div className="w-full md:w-80 shrink-0">
          <div className="cyber-panel bg-card border border-border/50 rounded-2xl p-6 text-center sticky top-24">
            <h2 className="font-mono text-xl tracking-widest font-bold mb-2">MYSTERY BOX</h2>
            <p className="text-sm text-muted-foreground mb-6">Contains random skins and maps. Guaranteed rare items.</p>
            
            <div className="relative h-48 mb-6 flex items-center justify-center perspective-1000">
              <AnimatePresence mode="wait">
                {openingBox && !boxResult ? (
                  <motion.div
                    key="animating"
                    animate={{ 
                      rotateY: [0, 360, 720],
                      scale: [1, 1.2, 0.8, 1.1]
                    }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                    className="text-8xl filter drop-shadow-[0_0_30px_hsl(var(--primary))]"
                  >
                    📦
                  </motion.div>
                ) : boxResult ? (
                  <motion.div
                    key="result"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="text-8xl mb-4 filter drop-shadow-[0_0_20px_hsl(var(--accent))]">
                      {boxResult.emoji}
                    </div>
                    <div className="font-bold font-mono text-lg text-accent">{boxResult.name}</div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-8xl cursor-pointer hover:scale-105 transition-transform"
                    onClick={handleOpenBox}
                  >
                    📦
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-2 mb-4 font-mono">
              <span className="text-muted-foreground text-sm">YOU HAVE:</span>
              <span className="font-bold text-blue-400 text-lg">{user?.boxes || 0}</span>
            </div>

            <Button 
              onClick={handleOpenBox}
              disabled={openingBox || (user?.boxes || 0) <= 0}
              className="w-full h-12 font-bold tracking-widest font-mono bg-blue-600 hover:bg-blue-500 text-white"
            >
              <PackageOpen className="w-5 h-5 mr-2" />
              {openingBox ? 'DECRYPTING...' : boxResult ? 'OPEN ANOTHER' : 'OPEN BOX'}
            </Button>
            
            {boxResult && (
              <Button 
                variant="ghost" 
                className="w-full mt-2 font-mono text-xs"
                onClick={() => { setBoxResult(null); setOpeningBox(false); }}
              >
                RESET SCANNER
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
