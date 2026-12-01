-- ============================================================
-- FILE: supabase/migrations/001_initial_schema.sql
-- LangLearn – Full schema with RLS + indexes
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- TABLE: profiles
-- ─────────────────────────────────────────────
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username      TEXT UNIQUE,
  avatar_url    TEXT,
  target_lang   TEXT NOT NULL DEFAULT 'ja',
  native_lang   TEXT NOT NULL DEFAULT 'vi',
  daily_goal    INT  NOT NULL DEFAULT 20,
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  total_exp     INT NOT NULL DEFAULT 0,
  last_active_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ─────────────────────────────────────────────
-- TABLE: vocabulary_items (master list)
-- ─────────────────────────────────────────────
CREATE TABLE vocabulary_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word        TEXT NOT NULL,
  reading     TEXT,
  meaning_vi  TEXT NOT NULL,
  meaning_en  TEXT,
  example_sentence TEXT,
  example_translation TEXT,
  audio_url   TEXT,
  image_url   TEXT,
  jlpt_level  TEXT CHECK (jlpt_level IN ('N5','N4','N3','N2','N1')),
  tags        TEXT[],
  lang        TEXT NOT NULL DEFAULT 'ja',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE vocabulary_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view vocabulary" ON vocabulary_items FOR SELECT TO authenticated USING (true);

-- ─────────────────────────────────────────────
-- TABLE: user_vocabulary (SRS tracking)
-- ─────────────────────────────────────────────
CREATE TABLE user_vocabulary (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vocab_id        UUID NOT NULL REFERENCES vocabulary_items(id) ON DELETE CASCADE,
  ease_factor     FLOAT  NOT NULL DEFAULT 2.5,
  interval_days   INT    NOT NULL DEFAULT 1,
  repetitions     INT    NOT NULL DEFAULT 0,
  next_review_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ,
  correct_count   INT NOT NULL DEFAULT 0,
  wrong_count     INT NOT NULL DEFAULT 0,
  is_mastered     BOOLEAN NOT NULL DEFAULT false,
  added_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, vocab_id)
);

ALTER TABLE user_vocabulary ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own vocabulary" ON user_vocabulary FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ★ INDEXES
CREATE INDEX idx_user_vocab_user_id      ON user_vocabulary(user_id);
CREATE INDEX idx_user_vocab_next_review  ON user_vocabulary(user_id, next_review_at);
CREATE INDEX idx_user_vocab_mastered     ON user_vocabulary(user_id, is_mastered);

-- ─────────────────────────────────────────────
-- TABLE: grammar_lessons
-- ─────────────────────────────────────────────
CREATE TABLE grammar_lessons (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  level       TEXT CHECK (level IN ('N5','N4','N3','N2','N1','beginner','intermediate','advanced')),
  content_mdx TEXT NOT NULL,
  lang        TEXT NOT NULL DEFAULT 'ja',
  order_index INT  NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE grammar_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view grammar" ON grammar_lessons FOR SELECT TO authenticated USING (true);

-- ─────────────────────────────────────────────
-- TABLE: grammar_quizzes
-- ─────────────────────────────────────────────
CREATE TABLE grammar_quizzes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id   UUID REFERENCES grammar_lessons(id) ON DELETE CASCADE,
  question    TEXT NOT NULL,
  options     JSONB NOT NULL,
  correct_idx INT  NOT NULL,
  explanation TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE grammar_quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view quizzes" ON grammar_quizzes FOR SELECT TO authenticated USING (true);

-- ─────────────────────────────────────────────
-- TABLE: user_grammar_progress
-- ─────────────────────────────────────────────
CREATE TABLE user_grammar_progress (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id   UUID NOT NULL REFERENCES grammar_lessons(id) ON DELETE CASCADE,
  completed   BOOLEAN NOT NULL DEFAULT false,
  score       INT,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, lesson_id)
);

ALTER TABLE user_grammar_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own grammar progress" ON user_grammar_progress FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_grammar_progress_user ON user_grammar_progress(user_id);

