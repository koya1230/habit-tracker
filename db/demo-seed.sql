-- ① デモユーザーと、習慣3つ
WITH demo AS (
  INSERT INTO users (name, email, password)
  VALUES ('デモユーザー', 'demo@example.com', '$2b$10$5dspUjxIRO0MyDA5AVqc8uy.Gd6xSnV1WOFDJaEBEfZDyLIOJcmwa')
  RETURNING id
)
INSERT INTO habits (user_id, name)
SELECT demo.id, n
FROM demo, unnest(ARRAY['6:45起床', '風呂', 'ジョギング']) AS n;

-- ② 過去14日分のチェック(だいたい7割の日だけ)
INSERT INTO checks (habit_id, date)
SELECT h.id, d::date
FROM habits h
JOIN users u ON u.id = h.user_id
CROSS JOIN generate_series(current_date - 13, current_date - 1, interval '1 day') AS d
WHERE u.email = 'demo@example.com'
  AND random() < 0.7;

-- ③ 原因メモを1つ
INSERT INTO daily_notes (user_id, date, cause, plan)
SELECT id, current_date - 3, '夜遅くまでスマホを見た', '23時にスマホを充電器に置く'
FROM users WHERE email = 'demo@example.com';