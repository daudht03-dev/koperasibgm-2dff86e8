 import { useEffect, useState } from "react";
 import { useRegisterSW } from "virtual:pwa-register/react";
 import { Button } from "@/components/ui/button";
 import { RefreshCw, X } from "lucide-react";
 import { toast } from "sonner";
 import { shouldRegisterAppWorker, removeStaleAppWorkers } from '@/lib/pwa-environment';
 
 const RegisteredPWAUpdatePrompt = () => {
   const [showPrompt, setShowPrompt] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
 
   const {
     needRefresh: [needRefresh, setNeedRefresh],
     updateServiceWorker,
   } = useRegisterSW({
     onRegistered(registration) {
       console.log("SW Registered:", registration);
       
      // Check for updates every 30 seconds for faster detection
       if (registration) {
        // Immediate check on registration
        registration.update();
        
         setInterval(() => {
           registration.update();
        }, 30 * 1000);
       }
     },
     onRegisterError(error) {
       console.error("SW registration error:", error);
     },
   });
 
   useEffect(() => {
     if (needRefresh) {
       setShowPrompt(true);
       // Also show a toast notification
       toast.info("Versi baru tersedia!", {
         description: "Klik untuk memperbarui aplikasi",
        duration: 15000,
         action: {
           label: "Update",
           onClick: () => handleUpdate(),
         },
       });
     }
   }, [needRefresh]);
 
  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      await updateServiceWorker(true);
      // Clear all caches before reload to ensure fresh content
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      // Force reload after cache clear
      setTimeout(() => {
        window.location.reload();
      }, 300);
    } catch (error) {
      console.error("Failed to update:", error);
      setIsUpdating(false);
      // Fallback: clear caches and reload anyway
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      window.location.reload();
    }
   };
 
   const handleClose = () => {
     setShowPrompt(false);
     setNeedRefresh(false);
   };
 
   if (!showPrompt) return null;
 
   return (
     <div className="fixed bottom-4 left-4 right-4 z-[9998] md:left-auto md:right-4 md:w-96 animate-slide-up">
       <div className="bg-card border border-border rounded-xl shadow-2xl p-4 space-y-3">
         <div className="flex items-start justify-between gap-3">
           <div className="flex items-center gap-3">
             <div className="bg-primary/10 p-2 rounded-lg">
              <RefreshCw className={`h-5 w-5 text-primary ${isUpdating ? 'animate-spin' : ''}`} />
             </div>
             <div>
               <h4 className="font-semibold text-foreground text-sm">
                {isUpdating ? 'Memperbarui...' : 'Pembaruan Tersedia'}
               </h4>
               <p className="text-xs text-muted-foreground">
                {isUpdating ? 'Mohon tunggu sebentar' : 'Versi baru aplikasi siap diinstal'}
               </p>
             </div>
           </div>
          {!isUpdating && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleClose}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
         </div>
 
         <div className="flex gap-2">
          {!isUpdating && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleClose}
            >
              Nanti
            </Button>
          )}
           <Button
             size="sm"
            className={`${isUpdating ? 'w-full' : 'flex-1'} bg-gradient-organic shadow-organic`}
             onClick={handleUpdate}
            disabled={isUpdating}
           >
            <RefreshCw className={`h-4 w-4 mr-2 ${isUpdating ? 'animate-spin' : ''}`} />
            {isUpdating ? 'Memperbarui...' : 'Update Sekarang'}
           </Button>
         </div>
       </div>
     </div>
   );
 };
 
 const PWAUpdatePrompt = () => {
   const enabled = shouldRegisterAppWorker({
     production: import.meta.env.PROD,
     hostname: window.location.hostname,
     framed: window.self !== window.top,
     search: window.location.search,
   });
   useEffect(() => {
     if (!enabled) {
       void removeStaleAppWorkers().catch(error => console.error('Pembersihan versi pratinjau gagal:', error));
     }
   }, [enabled]);
   return enabled ? <RegisteredPWAUpdatePrompt /> : null;
 };

 export default PWAUpdatePrompt;