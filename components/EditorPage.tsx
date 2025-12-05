
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Photo, FrameStyle, EditorMode } from '../types';
import { Frame } from './Frame';
import { X, Heart, MapPin, Calendar, Sparkles, Download, Trash2, Tag, Loader2, Save, ArrowLeft, Eye, Edit3, Image as ImageIcon, Check } from 'lucide-react';
import { generateImageCaption } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';

interface EditorPageProps {
  photos: Photo[];
  onUpdate: (updatedPhoto: Photo) => void;
  onAdd: (photo: Photo) => void;
  onDelete: (photoId: string) => void;
}

const formatDateForInput = (isoDateString: string) => {
  try {
    const d = new Date(isoDateString);
    const offset = d.getTimezoneOffset() * 60000; 
    return (new Date(d.getTime() - offset)).toISOString().slice(0, 16);
  } catch (e) {
    return "";
  }
};

export const EditorPage: React.FC<EditorPageProps> = ({ photos, onUpdate, onAdd, onDelete }) => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [mode, setMode] = useState<EditorMode>('edit');
  const [isGenerating, setIsGenerating] = useState(false);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (id === 'new') {
      const template = searchParams.get('template') as FrameStyle || FrameStyle.NONE;
      const newPhoto: Photo = {
        id: Math.random().toString(36).substr(2, 9),
        url: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?q=80&w=1000&auto=format&fit=crop',
        title: 'New Memory',
        caption: 'Click to upload your own photo or describe this memory.',
        date: new Date().toISOString(),
        tags: [],
        frameStyle: template,
        isFavorite: false,
        deleted: false
      };
      setPhoto(newPhoto);
      setIsNew(true);
    } else {
      const existing = photos.find(p => p.id === id);
      if (existing) {
        setPhoto(existing);
        setIsNew(false);
      } else {
        navigate('/gallery');
      }
    }
  }, [id, photos, navigate, searchParams]);

  const handleSave = () => {
    if (!photo) return;
    if (isNew) {
      onAdd(photo);
    } else {
      onUpdate(photo);
    }
    navigate('/gallery');
  };

  const handleDelete = () => {
    if (photo && confirm('Are you sure you want to delete this memory?')) {
      if (!isNew) onDelete(photo.id);
      navigate('/gallery');
    }
  };

  const handleMagicCaption = async () => {
    if (!photo || !photo.url.startsWith('data:')) {
      alert("Magic Caption is only available for your uploaded photos (base64 data) in this demo.");
      return;
    }

    setIsGenerating(true);
    try {
      const base64Data = photo.url.split(',')[1];
      const mimeType = photo.url.substring(photo.url.indexOf(':') + 1, photo.url.indexOf(';'));
      const result = await generateImageCaption(base64Data, mimeType);
      setPhoto({
        ...photo,
        title: result.title,
        caption: result.caption,
        tags: [...new Set([...photo.tags, ...result.tags])]
      });
    } catch (err) {
      console.error(err);
      alert("Failed to generate caption.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && photo) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto({ ...photo, url: reader.result as string, title: file.name.split('.')[0] });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!photo) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-gold" /></div>;

  return (
    <div className="min-h-screen bg-paper dark:bg-dark-paper flex flex-col h-screen overflow-hidden">
      <header className="h-16 border-b border-stone-200 dark:border-white/10 flex items-center justify-between px-6 bg-white dark:bg-dark-surface z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-stone-100 dark:hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="text-charcoal dark:text-white" size={20} />
          </button>
          <h1 className="font-serif font-bold text-lg text-charcoal dark:text-white">
            {isNew ? 'Create New Memory' : 'Edit Memory'}
          </h1>
        </div>

        <div className="bg-stone-100 dark:bg-white/5 p-1 rounded-lg flex items-center gap-1 border border-stone-200 dark:border-white/10">
          <button 
            onClick={() => setMode('edit')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${mode === 'edit' ? 'bg-white dark:bg-white/10 shadow-sm text-maroon dark:text-gold' : 'text-charcoal/50 dark:text-white/50 hover:text-charcoal dark:hover:text-white'}`}
          >
            <Edit3 size={14} /> Edit
          </button>
          <button 
            onClick={() => setMode('view')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${mode === 'view' ? 'bg-white dark:bg-white/10 shadow-sm text-maroon dark:text-gold' : 'text-charcoal/50 dark:text-white/50 hover:text-charcoal dark:hover:text-white'}`}
          >
            <Eye size={14} /> View
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleDelete} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors" title="Delete">
            <Trash2 size={20} />
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-maroon dark:bg-gold text-white dark:text-maroon rounded-full font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2 shadow-lg"
          >
            <Save size={16} /> Save
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        <div className={`flex-1 bg-stone-100/50 dark:bg-black/40 relative flex items-center justify-center p-8 transition-all duration-500 ${mode === 'edit' ? 'mr-[400px]' : ''}`}>
           <div className="absolute inset-0 opacity-5 dark:opacity-10 bg-[radial-gradient(#2E2E2E_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
           
           <motion.div 
             layout
             className={`relative transition-all duration-500 ${mode === 'view' ? 'scale-110' : 'scale-100'} max-h-[80vh] max-w-[80%]`}
           >
             <Frame src={photo.url} alt={photo.title} style={photo.frameStyle} className="shadow-2xl" />
             {mode === 'view' && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="absolute -bottom-24 left-0 right-0 text-center">
                  <h2 className="font-serif text-3xl font-bold text-charcoal dark:text-white text-shadow-md">{photo.title}</h2>
                  <p className="text-charcoal/60 dark:text-white/60 mt-1 italic">{photo.caption}</p>
                </motion.div>
             )}
           </motion.div>
        </div>

        <AnimatePresence>
          {mode === 'edit' && (
            <motion.aside 
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-[400px] bg-white dark:bg-dark-surface border-l border-stone-200 dark:border-white/10 z-10 overflow-y-auto custom-scrollbar shadow-2xl"
            >
              <div className="p-6 space-y-8">
                <div className="relative group cursor-pointer">
                  <div className="absolute inset-0 border-2 border-dashed border-stone-300 dark:border-white/20 rounded-xl group-hover:border-gold transition-colors pointer-events-none"></div>
                  <div className="p-8 bg-stone-50 dark:bg-white/5 rounded-xl text-center transition-colors group-hover:bg-gold/5">
                     <div className="mb-3 text-charcoal/40 dark:text-white/40 group-hover:text-gold transition-colors"><ImageIcon className="mx-auto" size={32} /></div>
                     <span className="block text-xs font-bold uppercase tracking-widest text-charcoal/60 dark:text-white/60 mb-1 group-hover:text-charcoal dark:group-hover:text-white">Change Photo</span>
                     <span className="block text-[10px] text-charcoal/40 dark:text-white/40">Drag & drop or click to upload</span>
                  </div>
                   <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40 mb-2">Title</label>
                    <input type="text" value={photo.title} onChange={(e) => setPhoto({ ...photo, title: e.target.value })} className="w-full text-xl font-serif font-bold text-maroon dark:text-gold bg-transparent border-b border-stone-200 dark:border-white/10 focus:border-gold outline-none pb-2 transition-colors placeholder-maroon/20" placeholder="Title..." />
                  </div>
                  <div className="relative">
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40 mb-2">Caption</label>
                    <textarea value={photo.caption} onChange={(e) => setPhoto({ ...photo, caption: e.target.value })} className="w-full text-sm bg-stone-50 dark:bg-black/20 rounded-xl p-4 pr-10 border-none resize-none focus:ring-2 focus:ring-gold/30 outline-none text-charcoal dark:text-white" rows={4} placeholder="Write a caption..." />
                    <button onClick={handleMagicCaption} disabled={isGenerating} className="absolute bottom-3 right-3 p-1.5 bg-white dark:bg-charcoal text-gold rounded-lg shadow-sm border border-stone-200 dark:border-white/10 hover:scale-105 transition-transform disabled:opacity-50">{isGenerating ? <Loader2 size={14} className="animate-spin"/> : <Sparkles size={14} />}</button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-stone-50 dark:bg-white/5 rounded-xl border border-stone-100 dark:border-white/5"><Calendar size={18} className="text-gold"/><input type="datetime-local" value={formatDateForInput(photo.date)} onChange={(e) => setPhoto({ ...photo, date: new Date(e.target.value).toISOString() })} className="bg-transparent border-none p-0 text-sm font-medium w-full focus:ring-0 text-charcoal dark:text-white [color-scheme:light] dark:[color-scheme:dark]" /></div>
                  <div className="flex items-center gap-3 p-3 bg-stone-50 dark:bg-white/5 rounded-xl border border-stone-100 dark:border-white/5"><MapPin size={18} className="text-gold"/><input type="text" value={photo.location || ''} onChange={(e) => setPhoto({ ...photo, location: e.target.value })} placeholder="Add location..." className="bg-transparent border-none p-0 text-sm font-medium w-full focus:ring-0 text-charcoal dark:text-white placeholder-charcoal/40" /></div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40 mb-3">Frame Style</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.values(FrameStyle).map((style) => (
                      <button key={style} onClick={() => setPhoto({ ...photo, frameStyle: style })} className={`text-xs p-2 rounded-lg border transition-all ${photo.frameStyle === style ? 'border-maroon dark:border-gold bg-maroon/5 dark:bg-gold/10 text-maroon dark:text-gold font-bold' : 'border-stone-200 dark:border-white/10 text-charcoal/60 dark:text-white/60 hover:bg-stone-50 dark:hover:bg-white/5'}`}>{style.replace('-', ' ')}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40 mb-3 flex items-center gap-2"><Tag size={12} /> Tags</h4>
                  <div className="flex flex-wrap gap-2">{photo.tags.map((tag, i) => (<span key={i} className="px-3 py-1 bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-full text-xs text-charcoal/70 dark:text-white/70">#{tag}</span>))}<button className="px-3 py-1 border border-dashed border-stone-300 dark:border-white/20 rounded-full text-xs text-charcoal/40 dark:text-white/40 hover:text-gold hover:border-gold transition-colors">+ Add</button></div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
