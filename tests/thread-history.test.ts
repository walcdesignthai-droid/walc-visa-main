import { describe, expect, it } from "vitest";
import type { CrmMessage } from "@/lib/crm/client";
import { buildThreadHistory } from "@/lib/line/thread-history";

const msg = (
	i: number,
	author: CrmMessage["author_type"],
	body: string,
	lineId?: string,
): CrmMessage => ({
	id: String(i),
	direction: author === "customer" ? "in" : "out",
	author_type: author,
	body,
	line_message_id: lineId,
	created_at: `2026-12-1${i}T00:00:00Z`,
});

describe("buildThreadHistory", () => {
	it("人の返信を含め古い順に並べ、現在の発話で終える", () => {
		const recent = [
			msg(3, "staff", "書類を確認しました"),
			msg(2, "ai", "DTV の費用です"),
			msg(1, "customer", "費用は?"),
		];
		const h = buildThreadHistory(recent, "期間は?");
		expect(h.messages.map((m) => m.role)).toEqual([
			"user",
			"assistant",
			"user",
		]);
		expect(h.messages[1].content).toContain("[スタッフ] 書類を確認しました");
		expect(h.messages.at(-1)?.content).toBe("期間は?");
		expect(h.threadSummary).toContain("スタッフの最終返信");
	});

	it("記録済みの現在メッセージは除外し直近 10 発話に制限する", () => {
		const recent = Array.from({ length: 12 }, (_, i) =>
			msg(i, "customer", `q${i}`, `L${i}`),
		);
		const h = buildThreadHistory(recent, "now", "L0");
		const joined = h.messages.map((m) => m.content).join("\n");
		expect(joined).not.toContain("q0\n");
		expect(h.threadSummary).toContain("直近 10 発話");
	});

	it("先頭が assistant の履歴は落とす", () => {
		const h = buildThreadHistory([msg(1, "ai", "hello")], "hi");
		expect(h.messages[0].role).toBe("user");
	});
});
