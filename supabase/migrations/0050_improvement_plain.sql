-- 自律改善の直し案に「やさしい言葉の説明」を持たせる（2027-01-01 井上さんの指示：専門用語だと判断できず時間がかかる）。
--   plain = {"title": 何を直すか（1文）, "why": いま困っていること, "after": 直すとどうなるか, "todo": 井上さんにお願いすること（あれば）}
--   管理画面（/admin/activity）はこれを先に見せ、ファイル名・差分などは「くわしい中身」に畳む。
--   これから作る直し案は improve.py draft が必須にする。古い行は null のまま（画面は summary を代わりに出す）。
alter table improvement_changes add column if not exists plain jsonb;
