import type { BackgroundId, BoothFrame, OuterFrameId, Phase, Rect } from '../types';
import { MAX_FRAMES } from '../lib/geometry';

export interface BoothState {
  phase: Phase;
  frames: BoothFrame[];
  /** Pixel size of the camera view; the final image is composed at this size. */
  size: { w: number; h: number };
  /** When set, the capture stage only re-shoots this one frame. */
  retakeId: string | null;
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
  | { type: 'SET_PHOTO'; id: string; photo: HTMLCanvasElement }
  | { type: 'BEGIN_RETAKE'; id: string }
  | { type: 'FINISH_CAPTURE' }
  | { type: 'SET_HUE'; hue: number }
  | { type: 'SET_BACKGROUND'; background: BackgroundId }
  | { type: 'SET_OUTER_FRAME'; outerFrame: OuterFrameId }
  | { type: 'RESET' };

export const initialState: BoothState = {
  phase: 'landing',
  frames: [],
  size: { w: 1280, h: 720 },
  retakeId: null,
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
      return { ...state, phase: 'capture', size: action.size, retakeId: null };
    case 'SET_PHOTO':
      return {
        ...state,
        frames: state.frames.map((f) => (f.id === action.id ? { ...f, photo: action.photo } : f)),
      };
    case 'BEGIN_RETAKE':
      return { ...state, phase: 'capture', retakeId: action.id };
    case 'FINISH_CAPTURE':
      return { ...state, phase: 'review', retakeId: null };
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
