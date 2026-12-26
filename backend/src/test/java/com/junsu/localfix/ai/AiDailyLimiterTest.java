package com.junsu.localfix.ai;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class AiDailyLimiterTest {

    private static final LocalDate TODAY = LocalDate.of(2027, 1, 1);

    private final AiDailyLimiter limiter = new AiDailyLimiter();

    private void use(String loginId, int times) {
        for (int i = 0; i < times; i++) {
            assertThat(limiter.tryUse(loginId, TODAY)).isTrue();
        }
    }

    @Test
    void 한_사람은_하루_20번까지만_되고_다음_날_다시_된다() {

        use("user1", 20);

        assertThat(limiter.tryUse("user1", TODAY)).isFalse();
        assertThat(limiter.tryUse("user2", TODAY)).isTrue();
        assertThat(limiter.tryUse("user1", TODAY.plusDays(1))).isTrue();
    }

    @Test
    void 모두_합쳐_하루_300번까지만_된다() {

        for (int i = 0; i < 15; i++) {
            use("user" + i, 20);
        }

        assertThat(limiter.tryUse("newcomer", TODAY)).isFalse();
        assertThat(limiter.tryUse("newcomer", TODAY.plusDays(1))).isTrue();
    }
}
