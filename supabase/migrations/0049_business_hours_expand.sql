-- 営業時間を拡大: 平日 13:00〜23:00（土日祝 10:00〜19:00 は変更なし。2026-12-25 井上さん）
update site_settings set value = '{"text": "平日 13:00〜23:00"}'
where key = 'business_hours_weekday';
