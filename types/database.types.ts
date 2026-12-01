// types/database.types.ts
// AUTO-GENERATED compatible with @supabase/supabase-js v2.45+

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          avatar_url: string | null;
          target_lang: string;
          native_lang: string;
          daily_goal: number;
          current_streak: number;
          longest_streak: number;
          total_exp: number;
          last_active_at: string | null;
          created_at: string | null;
        };
        Insert: {
          id: string;
          username?: string | null;
          avatar_url?: string | null;
          target_lang?: string;
          native_lang?: string;
          daily_goal?: number;
          current_streak?: number;
          longest_streak?: number;
          total_exp?: number;
          last_active_at?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          username?: string | null;
          avatar_url?: string | null;
          target_lang?: string;
          native_lang?: string;
          daily_goal?: number;
          current_streak?: number;
          longest_streak?: number;
          total_exp?: number;
          last_active_at?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      vocabulary_items: {
        Row: {
          id: string;
          word: string;
          reading: string | null;
          meaning_vi: string;
          meaning_en: string | null;
          example_sentence: string | null;
          example_translation: string | null;
          audio_url: string | null;
          image_url: string | null;
          jlpt_level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | null;
          tags: string[] | null;
          lang: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          word: string;
          reading?: string | null;
          meaning_vi: string;
          meaning_en?: string | null;
          example_sentence?: string | null;
          example_translation?: string | null;
          audio_url?: string | null;
          image_url?: string | null;
          jlpt_level?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | null;
          tags?: string[] | null;
          lang?: string;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          word?: string;
          reading?: string | null;
          meaning_vi?: string;
          meaning_en?: string | null;
          example_sentence?: string | null;
          example_translation?: string | null;
          audio_url?: string | null;
          image_url?: string | null;
          jlpt_level?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | null;
          tags?: string[] | null;
          lang?: string;
          created_at?: string | null;
        };
        Relationships: [];
      };
      user_vocabulary: {
        Row: {
          id: string;
          user_id: string;
          vocab_id: string;
          ease_factor: number;
          interval_days: number;
          repetitions: number;
          next_review_at: string;
          last_reviewed_at: string | null;
          correct_count: number;
          wrong_count: number;
          is_mastered: boolean;
          added_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          vocab_id: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          next_review_at?: string;
          last_reviewed_at?: string | null;
          correct_count?: number;
          wrong_count?: number;
          is_mastered?: boolean;
          added_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          vocab_id?: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          next_review_at?: string;
          last_reviewed_at?: string | null;
          correct_count?: number;
          wrong_count?: number;
          is_mastered?: boolean;
          added_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'user_vocabulary_vocab_id_fkey';
            columns: ['vocab_id'];
            isOneToOne: false;
            referencedRelation: 'vocabulary_items';
            referencedColumns: ['id'];
          }
        ];
      };
      grammar_lessons: {
        Row: {
          id: string;
          title: string;
          slug: string;
          level: string | null;
          content_mdx: string;
          lang: string;
          order_index: number;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          level?: string | null;
          content_mdx: string;
          lang?: string;
          order_index?: number;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          level?: string | null;
          content_mdx?: string;
          lang?: string;
          order_index?: number;
          created_at?: string | null;
        };
        Relationships: [];
      };
      grammar_quizzes: {
        Row: {
          id: string;
          lesson_id: string | null;
          question: string;
          options: Json;
          correct_idx: number;
          explanation: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          lesson_id?: string | null;
          question: string;
          options: Json;
          correct_idx: number;
          explanation?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          lesson_id?: string | null;
          question?: string;
          options?: Json;
          correct_idx?: number;
          explanation?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      listening_lessons: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          audio_url: string;
          duration_s: number | null;
          level: string | null;
          lang: string;
          subtitles: Json | null;
          thumbnail_url: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          audio_url: string;
          duration_s?: number | null;
          level?: string | null;
          lang?: string;
          subtitles?: Json | null;
          thumbnail_url?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          audio_url?: string;
          duration_s?: number | null;
          level?: string | null;
          lang?: string;
          subtitles?: Json | null;
          thumbnail_url?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      reading_articles: {
        Row: {
          id: string;
          title: string;
          slug: string;
          content: string;
          level: string | null;
          lang: string;
          tags: string[] | null;
          reading_time_min: number | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          content: string;
          level?: string | null;
          lang?: string;
          tags?: string[] | null;
          reading_time_min?: number | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          content?: string;
          level?: string | null;
          lang?: string;
          tags?: string[] | null;
          reading_time_min?: number | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      daily_activity: {
        Row: {
          id: string;
          user_id: string;
          activity_date: string;
          words_reviewed: number;
          words_learned: number;
          exp_earned: number;
          lessons_done: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          activity_date?: string;
          words_reviewed?: number;
          words_learned?: number;
          exp_earned?: number;
          lessons_done?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          activity_date?: string;
          words_reviewed?: number;
          words_learned?: number;
          exp_earned?: number;
          lessons_done?: number;
        };
        Relationships: [];
      };
      badges: {
        Row: {
          id: string;
          key: string;
          name_vi: string;
          name_en: string | null;
          description: string | null;
          icon_url: string | null;
          exp_reward: number;
        };
        Insert: {
          id?: string;
          key: string;
          name_vi: string;
          name_en?: string | null;
          description?: string | null;
          icon_url?: string | null;
          exp_reward?: number;
        };
        Update: {
          id?: string;
          key?: string;
          name_vi?: string;
          name_en?: string | null;
          description?: string | null;
          icon_url?: string | null;
          exp_reward?: number;
        };
        Relationships: [];
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          earned_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_id: string;
          earned_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_id?: string;
          earned_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'user_badges_badge_id_fkey';
            columns: ['badge_id'];
            isOneToOne: false;
            referencedRelation: 'badges';
            referencedColumns: ['id'];
          }
        ];
      };
      user_grammar_progress: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          completed: boolean;
          score: number | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          completed?: boolean;
          score?: number | null;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          completed?: boolean;
          score?: number | null;
          completed_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      update_daily_activity: {
        Args: {
          p_user_id: string;
          p_words_reviewed?: number;
          p_words_learned?: number;
          p_exp?: number;
          p_lessons?: number;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
