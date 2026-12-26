import { Bot } from "lucide-react";

export default function AiResultPanel({
    isManual,
    department,
    departmentReason,
    scoreLabel,
    priority,
    onScoreLabelChange,
    onPriorityChange,
    onDepartmentChange,
    onDepartmentReasonChange
}) {

    const hasAiResult = !isManual && (department || scoreLabel || priority || departmentReason);

    return (

        <>

            {hasAiResult && (

                <div className="ai-analysis-panel">

                    <h3 className="ai-title">
                        <Bot size={20}/>
                        AI 분석 결과
                    </h3>

                    <div className="ai-meta-grid">

                        <div className="ai-meta-item">
                            <span>위험도</span>
                            <strong>{scoreLabel || "-"}</strong>
                        </div>

                        <div className="ai-meta-item">
                            <span>우선순위</span>
                            <strong>{priority || "-"}</strong>
                        </div>

                        <div className="ai-meta-item">
                            <span>담당 부서</span>
                            <strong>{department || "-"}</strong>
                        </div>

                    </div>

                    {departmentReason && (

                        <div className="ai-reason-box">

                            <strong>
                                AI 판단 근거
                            </strong>

                            <p>
                                {departmentReason}
                            </p>

                        </div>

                    )}

                </div>

            )}

            <div className="admin-setting-row">

                <div className="admin-sel-box">

                    <span>위험도</span>

                    <select
                        value={scoreLabel}
                        onChange={(e) => onScoreLabelChange(e.target.value)}
                    >
                        <option value="">선택</option>
                        <option value="안전">안전</option>
                        <option value="낮음">낮음</option>
                        <option value="보통">보통</option>
                        <option value="높음">높음</option>
                        <option value="매우높음">매우높음</option>
                    </select>

                </div>

                <div className="admin-sel-box">

                    <span>우선순위</span>

                    <select
                        value={priority}
                        onChange={(e) => onPriorityChange(e.target.value)}
                    >
                        <option value="">선택</option>
                        <option value="낮음">낮음</option>
                        <option value="보통">보통</option>
                        <option value="높음">높음</option>
                    </select>

                </div>

                <div className="admin-sel-box">

                    <span>담당 부서</span>

                    <select
                        value={department}
                        onChange={(e) => onDepartmentChange(e.target.value)}
                    >
                        <option value="">부서 선택</option>
                        <option value="도로과">도로과</option>
                        <option value="환경과">환경과</option>
                        <option value="교통행정과">교통행정과</option>
                        <option value="도시재생과">도시재생과</option>
                        <option value="공원녹지과">공원녹지과</option>
                        <option value="건설과">건설과</option>
                        <option value="안전총괄과">안전총괄과</option>
                        <option value="재난안전과">재난안전과</option>
                        <option value="하수도과">하수도과</option>
                        <option value="상수도과">상수도과</option>
                        <option value="시설관리과">시설관리과</option>
                        <option value="건축과">건축과</option>
                        <option value="주차관리과">주차관리과</option>
                    </select>

                </div>

            </div>

            {isManual && (

                <div className="form-section">

                    <label className="section-label" htmlFor="report-reason">
                        이유
                    </label>

                    <textarea
                        id="report-reason"
                        rows="3"
                        maxLength={1000}
                        className="textarea-field"
                        placeholder="위험도와 담당 부서를 그렇게 고른 이유를 적어주세요."
                        value={departmentReason}
                        onChange={(e) => onDepartmentReasonChange(e.target.value)}
                    />

                </div>

            )}

        </>

    );
}
