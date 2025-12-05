import React, { useState, useEffect } from 'react';
import { Photo, FrameStyle } from '../types';
import { Frame } from './Frame';
import { X, Heart, MapPin, Calendar, Sparkles, Share2, Trash2, Tag, Loader2, Download, Clock, Check } from 'lucide-react';
import { generateImageCaption } from '../services/geminiService';
import { motion } from 'framer-motion';

interface PhotoModalProps {
  photo: Photo;
  onClose: () => void;
  onUpdate: (updatedPhoto: Photo) => void;
  onDelete: (photoId: string) => void;
}

// Helper to format Date object to "YYYY-MM-DDTHH:mm" for input type="datetime-local"
const formatDateForInput = (isoDateString: string) => {
  try {
    const d = new Date(isoDateString);
    // Adjust for timezone offset to display local time correctly in input
    const offset = d.getTimezoneOffset() * 60000; 
    const localISOTime = (new Date(d.getTime() - offset)).toISOString().slice(0, 16);
    return localISOTime;
  } catch (e) {
    return "";
  }
};

export const PhotoModal: React.FC<PhotoModalProps> = ({ photo, onClose, onUpdate, onDelete }) => {
  const [editedPhoto, setEditedPhoto] = useState<Photo>(photo);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setEditedPhoto(photo);
  }, [photo]);

  const handleFrameChange = (style: FrameStyle) => {
    const updated = { ...editedPhoto, frameStyle: style };
    setEditedPhoto(updated);
    onUpdate(updated);
  };

  const toggleFavorite = () => {
    const updated = { ...editedPhoto, isFavorite: !editedPhoto.isFavorite };
    setEditedPhoto(updated);
    onUpdate(updated);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const updated = { ...editedPhoto, date: new Date(e.target.value).toISOString() };
    setEditedPhoto(updated);
    onUpdate(updated);
  };

  const handleMagicCaption = async () => {
    if (!editedPhoto.url.startsWith('data:')) {
      alert("Magic Caption is only available for your uploaded photos in this demo (needs Base64 data).");
      return;
    }

    setIsGenerating(true);
    try {
      const base64Data = editedPhoto.url.split(',')[1];
      const mimeType = editedPhoto.url.substring(editedPhoto.url.indexOf(':') + 1, editedPhoto.url.indexOf(';'));
      
      const result = await generateImageCaption(base64Data, mimeType);
      
      const updated = {
        ...editedPhoto,
        title: result.title,
        caption: result.caption,
        tags: [...new Set([...editedPhoto.tags, ...result.tags])]
      };
      setEditedPhoto(updated);
      onUpdate(updated);
    } catch (err) {
      console.error(err);
      alert("Failed to generate caption. Please check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="bg-paper dark:bg-dark-paper w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10 border border-stone/50 dark:border-white/10"
      >
        
        {/* Close Button */}
        <motion.button 
          whileHover={{ rotate: 90, scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          className="absolute top-4 left-4 z-20 p-2 bg-black/40 hover:bg-black/60 rounded-full text-white backdrop-blur-md transition-colors"
        >
          <X size={20} />
        </motion.button>

        {/* Left: Image Canvas */}
        <div className="flex-1 bg-stone/50 dark:bg-black/40 relative flex items-center justify-center p-8 overflow-hidden group">
           {/* Subtle background pattern */}
           <div className="absolute inset-0 opacity-5 dark:opacity-10 bg-[radial-gradient(#2E2E2E_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
           
           <div className="relative max-w-full max-h-full transition-all duration-500">
             <Frame 
               src={editedPhoto.url} 
               alt={editedPhoto.title} 
               style={editedPhoto.frameStyle}
               className="shadow-2xl max-h-[75vh]" 
             />
           </div>
        </div>

        {/* Right: Controls & Details */}
        <div className="w-full md:w-[420px] bg-white dark:bg-dark-surface border-l border-stone/50 dark:border-white/10 flex flex-col h-full overflow-y-auto custom-scrollbar">
          
          {/* Header Section */}
          <div className="p-6 border-b border-stone/50 dark:border-white/10 bg-white dark:bg-dark-surface sticky top-0 z-10">
            <div className="flex justify-between items-start mb-2 gap-2">
              <input 
                type="text" 
                value={editedPhoto.title}
                onChange={(e) => {
                  const updated = { ...editedPhoto, title: e.target.value };
                  setEditedPhoto(updated);
                  onUpdate(updated);
                }}
                className="text-2xl font-serif font-bold text-maroon dark:text-gold bg-transparent border-none focus:ring-0 p-0 w-full placeholder-maroon/30 dark:placeholder-white/30"
                placeholder="Add a title..."
              />
              <motion.button 
                whileTap={{ scale: 0.8 }}
                onClick={toggleFavorite} 
                className={`p-2 rounded-full transition-colors ${editedPhoto.isFavorite ? 'text-red-500 bg-red-50 dark:bg-red-900/20' : 'text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-400'}`}
              >
                <Heart size={24} fill={editedPhoto.isFavorite ? "currentColor" : "none"} />
              </motion.button>
            </div>

            <div className="relative mt-4">
              <textarea 
                value={editedPhoto.caption}
                onChange={(e) => {
                  const updated = { ...editedPhoto, caption: e.target.value };
                  setEditedPhoto(updated);
                  onUpdate(updated);
                }}
                className="w-full text-charcoal/80 dark:text-white/80 text-sm bg-stone/40 dark:bg-black/20 rounded-xl p-4 pr-10 focus:bg-white dark:focus:bg-black/40 focus:ring-2 focus:ring-gold/30 border-none resize-none transition-all"
                rows={3}
                placeholder="Write a caption..."
              />
              <button 
                onClick={handleMagicCaption}
                disabled={isGenerating}
                className="absolute bottom-3 right-3 p-2 text-xs bg-white dark:bg-charcoal text-gold hover:text-maroon dark:hover:text-gold-light shadow-sm border border-stone dark:border-white/10 rounded-lg flex items-center gap-1 transition-all disabled:opacity-50 hover:shadow-md"
                title="Generate with AI"
              >
                {isGenerating ? <Loader2 size={14} className="animate-spin"/> : <Sparkles size={14} />}
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="p-6 space-y-8 flex-1">
            
            {/* Info Block (Date & Location) */}
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-3 text-charcoal/60 dark:text-white/60 bg-stone/20 dark:bg-white/5 p-3 rounded-xl">
                 <Calendar size={18} className="text-gold"/>
                 <div className="flex-1">
                    <label className="block text-[10px] uppercase font-bold tracking-wider opacity-70">Date & Time</label>
                    <input 
                      type="datetime-local"
                      value={formatDateForInput(editedPhoto.date)}
                      onChange={handleDateChange}
                      className="bg-transparent border-none p-0 text-sm font-medium w-full focus:ring-0 text-charcoal dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
                    />
                 </div>
              </div>

              <div className="flex items-center gap-3 text-charcoal/60 dark:text-white/60 bg-stone/20 dark:bg-white/5 p-3 rounded-xl">
                 <MapPin size={18} className="text-gold"/>
                 <div className="flex-1">
                    <label className="block text-[10px] uppercase font-bold tracking-wider opacity-70">Location</label>
                    <input 
                      className="text-sm font-medium bg-transparent border-none p-0 w-full focus:ring-0 text-charcoal dark:text-white" 
                      value={editedPhoto.location || ''}
                      placeholder="Add location"
                      onChange={(e) => {
                         const updated = { ...editedPhoto, location: e.target.value };
                         setEditedPhoto(updated);
                         onUpdate(updated);
                      }}
                    />
                 </div>
              </div>
            </div>

            {/* Visual Frame Picker (Canva Style) */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40 mb-3 flex items-center gap-2">
                <div className="w-1 h-4 bg-gold rounded-full"></div> Choose Template
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.values(FrameStyle).map((style) => (
                  <div 
                    key={style}
                    onClick={() => handleFrameChange(style)}
                    className={`cursor-pointer rounded-lg transition-all relative group overflow-hidden ${
                      editedPhoto.frameStyle === style 
                      ? 'ring-2 ring-maroon dark:ring-gold scale-[1.02] shadow-md' 
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                    }`}
                  >
                     <div className="aspect-square w-full pointer-events-none">
                        {/* Live Preview of the actual photo in the frame */}
                        <Frame 
                          src={editedPhoto.url} 
                          alt={style} 
                          style={style} 
                          className="w-full h-full"
                        />
                     </div>
                     <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-1 backdrop-blur-sm truncate px-1">
                        {style.replace('-', ' ')}
                     </div>
                     {editedPhoto.frameStyle === style && (
                        <div className="absolute top-2 right-2 bg-maroon dark:bg-gold text-white dark:text-maroon rounded-full p-1 shadow-sm z-20">
                           <Check size={12} strokeWidth={3} />
                        </div>
                     )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40 mb-3 flex items-center gap-2">
                 <Tag size={12} /> Tags
              </h4>
              <div className="flex flex-wrap gap-2">
                {editedPhoto.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-white dark:bg-white/5 border border-stone dark:border-white/10 hover:border-gold rounded-full text-xs text-charcoal/70 dark:text-white/70 transition-colors cursor-default">
                    #{tag}
                  </span>
                ))}
                <button className="px-3 py-1 border border-dashed border-stone dark:border-white/20 rounded-full text-xs text-charcoal/40 dark:text-white/40 hover:text-gold hover:border-gold transition-colors">
                  + Add
                </button>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-6 border-t border-stone dark:border-white/10 bg-stone/10 dark:bg-black/20 grid grid-cols-2 gap-3">
             <button 
               className="py-2.5 px-4 flex items-center justify-center gap-2 bg-white dark:bg-white/5 border border-stone dark:border-white/10 rounded-xl text-charcoal/70 dark:text-white/70 hover:bg-paper dark:hover:bg-white/10 hover:text-maroon dark:hover:text-gold hover:border-maroon/30 transition-all font-medium text-sm"
               onClick={() => window.open(editedPhoto.url, '_blank')}
             >
               <Download size={16} /> Download
             </button>
             <button 
                onClick={() => {
                  if(confirm('Are you sure you want to delete this memory?')) {
                    onDelete(photo.id);
                    onClose();
                  }
                }}
                className="py-2.5 px-4 flex items-center justify-center gap-2 bg-white dark:bg-white/5 border border-stone dark:border-white/10 rounded-xl text-charcoal/70 dark:text-white/70 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 hover:border-red-200 transition-all font-medium text-sm"
              >
               <Trash2 size={16} /> Delete
             </button>
          </div>

        </div>
      </motion.div>
    </div>
  );
};