export interface SubtitleWord {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
  words?: SubtitleWord[];
}

export type SubtitleStylePresetId = 'box' | 'outline' | 'karaoke' | 'pop-in' | 'minimal';

export interface SubtitleStyle {
  presetId: SubtitleStylePresetId;
  fontFamily: string;
  fontSize: number;
  primaryColor: string;
  outlineColor: string;
  backColor: string;
  outlineWidth: number;
  marginV: number;
}
