/**
 * lib/line/thread-history.ts
 * ----------------------------------------------------------------------------
 * LINE 返信用に line_user_id (= CRM 顧客) 単位の直近発話を会話履歴へ整形する。
 *   - 直近 HISTORY_LIMIT 発話。顧客・AI・スタッフ(人)の返信を含む
 *   - スタッフの返信は assistant 側に「[スタッフ]」ラベル付きで入れる
 *   - 同じ役割が続く発話は 1 ターンへ結合 (Gemini の contents 規約)
 *   - thread_summary: 件数と最後に人が返信した時刻などの決定論的な要約
 * ----------------------------------------------------------------------------
 */

import type { ConciergeMessage } from "@/lib/concierge/types";
import type { CrmMessage } from "@/lib/crm/client";

export const HISTORY_LIMIT = 10;

export interface ThreadHistory {
	messages: ConciergeMessage[];
	threadSummary: string;
}

function labelOf(m: CrmMessage): string {
	if (m.author_type === "staff") return "[スタッフ] ";
	return "";
}

export function buildThreadHistory(
	recentNewestFirst: CrmMessage[],
	currentText: string,
	currentLineMessageId?: string,
): ThreadHistory {
	// 現在の受信は既に記録されている場合があるので除外する
	const past = [...recentNewestFirst]
		.reverse()
		.filter((m) => m.author_type !== "system" && m.body.trim())
		.filter(
			(m) =>
				!currentLineMessageId || m.line_message_id !== currentLineMessageId,
		)
		.slice(-HISTORY_LIMIT);

	const turns: ConciergeMessage[] = [];
	const push = (role: "user" | "assistant", content: string) => {
		const last = turns[turns.length - 1];
		if (last && last.role === role) last.content += `\n${content}`;
		else turns.push({ role, content });
	};
	for (const m of past) {
		const role = m.direction === "in" ? "user" : "assistant";
		push(role, `${labelOf(m)}${m.body}`.slice(0, 1000));
	}
	push("user", currentText);

	// 先頭が assistant にならないようにする
	while (turns.length > 1 && turns[0].role === "assistant") turns.shift();

	const staffReplies = past.filter((m) => m.author_type === "staff");
	const lastStaff = staffReplies[staffReplies.length - 1];
	const parts = [`直近 ${past.length} 発話を参照`];
	if (lastStaff) {
		parts.push(
			`スタッフの最終返信: ${lastStaff.created_at} (${lastStaff.body.replace(/\s+/g, " ").slice(0, 80)})`,
		);
	} else {
		parts.push("スタッフの返信なし");
	}
	return { messages: turns, threadSummary: parts.join(" / ") };
}
