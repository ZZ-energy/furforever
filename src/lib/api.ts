import { supabase } from './supabaseClient';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { Pet, Chat, ChatMessage, AdoptionApplication, AuthLoginPayload, AuthRegisterPayload, RegisteredUser } from '../types';

// ============================================
// Auth API
// ============================================

export function subscribeToAuthChanges(
  callback: (user: SupabaseUser | null) => void
) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
}

export async function signInUser(payload: AuthLoginPayload): Promise<SupabaseUser> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: payload.email,
    password: payload.password,
  });

  if (error) {
    console.error('Error signing in:', error);
    throw error;
  }

  if (!data.user) {
    throw new Error('登录失败，请检查账号和密码。');
  }

  return data.user;
}

export async function signUpUser(
  payload: AuthRegisterPayload
): Promise<{ user: SupabaseUser; session: Session | null }> {
  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        full_name: payload.fullName,
        phone: payload.phone,
        city: payload.city,
        preferred_pet_type: payload.preferredPetType,
      },
    },
  });

  if (error) {
    console.error('Error signing up:', error);
    throw error;
  }

  if (!data.user) {
    throw new Error('注册失败，请稍后重试。');
  }

  return { user: data.user, session: data.session };
}

export async function signOutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

export async function checkRegisteredUsersTable(): Promise<void> {
  const { error } = await supabase
    .from('registered_users')
    .select('id')
    .limit(1);

  if (error) {
    if (error.code === 'PGRST205' || error.message.includes('registered_users')) {
      throw new Error('请先在 Supabase SQL Editor 执行 registered_users 建表 SQL，再注册账号。');
    }

    console.error('Error checking registered_users table:', error);
    throw error;
  }
}

// ============================================
// Pets API
// ============================================

/**
 * 获取所有宠物列表
 */
export async function fetchPets(): Promise<Pet[]> {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching pets:', error);
    throw error;
  }

  return (data || []).map(mapPetFromDB);
}

/**
 * 切换宠物的收藏状态
 */
export async function toggleFavorite(petId: string, isFavorite: boolean): Promise<void> {
  const { error } = await supabase
    .from('pets')
    .update({ is_favorite: isFavorite })
    .eq('id', petId);

  if (error) {
    console.error('Error toggling favorite:', error);
    throw error;
  }
}

// ============================================
// Chats API
// ============================================

/**
 * 获取所有聊天会话，包含关联的消息
 */
export async function fetchChats(): Promise<Chat[]> {
  const { data: chatsData, error: chatsError } = await supabase
    .from('chats')
    .select('*')
    .order('created_at', { ascending: false });

  if (chatsError) {
    console.error('Error fetching chats:', chatsError);
    throw chatsError;
  }

  // 获取所有消息
  const { data: messagesData, error: messagesError } = await supabase
    .from('chat_messages')
    .select('*')
    .order('created_at', { ascending: true });

  if (messagesError) {
    console.error('Error fetching messages:', messagesError);
    throw messagesError;
  }

  // 将消息按 chat_id 分组
  const messagesByChat = new Map<string, ChatMessage[]>();
  (messagesData || []).forEach((msg) => {
    const chatId = msg.chat_id;
    if (!messagesByChat.has(chatId)) {
      messagesByChat.set(chatId, []);
    }
    messagesByChat.get(chatId)!.push({
      id: msg.id,
      sender: msg.sender,
      text: msg.text,
      timestamp: msg.timestamp,
    });
  });

  return (chatsData || []).map((chat) => ({
    id: chat.id,
    shelterName: chat.shelter_name,
    shelterLogo: chat.shelter_logo,
    petTag: chat.pet_tag,
    time: chat.time,
    lastMessage: chat.last_message,
    unread: chat.unread,
    messages: messagesByChat.get(chat.id) || [],
  }));
}

/**
 * 创建新的聊天会话（含初始消息）
 */
