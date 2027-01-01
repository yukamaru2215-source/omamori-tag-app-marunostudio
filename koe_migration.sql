-- 声のキーホルダー
-- 販売者が管理者画面で発行し、物理タグ（NFCシール）へ /koe/[id] のURLを書き込む。
-- お客さんは、封入カードの「ひみつの番号」で声を登録・消去する（ログインなし）。
create table if not exists koe_tags (
  id             text primary key,
  pin            text not null,            -- 封入カードに印刷する6けたの番号
  words          text,                     -- 言い間違いのことば（ページに大きく出る）
  real_words     text,                     -- ほんとうのことば（なくてもよい）
  recorded_month text,                     -- 録音した月（例：2026-12）
  audio_path     text,                     -- Storage「koe」の中の場所
  audio_type     text,
  registered_at  timestamptz,
  deleted_at     timestamptz,              -- 消した日。30日は管理者画面から戻せる
  fail_count     int not null default 0,   -- 番号のまちがい回数
  locked_until   timestamptz,              -- まちがいが続いたときの一時停止
  memo           text,                     -- 管理用のメモ（注文者など）
  created_at     timestamptz default now()
);

-- 読み書きはすべてサーバー（service role）から行う。ブラウザから直接は読めない。
alter table koe_tags enable row level security;

-- 声のファイルを置く場所（非公開。聞くときは期限つきのURLを渡す）
insert into storage.buckets (id, name, public, file_size_limit)
values ('koe', 'koe', false, 5242880)
on conflict (id) do nothing;
