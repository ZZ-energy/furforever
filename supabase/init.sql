-- FurForever 宠物领养应用数据库初始化脚本
-- 在 Supabase SQL Editor 中执行此脚本

-- ==========================================================
-- 0. 清理旧表（使脚本可重复执行，避免策略冲突）
-- ==========================================================
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS adoption_applications CASCADE;
DROP TABLE IF EXISTS registered_users CASCADE;
DROP TABLE IF EXISTS chats CASCADE;
DROP TABLE IF EXISTS pets CASCADE;

-- ==========================================================
-- 1. 创建宠物表 (pets)
-- ==========================================================
CREATE TABLE IF NOT EXISTS pets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  english_name TEXT,
  type TEXT NOT NULL CHECK (type IN ('dog', 'cat', 'other')),
  breed TEXT NOT NULL,
  age TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('雄性', '雌性')),
  weight TEXT NOT NULL,
  distance TEXT NOT NULL,
  image_url TEXT NOT NULL,
  label TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  description TEXT NOT NULL,
  shelter TEXT NOT NULL,
  vaccination TEXT NOT NULL CHECK (vaccination IN ('已更新', '未更新')),
  neutered TEXT NOT NULL CHECK (neutered IN ('是', '否')),
  microchipped TEXT NOT NULL CHECK (microchipped IN ('是', '否')),
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================================
-- 2. 创建聊天会话表 (chats)
-- ==========================================================
CREATE TABLE IF NOT EXISTS chats (
  id TEXT PRIMARY KEY,
  shelter_name TEXT NOT NULL,
  shelter_logo TEXT,
  pet_tag TEXT,
  time TEXT,
  last_message TEXT,
  unread BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================================
-- 3. 创建聊天消息表 (chat_messages)
-- ==========================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'shelter')),
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================================
-- 4. 创建领养申请表 (adoption_applications)
-- ==========================================================
CREATE TABLE IF NOT EXISTS adoption_applications (
  id TEXT PRIMARY KEY,
  pet_id TEXT REFERENCES pets(id),
  pet_name TEXT NOT NULL,
  pet_image TEXT,
  status TEXT NOT NULL CHECK (status IN ('applied', 'reviewing', 'meet', 'home')),
  status_text TEXT,
  date TEXT,
  form_full_name TEXT NOT NULL,
  form_email TEXT NOT NULL,
  form_phone TEXT NOT NULL,
  form_house_type TEXT CHECK (form_house_type IN ('apartment', 'house')),
  form_has_yard BOOLEAN DEFAULT false,
  form_experience TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================================
-- 5. 创建注册用户表 (registered_users)
-- ==========================================================
CREATE TABLE IF NOT EXISTS registered_users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  city TEXT,
  preferred_pet_type TEXT NOT NULL CHECK (preferred_pet_type IN ('dog', 'cat', 'other', 'all')),
  home_type TEXT NOT NULL CHECK (home_type IN ('apartment', 'house')),
  has_yard BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================================
-- 6. 配置 Row Level Security (RLS) 安全策略
-- ==========================================================
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE adoption_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE registered_users ENABLE ROW LEVEL SECURITY;

-- pets 策略
CREATE POLICY "Allow anonymous read pets" ON pets FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous update pets" ON pets FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anonymous insert pets" ON pets FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous delete pets" ON pets FOR DELETE TO anon USING (true);

-- chats 策略
CREATE POLICY "Allow anonymous read chats" ON chats FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous update chats" ON chats FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anonymous insert chats" ON chats FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous delete chats" ON chats FOR DELETE TO anon USING (true);

-- chat_messages 策略
CREATE POLICY "Allow anonymous read chat_messages" ON chat_messages FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous insert chat_messages" ON chat_messages FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous delete chat_messages" ON chat_messages FOR DELETE TO anon USING (true);

-- adoption_applications 策略
CREATE POLICY "Allow anonymous read applications" ON adoption_applications FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous insert applications" ON adoption_applications FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous update applications" ON adoption_applications FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anonymous delete applications" ON adoption_applications FOR DELETE TO anon USING (true);

-- registered_users 策略
CREATE POLICY "Allow anonymous insert registered_users" ON registered_users FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow authenticated insert own registered_users" ON registered_users FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = id);
CREATE POLICY "Allow authenticated read own registered_users" ON registered_users FOR SELECT TO authenticated USING (auth.uid()::text = id);
CREATE POLICY "Allow authenticated update own registered_users" ON registered_users FOR UPDATE TO authenticated USING (auth.uid()::text = id) WITH CHECK (auth.uid()::text = id);

-- ==========================================================
-- 7. 创建查询优化索引
-- ==========================================================
CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id ON chat_messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_adoption_applications_pet_id ON adoption_applications(pet_id);
CREATE INDEX IF NOT EXISTS idx_pets_type ON pets(type);
CREATE INDEX IF NOT EXISTS idx_pets_is_favorite ON pets(is_favorite);
CREATE INDEX IF NOT EXISTS idx_registered_users_email ON registered_users(email);

-- ==========================================================
-- 8. 导入初始种子数据 (Seed Data)
-- ==========================================================

-- 清空现有数据
TRUNCATE chat_messages, chats, adoption_applications, pets CASCADE;

-- 插入宠物数据
INSERT INTO pets (id, name, type, breed, age, gender, weight, distance, image_url, label, tags, description, shelter, vaccination, neutered, microchipped, is_favorite) VALUES
(
  'charlie',
  '查理 (Charlie)',
  'dog',
  '金毛混血',
  '1岁',
  '雄性',
  '55磅',
  '2.5 英里',
  'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=600',
  '幼犬',
  ARRAY['友善', '适合有孩家庭', '活泼'],
  '查理是一只一岁大的金毛寻回猎犬混血儿。他精力充沛，极其聪明，非常渴望讨好人类。他已经学会了基本的指令，并且喜欢在公园里玩接球游戏。查理对其他狗和猫都非常友善，非常适合一个充满活力的家庭。',
  '快乐尾巴收容所',
  '已更新',
  '是',
  '是',
  false
),
(
  'buddy',
  '巴迪 (Buddy)',
  'dog',
  '金毛寻回犬',
  '2岁',
  '雄性',
  '65磅',
  '2 英里',
  'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=600',
  '青年犬',
  ARRAY['友善', '适合有孩家庭', '活泼'],
  E'巴迪就像一缕绝对的阳光，正在寻找他永远的家！这只甜美的金毛猎犬是被发现流浪的，但这并没有打击他的精神。\n\n他喜欢长途散步、玩寻回游戏（虽然他还在学习"放下"的指令），最重要的是，他喜欢依偎在您身旁的沙发上。巴迪非常温柔，在与其他狗狗的玩耍群体中表现得非常棒。\n\n对于能够给予他应得的爱、锻炼和揉肚子的活跃家庭来说，他将是一个完美的补充。',
  '快乐尾巴收容所',
  '已更新',
  '是',
  '是',
  true
),
(
  'bella_puppy',
  '贝拉 (Bella)',
  'dog',
  '金毛混血',
  '3个月',
  '雌性',
  '12磅',
  '1.2 英里',
  'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?auto=format&fit=crop&q=80&w=600',
  '幼犬',
  ARRAY['超萌', '亲人', '爱玩'],
  '贝拉是一只极度可爱、毛茸茸的金毛寻回犬幼犬。她对世界上的一切都感到好奇，喜欢抱着毛绒玩具跑来跑去。目前正在进行基础的如厕训练，她非常期待找到一个愿意花时间陪伴她长大的爱心家庭。',
  '快乐爪子收容所',
  '已更新',
  '否',
  '是',
  false
),
(
  'milo',
  '麦洛 (Milo)',
  'cat',
  '英国短毛猫',
  '2岁',
  '雄性',
  '11磅',
  '3.4 英里',
  'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=600',
  '成年',
  ARRAY['沉稳', '大脸猫', '友善'],
  '麦洛是一只超级可爱的橘色英国短毛猫。他有着标志性的大圆脸和胖乎乎的身材。麦洛不爱吵闹，每天除了吃喝，最喜欢在沙发垫子上静静地陪伴着主人。他与小朋友相处得非常好。',
  '阳光草甸农场',
  '已更新',
  '是',
  '是',
  true
),
(
  'oreo',
  '奥利奥 (Oreo)',
  'dog',
  '梗犬混血',
  '1岁',
  '雄性',
  '18磅',
  '4.2 英里',
  'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&q=80&w=600',
  '青年犬',
  ARRAY['活泼', '不掉毛', '聪明'],
  '奥利奥是一只活泼、不掉毛的梗犬混血儿。他的毛色黑白相间，就像一块奥利奥饼干一样惹人喜爱。他非常机警，学起花样动作来超级快。奥利奥很适合公寓生活。',
  '城市尾巴救援',
  '已更新',
  '是',
  '是',
  true
);

-- 插入聊天会话数据
INSERT INTO chats (id, shelter_name, shelter_logo, pet_tag, time, last_message, unread) VALUES
(
  'chat1',
  '快乐爪子收容所',
  'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?auto=format&fit=crop&q=80&w=100',
  '贝拉',
  '上午 10:42',
  '是的，贝拉这个周末有空见面...',
  true
),
(
  'chat2',
  '城市尾巴救援',
  'https://images.unsplash.com/photo-1444212477490-ca407925329e?auto=format&fit=crop&q=80&w=100',
  '奥利弗',
  '昨天',
  '感谢您提交申请。我们将尽快...',
  false
),
(
  'chat3',
  '阳光草甸农场',
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=100',
  '马克斯',
  '周一',
  '马克斯喜欢长途散步和揉肚子...',
  false
);

-- 插入聊天消息数据
INSERT INTO chat_messages (id, chat_id, sender, text, timestamp) VALUES
(
  'm1_1',
  'chat1',
  'user',
  '您好，我提交了贝拉的领养申请。我想问问这个周末可以安排线下见面吗？',
  '上午 10:30'
),
(
  'm1_2',
  'chat1',
  'shelter',
  '您好！我们已经收到了您的申请，您的家庭背景非常合适。是的，贝拉这个周末有空见面。我们可以约在周六上午10点，您看方便吗？',
  '上午 10:42'
),
(
  'm2_1',
  'chat2',
  'user',
  '我想了解一下关于奥利弗的日常饮食习惯。',
  '昨天 下午 2:15'
),
(
  'm2_2',
  'chat2',
  'shelter',
  '感谢您提交申请。我们将尽快对您的信息进行初审，并与您沟通进一步细节。奥利弗平时吃普通猫粮，对湿粮也很感兴趣。',
  '昨天 下午 3:00'
),
(
  'm3_1',
  'chat3',
  'shelter',
  '马克斯喜欢长途散步和揉肚子。 His adaptability is extremely strong, hope he can join your family soon!',
  '周一 上午 9:00'
);

-- 插入领养申请数据
INSERT INTO adoption_applications (id, pet_id, pet_name, pet_image, status, status_text, date, form_full_name, form_email, form_phone, form_house_type, form_has_yard, form_experience) VALUES
(
  'app1',
  'bella_puppy',
  'Bella 的申请',
  'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?auto=format&fit=crop&q=80&w=600',
  'reviewing',
  '状态：正在审查推荐人',
  '2026-07-06',
  'Alex Mercer',
  'alex.mercer@example.com',
  '138-1234-5678',
  'house',
  true,
  '以前养过一只金毛，有着丰富的养犬经验。'
);
