
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  joinedDate?: string;
  hiddenImagesPassword?: string; // Password for hidden images page
}

export enum FrameStyle {
  NONE = 'none',
  SIMPLE_WHITE = 'simple-white',
  POLAROID = 'polaroid',
  MATTE_BLACK = 'matte-black',
  GOLD_ELEGANCE = 'gold-elegance',
  WOODEN = 'wooden',
}

export type EditorMode = 'edit' | 'view';

export interface Photo {
  id: string;
  url: string;
  title: string;
  caption: string;
  date: string;
  location?: string;
  tags: string[];
  frameStyle: FrameStyle;
  isFavorite: boolean;
  width?: number;
  height?: number;
  deleted?: boolean;
  deletedAt?: string; // Timestamp for when it was moved to trash
  hidden?: boolean; // Whether the image is hidden
}

export interface Album {
  id: string;
  title: string;
  description: string;
  coverPhotoId?: string;
  theme?: string;
  privacy?: 'private' | 'shared';
  tags?: string[];
  eventDate?: string;
  location?: string;
  photoIds: string[];
  createdAt?: string;
}

export interface AppState {
  user: User | null;
  photos: Photo[];
  albums: Album[];
  view: 'gallery' | 'albums' | 'favorites' | 'profile';
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export type SortOption = 'newest' | 'oldest' | 'az';

export interface Feature {
  icon: any;
  title: string;
  description: string;
}