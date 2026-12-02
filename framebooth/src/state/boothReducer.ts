import type { BackgroundId, BoothFrame, OuterFrameId, Phase, Rect } from '../types';
import { MAX_FRAMES } from '../lib/geometry';

export interface BoothState {
  phase: Phase;
  frames: BoothFrame[];
  /** Full camera-view photo rendered beneath the individually drawn frames. */
  backgroundPhoto: HTMLCanvasElement | null;
  backgroundPhotoEnabled: boolean;
  /** Pixel size of the camera view; the final image is composed at this size. */
  size: { w: number; h: number };
  /** When set, the capture stage only re-shoots this one frame. */
  retakeId: string | null;
  /** When true, the capture stage only re-shoots the full-view background photo. */
  retakeBackground: boolean;
  hue: number;
  background: BackgroundId;
  outerFrame: OuterFrameId;
}

export type BoothAction =
  | { type: 'START' }
  | { type: 'READY' }
  | { type: 'ADD_FRAME'; frame: { id: string; rect: Rect; photo: null } }
  | { type: 'UNDO_FRAME' }
  | { type: 'CLEAR_FRAMES' }
  | { type: 'FINISH_DRAWING'; size: { w: number; h: number } }
  | { type: 'SET_BACKGROUND_PHOTO'; photo: HTMLCanvasElement }
  | { type: 'SET_BACKGROUND_PHOTO_ENABLED'; enabled: boolean }
  | { type: 'SET_PHOTO'; id: string; photo: HTMLCanvasElement }
  | { type: 'BEGIN_RETAKE'; id: string }
  | { type: 'BEGIN_BACKGROUND_RETAKE' }
  | { type: 'FINISH_CAPTURE' }
  | { type: 'SET_HUE'; hue: number }
  | { type: 'SET_BACKGROUND'; background: BackgroundId }
  | { type: 'SET_OUTER_FRAME'; outerFrame: OuterFrameId }
  | { type: 'RESET' };

export const initialState: BoothState = {
  phase: 'landing',
  frames: [],
  backgroundPhoto: null,
  backgroundPhotoEnabled: true,
  size: { w: 1280, h: 720 },
  retakeId: null,
  retakeBackground: false,
  hue: 0,
  background: 'paper',
  outerFrame: 'polaroid',
};

export function boothReducer(state: BoothState, action: BoothAction): BoothState {
  switch (action.type) {
    case 'START':
      return { ...initialState, phase: 'loading' };
    case 'READY':
      return { ...state, phase: 'draw' };
    case 'ADD_FRAME':
      if (state.frames.length >= MAX_FRAMES) return state;
      return { ...state, frames: [...state.frames, action.frame] };
    case 'UNDO_FRAME':
      return { ...state, frames: state.frames.slice(0, -1) };
    case 'CLEAR_FRAMES':
      return { ...state, frames: [] };
    case 'FINISH_DRAWING':
      if (state.frames.length === 0) return state;
      return { ...state, phase: 'capture', size: action.size, retakeId: null, retakeBackground: false };
    case 'SET_BACKGROUND_PHOTO':
      return { ...state, backgroundPhoto: action.photo };
    case 'SET_BACKGROUND_PHOTO_ENABLED':
      return { ...state, backgroundPhotoEnabled: action.enabled };
    case 'SET_PHOTO':
      return {
        ...state,
        frames: state.frames.map((f) => (f.id === action.id ? { ...f, photo: action.photo } : f)),
      };
    case 'BEGIN_RETAKE':
      return { ...state, phase: 'capture', retakeId: action.id, retakeBackground: false };
    case 'BEGIN_BACKGROUND_RETAKE':
      return { ...state, phase: 'capture', retakeId: null, retakeBackground: true };
    case 'FINISH_CAPTURE':
      return { ...state, phase: 'review', retakeId: null, retakeBackground: false };
    case 'SET_HUE':
      return { ...state, hue: action.hue };
    case 'SET_BACKGROUND':
      return { ...state, background: action.background };
    case 'SET_OUTER_FRAME':
      return { ...state, outerFrame: action.outerFrame };
    case 'RESET':
      return initialState;
  }
}
