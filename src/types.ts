export interface Pet {
  id: string;
  name: string;
  englishName?: string;
  type: 'dog' | 'cat' | 'other';
  breed: string;
  age: string;
  gender: '雄性' | '雌性';
  weight: string;
  distance: string;
  imageUrl: string;
  label: string; // e.g. "幼犬", "成年"
  tags: string[]; // e.g. ["友善", "适合有孩家庭", "活泼"]
  description: string;
  shelter: string;
  vaccination: '已更新' | '未更新';
  neutered: '是' | '否';
  microchipped: '是' | '否';
  isFavorite: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'shelter';
  text: string;
  timestamp: string;
}

export interface Chat {
  id: string;
  shelterName: string;
  shelterLogo: string;
  petTag: string; // Pet name relevant to this chat
  time: string;
  lastMessage: string;
  unread: boolean;
  messages: ChatMessage[];
}

export interface AdoptionApplication {
  id: string;
  petId: string;
  petName: string;
  petImage: string;
  status: 'applied' | 'reviewing' | 'meet' | 'home'; // "已申请" | "审查中" | "见面" | "回家"
  statusText: string; // e.g. "正在审查推荐人"
  date: string;
  formDetails: {
    fullName: string;
    email: string;
    phone: string;
    houseType: 'apartment' | 'house';
    hasYard: boolean;
    experience: string;
  };
}

export interface RegisteredUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  preferredPetType: 'dog' | 'cat' | 'other' | 'all';
  homeType: 'apartment' | 'house';
  hasYard: boolean;
  notes: string;
  createdAt: string;
}

export interface AuthRegisterPayload extends Omit<RegisteredUser, 'id' | 'createdAt'> {
  password: string;
}

export interface AuthLoginPayload {
  email: string;
  password: string;
}
