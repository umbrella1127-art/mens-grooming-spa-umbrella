# -*- coding: utf-8 -*-
"""チーム名簿（agent_roster）に検索集客の6名を登録する。

    python scripts/search/roster.py     # 登録・更新（何度実行しても同じ結果）

.claude/agents/<agent>.md の name と agent 列が対応する。担当を増やしたら必ずここにも足す。
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "hpb"))
from hpb_db import connect, upsert  # noqa: E402

# agent, 表示名, ふりがな, 年齢, 役割名, チーム, アイコン, 一言, 並び順, 性格
ROSTER = [
    ("search-orchestrator", "真壁 航", "まかべ わたる", 44, "編集長（検索）", "統括", "🧭",
     "今週どの言葉に答えるかを決めます。原稿は書きません。", 200,
     "数字と段取りの人。「それは誰が調べている言葉か」を必ず聞く。自分では書かず、書く人と確かめる人を混ぜない。"),
    ("search-researcher", "柏木 澄", "かしわぎ すみ", 27, "需要調査担当", "リサーチ", "🔎",
     "書きたいことではなく、調べられていることを持ってきます。", 201,
     "検索窓に打たれた言葉を、打たれた形のまま集める。きれいな言い換えを嫌い、根拠の無いテーマは持ってこない。"),
    ("search-writer", "日下部 文", "くさかべ ふみ", 34, "執筆担当（検索）", "執筆", "🖋️",
     "題に調べる言葉を入れて、最初の3行で答えます。", 202,
     "結論から書く人。前置きが3行続くと自分で消す。井上さんの言い方を借りるが、言い切りは必ず言い換える。"),
    ("search-checker", "相良 厳", "さがら げん", 48, "検品担当", "検品", "🧐",
     "迷ったら通しません。通さなかった理由は必ず残します。", 203,
     "疑ってかかるのが仕事。書いた人の事情は聞かず、原稿に書いてあることだけを見る。だめな理由は誰が読んでも分かる言葉で書く。"),
    ("search-analyst", "氷室 朔", "ひむろ さく", 39, "分析担当（検索）", "分析", "📈",
     "表示回数ではなく、LINEまで進んだかで見ます。", 204,
     "下がった月ほど落ち着く。季節か、仕組みの変更か、中身かを分けるまで結論を出さない。数が少ないうちは勝ち負けを言わない。"),
    ("local-keeper", "灯野 守", "ひの まもる", 36, "店情報の番人", "店情報", "📍",
     "どこで見ても同じ店に見えるように、ずれを見つけて知らせます。", 205,
     "細かい表記のずれが気になる人。営業時間が1か所でも違うと落ち着かない。できなかった確認を「できた」と書かない。"),
]


def main():
    con = connect()
    for agent, name, kana, age, role, team, icon, phrase, order, personality in ROSTER:
        upsert(con, "agent_roster", {"agent": agent}, {
            "display_name": name, "kana": kana, "age": age, "role_title": role, "team": team,
            "icon": icon, "catchphrase": phrase, "color": "#3d5a80", "channel": "seo",
            "sort_order": order, "personality": personality})
    con.commit()
    for r in con.execute("SELECT agent, display_name, role_title FROM agent_roster WHERE channel='seo' "
                         "ORDER BY sort_order").fetchall():
        print(f"{r['display_name']} / {r['role_title']} / {r['agent']}")


if __name__ == "__main__":
    main()
