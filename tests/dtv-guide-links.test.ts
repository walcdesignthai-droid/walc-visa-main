import { describe, expect, it } from "vitest";
import { DTV_GUIDE_LINKS } from "../lib/blog/dtv-guide-links";
import { getArticleBySlug } from "../lib/blog/registry";

describe("DTV 解説ページへの内部リンク", () => {
	it("公開中の記事だけを対象にする", () => {
		for (const slug of Object.keys(DTV_GUIDE_LINKS)) {
			expect(getArticleBySlug(slug)?.draft, slug).toBe(false);
		}
	});

	it("解説4ページすべてに2本以上のリンクがある", () => {
		const hrefs = Object.values(DTV_GUIDE_LINKS)
			.flat()
			.map((link) => link.href);
		for (const page of [
			"eligibility",
			"documents",
			"interview",
			"complex-cases",
		]) {
			const url = `https://dtv.walc-visa.online/dtv/${page}`;
			expect(hrefs.filter((h) => h === url).length, url).toBeGreaterThan(1);
		}
	});
});
