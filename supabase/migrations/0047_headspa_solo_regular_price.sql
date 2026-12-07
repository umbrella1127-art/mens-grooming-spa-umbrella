-- ヘッドスパだけのメニューに定価を添え、「浄」の予約枠の目安（90分）を入れる。
-- 2026-12-05 井上さん確認:「8800が定価で7700円」「11550円が定価で10450円」「（浄は）90あればいいかな」
update menus
   set description = description || '通常価格8,800円のところ、7,700円でご利用いただけます。'
 where slug = 'headspa-solo-tsuki' and description not like '%通常価格%';

update menus
   set description = description || '予約枠の目安は90分です。通常価格11,550円のところ、10,450円でご利用いただけます。',
       duration_min = 90
 where slug = 'headspa-solo-jo' and description not like '%通常価格%';
