package com.junsu.localfix.ai;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;

// Gemini 비용이 넘치지 않게 AI 사용을 하루(한국 시간) 단위로 센다.
// shortcut: 메모리에만 세므로 서버를 다시 켜면 0부터 센다, 서버를 여러 대로 늘리거나 자주 재시작하면 DB로 옮긴다
@Component
public class AiDailyLimiter {

    static final int USER_LIMIT = 20;
    static final int TOTAL_LIMIT = 300;

    private final Map<String, Integer> userCounts = new HashMap<>();
    private int totalCount;
    private LocalDate countedDate;

    // 오늘 더 쓸 수 있으면 한 번 쓴 것으로 세고 true
    public boolean tryUse(String loginId) {
        return tryUse(loginId, LocalDate.now(ZoneId.of("Asia/Seoul")));
    }

    synchronized boolean tryUse(String loginId, LocalDate today) {

        if (!today.equals(countedDate)) {
            userCounts.clear();
            totalCount = 0;
            countedDate = today;
        }

        int userCount = userCounts.getOrDefault(loginId, 0);

        if (userCount >= USER_LIMIT || totalCount >= TOTAL_LIMIT) {
            return false;
        }

        userCounts.put(loginId, userCount + 1);
        totalCount++;

        return true;
    }
}
