package com.junsu.localfix.report;

public enum ReportStatus {

    접수, 처리중, 처리완료;

    // 처리완료 상태가 되면 더 이상 다른 상태로 변경할 수 없음
    public boolean canTransitionTo(ReportStatus next) {

        if (this == 처리완료) {
            return false;
        }

        return true;
    }
}
