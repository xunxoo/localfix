package com.junsu.localfix.report;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class SigunNameExtractorTest {

    @Test
    void 전국_17개_시도가_모두_로드된다() {

        assertThat(SigunNameExtractor.knownProvinces()).hasSize(17);
        assertThat(SigunNameExtractor.knownProvinces())
                .contains("서울특별시", "충청북도", "경기도", "제주특별자치도", "세종특별자치시");
    }

    @Test
    void 정식_도이름과_축약형_모두_같은_도로_인식한다() {

        SigunNameExtractor.Result full = SigunNameExtractor.extract("충청북도 청주시 상당구 어딘가", "충청북도");
        SigunNameExtractor.Result abbrev = SigunNameExtractor.extract("충북 청주시 상당구 어딘가", "충청북도");

        assertThat(full.isSuccess()).isTrue();
        assertThat(full.sigun()).isEqualTo("청주시");

        assertThat(abbrev.isSuccess()).isTrue();
        assertThat(abbrev.sigun()).isEqualTo("청주시");
    }

    @Test
    void 분할된_시의_구는_시_단위로_정규화된다() {

        SigunNameExtractor.Result result = SigunNameExtractor.extract("경기도 수원시 영통구 어딘가", "경기도");

        assertThat(result.isSuccess()).isTrue();
        assertThat(result.sigun()).isEqualTo("수원시");
    }

    @Test
    void 다른_도의_주소는_대상_지역_아님으로_실패한다() {

        SigunNameExtractor.Result result = SigunNameExtractor.extract("서울특별시 강남구 어딘가", "충청북도");

        assertThat(result.isSuccess()).isFalse();
        assertThat(result.failureReason()).isEqualTo("대상 지역 아님");
    }

    @Test
    void 알수_없는_시군구는_실패한다() {

        SigunNameExtractor.Result result = SigunNameExtractor.extract("충청북도 없는시 어딘가", "충청북도");

        assertThat(result.isSuccess()).isFalse();
        assertThat(result.failureReason()).contains("알 수 없는 시군구");
    }

    @Test
    void 자기_자신이_도이자_시군구인_세종은_한_개의_지역으로_처리된다() {

        assertThat(SigunNameExtractor.sigunNamesOf("세종특별자치시")).containsExactly("세종시");

        // 세종은 하위 시군구 없이 도 이름 바로 다음에 읍면동이 온다
        // (예: "세종특별자치시 나성동 ...") — 그래도 유일한 시군구인 "세종시"로 확정돼야 한다.
        SigunNameExtractor.Result result = SigunNameExtractor.extract("세종특별자치시 나성동 123", "세종특별자치시");

        assertThat(result.isSuccess()).isTrue();
        assertThat(result.sigun()).isEqualTo("세종시");
    }

}
