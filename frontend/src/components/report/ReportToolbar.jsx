const CATEGORY_OPTIONS = [
    "도로파손",
    "보도블록파손",
    "가로등고장",
    "교통표지판훼손",
    "시설물파손",
    "쓰레기무단투기",
    "폐기물방치",
    "불법주차",
    "불법적치물",
    "기타"
];

export default function ReportToolbar({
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
                <option value="received">접수</option>
                <option value="processing">처리중</option>
                <option value="completed">처리완료</option>
            </select>

        </div>

    );
}