export async function createChat(chat: Chat): Promise<void> {
  // 插入聊天会话
  const { error: chatError } = await supabase
    .from('chats')
    .insert({
      id: chat.id,
      shelter_name: chat.shelterName,
      shelter_logo: chat.shelterLogo,
      pet_tag: chat.petTag,
      time: chat.time,
      last_message: chat.lastMessage,
      unread: chat.unread,
    });

  if (chatError) {
    console.error('Error creating chat:', chatError);
    throw chatError;
  }

  // 插入关联的消息
  if (chat.messages.length > 0) {
    const messagesToInsert = chat.messages.map((msg) => ({
      id: msg.id,
      chat_id: chat.id,
      sender: msg.sender,
      text: msg.text,
      timestamp: msg.timestamp,
    }));

    const { error: msgError } = await supabase
      .from('chat_messages')
      .insert(messagesToInsert);

    if (msgError) {
      console.error('Error inserting chat messages:', msgError);
      throw msgError;
    }
  }
}

/**
 * 发送消息到指定聊天
 */
export async function sendMessage(
  chatId: string,
  message: ChatMessage
): Promise<void> {
  // 插入消息
  const { error: msgError } = await supabase
    .from('chat_messages')
    .insert({
      id: message.id,
      chat_id: chatId,
      sender: message.sender,
      text: message.text,
      timestamp: message.timestamp,
    });

  if (msgError) {
    console.error('Error sending message:', msgError);
    throw msgError;
  }

  // 更新聊天会话的最后消息和未读状态
  const { error: chatError } = await supabase
    .from('chats')
    .update({
      last_message: message.text,
      time: '刚刚',
      unread: message.sender === 'shelter',
    })
    .eq('id', chatId);

  if (chatError) {
    console.error('Error updating chat:', chatError);
    throw chatError;
  }
}

/**
 * 标记聊天为已读
 */
export async function markChatAsRead(chatId: string): Promise<void> {
  const { error } = await supabase
    .from('chats')
    .update({ unread: false })
    .eq('id', chatId);

  if (error) {
    console.error('Error marking chat as read:', error);
    throw error;
  }
}

// ============================================
// Adoption Applications API
// ============================================

/**
 * 获取所有领养申请
 */
export async function fetchApplications(): Promise<AdoptionApplication[]> {
  const { data, error } = await supabase
    .from('adoption_applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching applications:', error);
    throw error;
  }

  return (data || []).map(mapApplicationFromDB);
}

/**
 * 创建新的领养申请
 */
export async function createApplication(app: AdoptionApplication): Promise<void> {
  const { error } = await supabase
    .from('adoption_applications')
    .insert({
      id: app.id,
      pet_id: app.petId,
      pet_name: app.petName,
      pet_image: app.petImage,
      status: app.status,
      status_text: app.statusText,
      date: app.date,
      form_full_name: app.formDetails.fullName,
      form_email: app.formDetails.email,
      form_phone: app.formDetails.phone,
      form_house_type: app.formDetails.houseType,
      form_has_yard: app.formDetails.hasYard,
      form_experience: app.formDetails.experience,
    });

  if (error) {
    console.error('Error creating application:', error);
    throw error;
  }
}

// ============================================
// User Registration API
// ============================================

/**
 * 创建新的领养人注册档案
 */
export async function createRegisteredUser(user: RegisteredUser): Promise<void> {
  const { error } = await supabase
    .from('registered_users')
    .upsert({
      id: user.id,
      full_name: user.fullName,
      email: user.email,
      phone: user.phone,
      city: user.city,
      preferred_pet_type: user.preferredPetType,
      home_type: user.homeType,
      has_yard: user.hasYard,
      notes: user.notes,
      created_at: user.createdAt,
    }, {
      onConflict: 'id',
    });

  if (error) {
    console.error('Error creating registered user:', error);
    throw error;
  }
}

/**
 * 获取当前登录用户的领养人档案
 */
export async function fetchRegisteredUser(userId: string): Promise<RegisteredUser | null> {
  const { data, error } = await supabase
    .from('registered_users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching registered user:', error);
    throw error;
  }

  return data ? mapRegisteredUserFromDB(data) : null;
}

// ============================================
// Reset / Seed Data
// ============================================

/**
 * 重置数据库到初始状态
 * 删除所有数据并重新插入 seed 数据
 */
