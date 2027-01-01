/**
 * DTV 記事 → DTV 専門サイトの解説ページへの文脈内リンク。
 * 解説ページは他ホストからのリンクが無く、Google に登録されていなかった(queue #6212)。
 */
import { SITE_URLS } from "@/lib/walc-data/site-map";

const GUIDES = {
	eligibility: {
		href: `${SITE_URLS.dtv}/dtv/eligibility`,
		label: "DTV の申請条件を自分の状況で確認する",
	},
	documents: {
		href: `${SITE_URLS.dtv}/dtv/documents`,
		label: "申請前の書類診断(500,000THB と不足資料)",
	},
	interview: {
		href: `${SITE_URLS.dtv}/dtv/interview`,
		label: "DTV の面談で確認されることと準備",
	},
	complexCases: {
		href: `${SITE_URLS.dtv}/dtv/complex-cases`,
		label: "入国歴などに不安がある場合の DTV 相談",
	},
} as const;

export const DTV_GUIDE_LINKS: Record<
	string,
	ReadonlyArray<{ href: string; label: string }>
> = {
	"dtv-visa-thailand-guide": [
		GUIDES.eligibility,
		GUIDES.documents,
		GUIDES.interview,
		GUIDES.complexCases,
	],
	"thailand-nomad-visa-guide": [GUIDES.eligibility, GUIDES.documents],
	"dtv-required-documents": [GUIDES.documents, GUIDES.complexCases],
	"dtv-balance-500k": [GUIDES.documents],
	"dtv-stay-rule": [GUIDES.eligibility],
	"dtv-vs-tourist": [GUIDES.eligibility],
	"dtv-visa-run-alternative": [GUIDES.complexCases],
	"dtv-diy-vs-agency": [GUIDES.interview, GUIDES.documents],
};
