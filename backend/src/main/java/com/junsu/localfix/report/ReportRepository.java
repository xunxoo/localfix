package com.junsu.localfix.report;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    // 작성자 조회
    List<Report> findByWriter(String writer);

    // 지역별 신고 집계용 — 엔티티 전체가 아닌 address 컬럼만 조회
    @Query("SELECT r.address FROM Report r")
    List<String> findAllAddresses();

    // AI 중복 검사용 반경 100m + 같은 카테고리 필터링 쿼리
    // category/status/위경도 바운딩 박스(약 1.1km, 100m 반경을 넉넉히 포함)로 먼저 좁혀
    // idx_reports_category_status_location 인덱스를 태운 뒤에만 하버사인 계산을 수행한다.
    @Query(value = """
            SELECT * FROM reports r
            WHERE r.category = :category
            AND r.status IN ('접수', '처리중')
            AND r.latitude BETWEEN :lat - 0.01 AND :lat + 0.01
            AND r.longitude BETWEEN :lng - 0.01 AND :lng + 0.01
            AND (6371 * acos(cos(radians(:lat)) * cos(radians(r.latitude))
                  * cos(radians(r.longitude) - radians(:lng))
                  + sin(radians(:lat)) * sin(radians(r.latitude)))) <= 0.1
            ORDER BY (6371 * acos(cos(radians(:lat)) * cos(radians(r.latitude))
                     * cos(radians(r.longitude) - radians(:lng))
                     + sin(radians(:lat)) * sin(radians(r.latitude)))) ASC
            LIMIT 5
            """, nativeQuery = true)
    List<Report> findNearbyReportsWithin100m(
            @Param("lat") Double lat,
            @Param("lng") Double lng,
            @Param("category") String category
    );

}