export async function resetAllData(): Promise<void> {
  // 按外键依赖顺序删除
  await supabase.from('chat_messages').delete().neq('id', '');
  await supabase.from('adoption_applications').delete().neq('id', '');
  await supabase.from('chats').delete().neq('id', '');
  await supabase.from('pets').delete().neq('id', '');

  // 重新插入 seed 数据 - 宠物
  const { INITIAL_PETS, INITIAL_CHATS, INITIAL_APPLICATIONS } = await import('../data');

  const petsToInsert = INITIAL_PETS.map((pet) => ({
    id: pet.id,
    name: pet.name,
    english_name: pet.englishName || null,
    type: pet.type,
    breed: pet.breed,
    age: pet.age,
    gender: pet.gender,
    weight: pet.weight,
    distance: pet.distance,
    image_url: pet.imageUrl,
    label: pet.label,
    tags: pet.tags,
    description: pet.description,
    shelter: pet.shelter,
    vaccination: pet.vaccination,
    neutered: pet.neutered,
    microchipped: pet.microchipped,
    is_favorite: pet.isFavorite,
  }));

  await supabase.from('pets').insert(petsToInsert);

  // 重新插入 seed 数据 - 聊天
  for (const chat of INITIAL_CHATS) {
    await supabase.from('chats').insert({
      id: chat.id,
      shelter_name: chat.shelterName,
      shelter_logo: chat.shelterLogo,
      pet_tag: chat.petTag,
      time: chat.time,
      last_message: chat.lastMessage,
      unread: chat.unread,
    });

    if (chat.messages.length > 0) {
      const msgs = chat.messages.map((msg) => ({
        id: msg.id,
        chat_id: chat.id,
        sender: msg.sender,
        text: msg.text,
        timestamp: msg.timestamp,
      }));
      await supabase.from('chat_messages').insert(msgs);
    }
  }

  // 重新插入 seed 数据 - 领养申请
  for (const app of INITIAL_APPLICATIONS) {
    await supabase.from('adoption_applications').insert({
      id: app.id,
      pet_id: app.petId,
      pet_name: app.petName,
      pet_image: app.petImage,
      status: app.status,
      status_text: app.statusText,
      date: app.date,
      form_full_name: app.formDetails.fullName,
      form_email: app.formDetails.email,
      form_phone: app.formDetails.phone,
      form_house_type: app.formDetails.houseType,
      form_has_yard: app.formDetails.hasYard,
      form_experience: app.formDetails.experience,
    });
  }
}

// ============================================
// DB → Frontend 映射辅助函数
// ============================================

function mapPetFromDB(row: Record<string, unknown>): Pet {
  return {
    id: row.id as string,
    name: row.name as string,
    englishName: (row.english_name as string) || undefined,
    type: row.type as Pet['type'],
    breed: row.breed as string,
    age: row.age as string,
    gender: row.gender as Pet['gender'],
    weight: row.weight as string,
    distance: row.distance as string,
    imageUrl: row.image_url as string,
    label: row.label as string,
    tags: (row.tags as string[]) || [],
    description: row.description as string,
    shelter: row.shelter as string,
    vaccination: row.vaccination as Pet['vaccination'],
    neutered: row.neutered as Pet['neutered'],
    microchipped: row.microchipped as Pet['microchipped'],
    isFavorite: row.is_favorite as boolean,
  };
}

function mapApplicationFromDB(row: Record<string, unknown>): AdoptionApplication {
  return {
    id: row.id as string,
    petId: row.pet_id as string,
    petName: row.pet_name as string,
    petImage: row.pet_image as string,
    status: row.status as AdoptionApplication['status'],
    statusText: row.status_text as string,
    date: row.date as string,
    formDetails: {
      fullName: row.form_full_name as string,
      email: row.form_email as string,
      phone: row.form_phone as string,
      houseType: row.form_house_type as 'apartment' | 'house',
      hasYard: row.form_has_yard as boolean,
      experience: row.form_experience as string,
    },
  };
}

function mapRegisteredUserFromDB(row: Record<string, unknown>): RegisteredUser {
  return {
    id: row.id as string,
    fullName: row.full_name as string,
    email: row.email as string,
    phone: row.phone as string,
    city: (row.city as string) || '',
    preferredPetType: row.preferred_pet_type as RegisteredUser['preferredPetType'],
    homeType: row.home_type as RegisteredUser['homeType'],
    hasYard: Boolean(row.has_yard),
    notes: (row.notes as string) || '',
    createdAt: row.created_at as string,
  };
}
