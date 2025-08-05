
export type User = {
  id: string;
  name: string;
};

export type Line = {
  id: string;
  text: string;
  userId: string;
  timestamp: string;
};

export type Novel = Line[];

export type AddLineState = {
  success: boolean;
  error?: string;
  line?: Line;
  requiresConfirmation?: boolean;
  correctedText?: string;
  originalText?: string;
};