-- ─────────────────────────────────────────────
-- TABLE: listening_lessons
-- ─────────────────────────────────────────────
CREATE TABLE listening_lessons (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT,
  audio_url   TEXT NOT NULL,
  duration_s  INT,
  level       TEXT,
  lang        TEXT NOT NULL DEFAULT 'ja',
  subtitles   JSONB,  -- [{start, end, ja, vi}]
  thumbnail_url TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE listening_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view listening" ON listening_lessons FOR SELECT TO authenticated USING (true);

-- ─────────────────────────────────────────────
-- TABLE: reading_articles
-- ─────────────────────────────────────────────
CREATE TABLE reading_articles (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  content     TEXT NOT NULL,
  level       TEXT,
  lang        TEXT NOT NULL DEFAULT 'ja',
  tags        TEXT[],
  reading_time_min INT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE reading_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view articles" ON reading_articles FOR SELECT TO authenticated USING (true);

-- ─────────────────────────────────────────────
-- TABLE: daily_activity
-- ─────────────────────────────────────────────
CREATE TABLE daily_activity (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  words_reviewed INT NOT NULL DEFAULT 0,
  words_learned  INT NOT NULL DEFAULT 0,
  exp_earned     INT NOT NULL DEFAULT 0,
  lessons_done   INT NOT NULL DEFAULT 0,
  UNIQUE(user_id, activity_date)
);

ALTER TABLE daily_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own activity" ON daily_activity FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_activity_user_date ON daily_activity(user_id, activity_date DESC);

-- ─────────────────────────────────────────────
-- TABLE: badges
-- ─────────────────────────────────────────────
CREATE TABLE badges (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key         TEXT UNIQUE NOT NULL,
  name_vi     TEXT NOT NULL,
  name_en     TEXT,
  description TEXT,
  icon_url    TEXT,
  exp_reward  INT NOT NULL DEFAULT 0
);

CREATE TABLE user_badges (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id    UUID NOT NULL REFERENCES badges(id),
  earned_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own badges" ON user_badges FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- FUNCTION: auto-create profile on signup
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─────────────────────────────────────────────
-- FUNCTION: update streak + EXP
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_daily_activity(
  p_user_id UUID,
  p_words_reviewed INT DEFAULT 0,
  p_words_learned INT DEFAULT 0,
  p_exp INT DEFAULT 0,
  p_lessons INT DEFAULT 0
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_last_active DATE;
  v_current_streak INT;
BEGIN
  INSERT INTO daily_activity (user_id, activity_date, words_reviewed, words_learned, exp_earned, lessons_done)
  VALUES (p_user_id, CURRENT_DATE, p_words_reviewed, p_words_learned, p_exp, p_lessons)
  ON CONFLICT (user_id, activity_date)
  DO UPDATE SET
    words_reviewed = daily_activity.words_reviewed + EXCLUDED.words_reviewed,
    words_learned  = daily_activity.words_learned  + EXCLUDED.words_learned,
    exp_earned     = daily_activity.exp_earned     + EXCLUDED.exp_earned,
    lessons_done   = daily_activity.lessons_done   + EXCLUDED.lessons_done;

  SELECT last_active_at::DATE, current_streak
  INTO v_last_active, v_current_streak
  FROM profiles WHERE id = p_user_id;

  IF v_last_active = CURRENT_DATE - 1 THEN
    UPDATE profiles SET
      current_streak = current_streak + 1,
      longest_streak = GREATEST(longest_streak, current_streak + 1),
      total_exp = total_exp + p_exp,
      last_active_at = NOW()
    WHERE id = p_user_id;
  ELSIF v_last_active < CURRENT_DATE - 1 OR v_last_active IS NULL THEN
    UPDATE profiles SET
      current_streak = 1,
      total_exp = total_exp + p_exp,
      last_active_at = NOW()
    WHERE id = p_user_id;
  ELSE
    UPDATE profiles SET
      total_exp = total_exp + p_exp,
      last_active_at = NOW()
    WHERE id = p_user_id;
  END IF;
END;
$$;

-- Seed badges
INSERT INTO badges (key, name_vi, name_en, description, exp_reward) VALUES
  ('streak_7',   '7 ngày liên tiếp', '7-Day Streak',  'Học 7 ngày không nghỉ', 50),
  ('streak_30',  '30 ngày liên tiếp','30-Day Streak',  'Học 30 ngày không nghỉ', 200),
  ('words_100',  '100 từ vựng',      '100 Words',      'Học được 100 từ vựng', 100),
  ('words_500',  '500 từ vựng',      '500 Words',      'Học được 500 từ vựng', 300),
  ('grammar_all','Ngữ pháp hoàn hảo','Grammar Master', 'Hoàn thành tất cả bài ngữ pháp', 500);
