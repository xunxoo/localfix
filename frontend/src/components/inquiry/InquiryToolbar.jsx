const CATEGORY_OPTIONS = [
    "서비스 문의",
    "신고 문의",
    "계정 문의",
    "버그 신고",
    "기타"
];

export default function InquiryToolbar({
    keyword,
    onKeywordChange,
    category,
    onCategoryChange,
    sortType,
    onSortTypeChange
}) {

    return (

        <div className="report-toolbar">

            <input
                type="text"
                className="search-input"
                placeholder="제목 또는 내용 검색"
                value={keyword}
                onChange={(e) => onKeywordChange(e.target.value)}
            />

            <select
                className="toolbar-select"
                value={category}
                onChange={(e) => onCategoryChange(e.target.value)}
            >
                <option value="all">전체 카테고리</option>
                {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                ))}
            </select>

            <select
                className="toolbar-select"
                value={sortType}
                onChange={(e) => onSortTypeChange(e.target.value)}
            >
                <option value="latest">최근순</option>
                <option value="oldest">오래된순</option>
                <option value="waiting">대기</option>
                <option value="answered">답변완료</option>
            </select>

        </div>

    );
}
