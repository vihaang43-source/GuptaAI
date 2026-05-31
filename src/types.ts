export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  attachments?: Attachment[];
  isError?: boolean;
}

export type ChatMode = "general" | "business" | "finance" | "codez" | "image_gen";

export interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: string;
  messages: Message[];
  pinned: boolean;
  mode?: ChatMode;
}

export interface Memory {
  id: string;
  text: string;
  timestamp: string;
}

export interface Settings {
  account: {
    name: string;
    email: string;
    avatarUrl: string;
  };
  switchAccount: {
    activeEmail: string;
    accounts: Array<{
      name: string;
      email: string;
      avatarUrl: string;
    }>;
  };
  memories: {
    enabled: boolean;
    savedMemories: Memory[];
  };
  instructions: {
    customInstructions: string;
  };
  appearance: {
    theme: "dark" | "light" | "system";
  };
}
