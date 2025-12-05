import React from 'react';
import { FrameStyle } from '../types';
import { motion } from 'framer-motion';

interface FrameProps {
  src: string;
  alt: string;
  style: FrameStyle;
  className?: string;
  onClick?: () => void;
}

export const Frame: React.FC<FrameProps> = ({ src, alt, style, className = '', onClick }) => {
  
  const baseImageClass = "object-cover w-full h-full transition-transform duration-700 ease-in-out group-hover:scale-105";

  const renderFrameContent = () => {
    switch (style) {
      case FrameStyle.POLAROID:
        return (
          <div className="bg-white p-3 pb-10 shadow-xl relative group">
             {/* Tape effect */}
             <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-white/30 backdrop-blur-sm border border-white/40 rotate-1 z-10 opacity-60 shadow-sm"></div>
            <div className="aspect-square overflow-hidden bg-gray-100 mb-3 filter contrast-110 brightness-105 border border-gray-100">
              <img src={src} alt={alt} className={baseImageClass} />
            </div>
            <div className="text-center font-serif text-charcoal/80 text-sm italic opacity-80">
              {alt}
            </div>
          </div>
        );
      
      case FrameStyle.SIMPLE_WHITE:
        return (
          <div className="bg-white p-5 shadow-2xl group border border-gray-100 dark:border-gray-800">
            <div className="overflow-hidden h-full shadow-inner-light border-[0.5px] border-gray-200">
               <img src={src} alt={alt} className={baseImageClass} />
            </div>
          </div>
        );

      case FrameStyle.MATTE_BLACK:
        return (
          <div className="bg-neutral-900 p-8 shadow-2xl group relative border border-gray-800">
             <div className="absolute inset-0 border-[1px] border-white/5 pointer-events-none"></div>
            <div className="border-[12px] border-white dark:border-[#222] overflow-hidden shadow-2xl transition-colors">
               <img src={src} alt={alt} className={baseImageClass} />
            </div>
          </div>
        );

      case FrameStyle.GOLD_ELEGANCE:
        return (
          <div className="relative p-1 bg-gradient-to-br from-yellow-200 via-yellow-600 to-yellow-700 shadow-2xl rounded-sm group overflow-hidden">
             {/* Metallic shine effect */}
             <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent w-[200%] translate-x-[-100%] group-hover:animate-shine z-20 pointer-events-none"></div>
             <div className="bg-paper dark:bg-black p-4 h-full relative transition-colors">
                <div className="absolute inset-0 border border-yellow-500/20 m-1"></div>
                <div className="border-[3px] border-double border-gold/40 h-full overflow-hidden shadow-lg">
                  <img src={src} alt={alt} className={baseImageClass} />
                </div>
             </div>
          </div>
        );
        
      case FrameStyle.WOODEN:
        return (
           <div className="p-5 bg-[#5D4037] shadow-2xl rounded-sm relative overflow-hidden group border-b-4 border-r-4 border-[#3E2723]">
              <div className="absolute inset-0 opacity-40 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] mix-blend-overlay"></div>
              {/* Inner bezel */}
              <div className="bg-[#D7CCC8] p-2 relative z-10 h-full shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]">
                 <div className="h-full overflow-hidden border border-[#8D6E63] shadow-inner">
                    <img src={src} alt={alt} className={baseImageClass} />
                 </div>
              </div>
           </div>
        );

      case FrameStyle.NONE:
      default:
        return (
          <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow group h-full bg-white dark:bg-white/5 p-1 border border-transparent dark:border-white/10">
            <div className="w-full h-full overflow-hidden rounded-lg relative">
                <img src={src} alt={alt} className={baseImageClass} />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4 bg-gradient-to-t from-black/60 to-transparent">
                <span className="text-white text-sm font-medium drop-shadow-md truncate w-full">{alt}</span>
                </div>
            </div>
          </div>
        );
    }
  };

  return (
    <motion.div 
      className={`cursor-pointer h-full relative ${className}`}
      onClick={onClick}
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {renderFrameContent()}
    </motion.div>
  );
};